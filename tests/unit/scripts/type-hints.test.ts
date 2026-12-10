/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import { mock, spyOn } from 'bun:test';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ts from 'typescript';
import { cli, collectHints, main, reportHints } from '#root/scripts/type-hints';

const root = '/repo';
const violation = `declare const expect: (actual: unknown) => {
  rejects: { toThrow(expected?: unknown): void };
};

export async function probe(): Promise<void> {
  await expect(Promise.reject(new Error('x'))).rejects.toThrow('x');
}
`;

/**
 * Builds a diagnostic the language service would report.
 * @param code - The diagnostic code.
 * @returns A suggestion-category diagnostic at offset two.
 */
const finding = (code: number): ts.Diagnostic =>
  ({ category: ts.DiagnosticCategory.Suggestion, code, messageText: 'boom', start: 2 }) as never;

/**
 * Builds a language service double reporting one diagnostic per file.
 * @param diagnostics - The diagnostics to report, keyed by file.
 * @returns A service double covering the requested files.
 */
const serviceWith = (diagnostics: Map<string, ts.Diagnostic[]>) =>
  ({
    getSuggestionDiagnostics: mock((file: string) => diagnostics.get(file) ?? []),
    toLineColumnOffset: (_file: string, position: number) => ({ character: position, line: 4 }),
  }) as unknown as ts.LanguageService;

/**
 * Writes a minimal tsconfig program to a fresh temporary directory.
 * @param body - The fixture file body to type-check.
 * @returns The directory holding tsconfig.json and fixture.ts.
 */
const writeFixture = async (body: string) => {
  const dir = await mkdtemp(join(tmpdir(), 'type-hints-'));
  await Bun.write(
    join(dir, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        lib: ['es2022'],
        noEmit: true,
        strict: true,
        target: 'es2022',
        types: [],
      },
      include: ['fixture.ts'],
    }),
  );
  await Bun.write(join(dir, 'fixture.ts'), body);
  return dir;
};

describe('scripts.type-hints.collectHints', () => {
  test('fails on an await-on-a-non-Promise suggestion', () => {
    const file = `${root}/tests/unit/x.test.ts`;
    const service = serviceWith(new Map([[file, [finding(80007)]]]));

    const findings = collectHints(service, [file], root);

    expect(findings).toEqual([
      { code: 80007, file: 'tests/unit/x.test.ts', line: 4, message: 'boom' },
    ]);
  });

  test('allows the ts-extension suggestion the repo opts into', () => {
    const file = `${root}/src/index.ts`;
    const service = serviceWith(new Map([[file, [finding(80006)]]]));

    expect(collectHints(service, [file], root)).toEqual([]);
  });

  test('ignores diagnostics outside the suggestion range', () => {
    const file = `${process.cwd()}/src/index.ts`;
    const service = serviceWith(new Map([[file, [finding(2304)]]]));

    // No explicit root: the collector strips the working directory by default.
    expect(collectHints(service, [file])).toEqual([]);
  });

  test('falls back to line one when the service has no offsets', () => {
    const file = `${root}/src/index.ts`;
    const service = {
      getSuggestionDiagnostics: () => [finding(80007)],
    } as unknown as ts.LanguageService;

    expect(collectHints(service, [file], root)).toEqual([
      { code: 80007, file: 'src/index.ts', line: 1, message: 'boom' },
    ]);
  });
});

describe('scripts.type-hints.reportHints', () => {
  test('returns zero and logs a pass when nothing was found', () => {
    const log = spyOn(console, 'log').mockImplementation(() => {});

    expect(reportHints([], 12)).toBe(0);
    expect(log).toHaveBeenCalledWith('type-hints: passed - 12 file(s) checked.');
  });

  test('returns one and prints each finding with its code and location', () => {
    const error = spyOn(console, 'error').mockImplementation(() => {});

    expect(
      reportHints(
        [{ code: 80007, file: 'tests/unit/x.test.ts', line: 4, message: 'await has no effect' }],
        12,
      ),
    ).toBe(1);
    expect(error.mock.calls[0][0]).toContain('1 language-service diagnostic(s)');
    expect(error.mock.calls[1][0]).toContain('tests/unit/x.test.ts:4 TS80007 await has no effect');
  });
});

describe('scripts.type-hints.cli', () => {
  test('exits the process with the check code', async () => {
    const dir = await writeFixture('export const value: number = 1;');
    const exit = spyOn(process, 'exit').mockImplementation(() => undefined as never);

    cli(dir);

    expect(exit).toHaveBeenCalledWith(0);
  });
});

describe('scripts.type-hints.main', () => {
  test('returns zero for a program with no suggestion diagnostics', async () => {
    const dir = await writeFixture('export const value: number = 1;');

    expect(main(dir)).toBe(0);
  });

  test('returns zero for the repository program itself', () => {
    const exit = spyOn(process, 'exit').mockImplementation(() => undefined as never);
    // No argument: the default root is the repository, so this is the gate check itself.
    expect(main()).toBe(0);
    cli();
    expect(exit).toHaveBeenCalledWith(0);
  });

  test('returns one and reports an await-on-a-void site', async () => {
    const dir = await writeFixture(violation);
    const error = spyOn(console, 'error').mockImplementation(() => {});

    expect(main(dir)).toBe(1);
    expect(error.mock.calls.flat().join('\n')).toContain('fixture.ts:5 TS80007');
  });

  test('fails loudly when tsconfig.json does not parse', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'type-hints-broken-'));
    await Bun.write(join(dir, 'tsconfig.json'), '{ this is not json');
    const error = spyOn(console, 'error').mockImplementation(() => {});

    expect(main(dir)).toBe(1);
    expect(error.mock.calls.flat().join('\n')).toContain('tsconfig.json did not parse');
  });

  test('fails loudly when tsconfig.json is missing', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'type-hints-no-config-'));
    const error = spyOn(console, 'error').mockImplementation(() => {});

    expect(main(dir)).toBe(1);
    expect(error.mock.calls.flat().join('\n')).toContain('tsconfig.json did not parse');
  });
});

describe('scripts.type-hints CLI', () => {
  const entry = `const { cli } = await import('${join(
    process.cwd(),
    'scripts/type-hints.ts',
  )}'); cli()`;

  test('exits non-zero and names the site when run as a script', async () => {
    const dir = await writeFixture(violation);

    const proc = Bun.spawn(['bun', '-e', entry], {
      cwd: dir,
      stderr: 'pipe',
      stdout: 'pipe',
    });
    const code = await proc.exited;
    const stderr = await new Response(proc.stderr).text();

    expect(code).toBe(1);
    expect(stderr).toContain('fixture.ts:5 TS80007');
  });

  test('exits zero when the program is clean', async () => {
    const dir = await writeFixture('export const value: number = 1;');

    const proc = Bun.spawn(['bun', '-e', entry], {
      cwd: dir,
      stderr: 'pipe',
      stdout: 'pipe',
    });
    const code = await proc.exited;

    expect(code).toBe(0);
  });
});
