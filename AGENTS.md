# AGENTS.md

Weather CLI built with **Bun + typeScript**. Early stage: `ìndex.ts` is a stub; the app described in `README.md`(Spanish) is not yet implemented.

## Stack

- **Runtime**: Bun (not Node.js). Use `bun index.ts` (or `bun run index.ts`). Do not introduce `node`, `npm`, `pnpm`, `yarn`, `ts-node`, or `dotenv`.
- **Install**: `bun install`
- **Test**: `bun test`(none exist yet; use `bun:test`when adding)
- **Execute a package**: `bun <pkg>`
- **Bun auto-loads `.env`- do not add a dotenv loader.
- **Build**: `bun build index.ts --compile --outfile=weather` produces a standalone binary.
- **Types**: TypeScript with `verbatimModuleSyntax` — use `import type` for type-only imports.
- **Env**: Bun auto-loads `.env`. No dotenv needed.

## Project structure

- `index.ts` — entrypoint (currently a stub, needs the CLI implementation).
- No other source files. Add them as needed in the root.
- `bun-instructions.md` — generic Bun reference guide (not repo-specific).

## Weather API (OpenMeteo)

Free, no API key. Two-step flow:

1. **Geocoding**: `GET https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1&format=json`
2. **Forecast**: `GET https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m`

## Commands

| Command | Purpose |
|---|---|
| `bun run index.ts` | Run the app |
| `bun build index.ts --compile --outfile=weather` | Build binary |
| `bun test` | Run tests |
| `bun add <pkg>` | Install dependency |

## Conventions

- CLI menu with box-drawing characters (see README for expected UI).
- City state (default city, saved cities, temperature unit) — persist however makes sense (no pattern set yet).
- No lint/format config or CI present.
- `bun-instructions.md` is a Cursor rule with that doesn't apply (frontend, `Bun.serve`, sqlite/redis/postgres, HTML imports). Ignore it unless the task actually needs those.
