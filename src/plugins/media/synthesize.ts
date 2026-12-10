/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import { readFile } from 'node:fs/promises';
import { InferenceSession, Tensor } from 'onnxruntime-node';
import { phonemize } from 'piper-phonemize-node';
// eslint-disable-next-line import/no-named-as-default
import Tinypool from 'tinypool';

type Inference = {
  length_scale: number;
  noise_scale: number;
  noise_w: number;
};

type PhonemeMap = Map<number, number[]>;

type Voice = {
  config: VoiceConfig;
  session: InferenceSession;
};

type VoiceConfig = {
  audio: { sample_rate: number };
  espeak: { voice: string };
  inference?: Partial<Inference>;
  num_speakers?: number;
  phoneme_id_map: Record<string, number[]>;
};

// One cached session per model, mirroring piper 1.8.0's one voice per process serialization.
const voices = new Map<string, Promise<Voice>>();

// Framing tokens from piper's const.py as codepoints: BOS opens, PAD separates, EOS closes.
const BOS = 94; // ^
const EOS = 36; // $
const PAD = 95; // _
const SPACE = 32;

// espeak inference defaults from piper's config.py and the PCM format of the emitted chunks.
const DEFAULT_INFERENCE: Inference = { length_scale: 1, noise_scale: 0.667, noise_w: 0.8 };
const MAX_WAV_VALUE = 32767;
const PHONEME_BLOCK = /(\[\[.*?\]\])/;
const SILENCE_FLOOR = 1e-8;

// espeak-ng always renders mono audio at 22050 Hz; both voice configs declare the same values.
export const PCM_CHANNELS = 1;
export const PCM_SAMPLE_RATE = 22050;

// One worker thread per model: the onnxruntime run blocks the thread that calls it, so a worker
// keeps the main thread free for the progress bars, and the one-worker-per-model shape mirrors the
// serialization the old HTTP server per model already imposed.
const pools = new Map<string, InstanceType<typeof Tinypool>>();

/**
 * Destroys every synthesis worker pool started by this process.
 * @returns Resolves once every pool is destroyed.
 */
export async function closeSynthesizers(): Promise<void> {
  await Promise.all(Array.from(pools.values(), async (pool) => pool.destroy()));
  pools.clear();
}

/**
 * Converts text to codepoints, one entry per character.
 * @param text - The text to convert.
 * @returns The codepoints of every character.
 */
function codepoints(text: string): number[] {
  return [...text].map((character) => character.codePointAt(0) ?? 0);
}

/**
 * Reads the voice config beside the model and opens its inference session.
 * @param voicePath - Path to the ONNX voice model.
 * @returns The opened session with its config.
 */
async function createVoice(voicePath: string): Promise<Voice> {
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const text = await readFile(`${voicePath}.json`, 'utf8');
  const session = await InferenceSession.create(voicePath);
  return { config: JSON.parse(text) as VoiceConfig, session };
}

/**
 * Builds the provenance generator string for the in-process lane from the pinned dependency
 * versions, replacing the python piper version probe.
 * @param devDependencies - The package devDependencies map.
 * @returns The generator string stamped into every track.
 */
export function generatorString(devDependencies: Record<string, string>): string {
  const ort = devDependencies['onnxruntime-node'];
  const phonemizer = devDependencies['piper-phonemize-node'];
  return `piper:onnxruntime-node@${ort} piper-phonemize-node@${phonemizer}`;
}

/**
 * Loads a voice model beside its config and caches one inference session per model path.
 * @param voicePath - Path to the ONNX voice model.
 * @returns The cached session with its config.
 */
async function loadVoice(voicePath: string): Promise<Voice> {
  const cached = voices.get(voicePath);
  if (cached) {
    return cached;
  }
  // A failed load must not poison the cache, so the next call retries from scratch.
  const loading = createVoice(voicePath).catch((error: unknown) => {
    voices.delete(voicePath);
    throw error;
  });
  voices.set(voicePath, loading);
  return loading;
}

/**
 * Finds the largest absolute sample, the scale piper normalizes by.
 * @param audio - The raw audio samples.
 * @returns The peak absolute sample, or zero for silence.
 */
function maxAbs(audio: Float32Array): number {
  let peak = 0;
  for (const value of audio) {
    peak = Math.max(peak, Math.abs(value));
  }
  return peak;
}

/**
 * Indexes a voice phoneme id map by codepoint, dropping keys that a phoneme stream can never
 * match because piper walks phonemes one codepoint at a time.
 * @param idMap - The voice phoneme id map from its config.
 * @returns The id map keyed by codepoint.
 */
function phonemeMap(idMap: Record<string, number[]>): PhonemeMap {
  const map = new Map<number, number[]>();
  for (const [phoneme, ids] of Object.entries(idMap)) {
    const [character] = [...phoneme];
    if (character) {
      map.set(character.codePointAt(0) ?? 0, ids);
    }
  }
  return map;
}

