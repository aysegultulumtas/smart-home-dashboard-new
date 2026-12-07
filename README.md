# Smart Home Dashboard

A smart home control panel backed by an in-browser **simulation engine** and a **rule engine**. Devices, climate and energy use change over simulated time, and user-defined automation rules react to them — no backend required.

## Key Features
- **Simulation engine** — a deterministic, seeded minute-by-minute model: outdoor temperature follows a daily curve, indoor temperature leaks toward it and is driven by the thermostat / AC, air quality drifts, the robot vacuum drains and recharges its battery, and motion/door sensor events are generated. Speed: 1 min/s, 10 min/s or 1 h/s; pausable.
- **Rule engine** — `trigger → conditions (AND / OR) → actions`.
  - Triggers: time of day, sensor event, threshold crossing (edge-triggered: fires once when the value crosses, not on every tick).
  - Conditions: metric comparison, time window (supports ranges past midnight), weekdays, security state.
  - Actions: device on/off, set temperature, scene, arm/disarm, power mode, light in the room where motion was detected.
  - Rules can be created and edited in the UI; every firing is written to an activity log.
- **Energy** — per-device power model, consumption integrated over time, 24 h chart (15-min averages), daily history, cost in TRY, eco-mode savings.
- **Security** — arming locks all doors; sensor events while armed raise alerts.
- **Turkish voice commands** via the Web Speech API.
- State and theme persist in `localStorage`.

## Tech Stack
- **Front-End:** React 18 + TypeScript (strict)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS with semantic design tokens (light / dark), Lucide icons, Inter
- **Charts:** Recharts
- **State Management:** React Context + `useReducer` with typed actions; the simulation runs inside the reducer as a pure, seeded function
- **Voice Control:** Web Speech API (`tr-TR`) with a pure, unit-tested command parser
- **Testing:** Vitest + Testing Library (reducer, simulation, rule engine, voice parser, UI flows)

## Project Structure
```
src/
  simulation/   engine (minute step, RNG, energy), power model, time helpers
  rules/        rule evaluation, human-readable descriptions
  state/        reducer, localStorage persistence
  voice/        Turkish command parser
  components/   pages and UI primitives
```

## Getting Started

```bash
git clone https://github.com/aysegultulumtas/smart-home-dashboard-new.git
cd smart-home-dashboard-new
npm install
npm run dev
```

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run the test suite |
| `npm run typecheck` | Type-check the project |
| `npm run build` | Type-check and build for production |

## Voice Commands (Turkish)
Click the microphone button (Chrome / Edge) and try:
- "Mutfak ışığını aç" / "Tüm ışıkları kapat"
- "Klimayı 22 dereceye ayarla" / "Termostatı 24 derece yap"
- "Robot süpürgeyi başlat" / "Süpürgeyi şarja gönder"
- "Enerji tasarrufu moduna geç"

Author
Ayşegül Tulumtaş



## Screenshots

1. **Dashboard Overview:**
   ![Image 1](./images/image1.png)

2. **Interface View 2:**
   ![Image 2](./images/image2.png)

3. **Interface View 3:**
   ![Image 3](./images/image3.png)

4. **Interface View 4:**
   ![Image 4](./images/image4.png)

5. **Interface View 5:**
   ![Image 5](./images/image5.png)