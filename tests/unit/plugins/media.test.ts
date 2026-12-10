/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import { mock, spyOn } from 'bun:test';
import type { Stats } from 'node:fs';
import { access, mkdir, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_CONFIG_FILE_NAME, loadFreshModule } from '@docusaurus/utils';
import { barsUpdate, barUpdate, create, increment, MultiBar, setTotal, stop } from 'cli-progress';
import { glob } from 'fast-glob';
import { pools } from 'tinypool';

type ActionFn = (_arg: unknown, _opts: Record<string, unknown> | undefined) => unknown;

type CliActions = {
  action?: ActionFn;
  command?: string;
};

const globMock = glob as Mocked<typeof glob>;
const siteConfig = { title: 'site-title', url: 'https://example.com' };

// The audio lane delegates synthesis and ffmpeg packaging to ./synthesize, so the plugin suite
// mocks that module boundary instead of the retired python server and the ffmpeg child process.
const synthesizeMocks = {
  closeSynthesizers: mock(async () => {}),
  synthesizeTrack: mock(async () => [new Uint8Array([1, 0])]),
  toM4a: mock((_options: unknown) => Promise.resolve()),
};

mock.module('@site/src/plugins/media/synthesize', () => ({
  closeSynthesizers: synthesizeMocks.closeSynthesizers,
  generatorString: () => 'piper:onnxruntime-node@1.31.1 piper-phonemize-node@1.6.1',
  PCM_CHANNELS: 1,
  PCM_SAMPLE_RATE: 22050,
  synthesizeTrack: synthesizeMocks.synthesizeTrack,
  toM4a: synthesizeMocks.toM4a,
}));

mock.module('node:fs/promises', () => {
  const original = require('node:fs/promises');
  return {
    ...original,
    access: mock(() => Promise.resolve()),
    mkdir: mock(() => Promise.resolve()),
    stat: mock(() => Promise.resolve()),
  };
});

// Bun's mock.module is not hoisted: read the live bindings only after registration.
const accessMock = access as Mocked<typeof access>;
const statMock = stat as Mocked<typeof stat>;

mock.module('#root/package.json', () => ({
  devDependencies: { pdfmake: '0.0.0' },
  imports: {
    '@alias/*': 'src/aliased/*',
    '@alias/utils/*': 'src/aliased/utils/*',
    '#lib/*': 'lib/*',
    '#root/*': '*',
  },
}));

/**
 * Create a chainable CLI mock implementing the fluent API used by the plugin.
 *
 * The returned object provides action, command, description, and option methods. Each method
 * returns the CLI object (this) so calls can be chained exactly like real CLI builders
 * (e.g. command(...).description(...).option(...).action(...)).
 * @param actions - An object that will be populated with registration info. The function assigns
 *   the following keys on this object:
 *   - actions.action: {Function} the function passed to .action(...)
 *   - actions.command: {string} the command string passed to .command(...)
 * @returns A chainable mock CLI object. Methods store the provided values on the `actions`
 *   parameter (command and action) and return `this` for chaining.
 * @example
 * const actions = {};
 * const cli = makeCli(actions);
 * // plugin.extendCli(cli) will call cli.command(...).description(...).option(...).action(...)
 * // After registration:
 * // actions.command === 'kit:pdf [siteDir]'
 * // typeof actions.action === 'function'
 */
function makeCli(actions: CliActions) {
  return {
    action: mock(function action(this: unknown, fn) {
      actions.action = fn;
      return this;
    }),
    command: mock(function command(this: unknown, name) {
      actions.command = name;
      return this;
    }),
    description: mock(function description(this: unknown) {
      return this;
    }),
    option: mock(function option(this: unknown) {
      return this;
    }),
  };
}

const makeTemplate = (title: string) => ({
  default: mock(async (path) => ({
    definition: { content: [{ text: `${title}:${path}` }], info: { title } },
    options: { compress: false },
  })),
});

const audioIndex = [
  ['id_ID-news_tts-medium', '#lib/path/one.md'],
  ['en_US-hfc_male-medium', '#lib/path/_ricky_huang.md'],
  ['id_ID-news_tts-medium', '#lib/path/three.md'],
];
const pdfIndex = [
  ['base', '#lib/path/one.md'],
  ['book', '#lib/path/_ricky_huang.md'],
];

const name = 'media';

