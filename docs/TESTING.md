# Testing

## Philosophy

- Tests must be independent — use random IDs, no shared mutable state
- No mocking for external services — use emulators
- Domain layer is pure TypeScript — trivially testable with no mocks
- CI runs unit tests first (fast), then integration + component tests (Docker)

## Details

- [Backend testing](BACKEND.md#testing) — unit, integration, component tests, Docker setup
- [Frontend testing](FRONTEND.md#testing) — unit tests for components and hooks
