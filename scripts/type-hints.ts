/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

/**
 * Type-check with the language service, not just the compiler.
 *
 * `bun check` runs the TypeScript compiler, which never prints the 80000-series suggestion
 * diagnostics. Editors run the language service instead, so they surface things the gate cannot
 * see - most importantly `await` on a non-Promise value (bun-types types every matcher as `void`,
 * so `await expect(p).rejects.toThrow(...)` awaits a void and the assertion never reaches the test)
 * and `require` calls that a deferred import should replace. This script drives the same language
 * service over the same program and fails on any 80000-series diagnostic, so those mistakes become
 * gate failures instead of editor-only noise.
 *
 * Usage: run from the repository root with the repo's own TypeScript:
 *   bun run test:type:hints
 */
import ts from 'typescript';

/** One language-service suggestion the compiler never prints. */
export type HintFinding = {
  code: number;
  file: string;
  line: number;
  message: string;
};

/** Suggestions the program opts into, so they are not failures. */
const ALLOWED = new Set<number>([
  80006, // An import path cannot end with a '.ts' extension.
]);

/** Start of the language-service-only suggestion range. */
const HINT_LOW = 80000;

/** End of the language-service-only suggestion range. */
const HINT_HIGH = 80999;

/**
 * Collects every 80000-series suggestion the language service reports for a program.
 * @param service - The language service to query.
 * @param files - The program files to query it for.
 * @param root - Root directory stripped from reported paths.
 * @returns The findings, one per reported suggestion, in query order.
 */
export function collectHints(
  service: ts.LanguageService,
  files: readonly string[],
  root = process.cwd(),
): HintFinding[] {
  const findings: HintFinding[] = [];
  for (const file of files) {
    // Suggestions live only in the suggestion lane; the semantic lane carries errors, which the
    // compiler already reports, so querying both would risk double-reporting the same item.
    for (const diagnostic of service.getSuggestionDiagnostics(file)) {
      if (
        diagnostic.code < HINT_LOW
        || diagnostic.code > HINT_HIGH
        || ALLOWED.has(diagnostic.code)
      ) {
        continue;
      }
      const position = service.toLineColumnOffset?.(file, diagnostic.start ?? 0);
      const line = position?.line ?? 1;
      findings.push({
        code: diagnostic.code,
        file: file.replace(`${root}/`, ''),
        line,
        message: ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ').trim(),
      });
    }
  }
  return findings;
}

/**
 * Builds the language service for a tsconfig program.
 * @param root - The repository root holding tsconfig.json.
 * @returns The config parse errors, the program files, and the service.
 */
function createService(root: string): {
  errors: readonly string[];
  files: readonly string[];
  service: ts.LanguageService | undefined;
} {
  const errors: string[] = [];
  const parsed = ts.getParsedCommandLineOfConfigFile(
    `${root}/tsconfig.json`,
    {},
    {
      ...ts.sys,
      // An unreadable or missing config never yields a program, so its message is collected here.
      onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
        errors.push(ts.flattenDiagnosticMessageText(diagnostic.messageText, ' '));
      },
    },
  ) as ts.ParsedCommandLine | undefined;
  if (!parsed) {
    return { errors, files: [], service: undefined };
  }
  const registry = ts.createDocumentRegistry();
  const snapshots = new Map<string, ts.IScriptSnapshot | undefined>();
  const service = ts.createLanguageService(
    {
      directoryExists: ts.sys.directoryExists,
      fileExists: ts.sys.fileExists,
      getCompilationSettings: () => parsed.options,
      getCurrentDirectory: () => root,
      getDefaultLibFileName: (options) => ts.getDefaultLibFilePath(options),
      getDirectories: ts.sys.getDirectories,
      getScriptFileNames: () => parsed.fileNames,
      getScriptSnapshot: (name) => {
        if (!snapshots.has(name)) {
          // A parsed program only lists files that exist on disk.
          snapshots.set(name, ts.ScriptSnapshot.fromString(ts.sys.readFile(name) as string));
        }
        return snapshots.get(name);
      },
      getScriptVersion: () => '1',
      readDirectory: ts.sys.readDirectory,
      readFile: ts.sys.readFile,
    },
    registry,
  );
  for (const error of parsed.errors ?? []) {
    errors.push(ts.flattenDiagnosticMessageText(error.messageText, ' '));
  }
  return { errors, files: parsed.fileNames, service };
}

/**
 * Reports findings and returns the exit code a run should use.
 * @param findings - The collected hints.
 * @param filesChecked - How many program files were queried.
 * @returns 1 when anything was found, otherwise 0.
 */
export function reportHints(findings: readonly HintFinding[], filesChecked: number): number {
  if (findings.length === 0) {
    console.log(`type-hints: passed - ${filesChecked} file(s) checked.`);
    return 0;
  }
  console.error(
    `type-hints: ${findings.length} language-service diagnostic(s) the compiler never prints:`,
  );
  for (const finding of findings) {
    console.error(`  ${finding.file}:${finding.line} TS${finding.code} ${finding.message}`);
  }
  console.error('');
  console.error('Common causes and fixes:');
  console.error('  TS80007 await on a non-Promise: never `await expect(p).rejects/resolves...` in');
  console.error(
    '    tests/unit/**; capture the reason and assert on the value (see helper/Rejection.ts).',
  );
  console.error(
    '  TS80005 require to import: a top-level SUT require becomes `await import(...)`;',
  );
  console.error(
    '    requires inside `mock.module(() => ({ ...require(...) }))` factories stay as they are.',
  );
  return 1;
}

/**
 * Runs the suggestion check against the repository program.
 * @param root - The repository root holding tsconfig.json.
 * @returns The exit code a run should use.
 */
export function main(root: string = process.cwd()): number {
  const { errors, files, service } = createService(root);
  if (errors.length > 0) {
    console.error(`type-hints: ${root}/tsconfig.json did not parse:`);
    for (const error of errors) {
      console.error(`  ${error}`);
    }
    return 1;
  }
  return reportHints(collectHints(service as ts.LanguageService, files, root), files.length);
}

/**
 * Runs the check and exits the process with its code.
 * @param root - The repository root holding tsconfig.json.
 */
export function cli(root: string = process.cwd()): void {
  process.exit(main(root));
}
