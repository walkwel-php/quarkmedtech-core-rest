# Copilot Instructions for service-desk-rest

## Project Context

- Backend: NestJS + TypeScript + TypeORM (PostgreSQL)
- API style: versioned REST endpoints (`/api/v1/...`) with DTO validation and Swagger docs
- Main architecture reference: [docs/architecture.md](../docs/architecture.md)

## First Steps for Any Task

1. Read the nearest module docs in [docs](../docs) before changing behavior.
2. Prefer existing patterns from `src/view-ray-roles`, `src/users`, and `src/utils`.
3. Keep changes scoped to the target module; avoid cross-module refactors unless requested.
4. Run only the smallest validation command needed for your change.

## Commands You Should Use

- Install deps: `npm install`
- Start dev server: `npm run start:dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Unit tests: `npm run test`
- E2E tests: `npm run test:e2e`
- Docker relational e2e: `npm run test:e2e:relational:docker`
- Migrations: `npm run migration:generate -- --name <Name>`, `npm run migration:run`, `npm run migration:revert`
- Seeds: `npm run seed:create:relational -- --name <Entity>`, `npm run seed:run:relational`

## Module and Persistence Pattern

Follow the repository + mapper + domain split documented in [docs/architecture.md](../docs/architecture.md):

- `src/<module>/domain`: domain entities
- `src/<module>/dto`: create/update/query DTOs
- `src/<module>/infrastructure/persistence/relational/entities`: TypeORM entities
- `src/<module>/infrastructure/persistence/relational/mappers`: entity-domain mapping
- `src/<module>/infrastructure/persistence/relational/repositories`: relational adapter
- `src/<module>/infrastructure/persistence/<module>.repository.ts`: repository port

Repository guidance from this codebase:

- Prefer explicit single-purpose repository methods over universal catch-all methods.
- Keep mapping logic in mapper files, not in controllers.

## Query, Pagination, and Filter Conventions

- Reuse shared query utilities from `src/utils` (`BaseQueryDto`, `extractQueryOptions`, `API_PAGE_LIMIT`).
- For list endpoints, follow the established pattern used in users/memes/templates/view-ray-roles:
  - Query DTO defines filter/sort fields.
  - Controller extracts options via `extractQueryOptions`.
  - Service passes options through to repository.
  - Repository applies filters/sort/pagination and returns `{ items, meta }`.
- References:
  - [docs/UNIFIED_QUERY_SYSTEM.md](../docs/UNIFIED_QUERY_SYSTEM.md)
  - [docs/QUERY_QUICK_REFERENCE.md](../docs/QUERY_QUICK_REFERENCE.md)

## Auth, Permissions, and Audit Expectations

Many admin-style resources use:

- `@UseGuards(AuthGuard('jwt'), CaslAbilityGuard)`
- `@SetMetadata('abilities', [[action, subject]])`
- `@AuditLog(...)` and `AuditLogInterceptor`

When adding CRUD endpoints to protected modules, follow this pattern unless the module already uses a different guard strategy.

## Scaffolding and Code Generation

This repo expects Hygen-based scaffolding for relational resources:

- Create module/resource: `npm run generate:resource:relational -- --name <ResourceName>`
- Add property: `npm run add:property:to-relational`
- Optional plan/execute flow: `npm run hygen:module:plan`, `npm run hygen:module:run`

If a task is module scaffolding, use the dedicated agent in [.github/agents/hygen-module-builder.agent.md](agents/hygen-module-builder.agent.md).

## Lint and Type Safety Rules to Respect

- ESLint enforces `@typescript-eslint/no-unused-vars`, `@typescript-eslint/require-await`, and `@typescript-eslint/no-floating-promises`.
- For `configService.get/getOrThrow`, always pass `{ infer: true }`.
- Test descriptions using `it(...)` should start with `should`.
- TS config uses `strictNullChecks: true` and `noImplicitAny: false`; still avoid introducing new `any` without need.

## Environment and Runtime Pitfalls

- Local/dev setup depends on `.env` copied from `env-example-relational`.
- Docker E2E uses `docker-compose.relational.test.yaml`, `relational.test.Dockerfile`, and `wait-for-it.sh`; avoid changing these unless task is infra-related.
- Project contains generated and manually edited docs; prefer linking to existing docs instead of duplicating long explanations.

## Documentation Map (Link Instead of Duplicate)

- Setup/run: [docs/installing-and-running.md](../docs/installing-and-running.md)
- Architecture: [docs/architecture.md](../docs/architecture.md)
- Auth: [docs/auth.md](../docs/auth.md)
- Database/migrations/seeds: [docs/database.md](../docs/database.md)
- Testing: [docs/tests.md](../docs/tests.md)
- CLI/scaffolding: [docs/cli.md](../docs/cli.md)
- Documentation index: [docs/DOCUMENTATION_INDEX.md](../docs/DOCUMENTATION_INDEX.md)

## Change Hygiene

- Keep pull requests focused and small.
- Update module docs when API behavior changes.
- After edits, run at least lint/build or the narrowest relevant test target.
