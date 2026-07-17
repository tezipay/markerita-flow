# Markerita Flow

## What this is

**Markerita Flow** is a full-stack TypeScript monorepo for building modern web applications using a microservices architecture. It combines a React Router-based frontend web application with a Hono-powered backend service ecosystem, all orchestrated through Turborepo for efficient builds and development. The project emphasizes code quality, type safety, and architectural separation of concerns across multiple shared packages.

### Stack

- **Language(s):** TypeScript, with Tailwind CSS and other configuration files
- **Framework / runtime:** React Router 8 (frontend), Hono 4 + Node.js (backend), Turborepo (build orchestration)
- **Notable libraries:** React 19, Drizzle ORM (database), Zustand (state management), TanStack React Form & Table, shadcn/react (UI components), Pino + Winston (logging), @piplup/di3 (dependency injection)

---

## How it's organized

```
apps/
  web/              React Router app with SSR, TailwindCSS, data loading
  backend/
    auth-service/  Hono-based authentication microservice

packages/
  dto/              Data Transfer Objects (Zod schemas, shared types)
  utils/            Shared utilities (routing, env, object, cn helpers)
  backend/          Backend infrastructure packages
    config/        Environment & configuration management
    db/            Drizzle ORM schema & database client
    db-schema/     Database schema definitions
    hono/          Hono HTTP framework setup & middleware
    logger/        Pino & Winston logging configuration
    decorators/    Decorator utilities for DI & metadata
    message-queue/ Message queue abstractions
    redis/         Redis client wrapper
  frontend/         Frontend infrastructure packages
    design-system/ React component library (Base UI, charts, forms)
    react-store/   State management with React context
  code-infra/       Development tooling configurations
    typescript/    Shared TypeScript configs (common, node, react)
    oxfmt/         Code formatting configs
    oxlint/        Linting configurations
    stylelint/     CSS linting configs (Not Configured)

scripts/            Automation utilities (cleanup, infra management, formatting)
infra/              Infrastructure-as-code (Docker, compose files)
```

**How it fits together:** Requests flow into the React Router app (`web`), which imports components and hooks from the shared frontend packages (`design-system`, `react-store`) and communicates with the backend via the `auth-service` (and future services). Backend services run on Hono and share infrastructure through packages like `@mflow/db`, `@mflow/config`, `@mflow/logger`, and `@mflow/decorators`. All packages use strict separation—frontend and backend code never mix; shared logic lives in `utils` or `dto`. Turborepo orchestrates building and development across all packages with task dependencies and caching.

---

## How to run it

### Prerequisites
- Node.js ≥ 22
- pnpm 11.9.0 (configured in package.json)

### Installation

```bash
# Install dependencies (uses pnpm workspace)
pnpm install
```

### Development

```bash
# Run all dev servers (web app + backend services)
turbo dev

# Or with global turbo installed:
turbo dev

# Develop just the web app
turbo dev --filter=@mflow/web

# Develop just the auth service
turbo dev --filter=@mflow/auth-service
```

The web app runs on `http://localhost:5173` by default.

### Building

```bash
# Build all packages and apps
turbo build

# Build a specific package
turbo build --filter=@mflow/design-system
```

### Code Quality

```bash
# Format check all files
pnpm format

# Auto-fix formatting
pnpm format:fix

# Run all quality checks (lint, format, typecheck)
turbo run quality-check

# Run linting
turbo run lint
turbo run lint:fix

# CSS linting
turbo run stylelint
turbo run stylelint:fix
```

### Infrastructure

```bash
# Start local infrastructure (Docker Compose)
pnpm infra:up

# Stop infrastructure
pnpm infra:down
```

### Environment Variables

The project uses `.env` files for configuration. Key variables are managed via `@dotenvx/dotenvx`. See `.env` for required variables for backend services.

---

## Architecture & Key Packages

### Frontend Layer (`apps/web`)

