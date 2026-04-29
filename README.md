# Isla Message Service

[![code style: prettier](https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat-square)](https://github.com/prettier/prettier)
[![lines](./coverage/badges/badge-lines.svg)](#tests)
[![branches](./coverage/badges/badge-branches.svg)](#tests)
[![functions](./coverage/badges/badge-functions.svg)](#tests)
[![statements](./coverage/badges/badge-statements.svg)](#tests)

A backend service that ingests structured plain-text patient messages, extracts
the relevant fields, validates them, persists the record, and returns the
extracted payload as JSON.

Built for the Isla Senior Backend Pre-Interview Test.

> AI session transcript summary: [`AI_TRANSCRIPT.md`](AI_TRANSCRIPT.md).

## The task

Parse messages of the form:

```
MSG|^~\&|SenderSystem|Location|ReceiverSystem|Location|20230502112233
||DATA^TYPE|123456|P|2.5
EVT|TYPE|20230502112233
PRS|1|9876543210^^^Location^ID||Smith^John^A|||M|19800101|
DET|1|I|^^MainDepartment^101^Room 1|Common Cold
```

…and return:

```json
{
  "fullName": { "lastName": "Smith", "firstName": "John", "middleName": "A" },
  "dateOfBirth": "1980-01-01",
  "primaryCondition": "Common Cold"
}
```

Three fields matter: patient name (`PRS`), date of birth (`PRS`), admitting
diagnosis (`DET`). Field order within a segment is fixed; missing fields are
empty; line endings are not deterministic.

## Solution overview

The core logic lives in [`src/features/messages/utils.ts`](src/features/messages/utils.ts)
as a small, composable pipeline:

| Step                       | Function                | Responsibility                                                                |
| -------------------------- | ----------------------- | ----------------------------------------------------------------------------- |
| Split into rows            | `parseMessageRows`      | Strips line endings, splits on positional segment-key boundaries.             |
| Group rows by segment      | `parseRowEntries`       | Filters out unknown segment identifiers, keeps the pipe-split tokens.         |
| Extract fields by position | `parseDataFromRow`      | Maps each token to a named field via `fieldRowMapping`.                       |
| Combine all of the above   | `parseAllRows`          | Returns a `Partial<{ MSG, EVT, PRS, DET }>` shaped record.                    |
| Validate / coerce          | `dataValidation` (Zod)  | Coerces `YYYYMMDD` → `Date`, asserts required segments are present.           |
| Format for response        | `formatRowToPatientRecord` | Strips internal columns, formats DOB to `yyyy-MM-dd`, builds `fullName`.   |

### Why this shape

- **Position-based parsing rather than regex.** HL7-ish messages have fixed
  field order, so a positional map (`fieldRowMapping`) is the most direct
  expression of the spec and the easiest place to extend when new fields
  matter. Switching to regex would mean encoding the same positional knowledge
  twice.
- **Splitter uses a lookahead, not a delimiter.** The line-ending rule in the
  spec is "may or may not be there", so the parser normalises newlines away
  and splits on `(?=KEY\|)`. That handles `\n`, `\r\n`, mixed endings, wrapped
  segments and continuation lines uniformly.
- **Zod for validation, with type inference flowing back to TS.** `RecordRow`
  and `MessagesByType` are `z.infer<...>` of their schemas, so the schema is
  the single source of truth for shape.
- **OpenAPI spec is generated from JSDoc annotations + a static base file.**
  `swagger-jsdoc` walks `*Controller.ts` files for `@openapi` blocks and
  merges them with [`src/features/docs/definition.yaml`](src/features/docs/definition.yaml),
  which holds the shared `components.schemas` (including `PatientRecord`).
  The Zod schemas (`patientRecordValidation`, `dataValidation`,
  `recordRowValidation`) drive runtime validation and TS types; the OpenAPI
  schema is maintained alongside them in the YAML.

### API

`POST /messages` — content type `text/plain`, body is the raw message; returns
the patient record (201) or a `ValidationErrorResponse` (400).

`GET /messages` — returns all stored records.

`GET /` — Scalar API reference UI, served from the generated OpenAPI spec.

### Persistence

A single `records` table in an in-memory SQLite database via `node:sqlite`
([`src/services/db/DatabaseService.ts`](src/services/db/DatabaseService.ts)).
The "mock the DB" requirement from the bonus task is satisfied by using
`:memory:` — every restart is clean and tests get isolated in-memory
instances. `DatabaseService` is wired through Inversify so swapping it for a
real Postgres/whatever later is a one-line container change.

### Folder layout

```
src/
├── app.ts                  Express bootstrap
├── router.ts               Mounts each Controller's router on its PATH
├── index.ts                Entry point
├── config/                 Env loading + Zod validation
├── container/              Inversify container + service identifiers
├── lib/                    Cross-cutting primitives (typed errors)
├── middlewares/            Core, error, 404, logger, request validation
│   └── requestValidation/  Zod-based per-route body/query/params validator
├── features/
│   ├── docs/               Scalar API reference + spec serving
│   └── messages/           Controller, Service, parsing utils, Zod schemas, factories
├── services/
│   └── db/                 SQLite-backed DatabaseService
└── utils/                  Logger
```

The `Controller` / `*Service` split is deliberate: controllers translate HTTP
↔ domain calls and own their OpenAPI annotations; services own business logic
and don't know about Express. Each feature (`messages`, `docs`) is
self-contained with its own types, validation, factories and tests, so the
codebase stays modular as more message types or endpoints are added.

### Error handling

A small typed error hierarchy in [`src/lib/errors.ts`](src/lib/errors.ts)
(`StatusError` → `BadRequestError`, `NotFoundError`, `InternalServerError`,
…) lets services throw semantically and the
[`ErrorMiddleware`](src/middlewares/ErrorMiddleware.ts) maps them to status
codes and JSON bodies. In dev, the response includes the original `err.errors`
detail and stack; in production, only `err.message`. Zod validation failures
are caught in `MessagesService.process` and rethrown as `BadRequestError` with
flattened issues.

### Logging

Winston with JSON + colourised console transport, level driven by
`LOG_LEVEL`. Per-request logging is provided by the `LoggerMiddleware`.

### Possible extensions

- **Real database**: replace the `DatabaseService` binding with a Postgres or
  MySQL implementation; the interface and tests don't change.
- **More segment types**: add to `MessageTypeIdentifier`, populate
  `fieldRowMapping[type]`, extend `dataValidation`. The pipeline picks them up
  with no other changes.
- **Async ingestion**: wrap `MessagesService.process` in a queue consumer
  (BullMQ, SQS) for batch jobs.
- **Auth**: `UnauthorizedError` is already in the error hierarchy; an auth
  middleware would slot into `MiddlewareHandler.before`.

## Running the service

Requires Node 24.11+ and pnpm.

```bash
pnpm install
cp .env.example .env       # adjust if you want a different port
pnpm dev                   # generates spec, starts service on $API_PORT (8008)
```

Visit:

- `http://localhost:8008/`             → Scalar API docs UI
- `http://localhost:8008/openapi-spec.json` → raw OpenAPI 3 document
- `POST http://localhost:8008/messages` with `Content-Type: text/plain` → run a message through

```bash
curl -s -X POST http://localhost:8008/messages \
  -H 'Content-Type: text/plain' \
  --data-binary $'MSG|^~\\&|S|L|R|L|20230502112233\nPRS|1|x|^^^L^ID||Smith^John^A|||M|19800101\nDET|1|I|^^Dept^101|Common Cold'
```

### Build

```bash
pnpm build                 # rimraf dist + generate spec + esbuild bundle → dist/server.js
node dist/server.js
```

### Tests

```bash
pnpm test                  # jest
pnpm test:coverage         # jest with coverage + regenerated SVG badges in ./coverage/badges
```

Tests sit alongside source files (`*.test.ts`). Highlights:

- `src/features/messages/utils.test.ts` — table-driven coverage of the parsing pipeline (38 cases).
- `src/services/db/DatabaseService.test.ts` — round-trips against a real `:memory:` SQLite.
- `src/features/messages/MessagesService.test.ts` — orchestration tests with the DB stubbed via Inversify.
- `src/features/messages/MessagesController.test.ts` — HTTP-level smoke test via supertest.
- `src/lib/errors.test.ts`, `src/middlewares/*Middleware.test.ts` — error-handling branches.
- `src/app.test.ts` — verifies `start()` listens (or doesn't) on `API_PORT`.

### OpenAPI spec generation

```bash
pnpm generate:openapi-spec
```

Runs `swagger-jsdoc` over the controller `@openapi` annotations + the static
[`src/features/docs/definition.yaml`](src/features/docs/definition.yaml).
Shared schemas (`PatientRecord`, `ErrorResponse`, `ValidationErrorResponse`)
live in the YAML; per-route shapes are described inline in the JSDoc on each
controller method. Output: `src/features/docs/openapi-spec.json`.

## Notes on implementation choices

- **Stack: Express 5 + Inversify + Zod 4 + node:sqlite + ts-jest.** Express is
  the obvious match for the bonus API task. Inversify is heavier than strictly
  necessary for the spec but pays for itself the moment you need a swappable
  data layer or want clean test substitution. Zod 4 is the validation backbone
  end-to-end (env, request body, message segments, OpenAPI schema source).
  `node:sqlite` is the experimental built-in — chosen over `better-sqlite3`
  to avoid a native dep and because the `:memory:` lifecycle fits the
  "mock the DB" brief from the task spec.
- **Strict TS settings.** `exactOptionalPropertyTypes` and
  `noUncheckedIndexedAccess` are on, which forces the parsing/validation
  layers to be honest about partial data.
- **Coverage thresholds.** `jest.config.mjs` enforces 80% on
  branches/functions/lines globally; tests cover the parsing pipeline at
  100%, `DatabaseService` at 100%, and the error-handling paths at the
  middleware level.