mock.module('#buddhism/media/audio/_index', () => ({ default: audioIndex }));
mock.module('#buddhism/media/pdf/_index', () => ({ default: pdfIndex }));
['base', 'book', 'condensed', 'roll', 'thangka', 'wheel'].forEach((template) => {
  mock.module(`#buddhism/media/pdf/templates/_${template}`, () => makeTemplate(template));
});

const phrases = [
  { content: 'One', path: '#lib/path/one.md' },
  { content: 'Two', path: '#lib/path/_ricky_huang.md' },
  { content: 'Three', path: '#lib/path/three.md' },
];

for (const phrase of phrases) {
  mock.module(phrase.path, () => ({
    default: {
      transliteration: {
        children: phrase.content,
        title: phrase.content,
      },
    },
  }));
}

// Sync.
const audio = require('#buddhism/media/audio/_index').default ?? audioIndex;
const pdf = require('#buddhism/media/pdf/_index').default ?? pdfIndex;
const Plugin = await import(`@site/src/plugins/${name}`);

describe(`plugins.${name}.generateAudio: progress bar on update`, () => {
  const { length } = audio;
  const out = `${name}-test-out`;
  const siteDir = tmpdir();
  // After siteDir assignment.
  const outDir = join(siteDir, out);

  test('writes audio files and updates progress bar once per m4a', async () => {
    const beforeIncrements = increment.mock.calls.length;
    synthesizeMocks.toM4a.mockClear();
    synthesizeMocks.synthesizeTrack.mockClear();

    await Plugin.generateAudio({ outDir, siteConfig, siteDir }, MultiBar());

    expect(barUpdate).toHaveBeenCalledWith(0, { task: 'Make Audio' });
    expect(barsUpdate).toHaveBeenCalledTimes(length + 3);
    expect(create).toHaveBeenCalledWith(
      1,
      0,
      { color: '\x1B[35m', task: 'Map Tracks' },
      // biome-ignore lint/security/noSecrets: -
      { format: '{color}● {task} {bar}\x1B[0m ({percentage}%) \x1B[2m{value}/{total}\x1B[0m' },
    );
    expect(mkdir).toHaveBeenCalledWith(join(outDir, 'audio'), { recursive: true });
    // One in-process synthesis and one ffmpeg packaging per stale track.
    expect(synthesizeMocks.toM4a).toHaveBeenCalledTimes(length);
    expect(increment.mock.calls.length - beforeIncrements).toBe(length + 1);
    expect(setTotal).toHaveBeenCalledWith(length);
    expect(stop).toHaveBeenCalledTimes(1);
  });
});

describe(`plugins.${name}.generateAudio: progress bar on skipped`, () => {
  const { length } = audio;
  const out = `${name}-test-out`;
  const siteDir = tmpdir();
  // After siteDir assignment.
  const outDir = join(siteDir, out);

  test('skip recent audio files, but updates progress bar once per m4a', async () => {
    const beforeIncrements = increment.mock.calls.length;
    const now = Date.now();

    accessMock.mockResolvedValueOnce(undefined);
    synthesizeMocks.toM4a.mockClear();
    synthesizeMocks.synthesizeTrack.mockClear();
    statMock.mockImplementation((path: string) =>
      Promise.resolve({
        mtimeMs: String(path).includes('/audio/') ? now : 50,
      } as Stats),
    );

    await Plugin.generateAudio({ outDir, siteConfig, siteDir }, MultiBar());

    expect(barUpdate).toHaveBeenCalledWith(0, { task: 'Make Audio' });
    expect(barsUpdate).toHaveBeenCalledTimes(length + 3);
    expect(create).toHaveBeenCalledWith(
      1,
      0,
      { color: '\x1B[35m', task: 'Map Tracks' },
      // biome-ignore lint/security/noSecrets: -
      { format: '{color}● {task} {bar}\x1B[0m ({percentage}%) \x1B[2m{value}/{total}\x1B[0m' },
    );
    expect(mkdir).toHaveBeenCalledWith(join(outDir, 'audio'), { recursive: true });
    expect(synthesizeMocks.toM4a).not.toHaveBeenCalled();
    expect(increment.mock.calls.length - beforeIncrements).toBe(length + 1);
    expect(setTotal).toHaveBeenCalledTimes(1);
    expect(stop).toHaveBeenCalledTimes(1);

    statMock.mockImplementation(() => Promise.resolve(undefined as any));
  });
});

