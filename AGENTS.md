# AGENTS Guide: service-desk-rest

## Big Picture (Read First)
- Stack: NestJS + TypeScript + TypeORM (PostgreSQL), API versioning under `/api/v1/*`.
- Architecture is hexagonal (ports/adapters): controllers/services use domain models; persistence lives behind repository ports.
- Follow module layout in `docs/architecture.md` and existing modules in `src/users`, `src/view-ray-roles`, `src/utils`.
- Typical flow: controller -> service -> `infrastructure/persistence/<module>.repository.ts` (port) -> relational adapter -> mapper -> domain.
- App bootstrap patterns (global prefix/versioning/validation/swagger/cors) are in `src/main.ts`; module wiring is in `src/app.module.ts`.

## Mandatory Local Conventions
- Reuse query system utilities, do not reinvent pagination/filter parsing:
  - `BaseQueryDto` in `src/utils/dto/base-query.dto.ts`
  - `extractQueryOptions()` + `API_PAGE_LIMIT` in `src/utils/helpers/query-options.helper.ts`
- List endpoints should return paginated shape via `createPaginatedResponse()` from `src/utils/base-response.ts`.
- Keep mapping logic in mapper files (example: `src/users/infrastructure/persistence/relational/mappers/user.mapper.ts`), not controllers.
- Prefer explicit repository methods over generic catch-all methods (see recommendation in `docs/architecture.md`).
- For `ConfigService.get/getOrThrow`, always pass `{ infer: true }` (see `src/main.ts`, `src/app.module.ts`).

## Auth, Permissions, Audit Patterns
- Protected admin endpoints commonly compose:
  - `@UseGuards(AuthGuard('jwt'), CaslAbilityGuard)`
  - `@SetMetadata('abilities', [[action, subject]])`
- Example ability-protected list endpoints:
  - `src/users/users.controller.ts` (`findAllUsers`)
  - `src/view-ray-roles/view-ray-roles.controller.ts` (`findAll`)
- Audit trail pattern uses `@AuditLog(...)` + `AuditLogInterceptor` (see `src/view-ray-roles/view-ray-roles.controller.ts`).

## Developer Workflows (Use These Commands)
- Install: `npm install`
- Dev server: `npm run start:dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Unit tests: `npm run test`
- E2E tests: `npm run test:e2e`
- Docker relational E2E: `npm run test:e2e:relational:docker`
- Migrations: `npm run migration:generate -- --name <Name>`, `npm run migration:run`, `npm run migration:revert`
- Seeds: `npm run seed:create:relational -- --name <Entity>`, `npm run seed:run:relational`

## Scaffolding + Change Scope
- Use Hygen for relational module generation; do not hand-scaffold when generator exists:
  - `npm run generate:resource:relational -- --name <ResourceName>`
  - `npm run add:property:to-relational`
- Optional guided flow: `npm run hygen:module:plan` then `npm run hygen:module:run`.
- Keep edits scoped to the target module; avoid cross-module refactors unless requested.
- Run the smallest relevant validation after changes (at least lint/build or focused tests).

## Integration Points to Keep in Mind
- DB/persistence: TypeORM relational adapters and migrations (`src/database`, module `infrastructure/persistence/relational/*`).
- Identity/access: JWT/Passport + CASL ability checks (`src/auth`, guarded controllers).
- i18n: language header resolver configured in `src/app.module.ts`.
- API docs: Swagger served at `/api/docs` (configured in `src/main.ts`).
- External docs also exist outside this repo: `D:\Lakshay\code\viewray-manufacturing\code\service-desk-docs\docs`.
