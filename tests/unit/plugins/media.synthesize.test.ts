/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import { mock, spyOn } from 'bun:test';
import type { Stats } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { captureRejection } from '#root/tests/unit/helper/Rejection';

type Feed = {
  input: { data: BigInt64Array; dims: number[] };
  input_lengths: { data: BigInt64Array };
  scales: { data: Float32Array };
  sid?: { data: BigInt64Array };
};

type RunFn = (feeds: Record<string, unknown>) => Promise<{ output: { data: Float32Array } }>;

const root = process.cwd();
const voicePath = () => `models/id/id_ID-news_tts-medium.onnx/test-${++counter}`;
const config = {
  audio: { sample_rate: 22050 },
  espeak: { voice: 'id' },
  inference: { length_scale: 1, noise_scale: 0.667, noise_w: 0.8 },
  num_speakers: 1,
  phoneme_id_map: {
    ' ': [3],
    _: [0],
    '^': [1],
    $: [2],
    a: [14],
    b: [15],
    e: [18],
    m: [25],
    n: [26],
    o: [27],
    s: [31],
    ɪ: [74],
    ˈ: [120],
  },
};
const codepoints = (text: string) =>
  [...text].map((character) => character.codePointAt(0) as number);

let counter = 0;
// The module caches one session per model path, so every test registers its own boundary mocks
// before the first import and keeps a private handle on the recorded feeds.
const feeds: Feed[] = [];

const callOf = (run: Mocked<(...args: never[]) => unknown>, index: number) =>
  run.mock.calls.at(index) as unknown[];

/**
 * Builds a fake tinypool worker recording its run and destroy calls.
 * @param run - The result each constructed pool's run call resolves with.
 * @returns A pool-shaped double whose run returns the given result.
 */
const fakePool = (run: () => Promise<Uint8Array[]>) => {
  const pool = {
    destroy: mock(async () => {}),
    run: mock(run),
  };
  // The SUT constructs the pool with `new`, so the double needs a construct signature.
  const fakeTinypool = function fakeTinypool() {
    return pool;
  };
  mock.module('tinypool', () => ({ default: fakeTinypool }));
  return pool;
};

const register = (
  sentences: number[][] | null,
  run: RunFn = async () => ({ output: { data: new Float32Array(8).fill(0.5) } }),
) => {
  const create = mock(async () => ({
    inputNames: ['input', 'input_lengths', 'scales'],
    outputNames: ['output'],
    run: async (next: Record<string, unknown>) => {
      feeds.push(next as Feed);
      return run(next);
    },
  }));
  mock.module('onnxruntime-node', () => ({
    InferenceSession: { create },
    Tensor: function Tensor(_type: string, data: unknown, dims: number[]) {
      return { data, dims };
    },
  }));
  const phonemize = mock(() => sentences);
  mock.module('piper-phonemize-node', () => ({ phonemize }));
  mock.module('node:fs/promises', () => {
    const original = require('node:fs/promises');
    return {
      ...original,
      readFile: mock(() => Promise.resolve(JSON.stringify(config))),
      stat: mock(() => Promise.resolve({ mtimeMs: 1 } as Stats)),
    };
  });
  return { create, phonemize };
};

beforeEach(() => {
  feeds.length = 0;
});

describe('plugins.media.synthesize.generatorString', () => {
  test('builds the provenance string from the two pinned devDependencies', async () => {
    register([]);
    const { generatorString } = await import(`${root}/src/plugins/media/synthesize.ts`);

    expect(generatorString({ 'onnxruntime-node': '1.31.1', 'piper-phonemize-node': '1.6.1' })).toBe(
      'piper:onnxruntime-node@1.31.1 piper-phonemize-node@1.6.1',
    );
  });
});