describe(`plugins.${name}.generateAudio: synthesis failed`, () => {
  const { length } = audio;
  const out = `${name}-test-out`;
  const siteDir = tmpdir();
  // After siteDir assignment.
  const outDir = join(siteDir, out);

  test('logs the failure per track and keeps the batch running', async () => {
    const beforeIncrements = increment.mock.calls.length;
    const consoleMock = spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('session load failed');
    synthesizeMocks.toM4a.mockRejectedValueOnce(error);

    await Plugin.generateAudio({ outDir, siteConfig, siteDir }, MultiBar());

    expect(barUpdate).toHaveBeenCalledWith(0, { task: 'Make Audio' });
    expect(barsUpdate).toHaveBeenCalledTimes(length + 3);
    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenNthCalledWith(
      1,
      expect.stringMatching(/Failed writing .*\.m4a:/),
      error,
    );
    expect(increment.mock.calls.length - beforeIncrements).toBe(length + 1);
    expect(setTotal).toHaveBeenCalledWith(length);
    expect(stop).toHaveBeenCalledTimes(1);
  });
});

describe(`plugins.${name}.generateAudio: ffmpeg failed`, () => {
  const { length } = audio;
  const out = `${name}-test-out`;
  const siteDir = tmpdir();
  // After siteDir assignment.
  const outDir = join(siteDir, out);

  test('logs error when the packaging exits non-zero', async () => {
    const beforeIncrements = increment.mock.calls.length;
    const consoleMock = spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('ffmpeg exited with 254');
    synthesizeMocks.toM4a.mockRejectedValueOnce(error);

    await Plugin.generateAudio({ outDir, siteConfig, siteDir }, MultiBar());

    expect(barUpdate).toHaveBeenCalledWith(0, { task: 'Make Audio' });
    expect(barsUpdate).toHaveBeenCalledTimes(length + 3);
    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenNthCalledWith(
      1,
      expect.stringMatching(/Failed writing .*\.m4a:/),
      error,
    );
    expect(increment.mock.calls.length - beforeIncrements).toBe(length + 1);
    expect(setTotal).toHaveBeenCalledWith(length);
    expect(stop).toHaveBeenCalledTimes(1);
  });
});

describe(`plugins.${name}.generateAudioMetadata`, () => {
  test('generates counters and tracks metadata without ports', () => {
    const result = Plugin.generateAudioMetadata();

    // counters.
    expect(result.counters.get('id_ID-news_tts-medium')).toBe(2);
    expect(result.counters.get('en_US-hfc_male-medium')).toBe(1);

    // No port map survives the in-process lane.
    expect(result.ports).toBeUndefined();

    // tracks.
    expect(result.tracks.get('#lib/path/one.md')).toEqual({
      album: 'Mantra Pronunciations',
      description: 'and confident and accurate recitation.',
      genre: 'Mantra',
      track: 1,
    });
    expect(result.tracks.get('#lib/path/_ricky_huang.md')).toEqual({
      album: 'Name Pronunciations',
      description: 'and precise name articulation.',
      genre: 'Speech',
      track: 1,
    });
    expect(result.tracks.get('#lib/path/three.md')).toEqual({
      album: 'Mantra Pronunciations',
      description: 'and confident and accurate recitation.',
      genre: 'Mantra',
      track: 2,
    });
  });
});