/**
 * Appends a raw [[...]] phoneme block to the current sentence, keeping piper's space padding
 * rules: a space is added only when the neighbouring text part already carries one.
 * @param sentences - The sentences collected so far.
 * @param parts - The text split on raw phoneme blocks.
 * @param index - The index of the raw block inside the parts.
 */
function pushBlock(sentences: number[][], parts: readonly string[], index: number): void {
  if (sentences.length === 0) {
    sentences.push([]);
  }
  const sentence = sentences[sentences.length - 1];
  if (index > 0 && parts.at(index - 1)?.endsWith(' ')) {
    sentence.push(SPACE);
  }
  sentence.push(...codepoints(parts.at(index)?.slice(2, -2).trim() ?? ''));
  if (index < parts.length - 1 && parts.at(index + 1)?.startsWith(' ')) {
    sentence.push(SPACE);
  }
}

/**
 * Appends the phonemized text part to the sentences, merging its first sentence into the
 * previous one when it follows a raw phoneme block.
 * @param sentences - The sentences collected so far.
 * @param phonemized - The codepoints per sentence returned by the phonemizer.
 * @param raw - Whether the previous part was a raw phoneme block.
 */
function pushText(sentences: number[][], phonemized: readonly number[][], raw: boolean): void {
  const rest = phonemized.map((sentence) => [...sentence]);
  const first = raw ? rest.shift() : undefined;
  if (first) {
    sentences[sentences.length - 1].push(...first);
  }
  sentences.push(...rest);
}

/**
 * Splits text into per-sentence phoneme codepoints, mirroring piper's voice.phonemize: raw
 * [[...]] phoneme blocks are kept verbatim instead of being spoken, and the sentence that
 * follows a block merges into it.
 * @param text - The utterance text to phonemize.
 * @param voice - The espeak-ng voice name from the voice config.
 * @returns Phoneme codepoints for every sentence.
 */
function phonemes(text: string, voice: string): number[][] {
  const parts = text.split(PHONEME_BLOCK);
  const sentences: number[][] = [];
  let raw = false;
  for (const [index, part] of parts.entries()) {
    if (part.startsWith('[[')) {
      pushBlock(sentences, parts, index);
      raw = true;
      continue;
    }
    pushText(sentences, phonemize(part, voice) ?? [], raw);
    raw = false;
  }
  // Python drops a trailing empty sentence after the loop.
  if (sentences.length > 0 && sentences[sentences.length - 1].length === 0) {
    sentences.pop();
  }
  return sentences;
}

/**
 * Runs one sentence of phoneme ids through the voice session and returns its raw audio.
 * @param session - The cached voice session.
 * @param ids - The sentence model ids.
 * @param config - The voice config supplying the inference scales and speaker count.
 * @returns The unnormalized audio samples.
 */
async function runSentence(
  session: InferenceSession,
  ids: readonly number[],
  config: VoiceConfig,
): Promise<Float32Array> {
  const { inference } = config;
  const scales = new Float32Array([
    inference?.noise_scale ?? DEFAULT_INFERENCE.noise_scale,
    inference?.length_scale ?? DEFAULT_INFERENCE.length_scale,
    inference?.noise_w ?? DEFAULT_INFERENCE.noise_w,
  ]);
  const feeds: Record<string, Tensor> = {
    input: new Tensor(
      'int64',
      BigInt64Array.from(ids, (id) => BigInt(id)),
      [1, ids.length],
    ),
    input_lengths: new Tensor('int64', new BigInt64Array([BigInt(ids.length)]), [1]),
    scales: new Tensor('float32', scales, [3]),
  };
  if ((config.num_speakers ?? 1) > 1) {
    feeds.sid = new Tensor('int64', new BigInt64Array([0n]), [1]);
  }
  const { output } = await session.run(feeds);
  return new Float32Array(output.data as Float32Array);
}

/**
 * Synthesizes utterance text on the model's worker thread and resolves with its PCM chunks.
 * @param voicePath - Path to the ONNX voice model.
 * @param text - The utterance text to synthesize.
 * @returns The PCM chunks, one per sentence, in 16-bit little-endian mono order.
 */
export async function synthesizeTrack(voicePath: string, text: string): Promise<Uint8Array[]> {
  let pool = pools.get(voicePath);
  if (!pool) {
    pool = new Tinypool({
      filename: new URL('./workers/synthesize.ts', import.meta.url).href,
      maxThreads: 1,
      minThreads: 1,
    });
    pools.set(voicePath, pool);
  }
  return pool.run({ text, voicePath });
}

/**
 * Maps phoneme codepoints to model ids with piper's framing: BOS, PAD before the first phoneme,
 * PAD after every phoneme, then EOS. Codepoints missing from the map are skipped, exactly like
 * piper's phonemes_to_ids warning path.
 * @param sentence - The phoneme codepoints of one sentence.
 * @param map - The voice id map keyed by codepoint.
 * @returns The model ids for the sentence.
 */
