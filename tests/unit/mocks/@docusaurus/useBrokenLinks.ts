/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import { mock } from 'bun:test';

export const collectLink = mock();

/**
 * Minimal mock \@docusaurus/useBrokenLinks context factory exposing the link collector.
 * @returns The broken-links context, carrying the collectLink mock.
 */
export default () => ({ collectLink });
