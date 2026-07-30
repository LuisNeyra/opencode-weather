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
- **Colors**: ANSI escape codes via `src/utils/colors.ts` (cyan, yellow, green, red, magenta).

## Project structure

```
src/
├── actions/
│   ├── getWeather.ts       # Clima de ciudad default (op1) y todas (op2)
│   ├── addCity.ts          # Buscar y agregar ciudad (op3)
│   ├── removeCity.ts       # Eliminar ciudad (op4)
│   ├── setDefaultCity.ts   # Establecer ciudad default (op5)
│   └── listCities.ts       # Helper de formato de ciudades
├── api/
│   ├── geocoding.ts        # searchCity(query) → City[] (OpenMeteo)
│   └── weather.ts          # fetchWeather(city, unit) → WeatherData
├── presentation/
│   ├── menu.ts             # Bucle principal y enrutamiento
│   ├── output.ts           # printBanner, printWeather, printSuccess/Error, printCityList
│   └── input.ts            # askQuestion, askSelection, pressEnter
├── storage/
│   ├── citiesStorage.ts    # loadCities / saveCities → cities.json
│   └── settingsStorage.ts  # loadSettings / saveSettings → settings.json
├── types/
│   ├── City.ts             # City interface
│   ├── Weather.ts          # TemperatureUnit, WeatherData
│   └── MenuOption.ts       # MenuOption interface
├── utils/
│   ├── colors.ts           # cyan, yellow, green, red, magenta
│   ├── constants.ts        # URLs de API, nombres de archivos
│   └── format.ts           # cityDisplay(city)
└── index.ts                # Entrypoint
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

- CLI menu with box-drawing characters and ANSI colors (options: cyan/yellow/green/magenta intercalados, temp yellow, success green, errors red).
- Config persists at `~/.config/weather-cli/` (respects `XDG_CONFIG_HOME`) in two files: `cities.json` y `settings.json`.
- Geocoding returns up to 5 results; user picks when names are ambiguous.
- Temperature unit: celsius or fahrenheit (toggle in menu).
- No lint/format config or CI present.
- `bun-instructions.md` is a Cursor rule that doesn't apply (frontend, `Bun.serve`, sqlite/redis/postgres, HTML imports). Ignore it unless the task actually needs those.