describe('plugins.media.synthesize.synthesizePcm', () => {
  test('frames phoneme ids with BOS, PAD per phoneme, and EOS', async () => {
    register([codepoints('sˈeɪ')]);
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);

    const chunks = await synthesizePcm(voicePath(), 'say the name');

    // s:[31] ˈ:[120] e:[18] ɪ:[74], each followed by PAD, wrapped by BOS and EOS.
    expect(Array.from(feeds[0].input.data, Number)).toEqual([1, 0, 31, 0, 120, 0, 18, 0, 74, 0, 2]);
    expect(feeds[0].input.dims).toEqual([1, 11]);
    expect(Array.from(feeds[0].input_lengths.data, Number)).toEqual([11]);
    // The scales land in a float32 tensor, so compare the float32 representation.
    expect(Array.from(feeds[0].scales.data)).toEqual([0.6669999957084656, 1, 0.800000011920929]);
    expect(feeds[0].sid).toBeUndefined();
    // Per-sentence peak normalization: every 0.5 sample is the peak, so all reach full scale.
    expect(Array.from(new Int16Array(chunks[0].buffer))).toEqual([
      32767, 32767, 32767, 32767, 32767, 32767, 32767, 32767,
    ]);
  });

  test('skips codepoints missing from the id map', async () => {
    register([codepoints('sz~')]);
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);

    await synthesizePcm(voicePath(), 'text');

    expect(Array.from(feeds[0].input.data, Number)).toEqual([1, 0, 31, 0, 2]);
  });

  test('yields nothing when the phonemizer fails', async () => {
    register(null);
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);

    expect(await synthesizePcm(voicePath(), 'text')).toEqual([]);
    expect(feeds).toEqual([]);
  });

  test('keeps raw [[...]] phoneme blocks verbatim', async () => {
    const { phonemize } = register([codepoints('om')]);
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);

    await synthesizePcm(voicePath(), 'om [[ sˈeɪ ]] hom');

    // The phonemizer only ever sees the surrounding text, never the block contents.
    expect(phonemize).toHaveBeenCalledTimes(2);
    expect(phonemize.mock.calls.map((call) => String((call as unknown[])[0]))).toEqual([
      'om ',
      ' hom',
    ]);
    // The phonemizer sentence merges into the block sentence, so one feed carries the block
    // content verbatim right after the merged sentence; the following text sentence merges into
    // the same block sentence. Block characters outside the id map are skipped, like piper's
    // warning path.
    expect(Array.from(feeds[0].input.data, Number)).toEqual([
      1, 0, 27, 0, 25, 0, 3, 0, 31, 0, 120, 0, 18, 0, 74, 0, 3, 0, 27, 0, 25, 0, 2,
    ]);
    expect(feeds).toHaveLength(1);
  });

  test('feeds the speaker id only for multi-speaker voices', async () => {
    register([codepoints('om')]);
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);
    const speakers = { ...config, num_speakers: 2 };
    mock.module('node:fs/promises', () => {
      const original = require('node:fs/promises');
      return {
        ...original,
        readFile: mock(() => Promise.resolve(JSON.stringify(speakers))),
      };
    });

    await synthesizePcm(voicePath(), 'om');

    expect(Array.from(feeds[0].sid?.data ?? [], Number)).toEqual([0]);
  });

  test('reuses the cached session for the same voice path', async () => {
    const { create } = register([codepoints('om')]);
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);
    const cached = voicePath();

    await synthesizePcm(cached, 'om');
    await synthesizePcm(cached, 'om');

    expect(create).toHaveBeenCalledTimes(1);
    expect(feeds).toHaveLength(2);
  });

  test('retries a voice load that failed once', async () => {
    register([codepoints('om')]);
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);
    const failing = voicePath();
    mock.module('node:fs/promises', () => {
      const original = require('node:fs/promises');
      return {
        ...original,
        readFile: mock(() => Promise.reject(new Error('missing config'))),
      };
    });

    const missing = (await captureRejection(synthesizePcm(failing, 'om'))) as Error;

    expect(missing).toBeInstanceOf(Error);
    expect(missing.message).toBe('missing config');
  });

  test('skips a trailing sentence that carries no phonemes', async () => {
    const { phonemize } = register([]);
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);
    // A trailing empty sentence is dropped by the loop tail, and a leading empty sentence is
    // skipped inside the loop.
    phonemize.mockImplementation(() => [[], codepoints('om'), []]);

    const chunks = await synthesizePcm(voicePath(), 'om.');

    expect(chunks).toHaveLength(1);
    expect(feeds).toHaveLength(1);
  });

  test('keeps a leading raw block as its own sentence', async () => {
    const { phonemize } = register([]);
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);

    await synthesizePcm(voicePath(), '[[ sˈeɪ ]]');

    // The split leaves empty text parts either side of the block, and both call the phonemizer.
    expect(phonemize).toHaveBeenCalledTimes(2);
    expect(feeds).toHaveLength(1);
  });
});

describe('plugins.media.synthesize.synthesizePcm: failures', () => {
  test('propagates a session run failure', async () => {
    const failure = new Error('run failed');
    register([codepoints('om')], async () => {
      throw failure;
    });
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);

    expect(await captureRejection(synthesizePcm(voicePath(), 'om'))).toBe(failure);
  });
});

describe('plugins.media.synthesize.synthesizePcm: session cache', () => {
  test('caches one session per model path', async () => {
    const { create } = register([codepoints('om')]);
    const { synthesizePcm } = await import(`${root}/src/plugins/media/synthesize.ts`);

    const cached = voicePath();
    await synthesizePcm(cached, 'om');
    await synthesizePcm(cached, 'om hom');

    expect(create).toHaveBeenCalledTimes(1);
  });
});

