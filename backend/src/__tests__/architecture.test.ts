import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import ts from 'typescript';

const SRC = path.resolve(__dirname, '..');
const APPLICATION_DIR = path.join(SRC, 'application');

function getFiles(dir: string, ext = '.ts'): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== '__tests__' && entry.name !== 'node_modules') {
      files.push(...getFiles(full, ext));
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      files.push(full);
    }
  }
  return files;
}

function getSourceFile(filePath: string): ts.SourceFile {
  const content = fs.readFileSync(filePath, 'utf-8');
  return ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
}

function getImports(filePath: string): string[] {
  const sourceFile = getSourceFile(filePath);
  const imports: string[] = [];

  function visit(node: ts.Node): void {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteralLike(node.moduleSpecifier)
    ) {
      imports.push(node.moduleSpecifier.text);
    } else if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference) &&
      ts.isStringLiteralLike(node.moduleReference.expression)
    ) {
      imports.push(node.moduleReference.expression.text);
    } else if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      (node.expression.text === 'require' || node.expression.text === 'import') &&
      node.arguments.length === 1 &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      imports.push(node.arguments[0].text);
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return imports;
}

const FORBIDDEN_DOMAIN_PACKAGES = [
  'firebase-admin',
  'firebase-functions',
  '@google-cloud',
  'express',
  'zod',
];

