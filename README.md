# Smart Home Dashboard

[![CI](https://github.com/aysegultulumtas/smart-home-dashboard-new/actions/workflows/ci.yml/badge.svg)](https://github.com/aysegultulumtas/smart-home-dashboard-new/actions/workflows/ci.yml)

A smart home control panel driven by an in-browser **simulation engine** and a **rule engine**. Climate, devices and energy use evolve over simulated time, and user-defined automation rules react to them. No backend: the whole model runs in the client as pure, deterministic TypeScript.

**Live demo:** https://aysegultulumtas.github.io/smart-home-dashboard-new/

![Overview](./images/overview.png)

## What it does

- **Simulation engine.** Advances the house minute by minute. Outdoor temperature follows a daily curve, indoor temperature leaks toward it and is driven by the thermostat and AC, air quality drifts and is cleaned by the purifier, the robot vacuum drains and recharges, and motion / door sensors fire random events. Runs at 1 min/s, 10 min/s or 1 h/s and can be paused.
- **Rule engine.** `trigger → conditions (AND / OR) → actions`, editable in the UI. Every firing is written to an activity log.
- **Energy analytics.** Per-device power model, consumption integrated over time, a 24-hour chart of 15-minute averages, daily history, cost in TRY and eco-mode savings.
- **Security.** Arming locks every door; sensor events while armed raise alerts; disarming acknowledges them.
- **Turkish voice control** through the Web Speech API ("mutfak ışığını aç", "klimayı 22 dereceye ayarla").
- **Light and dark themes**, keyboard-operable controls, state persisted in `localStorage`.

## Architecture

```mermaid
flowchart LR
  UI[React pages] -- typed actions --> D((dispatch))
  Voice[Voice parser] -- typed actions --> D
  Clock[1 s interval] -- "TICK(minutes, seed)" --> D
  D --> Root[rootReducer]
  Root -- device / rule actions --> Home[homeReducer]
  Root -- TICK --> Sim

  subgraph Sim [simulate: one step per minute]
    direction TB
    C[Climate] --> V[Robot vacuum] --> E[Sensor events] --> A[Alerts] --> R[Rule engine] --> En[Energy] --> L[Activity log]
  end

  R -- reuses --> Home
  Home --> S[(HomeState)]
  Sim --> S
  S --> UI
  S --> LS[(localStorage)]
```

### Design decisions

| Decision                                                                                                                   | Why                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| The simulation runs **inside the reducer** as a pure function of `(state, minutes, seed)` with a seeded PRNG (mulberry32). | Same seed → same result, so the model is unit-testable and safe under React StrictMode's double-invoked reducers.                                |
| Rule actions are translated into the **same typed actions the UI dispatches**.                                             | One code path changes device state; arming always locks the doors whether a user, a voice command or a rule did it.                              |
| Threshold triggers are **edge-triggered** against the previous minute's metric snapshot.                                   | "Consumption above 5 kW" fires once when the line is crossed, not on every tick while it stays above.                                            |
| The voice command parser is a **pure function** returning actions.                                                         | Fixes the original stale-closure bug (the recognizer captured the first render's state) and makes Turkish parsing testable without a microphone. |
| **Semantic color tokens** with measured contrast.                                                                          | One component set serves both themes; text and badge colors meet WCAG AA (≥ 4.5:1).                                                              |
| The charting library is **lazy-loaded** with the Energy page.                                                              | Initial JavaScript drops from 196 kB to 69 kB gzipped.                                                                                           |

### Rule model

```ts
{
  name: 'Motion lighting',
  trigger: { kind: 'event', event: 'motion' },
  conditions: [{ kind: 'timeRange', from: '18:00', to: '07:00' }], // ranges may cross midnight
  conditionMode: 'all',                                           // 'all' = AND, 'any' = OR
  actions: [{ kind: 'eventRoomLight', on: true }]                 // the room where motion happened
}
```

|            | Options                                                                                                                             |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Triggers   | time of day · sensor event (motion, door) · threshold crossing (power, indoor / outdoor temperature, humidity, AQI, vacuum battery) |
| Conditions | metric comparison · time window · weekdays · security armed / disarmed                                                              |
| Actions    | device on / off · set temperature · activate scene · arm / disarm · power mode · light in the event's room                          |

## Tech stack

React 18 · TypeScript (strict) · Vite · Tailwind CSS · Recharts · Lucide icons · Vitest + Testing Library · ESLint (incl. `jsx-a11y`) · Prettier · GitHub Actions → GitHub Pages

## Getting started

```bash
git clone https://github.com/aysegultulumtas/smart-home-dashboard-new.git
cd smart-home-dashboard-new
npm install
npm run dev
```

| Command                                 | Description                               |
| --------------------------------------- | ----------------------------------------- |
| `npm run dev`                           | Development server                        |
| `npm test`                              | Run the test suite                        |
| `npm run coverage`                      | Tests with coverage report and thresholds |
| `npm run lint` / `npm run format:check` | ESLint / Prettier checks                  |
| `npm run typecheck`                     | TypeScript check                          |
| `npm run build`                         | Type-check and production build           |

CI runs lint, format check, type check, tests with coverage thresholds and the build on every push and pull request; pushes to `main` deploy to GitHub Pages.

## Testing

51 tests cover the reducer, the simulation (determinism, heat balance, energy integration, day rollover, eco savings, vacuum cycle, alerts), the rule engine (time / event / threshold triggers, AND / OR conditions, default rules end to end), the Turkish command parser, the voice hook with a fake `SpeechRecognition`, and UI flows such as creating a rule and keyboard control of the floor plan. Coverage thresholds are enforced in CI, stricter for the core logic (`simulation`, `rules`, `state`, `voice`).

## Voice commands (Turkish)

Click the microphone button (Chrome or Edge) and try:

- "Mutfak ışığını aç" · "Tüm ışıkları kapat"
- "Klimayı 22 dereceye ayarla" · "Termostatı 24 derece yap"
- "Robot süpürgeyi başlat" · "Süpürgeyi şarja gönder"
- "Enerji tasarrufu moduna geç"

## Project structure

```
src/
  simulation/   minute step, seeded RNG, power model, time helpers
  rules/        rule evaluation and human-readable descriptions
  state/        reducer and localStorage persistence
  voice/        Turkish command parser
  hooks/        Web Speech API integration
  components/   pages and shared UI primitives
```

## Screenshots

| Energy                                 | Automation                               |
| -------------------------------------- | ---------------------------------------- |
| ![Energy](./images/energy.png)         | ![Automation](./images/automation.png)   |
| **Control (light theme)**              | **Security (light theme)**               |
| ![Control](./images/control-light.png) | ![Security](./images/security-light.png) |

## Limitations

All data is simulated; there is no connection to real devices. Voice control depends on the browser's Web Speech API (Chrome, Edge).

## Author

Ayşegül Tulumtaş · [MIT License](./LICENSE)