- **Framework:** React Router 8 with server-side rendering (SSR)
- **Styling:** TailwindCSS 4 with PostCSS
- **State:** Zustand (via `@mflow/react-store`) + React Context via HOCs
- **UI Components:** `@mflow/design-system` (shadcn/react, Base UI, Recharts, cmdk, date pickers, tables)
- **Internationalization:** react-intl
- **Entry Point:** `apps/web/app/root.tsx` (layout + error boundary), `app/app.tsx` (main component)

### Backend Services (`apps/backend/auth-service` & `packages/backend/*`)

- **HTTP Framework:** Hono 4 with Node.js adapter
- **Database:** Drizzle ORM 1.0 RC with PostgreSQL (via `@neondatabase/serverless`)
- **Configuration:** Zod-based config validation (`@mflow/config`)
- **Logging:** Pino & Winston via `@mflow/logger`
- **Dependency Injection:** @piplup/di3 decorators via `@mflow/decorators`
- **Data Validation:** Zod schemas shared through `@mflow/dto`

### Shared Infrastructure

| Package | Purpose | Key Exports |
|---------|---------|------------|
| `@mflow/dto` | Data Transfer Objects & validation | Zod schemas for API contracts |
| `@mflow/utils` | Cross-cutting utilities | `cn()` (class merge), env validation, router helpers, object utilities |
| `@mflow/config` | Configuration management | Environment variable loading & validation |
| `@mflow/db` | Database client & queries | Drizzle ORM setup, schema types |
| `@mflow/hono` | HTTP framework setup | Hono app factory, middleware |
| `@mflow/logger` | Structured logging | Pino & Winston instances |
| `@mflow/decorators` | Metadata & DI decorators | Class decorators for IoC container |
| `@mflow/design-system` | UI component library | 100+ React components, Tailwind utilities, CSS modules |
| `@mflow/react-store` | State management | Zustand + React Context HOCs |

### Development Tools (`packages/code-infra`)

- **Formatting:** oxfmt (Rust-based, 0.57.0)
- **Linting:** oxlint (Rust-based, 1.72.0) + eslint-plugin-unused-imports
- **TypeScript:** Shared configs for common, Node, and React environments
- **CSS Linting:** stylelint with Tailwind & stylistic rules

---

## Project Conventions

1. **No frontend/backend mixing:** Utilities and constants shared between frontend and backend must live in dedicated packages (`packages/utils`, `packages/dto`, `packages/backend/config`, etc.).
2. **Workspace package naming:** All internal packages use `@mflow/` scope (e.g., `@mflow/design-system`).
3. **Catalog-driven dependencies:** pnpm catalog mode enforces consistent versions across the monorepo.
4. **Quality-check task:** Every package implements `quality-check` script combining format, lint, and typecheck.
5. **ESM modules:** All packages use `"type": "module"` for native ES modules.

---

## Key Commands Reference

| Command | Purpose |
|---------|---------|
| `pnpm install` | Install dependencies |
| `turbo dev` | Start all development servers |
| `turbo build` | Build all packages |
| `turbo run quality-check` | Lint, format check, typecheck all |
| `pnpm format:fix` | Auto-fix code formatting |
| `pnpm cleanup` | Remove build artifacts & .turbo cache |
| `pnpm infra:up` | Start Docker infrastructure |
| `pnpm infra:down` | Stop Docker infrastructure |
| `turbo build --filter=<package>` | Build specific package |
| `turbo dev --filter=<package>` | Develop specific package |

---

## Tech Debt & Future Considerations

- **Message Queue & Redis:** Packages exist (`message-queue`, `redis`) but may not be fully utilized yet
- **Database Migrations:** Drizzle Kit (`drizzle:postgres:generate`, `drizzle:postgres:check`) ready for schema evolution
- **Testing:** Vitest configured in catalog but no test files observed yet—implement unit/integration tests
- **API Documentation:** No OpenAPI/GraphQL schemas found; consider adding for backend services

---

## Getting Help

- **Turborepo Docs:** https://turborepo.dev/
- **React Router:** https://reactrouter.com/
- **Hono:** https://hono.dev/
- **Drizzle ORM:** https://orm.drizzle.team/
- **pnpm Workspaces:** https://pnpm.io/workspaces