/** Resolve a relative import to the layer directory it lands in (e.g. 'api', 'domain'). */
function resolveModulePath(importPath: string, fromFile: string): string {
  const base = path.resolve(path.dirname(fromFile), importPath);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.mjs`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
    path.join(base, 'index.js'),
    path.join(base, 'index.mjs'),
  ];

  return candidates.find((candidate) => fs.existsSync(candidate)) ?? base;
}

function resolveLayer(importPath: string, fromFile: string): string | null {
  if (!importPath.startsWith('.')) return null;
  const resolved = resolveModulePath(importPath, fromFile);
  const relative = path.relative(SRC, resolved);
  if (relative.startsWith('..') || path.isAbsolute(relative)) return null;
  // First segment is the layer name (e.g. 'api', 'domain', 'application', 'infrastructure')
  return relative.split(path.sep)[0];
}

function isWithinDirectory(filePath: string, dirPath: string): boolean {
  const relative = path.relative(dirPath, filePath);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function isCollectionCall(node: ts.CallExpression): boolean {
  return (
    ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'collection'
  );
}

function hasWithConverterInChain(node: ts.CallExpression): boolean {
  let current: ts.Node = node;

  for (;;) {
    const parent = current.parent;
    if (ts.isSourceFile(parent)) return false;

    if (ts.isPropertyAccessExpression(parent) && parent.expression === current) {
      if (parent.name.text === 'withConverter') return true;
      current = parent;
      continue;
    }

    if (ts.isCallExpression(parent) && parent.expression === current) {
      current = parent;
      continue;
    }

    if (
      ts.isParenthesizedExpression(parent) ||
      ts.isAsExpression(parent) ||
      ts.isNonNullExpression(parent) ||
      ts.isSatisfiesExpression(parent)
    ) {
      current = parent;
      continue;
    }

    return false;
  }
}

function getCollectionCallsWithoutConverter(filePath: string): number[] {
  const sourceFile = getSourceFile(filePath);
  const invalidLines: number[] = [];

  function visit(node: ts.Node): void {
    if (ts.isCallExpression(node) && isCollectionCall(node) && !hasWithConverterInChain(node)) {
      const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
      invalidLines.push(line + 1);
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return invalidLines;
}

describe('Architecture boundaries', () => {
  describe('domain/ has no framework imports', () => {
    const domainDir = path.join(SRC, 'domain');
    const files = getFiles(domainDir);

    if (files.length === 0) {
      it('domain/ has no files yet (skip)', () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} imports no framework packages`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          for (const forbidden of FORBIDDEN_DOMAIN_PACKAGES) {
            expect(imp.startsWith(forbidden)).toBe(false);
          }
        }
      });
    }
  });

  describe('domain/ does not import from other layers', () => {
    const domainDir = path.join(SRC, 'domain');
    const files = getFiles(domainDir);
    const forbiddenLayers = new Set(['api', 'application', 'infrastructure']);

    if (files.length === 0) {
      it('domain/ has no files yet (skip)', () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import from api/, application/, or infrastructure/`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          const layer = resolveLayer(imp, file);
          if (layer !== null) {
            expect(forbiddenLayers.has(layer)).toBe(false);
          }
        }
      });
    }
  });

  describe('application/ does not import from api/ or infrastructure/', () => {
    const appDir = path.join(SRC, 'application');
    const files = getFiles(appDir);
    const forbiddenLayers = new Set(['api', 'infrastructure']);

    if (files.length === 0) {
      it('application/ has no files yet (skip)', () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import from api/ or infrastructure/`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          const layer = resolveLayer(imp, file);
          if (layer !== null) {
            expect(forbiddenLayers.has(layer)).toBe(false);
          }
        }
      });
    }
  });

  describe('infrastructure/ does not import from api/', () => {
    const infraDir = path.join(SRC, 'infrastructure');
    const files = getFiles(infraDir);

    if (files.length === 0) {
      it('infrastructure/ has no files yet (skip)', () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import from api/`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          const layer = resolveLayer(imp, file);
          expect(layer).not.toBe('api');
        }
      });
    }
  });

  describe('api/ middleware and handlers do not import from infrastructure/', () => {
    const apiDir = path.join(SRC, 'api');
    // app.ts is the composition root — it is allowed to wire infrastructure
    const files = getFiles(apiDir).filter((f) => !f.includes('__tests__') && !f.endsWith('app.ts'));

    if (files.length === 0) {
      it('api/ has no non-app files yet (skip)', () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import from infrastructure/`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          const layer = resolveLayer(imp, file);
          expect(layer).not.toBe('infrastructure');
        }
      });
    }
  });

  describe('api/ handlers do not import other handlers', () => {
    const apiDir = path.join(SRC, 'api');
    // Get handler files — exclude app.ts, middleware/, schemas/, __tests__/
    const handlerFiles = getFiles(apiDir).filter(
      (f) =>
        !f.includes('__tests__') &&
        !f.includes('middleware') &&
        !f.includes('schemas') &&
        !f.includes('openapi') &&
        !f.endsWith('app.ts'),
    );
    const handlerFileSet = new Set(handlerFiles.map((f) => resolveModulePath(f, apiDir)));

    if (handlerFiles.length === 0) {
      it('api/ has no handler files yet (skip)', () => {
        expect(true).toBe(true);
      });
    }

    for (const file of handlerFiles) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import other api handlers`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          if (!imp.startsWith('.')) continue;
          const resolved = resolveModulePath(imp, file);
          if (resolved === file) continue;
          expect(handlerFileSet.has(resolved)).toBe(false);
        }
      });
    }
  });

  describe('each command is standalone (no cross-handler imports)', () => {
    const commandsDir = path.join(SRC, 'application', 'commands');
    const files = getFiles(commandsDir);

    if (files.length === 0) {
      it('commands/ has no files yet (skip)', () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import from other commands or queries`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          if (!imp.startsWith('.')) continue;
          const resolved = resolveModulePath(imp, file);
          const importsAnotherCommand =
            isWithinDirectory(resolved, commandsDir) && resolved !== file;
          const importsAQuery = isWithinDirectory(resolved, path.join(APPLICATION_DIR, 'queries'));
          expect(importsAnotherCommand || importsAQuery).toBe(false);
        }
      });
    }
  });

  describe('each query is standalone (no cross-handler imports)', () => {
    const queriesDir = path.join(SRC, 'application', 'queries');
    const files = getFiles(queriesDir);

    if (files.length === 0) {
      it('queries/ has no files yet (skip)', () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import from other queries or commands`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          if (!imp.startsWith('.')) continue;
          const resolved = resolveModulePath(imp, file);
          const importsAnotherQuery = isWithinDirectory(resolved, queriesDir) && resolved !== file;
          const importsACommand = isWithinDirectory(
            resolved,
            path.join(APPLICATION_DIR, 'commands'),
          );
          expect(importsAnotherQuery || importsACommand).toBe(false);
        }
      });
    }
  });

  describe('every Firestore collection file uses withConverter()', () => {
    const firestoreDir = path.join(SRC, 'infrastructure', 'firestore');
    const files = getFiles(firestoreDir).filter(
      (f) =>
        !f.endsWith('zodConverter.ts') &&
        !f.endsWith('firestoreClient.ts') &&
        !f.includes('__tests__'),
    );

    if (files.every((f) => !fs.readFileSync(f, 'utf-8').includes('.collection('))) {
      it('no collection references yet (skip)', () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      const invalidLines = getCollectionCallsWithoutConverter(file);
      if (invalidLines.length > 0) {
        it(`${rel} uses .withConverter() on all collection references`, () => {
          expect(
            invalidLines,
            `Missing withConverter() at ${rel}:${invalidLines.join(', ')}`,
          ).toEqual([]);
        });
      }
    }
  });
});