describe(`plugins.${name}.generateAudioTrack`, () => {
  const generator = 'piper:onnxruntime-node@1.31.1 piper-phonemize-node@1.6.1';
  const model = 'id_ID-news_tts-medium';
  const path = '#lib/path/one.md';
  const siteDir = tmpdir();
  const target = join(siteDir, `${name}-test-out`, 'audio', 'one.m4a');
  const tracks = new Map([
    [path, { album: 'album', description: 'description', genre: 'genre', track: 1 }],
  ]);

  test('streams the synthesized PCM into the m4a packaging', async () => {
    synthesizeMocks.toM4a.mockClear();
    synthesizeMocks.synthesizeTrack.mockClear();
    await Plugin.generateAudioTrack({
      generator,
      model,
      path,
      siteConfig,
      siteDir,
      target,
      tracks,
    });

    expect(synthesizeMocks.toM4a).toHaveBeenCalledTimes(1);
    const options = synthesizeMocks.toM4a.mock.calls[0][0] as {
      channels: number;
      cover: string;
      metadata: string[];
      sampleRate: number;
      target: string;
    };
    expect(options.channels).toBe(1);
    expect(options.sampleRate).toBe(22050);
    expect(options.target).toBe(target);
    expect(options.cover).toContain('cover.jpg');
    expect(options.metadata).toEqual(
      expect.arrayContaining([
        '-metadata',
        'album=album',
        '-metadata',
        'album_artist=site-title',
        '-metadata',
        'artist=site-title',
        '-metadata',
        'genre=genre',
        '-metadata',
        'track=1',
      ]),
    );
  });

  test('logs error when the packaging throws', async () => {
    const consoleMock = spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('ffmpeg exited with 1');
    synthesizeMocks.toM4a.mockRejectedValueOnce(error);

    await Plugin.generateAudioTrack({
      generator,
      model,
      path,
      siteConfig,
      siteDir,
      target,
      tracks,
    });

    expect(consoleMock).toHaveBeenCalledTimes(1);
    expect(consoleMock).toHaveBeenNthCalledWith(
      1,
      expect.stringMatching(/Failed writing .*\.m4a:/),
      error,
    );
  });

  test('should handle a missing track gracefully using the fallback object', async () => {
    synthesizeMocks.toM4a.mockClear();
    synthesizeMocks.synthesizeTrack.mockClear();
    await Plugin.generateAudioTrack({
      generator,
      model,
      path: '#lib/path/_ricky_huang.md',
      siteConfig,
      siteDir,
      target,
      tracks,
    });

    expect(synthesizeMocks.toM4a).toHaveBeenCalledTimes(1);
    const options = synthesizeMocks.toM4a.mock.calls[0][0] as { metadata: string[] };
    // A missing track keeps the metadata keys present with undefined values.
    expect(options.metadata).toEqual(expect.arrayContaining(['-metadata', 'album=undefined']));
  });
});

describe(`plugins.${name}.generatePdf`, () => {
  const { length } = pdf;
  const out = `${name}-test-out`;
  const siteDir = tmpdir();
  // After siteDir assignment.
  const outDir = join(siteDir, out);

  test('writes pdf files and updates progress bar once per pdf', async () => {
    const beforeIncrements = increment.mock.calls.length;

    await Plugin.generatePdf({ outDir, siteConfig, siteDir }, MultiBar());

    expect(barUpdate).not.toHaveBeenCalled();
    expect(barsUpdate).toHaveBeenCalledTimes(4);
    expect(mkdir).toHaveBeenCalledWith(join(outDir, 'pdf'), { recursive: true });
    expect(create).toHaveBeenCalledWith(length, 0, { color: '\x1B[34m', task: 'Make PDF  ' });
    const pool = pools['generate-pdf.ts'];
    expect(pool.run).toHaveBeenCalledTimes(length);
    expect(pool.run).toHaveBeenNthCalledWith(1, {
      path: '#lib/path/one.md',
      target: expect.stringContaining(`${outDir}/pdf/one.pdf`),
      template: 'base',
    });
    expect(pool.run).toHaveBeenNthCalledWith(2, {
      path: '#lib/path/_ricky_huang.md',
      target: expect.stringContaining(`${outDir}/pdf/ricky-huang.pdf`),
      template: 'book',
    });
    expect(increment.mock.calls.length - beforeIncrements).toBe(length);
    expect(setTotal).not.toHaveBeenCalled();
    expect(stop).toHaveBeenCalledTimes(1);
  });

  test('skip recent pdf files, but updates progress bar once per pdf', async () => {
    const beforeIncrements = increment.mock.calls.length;
    const now = Date.now();
    accessMock.mockResolvedValueOnce(undefined);
    statMock.mockImplementation((path: string) =>
      Promise.resolve({
        mtimeMs: String(path).includes('/pdf/') ? now : 50,
      } as Stats),
    );

    await Plugin.generatePdf({ outDir, siteConfig, siteDir }, MultiBar());

    expect(barUpdate).not.toHaveBeenCalled();
    expect(barsUpdate).toHaveBeenCalledTimes(4);
    expect(mkdir).toHaveBeenCalledWith(join(outDir, 'pdf'), { recursive: true });
    expect(create).toHaveBeenCalledWith(length, 0, { color: '\x1B[34m', task: 'Make PDF  ' });
    const pool = pools['generate-pdf.ts'];
    expect(pool.run).not.toHaveBeenCalled();
    expect(increment.mock.calls.length - beforeIncrements).toBe(length);
    expect(setTotal).not.toHaveBeenCalled();
    expect(stop).toHaveBeenCalledTimes(1);

    statMock.mockImplementation(() => Promise.resolve(undefined as any));
  });
});

