/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import { synthesizePcm } from '../synthesize';

type Options = {
  text: string;
  voicePath: string;
};

/**
 * Synthesize one utterance on this worker thread.
 *
 * onnxruntime blocks the calling thread for the whole decode, so the media lane runs this body on a
 * dedicated worker per model: it keeps the main thread free for the progress bars, and one worker
 * per model reproduces the serialization the retired python HTTP server per model imposed.
 * @param options - Synthesis options.
 * @param options.text - The utterance text to synthesize.
 * @param options.voicePath - Path to the ONNX voice model.
 * @returns The PCM chunks, one per sentence, in 16-bit little-endian mono order.
 */
export default async function run({ text, voicePath }: Options): Promise<Uint8Array[]> {
  return synthesizePcm(voicePath, text);
}
