# Smart Home Dashboard (MVP)

A responsive front-end dashboard designed to simulate smart home device management and room environments. This project was developed as a Minimum Viable Product (MVP) focusing on clean UI/UX, component-based architecture, and interactive state management.

## Overview
This project serves as a foundational prototype for a smart home automation system, allowing users to monitor and control virtual household devices through an intuitive interface. 

## Key Features
- Room navigation to switch between different spaces (Living Room, Kitchen, Bedroom, etc.).
- Interactive controls for simulated smart devices (Lights, AC, Security Systems, Thermostat).
- Responsive layout optimized for different screen sizes.
- Modular and reusable React components.

## Tech Stack
- **Front-End:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS (single dark/light theme via an inverted neutral palette)
- **State Management:** React Context + `useReducer` with typed actions, persisted to `localStorage`
- **Voice Control:** Web Speech API (`tr-TR`) with a pure, unit-tested command parser
- **Testing:** Vitest + Testing Library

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