describe(`plugins.${name}.postBuild`, () => {
  const base = { outDir: './out', siteConfig: { trailingSlash: false }, siteDir: './site' };

  test('runs generators and inlineAboveFold concurrently when trailingSlash is true', async () => {
    const ctx = { ...base, siteConfig: { trailingSlash: true } };
    synthesizeMocks.toM4a.mockClear();
    synthesizeMocks.synthesizeTrack.mockClear();
    globMock.mockResolvedValue([`${ctx.outDir}/file1.html`, `${ctx.outDir}/file2.html`]);

    await Plugin.postBuild(ctx);

    // generateAudio: one in-process packaging call per stale track, no child process.
    expect(mkdir).toHaveBeenNthCalledWith(1, join(ctx.outDir, 'audio'), { recursive: true });
    expect(synthesizeMocks.toM4a).toHaveBeenCalledTimes(audio.length);

    // generatePdf.
    const pdfPool = pools['generate-pdf.ts'];
    expect(mkdir).toHaveBeenNthCalledWith(2, join(ctx.outDir, 'pdf'), { recursive: true });
    expect(pdfPool.run).toHaveBeenCalledTimes(pdf.length);
    expect(pdfPool.run).toHaveBeenNthCalledWith(1, {
      path: '#lib/path/one.md',
      target: 'out/pdf/one.pdf',
      template: 'base',
    });
    expect(pdfPool.run).toHaveBeenNthCalledWith(2, {
      path: '#lib/path/_ricky_huang.md',
      target: 'out/pdf/ricky-huang.pdf',
      template: 'book',
    });

    // inlineAboveFold.
    const cssPool = pools['critical-css.ts'];
    expect(cssPool.destroy).toHaveBeenCalledTimes(1);
    expect(cssPool.run).toHaveBeenCalledTimes(2);
    expect(cssPool.run).toHaveBeenNthCalledWith(1, { path: `${ctx.outDir}/file1.html` });
    expect(cssPool.run).toHaveBeenNthCalledWith(2, { path: `${ctx.outDir}/file2.html` });
  });

  test('skips inlineAboveFold when trailingSlash is false', async () => {
    synthesizeMocks.toM4a.mockClear();
    synthesizeMocks.synthesizeTrack.mockClear();

    await Plugin.postBuild(base);

    // generateAudio.
    expect(mkdir).toHaveBeenNthCalledWith(1, join(base.outDir, 'audio'), { recursive: true });
    expect(synthesizeMocks.toM4a).toHaveBeenCalledTimes(audio.length);

    // generatePdf.
    const pdfPool = pools['generate-pdf.ts'];
    expect(mkdir).toHaveBeenNthCalledWith(2, join(base.outDir, 'pdf'), { recursive: true });
    expect(pdfPool.run).toHaveBeenCalledTimes(pdf.length);
    expect(pdfPool.run).toHaveBeenNthCalledWith(1, {
      path: '#lib/path/one.md',
      target: 'out/pdf/one.pdf',
      template: 'base',
    });
    expect(pdfPool.run).toHaveBeenNthCalledWith(2, {
      path: '#lib/path/_ricky_huang.md',
      target: 'out/pdf/ricky-huang.pdf',
      template: 'book',
    });

    // inlineAboveFold.
    const cssPool = pools['critical-css.ts'];
    expect(cssPool.destroy).not.toHaveBeenCalled();
    expect(cssPool.run).not.toHaveBeenCalled();
  });
});

