# FireGuard IoT — Smart Fire Detection & Monitoring System

A real-time home fire detection and suppression monitoring dashboard built with React and Node.js. Simulates IoT sensor data across multiple rooms of a house, visualizes fire spread, controls a suppression pump, and sends emergency email alerts.

---

## Screenshots

| Login Page | Dashboard | Fire Simulation |
|---|---|---|
| Sign in / Register with eye toggle | Live sensor cards + water tank | Room-by-room fire spread map |

---

## Features

- **User Authentication** — Login / Register with client-side session (localStorage)
- **Live Sensor Dashboard** — Temperature, Humidity, Smoke Level, System Status, Water Tank
- **Home Floor Plan Map** — 6-room visual map (Living Room, Kitchen, Bedroom 1, Bedroom 2, Bathroom, Hallway) with per-room live temperatures
- **3 Fire Scenarios** — Kitchen Fire, Bedroom Fire, Electrical Short — each with unique spread patterns
- **Pump Suppression Simulation** — Pump auto-activates on fire, cools rooms progressively, auto-clears when safe
- **Temperature Chart** — Live graph with fire spike and cooling curve
- **Water Tank Widget** — Visual tank that drains when pump is active, refills when safe
- **Email Alerts** — Automatic fire alert email via Web3Forms with intensity, spread estimate, and sensor readings
- **Past Events Log** — Full event history in a modal table
- **Dark / Light Theme** — Toggle with persistence
- **Fully Offline** — Runs entirely in the browser, no hardware required

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.2.4 | UI framework |
| **Vite** | 8.0.1 | Build tool and dev server |
| **Chart.js** | 4.5.1 | Temperature history line chart |
| **react-chartjs-2** | 5.3.1 | React wrapper for Chart.js |
| **react-toastify** | 11.0.5 | Toast notifications for alerts |
| **Web3Forms API** | — | Free email sending (no backend needed) |
| **Inter + JetBrains Mono** | — | Google Fonts for typography |
| **CSS Variables** | — | Light / Dark theme system |

### Backend (Optional — for real hardware)

| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | 18+ | JavaScript runtime |
| **Express** | 5.2.1 | REST API server |
| **CORS** | 2.8.6 | Cross-origin request handling |
| **crypto** (built-in) | — | Token signing and password hashing |
| **fs** (built-in) | — | JSON file-based data storage |

---

## Project Structure

```
fire-iot-project/
├── frontend/                  # React app (Vite)
│   ├── src/
│   │   ├── App.jsx            # Main application — all components
│   │   ├── App.css            # Component styles
│   │   ├── index.css          # Global styles + CSS variables (light/dark theme)
│   │   └── main.jsx           # React entry point
│   ├── public/
│   │   └── favicon.svg
│   ├── index.html             # HTML entry point (Google Fonts loaded here)
│   ├── package.json
│   └── vite.config.js
│
└── backend/                   # Node.js REST API (optional)
    ├── server.js              # Express server with auth + sensor endpoints
    ├── data.json              # Sensor data store (auto-created)
    ├── users.json             # User store (auto-created)
    └── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher — [nodejs.org](https://nodejs.org)
- Make sure Node.js is on your system PATH

### Run Frontend Only (Recommended — fully offline)

```bash
cd fire-iot-project/frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Run Backend (Only needed for real hardware)

Open a second terminal:

```bash
cd fire-iot-project/backend
npm install
node server.js
```

Backend runs on **http://localhost:5000**

---

## Default Login

| Field | Value |
|---|---|
| Email | `admin@fire.iot` |
| Password | `admin123` |

You can also register a new account from the login page.

---

## Email Alerts Setup

The project uses **Web3Forms** (free, no credit card) to send fire alert emails.

1. Go to [web3forms.com](https://web3forms.com)
2. Enter your email address and click **Create Access Key**
3. Open `frontend/src/App.jsx` line 15 and replace:
   ```js
   const W3F_KEY = "YOUR_WEB3FORMS_ACCESS_KEY";
   ```
   with your actual key.
4. In the dashboard, go to **Alert Settings** and enter the same email address.

When a fire is simulated, an email is automatically sent containing:
- Fire intensity level (Low / Moderate / High / Critical)
- Estimated spread radius and recommended action
- All sensor readings (temperature, smoke, humidity)
- Timestamp

---

## Fire Simulation Guide

### How to simulate a fire

1. Log in to the dashboard
2. In the **Controls** panel, select a **Fire Scenario** from the dropdown
3. Click **Simulate Fire Event**

### Fire Scenarios

| Scenario | Origin Room | Behaviour |
|---|---|---|
| **Kitchen Fire** | Kitchen | Fast spread, high smoke (860 ppm), reaches all rooms in ~14s |
| **Bedroom Fire** | Bedroom 1 | Slow spread, moderate smoke, starts in bedrooms |
| **Electrical Short** | Hallway | Simultaneous spread to all rooms in 2 waves |

### What happens after fire starts

| Time | Event |
|---|---|
| 0s | Origin room spikes to 88–96°C, chart shows sharp rise |
| 0–15s | Fire spreads room by room per scenario |
| 8s | Pump activates — toast notification appears |
| 8s+ | Rooms cool progressively, spread % reduces |
| ~35s | Fire auto-clears when temp < 35°C and smoke < 80 ppm |

### Water Tank

- Starts at **85%** capacity
- **Drains 3.5%** every 3 seconds when pump is active
- **Refills 0.4%** every 3 seconds when system is safe
- Turns **amber** below 50%, **red** below 25%
- Resets to 85% on **Clear / Reset System**

---

## Room Temperature Baselines

Each room has its own realistic baseline temperature that drifts independently:

| Room | Base Temp | Base Humidity | Notes |
|---|---|---|---|
| Living Room | 26°C | 55% | Ventilated, cooler |
| Kitchen | 30°C | 48% | Warmer from cooking |
| Bedroom 1 | 24°C | 60% | Coolest, AC |
| Bedroom 2 | 25°C | 58% | Slightly warmer |
| Bathroom | 28°C | 75% | High humidity |
| Hallway | 27°C | 52% | Corridor |

---

## Backend API Endpoints (Optional)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login, returns token |
| GET | `/data` | Get current sensor data (auth required) |
| POST | `/update` | Update sensor data from hardware |
| GET | `/mode/:type` | Switch between `simulation` / `hardware` |
| GET | `/simulate/fire` | Trigger fire simulation |
| GET | `/simulate/clear` | Reset to safe state |

---

## Environment

- **OS**: Windows 10/11 (also works on macOS/Linux)
- **Browser**: Chrome, Edge, Firefox (latest)
- **Node.js**: v18+
- **npm**: v9+

---

## License

MIT — free to use and modify.

---

## Author

FireGuard IoT System — Built for smart home fire detection and monitoring.