function toIds(sentence: readonly number[], map: PhonemeMap): number[] {
  const pad = map.get(PAD) ?? [];
  const ids = [...(map.get(BOS) ?? []), ...pad];
  for (const codepoint of sentence) {
    const mapped = map.get(codepoint);
    if (mapped) {
      ids.push(...mapped, ...pad);
    }
  }
  ids.push(...(map.get(EOS) ?? []));
  return ids;
}

/**
 * Converts raw audio to int16 samples with piper's normalization: divide by the peak magnitude,
 * clamp to [-1, 1], scale by 32767, and truncate like numpy's int16 cast.
 * @param audio - The raw audio samples.
 * @returns The normalized 16-bit samples.
 */
function toPcm(audio: Float32Array): Int16Array {
  const peak = maxAbs(audio);
  const values = Array.from(audio, (value) => {
    const scaled = peak < SILENCE_FLOOR ? 0 : Math.min(1, Math.max(-1, value / peak));
    return Math.trunc(scaled * MAX_WAV_VALUE);
  });
  return new Int16Array(values);
}

/**
 * Synthesizes utterance text into 16-bit mono PCM chunks, one per sentence, through the in-process
 * ONNX session and the piper-phonemize native phonemizer. This is the worker-body half of the lane:
 * it runs on a worker thread because onnxruntime blocks the thread that calls it.
 * @param voicePath - Path to the ONNX voice model; its config sits beside it as `<path>.json`.
 * @param text - The utterance text to synthesize.
 * @returns The PCM chunks, one per sentence, in 16-bit little-endian mono order.
 */
export async function synthesizePcm(voicePath: string, text: string): Promise<Uint8Array[]> {
  const { config, session } = await loadVoice(voicePath);
  const map = phonemeMap(config.phoneme_id_map);
  const chunks: Uint8Array[] = [];
  for (const sentence of phonemes(text, config.espeak.voice)) {
    // An empty phoneme list yields no audio, mirroring piper's per-sentence skip.
    if (sentence.length === 0) {
      continue;
    }
    const audio = await runSentence(session, toIds(sentence, map), config);
    const samples = toPcm(audio);
    chunks.push(new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength));
  }
  return chunks;
}

/**
 * Normalizes a sync or async chunk source into one async iterator.
 * @param chunks - The PCM chunks, either sync-iterable or async-iterable.
 * @returns An async iterator over the same chunks.
 * @yields {Uint8Array} Each PCM chunk in order, whether it arrived sync or async.
 */
async function* iterate(
  chunks: Iterable<Uint8Array> | AsyncIterable<Uint8Array>,
): AsyncGenerator<Uint8Array> {
  if (Symbol.asyncIterator in chunks) {
    for await (const chunk of chunks) {
      yield chunk;
    }
  } else {
    for (const chunk of chunks) {
      yield chunk;
    }
  }
}

/**
 * Streams 16-bit PCM chunks into ffmpeg and packages them as the shipped M4A track: the attached
 * cover, the metadata keys, and the aac 128k plus mjpeg codec pair are unchanged; only the WAV
 * container is gone because ffmpeg reads the raw PCM stream through an explicit demuxer.
 * @param options - Options for the M4A packaging.
 * @param options.channels - The PCM channel count.
 * @param options.chunks - The PCM chunks to stream into ffmpeg stdin, sync or async.
 * @param options.cover - Path to the cover image embedded as an attached picture.
 * @param options.metadata - The ffmpeg `-metadata` argument pairs.
 * @param options.sampleRate - The PCM sample rate in Hertz.
 * @param options.target - Path to the target M4A file.
 * @returns Resolves once ffmpeg exits.
 */
export async function toM4a({
  channels,
  chunks,
  cover,
  metadata,
  sampleRate,
  target,
}: {
  channels: number;
  chunks: Iterable<Uint8Array> | AsyncIterable<Uint8Array>;
  cover: string;
  metadata: string[];
  sampleRate: number;
  target: string;
}): Promise<void> {
  const iterator = iterate(chunks);
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const next = await iterator.next();
      if (next.done) {
        controller.close();
        return;
      }
      controller.enqueue(next.value);
    },
  });
  const code = await Bun.spawn(
    [
      'ffmpeg',
      '-hide_banner',
      // Raw PCM in: no RIFF container, so the demuxer header declares the format.
      '-f',
      's16le',
      '-ar',
      String(sampleRate),
      '-ac',
      String(channels),
      '-i',
      '-',
      '-f',
      'image2',
      '-i',
      cover,
      '-loglevel',
      'quiet',
      '-map',
      '0:a',
      '-map',
      '1',
      '-disposition:v',
      'attached_pic',
      ...metadata,
      '-b:a',
      '128k',
      '-c:a',
      'aac',
      '-c:v',
      'mjpeg',
      '-y',
      target,
    ],
    { stdin: stream },
  ).exited;
  if (code !== 0) {
    throw new Error(`ffmpeg exited with ${code}`);
  }
}