describe(`plugins.${name}.plugin API (default export)`, () => {
  test('configureWebpack leaves the Docusaurus JS rule untouched (stock SWC)', () => {
    const plugin = Plugin.default({ outDir: 'out' });
    const tsRule = { test: /\.[jt]sx?$/i, use: [{ loader: 'builtin:swc-loader', options: {} }] };
    const cw = plugin.configureWebpack({ module: { rules: [tsRule] } }, false);
    expect(cw.devServer.static[0].publicPath).toBe('/audio');
    expect(cw.devServer.static[1].publicPath).toBe('/pdf');
    expect(cw.plugins).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          __fontaine_opts: expect.any(Object),
        }),
      ]),
    );
    expect(plugin.name).toBe(name);
    // No babel rewire: the passed-in JS rule keeps its stock SWC loader untouched.
    expect(tsRule.use).toEqual([{ loader: 'builtin:swc-loader', options: {} }]);
    // The rewire's missing-rule throw is gone with the rewire itself.
    expect(() => plugin.configureWebpack({}, false)).not.toThrow();
  });

  test('extendCli action: explicit args resolve config path and invoke postBuild side-effects', async () => {
    const plugin = Plugin.default({ siteDir: '/ctx/site' });
    const actions: CliActions = {};
    const cli = {
      action: mock().mockImplementation(function action(fn) {
        actions.action = fn;
        return cli;
      }),
      command: mock().mockImplementation(function command(cmd) {
        actions.command = cmd;
        return cli;
      }),
      description: mock().mockReturnThis(),
      option: mock().mockReturnThis(),
    };
    (loadFreshModule as Mocked<typeof loadFreshModule>).mockResolvedValue(siteConfig);

    plugin.extendCli(cli);
    plugin.extendCli(cli);
    synthesizeMocks.toM4a.mockClear();
    synthesizeMocks.synthesizeTrack.mockClear();

    await actions.action?.('./some/dir', { config: 'myconf.ts', outDir: 'custom-build' });

    expect(loadFreshModule).toHaveBeenCalled();
    const pool = pools['generate-pdf.ts'];
    expect(pool.run).toHaveBeenCalledTimes(pdf.length);
    expect(pool.run).toHaveBeenNthCalledWith(1, {
      path: '#lib/path/one.md',
      target: expect.stringContaining('some/dir/custom-build/pdf/one.pdf'),
      template: 'base',
    });
    expect(pool.run).toHaveBeenNthCalledWith(2, {
      path: '#lib/path/_ricky_huang.md',
      target: expect.stringContaining('some/dir/custom-build/pdf/ricky-huang.pdf'),
      template: 'book',
    });
    expect(synthesizeMocks.toM4a).toHaveBeenCalledTimes(audio.length);
  });
});

describe(`plugins.${name}.plugin API (default export): error handling`, () => {
  test('extendCli action: default args and falsy cliSiteDir fallback behave independently', async () => {
    // Default (undefined) invocation.
    const pluginA = Plugin.default({ siteDir: '/ctx/siteA' });
    const actionsA: CliActions = {};
    const cliA = makeCli(actionsA);
    (loadFreshModule as Mocked<typeof loadFreshModule>).mockResolvedValue(siteConfig);
    pluginA.extendCli(cliA);

    synthesizeMocks.toM4a.mockClear();
    synthesizeMocks.synthesizeTrack.mockClear();

    await actionsA.action?.(undefined, undefined);

    const poolA = pools['generate-pdf.ts'];
    expect(poolA.run).toHaveBeenCalledTimes(pdf.length);
    expect(poolA.run).toHaveBeenNthCalledWith(1, {
      path: '#lib/path/one.md',
      target: expect.stringContaining('build/pdf/one.pdf'),
      template: 'base',
    });
    expect(poolA.run).toHaveBeenNthCalledWith(2, {
      path: '#lib/path/_ricky_huang.md',
      target: expect.stringContaining('build/pdf/ricky-huang.pdf'),
      template: 'book',
    });
    expect(synthesizeMocks.toM4a).toHaveBeenCalledTimes(audio.length);
    synthesizeMocks.toM4a.mockClear();
    synthesizeMocks.synthesizeTrack.mockClear();

    // Falsy cliSiteDir -> fallback to context.siteDir and default filenames.
    const context = { siteDir: '/fallback/context/site' };
    const pluginB = Plugin.default(context);
    const actionsB: CliActions = {};
    const cliB = makeCli(actionsB);
    pluginB.extendCli(cliB);
    await actionsB.action?.('', {});

    expect(loadFreshModule).toHaveBeenCalledWith(join(context.siteDir, DEFAULT_CONFIG_FILE_NAME));
    const poolB = pools['generate-pdf.ts'];
    expect(poolB.run).toHaveBeenCalledTimes(pdf.length);
    expect(poolB.run).toHaveBeenNthCalledWith(1, {
      path: '#lib/path/one.md',
      target: expect.stringContaining('build/pdf/one.pdf'),
      template: 'base',
    });
    expect(poolB.run).toHaveBeenNthCalledWith(2, {
      path: '#lib/path/_ricky_huang.md',
      target: expect.stringContaining('build/pdf/ricky-huang.pdf'),
      template: 'book',
    });
    expect(synthesizeMocks.toM4a).toHaveBeenCalledTimes(audio.length);
  });
});
