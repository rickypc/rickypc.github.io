/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

/**
 * Awaits a promise expected to reject and resolves with its rejection reason instead of throwing.
 *
 * Unit tests must not write `await expect(promise).rejects.toThrow(...)`: bun-types declares every
 * matcher as returning `void`, so awaiting the chain awaits a void and the assertion's rejection
 * never reaches the test. Capture the reason here and assert on the value instead. Tests under
 * `tests/e2e/**` use Playwright's `expect`, which does return a promise, so the opposite rule
 * applies there and this helper is not needed.
 * @param promise - The promise expected to reject.
 * @returns The rejection reason, or the resolved value when the promise settles.
 */
export const captureRejection = async (promise: Promise<unknown>): Promise<unknown> =>
  promise.catch((reason: unknown) => reason);
