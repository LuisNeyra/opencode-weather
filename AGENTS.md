# AGENTS.md

Weather CLI built with **Bun + TypeScript**. Menu-driven CLI with city search, weather display, and persistent config.

## Stack

- **Runtime**: Bun (not Node.js). Use `bun index.ts` (or `bun run index.ts`). Do not introduce `node`, `npm`, `pnpm`, `yarn`, `ts-node`, or `dotenv`.
- **Install**: `bun install`
- **Test**: `bun test` (uses `bun:test`)
- **Execute a package**: `bun <pkg>`
- **Bun auto-loads `.env`** — do not add a dotenv loader.
- **Build**: `bun build index.ts --compile --outfile=weather` produces a standalone binary.
- **Types**: TypeScript with `verbatimModuleSyntax` — use `import type` for type-only imports.
- **Env**: Bun auto-loads `.env`. No dotenv needed.
- **Colors**: ANSI escape codes via `src/colors.ts` (cyan menu, yellow temp, green ok, red error).

## Project structure

```
src/
  index.ts      — entrypoint (redundant; root index.ts is canonical)
  types.ts      — City, Config, TemperatureUnit, WeatherData
  storage.ts    — loadConfig / saveConfig → ~/.config/weather-cli/weather-data.json
  geocoding.ts  — searchCity(query) → City[] (count=5)
  forecast.ts   — fetchWeather(city, unit) → WeatherData
  menu.ts       — banner + loop + option handlers
  colors.ts     — ANSI color helpers
index.ts         — canonical entrypoint
```

## Weather API (OpenMeteo)

Free, no API key. Two-step flow:

1. **Geocoding**: `GET https://geocoding-api.open-meteo.com/v1/search?name={city}&count=5&language=es&format=json`
2. **Forecast**: `GET https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m`

## Commands

| Command | Purpose |
|---|---|
| `bun run index.ts` | Run the app |
| `bun build index.ts --compile --outfile=weather` | Build binary |
| `bun test` | Run tests |
| `bun add <pkg>` | Install dependency |

## Conventions

- CLI menu with box-drawing characters and ANSI colors (cyan banner, yellow temp, green/red messages).
- Config persists at `~/.config/weather-cli/weather-data.json` (respects `XDG_CONFIG_HOME`).
- Geocoding returns up to 5 results; user picks when names are ambiguous.
- Temperature unit: celsius or fahrenheit (toggle in menu).
- No lint/format config or CI present.
- `bun-instructions.md` is a Cursor rule that doesn't apply (frontend, `Bun.serve`, sqlite/redis/postgres, HTML imports). Ignore it unless the task actually needs those.
