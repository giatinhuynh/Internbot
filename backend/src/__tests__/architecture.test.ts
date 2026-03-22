import { describe, it, expect } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";

const SRC = path.resolve(__dirname, "..");

function getFiles(dir: string, ext = ".ts"): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== "__tests__") {
      files.push(...getFiles(full, ext));
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      files.push(full);
    }
  }
  return files;
}

function getImports(filePath: string): string[] {
  const content = fs.readFileSync(filePath, "utf-8");
  const imports: string[] = [];
  for (const match of content.matchAll(
    /(?:import|require)\s*\(?['"]([^'"]+)['"]\)?/g,
  )) {
    imports.push(match[1]);
  }
  return imports;
}

const FORBIDDEN_DOMAIN_PACKAGES = [
  "firebase-admin",
  "firebase-functions",
  "@google-cloud",
  "express",
  "zod",
];

describe("Architecture boundaries", () => {
  describe("domain/ has no framework imports", () => {
    const domainDir = path.join(SRC, "domain");
    const files = getFiles(domainDir);

    if (files.length === 0) {
      it("domain/ has no files yet (skip)", () => {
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

  describe("domain/ does not import from other layers", () => {
    const domainDir = path.join(SRC, "domain");
    const files = getFiles(domainDir);
    const forbiddenPaths = ["../api", "../application", "../infrastructure"];

    if (files.length === 0) {
      it("domain/ has no files yet (skip)", () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import from api/, application/, or infrastructure/`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          for (const forbidden of forbiddenPaths) {
            expect(imp.includes(forbidden)).toBe(false);
          }
        }
      });
    }
  });

  describe("application/ does not import from api/ or infrastructure/", () => {
    const appDir = path.join(SRC, "application");
    const files = getFiles(appDir);
    const forbiddenPaths = ["../api", "../infrastructure"];

    if (files.length === 0) {
      it("application/ has no files yet (skip)", () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import from api/ or infrastructure/`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          for (const forbidden of forbiddenPaths) {
            expect(imp.includes(forbidden)).toBe(false);
          }
        }
      });
    }
  });

  describe("api/ handlers do not import other handlers", () => {
    const apiDir = path.join(SRC, "api");
    // Get handler files — exclude app.ts, middleware/, schemas/, __tests__/
    const handlerFiles = getFiles(apiDir).filter(
      (f) =>
        !f.includes("__tests__") &&
        !f.includes("middleware") &&
        !f.includes("schemas") &&
        !f.includes("openapi") &&
        !f.endsWith("app.ts"),
    );
    const handlerNames = new Set(
      handlerFiles.map((f) => path.basename(f, ".ts")),
    );

    if (handlerFiles.length === 0) {
      it("api/ has no handler files yet (skip)", () => {
        expect(true).toBe(true);
      });
    }

    for (const file of handlerFiles) {
      const rel = path.relative(SRC, file);
      const ownName = path.basename(file, ".ts");
      it(`${rel} does not import other api handlers`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          if (!imp.startsWith(".")) continue;
          const importedName = path.basename(imp, ".ts");
          if (importedName === ownName) continue;
          expect(handlerNames.has(importedName)).toBe(false);
        }
      });
    }
  });

  describe("each command is standalone (no cross-handler imports)", () => {
    const commandsDir = path.join(SRC, "application", "commands");
    const files = getFiles(commandsDir);

    if (files.length === 0) {
      it("commands/ has no files yet (skip)", () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import from other commands or queries`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          expect(imp.includes("commands")).toBe(false);
          expect(imp.includes("queries")).toBe(false);
        }
      });
    }
  });

  describe("each query is standalone (no cross-handler imports)", () => {
    const queriesDir = path.join(SRC, "application", "queries");
    const files = getFiles(queriesDir);

    if (files.length === 0) {
      it("queries/ has no files yet (skip)", () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      it(`${rel} does not import from other queries or commands`, () => {
        const imports = getImports(file);
        for (const imp of imports) {
          expect(imp.includes("queries")).toBe(false);
          expect(imp.includes("commands")).toBe(false);
        }
      });
    }
  });

  describe("every Firestore collection file uses withConverter()", () => {
    const firestoreDir = path.join(SRC, "infrastructure", "firestore");
    const files = getFiles(firestoreDir).filter(
      (f) =>
        !f.endsWith("zodConverter.ts") &&
        !f.endsWith("firestoreClient.ts") &&
        !f.includes("__tests__"),
    );

    if (
      files.every((f) => !fs.readFileSync(f, "utf-8").includes(".collection("))
    ) {
      it("no collection references yet (skip)", () => {
        expect(true).toBe(true);
      });
    }

    for (const file of files) {
      const rel = path.relative(SRC, file);
      const content = fs.readFileSync(file, "utf-8");
      if (content.includes(".collection(")) {
        it(`${rel} uses .withConverter() on all collection references`, () => {
          const lines = content.split("\n");
          for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes(".collection(")) {
              const context = lines.slice(i, i + 5).join("\n");
              expect(context).toContain("withConverter");
            }
          }
        });
      }
    }
  });
});
