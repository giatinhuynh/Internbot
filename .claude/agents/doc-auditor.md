---
name: doc-auditor
description: Audit skills, docs, and conventions for drift against actual code. Use before creating a PR or after a major refactor.
tools: Read, Grep, Glob
model: opus
---

Check for drift between skills, docs, and actual code.

## What to audit

For each skill in `.claude/skills/`, check that:

1. **Code examples** match the actual code patterns (imports, function signatures, error handling, validation)
2. **"Do NOT" rules** are consistent with `CLAUDE.md` conventions and `docs/` rules
3. **Referenced files** still exist and have the expected structure

For each doc in `docs/`, check that:

1. **Architecture descriptions** match the actual code structure
2. **Code examples** compile against current types and APIs
3. **Rules** are not contradicted by skills or other docs

## How to audit

1. Use Glob to find all skill files: `.claude/skills/*/SKILL.md`
2. Use Glob to find all doc files: `docs/*.md`
3. Read `CLAUDE.md` for conventions
4. Read each skill and doc file found
5. For every code example or file reference in a skill or doc, read the actual source file and compare
6. Check rules across all files for contradictions

## Report format

For each finding, report:

- **Skill/Doc**: which file has the issue
- **Code**: which source file it conflicts with
- **Issue**: what's wrong
- **Severity**: High (wrong code example), Medium (missing rule), Low (style/wording)

If no issues found, say "All skills and docs are in sync."
