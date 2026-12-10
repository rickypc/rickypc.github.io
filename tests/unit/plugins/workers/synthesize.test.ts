/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import { mock } from 'bun:test';
import { captureRejection } from '#root/tests/unit/helper/Rejection';

const chunks = [new Uint8Array([1, 0]), new Uint8Array([2, 0])];

type Calls = { text: string; voicePath: string }[];

const calls: Calls = [];
const synthesizePcm = mock(async (voicePath: string, text: string) => {
  calls.push({ text, voicePath });
  return chunks;
});

mock.module('@site/src/plugins/media/synthesize', () => ({ synthesizePcm }));

// Bun's mock.module is not hoisted: read the live binding only after registration.
const Worker = (await import('@site/src/plugins/media/workers/synthesize')).default;

describe('plugins.media.workers.synthesize', () => {
  test('forwards the utterance to the in-process synthesis and returns its chunks', async () => {
    const voicePath = '/models/id/id_ID-news_tts-medium.onnx';

    const result = await Worker({ text: 'om sarwa', voicePath });

    expect(calls).toEqual([{ text: 'om sarwa', voicePath }]);
    expect(result).toBe(chunks);
  });

  test('propagates a synthesis failure to the pool', async () => {
    const failure = new Error('session load failed');
    calls.length = 0;
    synthesizePcm.mockRejectedValueOnce(failure);

    const error = await captureRejection(
      Worker({ text: 'om', voicePath: '/models/en/en_US-hfc_male-medium.onnx' }),
    );

    expect(error).toBe(failure);
  });
});