describe('plugins.media.synthesize.synthesizeTrack', () => {
  test('runs the work on one worker per model and reuses that worker', async () => {
    const pool = fakePool(async () => [new Uint8Array([1, 0])]);
    const { synthesizeTrack } = await import(`${root}/src/plugins/media/synthesize.ts`);
    const voice = voicePath();

    const chunks = await synthesizeTrack(voice, 'om');
    await synthesizeTrack(voice, 'om hom');

    expect(pool.run).toHaveBeenCalledTimes(2);
    expect(callOf(pool.run, 0)).toEqual([{ text: 'om', voicePath: voice }]);
    expect(callOf(pool.run, 1)).toEqual([{ text: 'om hom', voicePath: voice }]);
    expect(chunks).toHaveLength(1);
  });

  test('starts a separate worker for a second model', async () => {
    const pool = fakePool(async () => []);
    const { synthesizeTrack } = await import(`${root}/src/plugins/media/synthesize.ts`);

    await synthesizeTrack(voicePath(), 'om');
    await synthesizeTrack(voicePath(), 'om hom');

    expect(pool.run).toHaveBeenCalledTimes(2);
  });

  test('closes every worker pool it started', async () => {
    const pool = fakePool(async () => []);
    const { closeSynthesizers, synthesizeTrack } = await import(
      `${root}/src/plugins/media/synthesize.ts`
    );

    await synthesizeTrack(voicePath(), 'om');
    await synthesizeTrack(voicePath(), 'om hom');
    await closeSynthesizers();

    expect(pool.destroy).toHaveBeenCalledTimes(2);
  });

  test('propagates a worker failure', async () => {
    const failure = new Error('worker crashed');
    fakePool(async () => {
      throw failure;
    });
    const { synthesizeTrack } = await import(`${root}/src/plugins/media/synthesize.ts`);

    expect(await captureRejection(synthesizeTrack(voicePath(), 'om'))).toBe(failure);
  });
});

describe('plugins.media.synthesize.toM4a', () => {
  test('streams the PCM chunks into the raw ffmpeg demuxer', async () => {
    register([]);
    const { toM4a } = await import(`${root}/src/plugins/media/synthesize.ts`);
    const spawn = spyOn(Bun, 'spawn').mockReturnValue({ exited: Promise.resolve(0) } as never);
    const siteDir = tmpdir();
    const target = join(siteDir, 'out.m4a');
    const metadata = ['-metadata', 'album=Mantra Pronunciations'];

    await toM4a({
      channels: 1,
      chunks: (async function* stream() {
        yield new Uint8Array([1, 0, 0, 0]);
        yield new Uint8Array([2, 0, 0, 0]);
      })(),
      cover: join(siteDir, 'cover.jpg'),
      metadata,
      sampleRate: 22050,
      target,
    });

    expect(spawn).toHaveBeenCalledTimes(1);
    const [command, options] = spawn.mock.calls[0] as unknown as [string[], { stdin: unknown }];
    expect(command[0]).toBe('ffmpeg');
    expect(command.slice(1, 13)).toEqual([
      '-hide_banner',
      '-f',
      's16le',
      '-ar',
      '22050',
      '-ac',
      '1',
      '-i',
      '-',
      '-f',
      'image2',
      '-i',
    ]);
    expect(command).toContain(join(siteDir, 'cover.jpg'));
    expect(command).toContain('album=Mantra Pronunciations');
    // The audio codec pair precedes the cover codec pair, then the output path.
    expect(command.slice(-8)).toEqual([
      '-b:a',
      '128k',
      '-c:a',
      'aac',
      '-c:v',
      'mjpeg',
      '-y',
      target,
    ]);
    expect(options.stdin).toBeInstanceOf(ReadableStream);
    spawn.mockRestore();
  });

  test('accepts sync-iterable chunks from a worker pool result', async () => {
    register([]);
    const { toM4a } = await import(`${root}/src/plugins/media/synthesize.ts`);
    const spawn = spyOn(Bun, 'spawn').mockReturnValue({ exited: Promise.resolve(0) } as never);
    const siteDir = tmpdir();

    await toM4a({
      channels: 1,
      chunks: [new Uint8Array([3, 0]), new Uint8Array([4, 0])],
      cover: join(siteDir, 'cover.jpg'),
      metadata: [],
      sampleRate: 22050,
      target: join(siteDir, 'out.m4a'),
    });

    const options = (spawn.mock.calls[0] as unknown as [unknown, { stdin: ReadableStream }])[1];
    const reader = options.stdin.getReader();
    const first = await reader.read();
    const second = await reader.read();
    const third = await reader.read();
    reader.releaseLock();
    expect(Array.from(first.value as Uint8Array)).toEqual([3, 0]);
    expect(Array.from(second.value as Uint8Array)).toEqual([4, 0]);
    expect(third.done).toBe(true);
    spawn.mockRestore();
  });

  test('throws when ffmpeg exits non-zero', async () => {
    register([]);
    const { toM4a } = await import(`${root}/src/plugins/media/synthesize.ts`);
    const spawn = spyOn(Bun, 'spawn').mockReturnValue({ exited: Promise.resolve(254) } as never);
    const siteDir = tmpdir();

    const failure = (await captureRejection(
      toM4a({
        channels: 1,
        chunks: [new Uint8Array([0, 0])],
        cover: join(siteDir, 'cover.jpg'),
        metadata: [],
        sampleRate: 22050,
        target: join(siteDir, 'out.m4a'),
      }),
    )) as Error;

    expect(failure).toBeInstanceOf(Error);
    expect(failure.message).toBe('ffmpeg exited with 254');
    spawn.mockRestore();
  });
});
