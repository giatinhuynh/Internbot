# Frontend

Next.js SSR on Firebase App Hosting. Firebase Auth for authentication. All data from Cloud Functions.

## Conventions

- Functional components, PascalCase filenames
- Hooks: `use` prefix (`useAuth`, `useDashboard`)
- API calls in `lib/api.ts`, never in components — auto-injects Firebase Auth token
- Firebase client SDK initialized in `lib/firebase.ts`
- Auth state managed via `useAuth()` hook from `lib/auth.ts`
- Client-side env vars: `NEXT_PUBLIC_` prefix
- Zod for response validation from Cloud Functions
- Tailwind CSS v4 for styling — configure via `@theme` in CSS, no `tailwind.config.js`

## Firebase Auth

- Initialized in `lib/firebase.ts` — connects to emulator in development
- `useAuth()` hook provides `{ user, loading }` state
- `api.ts` auto-injects `Authorization: Bearer <token>` on requests
- Providers wrapper in `components/providers.tsx` — extend for auth context

## Figma → Code

Use the Figma MCP plugin to reference designs when building components.

**Workflow:**

1. Designer shares a Figma frame link
2. Paste the link in your prompt — Claude reads the design via MCP
3. Claude generates/updates the component to match the design

**Rules:**

- Figma is source of truth for **visual design** (colors, typography, spacing, layout)
- Code is source of truth for **component logic** (props, state, hooks, API calls)
- Match Figma designs pixel-for-pixel — don't improvise visual decisions
- Use design tokens from Figma (via `@theme` in CSS) — don't hardcode colors or spacing values
- If a design conflicts with an existing component pattern, flag it before implementing

## Testing

### Test Structure

```
frontend/src/
├── components/__tests__/    # Unit (React Testing Library)
├── hooks/__tests__/         # Unit (renderHook)
└── lib/__tests__/           # Unit (pure logic)
```

### Unit: Component Tests

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HealthBadge } from '../HealthBadge';

describe('HealthBadge', () => {
  it('renders status text', () => {
    render(<HealthBadge status="ok" />);
    expect(screen.getByText('ok')).toBeInTheDocument();
  });
});
```

### Unit: Hook Tests

```typescript
import { describe, it, expect, act } from "vitest";
import { renderHook } from "@testing-library/react";
import { useCounter } from "../useCounter";

describe("useCounter", () => {
  it("increments count", () => {
    const { result } = renderHook(() => useCounter());
    act(() => result.current.increment());
    expect(result.current.count).toBe(1);
  });
});
```

> **Note:** Frontend testing dependencies (vitest, @testing-library/react, jsdom) are not yet installed. Set them up when the first frontend tests are needed.

## Commands

```bash
pnpm run dev                          # Full dev (Docker: frontend + emulators)
cd frontend && pnpm run dev           # Frontend only (Turbopack, no Docker)
cd frontend && pnpm run build         # Production build (standalone output)
cd frontend && pnpm exec tsc --noEmit # Type check
```
