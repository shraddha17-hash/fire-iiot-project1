import { useEffect, useState, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS, LineElement, CategoryScale,
  LinearScale, PointElement, Tooltip, Filler,
} from "chart.js";
import "./App.css";

// ── Web3Forms config ──────────────────────────────────────────────────────────
// 1. Go to https://web3forms.com  →  Enter your email  →  Get Access Key
// 2. Paste the key below (it's free, no credit card)
const W3F_KEY = "3f3f6aa2-1e04-4212-9d6c-fc171555318f";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Filler);

// ── Client-side user store ────────────────────────────────────────────────────
const DEFAULT_USERS = [
  { id: 1, name: "Admin", email: "admin@fire.iot", password: "admin123", role: "admin", alertEmail: "chavanaadinath24@gmail.com" },
];

const getUsers = () => {
  try {
    const stored = JSON.parse(localStorage.getItem("fire_users"));
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      saveUsers(DEFAULT_USERS);
      return DEFAULT_USERS;
    }
    // Migrate old users missing alertEmail without wiping them
    const migrated = stored.map(u => ({ alertEmail: "", ...u }));
    return migrated;
  } catch { return DEFAULT_USERS; }
};
const saveUsers = (u) => localStorage.setItem("fire_users", JSON.stringify(u));
const getUser   = () => { try { return JSON.parse(localStorage.getItem("fire_user")); } catch { return null; } };
const saveCurrentUser = (u) => localStorage.setItem("fire_user", JSON.stringify(u));

// ── Seed sample logs ──────────────────────────────────────────────────────────
const now = Date.now();
const SAMPLE_LOGS = [
  { time: new Date(now - 60000 * 1),  temperature: 31.4, humidity: 57, smoke: 52,  fire: false, pump: false },
  { time: new Date(now - 60000 * 2),  temperature: 30.8, humidity: 59, smoke: 48,  fire: false, pump: false },
  { time: new Date(now - 60000 * 3),  temperature: 30.2, humidity: 61, smoke: 44,  fire: false, pump: false },
  { time: new Date(now - 60000 * 4),  temperature: 29.7, humidity: 62, smoke: 41,  fire: false, pump: false },
  { time: new Date(now - 60000 * 5),  temperature: 94.0, humidity: 18, smoke: 820, fire: true,  pump: true  },
  { time: new Date(now - 60000 * 6),  temperature: 78.3, humidity: 22, smoke: 610, fire: true,  pump: true  },
  { time: new Date(now - 60000 * 7),  temperature: 55.1, humidity: 31, smoke: 340, fire: true,  pump: false },
  { time: new Date(now - 60000 * 8),  temperature: 38.6, humidity: 48, smoke: 180, fire: false, pump: false },
  { time: new Date(now - 60000 * 9),  temperature: 32.1, humidity: 55, smoke: 65,  fire: false, pump: false },
  { time: new Date(now - 60000 * 10), temperature: 31.0, humidity: 57, smoke: 50,  fire: false, pump: false },
  { time: new Date(now - 60000 * 11), temperature: 30.5, humidity: 58, smoke: 47,  fire: false, pump: false },
  { time: new Date(now - 60000 * 12), temperature: 29.8, humidity: 60, smoke: 43,  fire: false, pump: false },
];

const INITIAL_STATE = {
  temperature: 31.4, humidity: 57, smoke: 52,
  fire: false, pump: false, waterLevel: 85, logs: SAMPLE_LOGS,
};

// ── Auth Page ─────────────────────────────────────────────────────────────────
function AuthPage({ onLogin }) {
  const [tab, setTab]       = useState("login");
  const [form, setForm]     = useState({ name: "", email: "", password: "" });
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    setError(""); setLoading(true);

    setTimeout(() => {
      const users = getUsers();

      if (tab === "login") {
        const user = users.find(u => u.email === form.email && u.password === form.password);
        if (!user) { setError("Invalid email or password."); setLoading(false); return; }
        localStorage.setItem("fire_user", JSON.stringify(user));
        onLogin(user);

      } else {
        if (!form.name || !form.email || !form.password) {
          setError("All fields are required."); setLoading(false); return;
        }
        if (users.find(u => u.email === form.email)) {
          setError("Email is already registered."); setLoading(false); return;
        }
        const user = { id: Date.now(), name: form.name, email: form.email, password: form.password, role: "user" };
        saveUsers([...users, user]);
        localStorage.setItem("fire_user", JSON.stringify(user));
        onLogin(user);
      }
      setLoading(false);
    }, 400);
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-logo">
          <div className="auth-logo-icon">&#128293;</div>
          <div>
            <h1>FireGuard IoT</h1>
            <p>Fire Detection &amp; Monitoring System</p>
          </div>
        </div>

        <h2>{tab === "login" ? "Sign in" : "Create account"}</h2>
        <p>{tab === "login" ? "Enter your credentials to access the dashboard." : "Register to start monitoring."}</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={submit}>
          {tab === "register" && (
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="John Smith" value={form.name} onChange={set("name")} required />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="you@example.com" value={form.email} onChange={set("email")} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="input-wrap">
              <input
                type={showPwd ? "text" : "password"}
                placeholder="••••••••"
                value={form.password}
                onChange={set("password")}
                required
              />
              <button type="button" className="eye-btn" onClick={() => setShowPwd(v => !v)} tabIndex={-1}>
                {showPwd ? "🙈" : "👁"}
              </button>
            </div>
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Please wait…" : tab === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        {tab === "login" && (
          <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 14, textAlign: "center" }}>
            Demo: <strong>admin@fire.iot</strong> / <strong>admin123</strong>
          </p>
        )}

        <div className="auth-switch">
          {tab === "login" ? "Don't have an account?" : "Already have an account?"}
          <button onClick={() => { setTab(tab === "login" ? "register" : "login"); setError(""); }}>
            {tab === "login" ? "Register" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Fire analysis helpers ─────────────────────────────────────────────────────
function getIntensity(temp, smoke) {
  const score = (temp / 120) * 60 + (smoke / 1000) * 40;
  if (score >= 75) return { label: "Critical",  color: "#7f1d1d", bg: "#fef2f2", darkBg: "rgba(239,68,68,0.15)",  bar: 100 };
  if (score >= 50) return { label: "High",      color: "#dc2626", bg: "#fef2f2", darkBg: "rgba(239,68,68,0.12)",  bar: 75  };
  if (score >= 25) return { label: "Moderate",  color: "#d97706", bg: "#fffbeb", darkBg: "rgba(245,158,11,0.12)", bar: 50  };
  return             { label: "Low",        color: "#16a34a", bg: "#f0fdf4", darkBg: "rgba(34,197,94,0.1)",   bar: 25  };
}

function getSpread(temp, smoke, humidity) {
  // Spread radius estimate in meters based on sensor values
  const base = ((temp - 30) / 70) * 15 + (smoke / 1000) * 10 + ((100 - humidity) / 100) * 5;
  const radius = Math.max(1, Math.round(base));
  if (radius >= 20) return { text: `~${radius} m radius — Multiple rooms affected`, risk: "Evacuate immediately" };
  if (radius >= 10) return { text: `~${radius} m radius — Adjacent rooms at risk`,   risk: "Evacuate the floor" };
  if (radius >= 5)  return { text: `~${radius} m radius — Contained to one room`,    risk: "Isolate and suppress" };
  return               { text: `~${radius} m radius — Early stage, localised`,    risk: "Suppress immediately" };
}

// ── Email sender (auto, no modal input needed) ────────────────────────────────
async function sendFireEmail(user, sensorData) {
  const toEmail = user.alertEmail || "";
  if (W3F_KEY === "YOUR_WEB3FORMS_ACCESS_KEY") return { ok: false, reason: "no_key" };
  if (!toEmail) return { ok: false, reason: "no_alert_email" };
  const intensity = getIntensity(sensorData.temperature, sensorData.smoke);
  const spread    = getSpread(sensorData.temperature, sensorData.smoke, sensorData.humidity);
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_key: W3F_KEY,
        subject:    `FIRE ALERT — ${intensity.label} Intensity Detected at Your Property`,
        from_name:  "FireGuard IoT System",
        message: [
          `Dear ${user.name},`,
          "",
          "EMERGENCY: A fire has been detected at your monitored property.",
          "",
          "--- FIRE REPORT ---",
          `Alert Time   : ${new Date().toLocaleString()}`,
          `Intensity    : ${intensity.label}`,
          `Spread       : ${spread.text}`,
          `Action       : ${spread.risk}`,
          "",
          "--- SENSOR READINGS ---",
          `Temperature  : ${sensorData.temperature} C  (Safe limit: 60 C)`,
          `Smoke Level  : ${sensorData.smoke} ppm  (Safe limit: 300 ppm)`,
          `Humidity     : ${sensorData.humidity} %`,
          `Pump Status  : Active (auto-activated)`,
          "",
          "Please take immediate action and contact emergency services if needed.",
          "-- FireGuard IoT Monitoring System",
        ].join("\n"),
      }),
    });
    const data = await res.json();
    return { ok: data.success, reason: data.message };
  } catch {
    return { ok: false, reason: "network" };
  }
}

// ── Fire Report Modal (auto-shown on fire, email sent automatically) ───────────
function FireReportModal({ sensorData, user, onClose }) {
  const [emailStatus, setEmailStatus] = useState("sending"); // sending | sent | failed | no_key
  const intensity = getIntensity(sensorData.temperature, sensorData.smoke);
  const spread    = getSpread(sensorData.temperature, sensorData.smoke, sensorData.humidity);
  const theme     = document.documentElement.getAttribute("data-theme");

  useEffect(() => {
    sendFireEmail(user, sensorData).then(result => {
      if (result.reason === "no_key")          setEmailStatus("no_key");
      else if (result.reason === "no_alert_email") setEmailStatus("no_alert_email");
      else setEmailStatus(result.ok ? "sent" : "failed");
    });
  }, []);

  const barColor = intensity.label === "Critical" ? "#dc2626"
    : intensity.label === "High"     ? "#f97316"
    : intensity.label === "Moderate" ? "#d97706" : "#16a34a";

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box fire-report-modal" onClick={e => e.stopPropagation()}>

        <div className="modal-header">
          <div className="fire-report-title">
            <span className="fire-report-icon">&#128293;</span>
            <div>
              <h3>Fire Alert Report</h3>
              <span className="fire-report-time">{new Date().toLocaleString()}</span>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>&#10005;</button>
        </div>

        {/* Intensity */}
        <div className="intensity-block" style={{ background: theme === "dark" ? intensity.darkBg : intensity.bg }}>
          <div className="intensity-row">
            <span className="intensity-label">Fire Intensity</span>
            <span className="intensity-badge" style={{ background: barColor, color: "#fff" }}>
              {intensity.label}
            </span>
          </div>
          <div className="intensity-bar-track">
            <div className="intensity-bar-fill" style={{ width: `${intensity.bar}%`, background: barColor }} />
          </div>
        </div>

        {/* Sensor readings */}
        <div className="report-readings">
          <div className="reading-item">
            <span className="reading-icon">&#127777;</span>
            <div>
              <span className="reading-label">Temperature</span>
              <span className="reading-value" style={{ color: barColor }}>{sensorData.temperature} °C</span>
            </div>
          </div>
          <div className="reading-item">
            <span className="reading-icon">&#128168;</span>
            <div>
              <span className="reading-label">Smoke Level</span>
              <span className="reading-value" style={{ color: barColor }}>{sensorData.smoke} ppm</span>
            </div>
          </div>
          <div className="reading-item">
            <span className="reading-icon">&#128167;</span>
            <div>
              <span className="reading-label">Humidity</span>
              <span className="reading-value">{sensorData.humidity} %</span>
            </div>
          </div>
          <div className="reading-item">
            <span className="reading-icon">&#128161;</span>
            <div>
              <span className="reading-label">Pump</span>
              <span className="reading-value" style={{ color: "#2563eb" }}>Active</span>
            </div>
          </div>
        </div>

        {/* Spread estimate */}
        <div className="spread-block">
          <div className="spread-row">
            <span className="spread-title">Estimated Spread</span>
            <span className="spread-text">{spread.text}</span>
          </div>
          <div className="spread-action">
            <span className="spread-action-label">Recommended Action:</span>
            <span className="spread-action-value" style={{ color: barColor }}>{spread.risk}</span>
          </div>
        </div>

        {/* Email status */}
        <div className={`email-status email-status-${emailStatus === "no_alert_email" ? "no_key" : emailStatus}`}>
          {emailStatus === "sending"        && <><span className="email-spinner" />Sending alert to <strong>{user.alertEmail}</strong>…</>}
          {emailStatus === "sent"           && <><span className="email-check">&#10003;</span>Alert emailed to <strong>{user.alertEmail}</strong></>}
          {emailStatus === "failed"         && <><span className="email-x">&#10005;</span>Email failed — check your internet connection</>}
          {emailStatus === "no_alert_email" && (
            <div className="no-key-msg">
              <span>&#9888;</span>
              <span>No alert email set. Go to <strong>Alert Settings</strong> in the dashboard to add your real email address.</span>
            </div>
          )}
          {emailStatus === "no_key" && (
            <div className="no-key-msg">
              <span>&#9888;</span>
              <span>Web3Forms key missing in <code>App.jsx</code> line&nbsp;15.</span>
              <a href="https://web3forms.com" target="_blank" rel="noreferrer">Get free key</a>
            </div>
          )}
        </div>

        <button className="btn-primary" style={{ marginTop: 4 }} onClick={onClose}>Acknowledge &amp; Close</button>
      </div>
    </div>
  );
}

// ── Home Map ─────────────────────────────────────────────────────────────────
const ROOMS = [
  { id: "living",   name: "Living Room", icon: "L", area: "living",  neighbors: ["kitchen", "hallway", "bedroom1"] },
  { id: "kitchen",  name: "Kitchen",     icon: "K", area: "kitchen", neighbors: ["living", "hallway"] },
  { id: "bedroom1", name: "Bedroom 1",   icon: "B1",area: "bed1",    neighbors: ["living", "hallway", "bedroom2"] },
  { id: "bedroom2", name: "Bedroom 2",   icon: "B2",area: "bed2",    neighbors: ["bedroom1", "hallway", "bathroom"] },
  { id: "bathroom", name: "Bathroom",    icon: "WC",area: "bath",    neighbors: ["bedroom2", "hallway"] },
  { id: "hallway",  name: "Hallway",     icon: "H", area: "hallway", neighbors: ["living", "kitchen", "bedroom1", "bedroom2", "bathroom"] },
];

// ── Room base temperatures (each room has its own realistic baseline) ─────────
const ROOM_BASE = {
  living:   { temp: 26, humidity: 55, smoke: 35 },  // cooler, ventilated
  kitchen:  { temp: 30, humidity: 48, smoke: 55 },  // warmer, cooking smells
  bedroom1: { temp: 24, humidity: 60, smoke: 28 },  // coolest, AC
  bedroom2: { temp: 25, humidity: 58, smoke: 30 },  // slightly warmer
  bathroom: { temp: 28, humidity: 75, smoke: 22 },  // humid
  hallway:  { temp: 27, humidity: 52, smoke: 32 },  // corridor
};

// Per-room drift refs (independent random walk per room)
const ROOM_SIM = Object.fromEntries(
  Object.entries(ROOM_BASE).map(([id, b]) => [id, { temp: b.temp, humidity: b.humidity, smoke: b.smoke }])
);

function initRooms() {
  return Object.fromEntries(
    ROOMS.map(r => [r.id, {
      temperature: ROOM_BASE[r.id].temp,
      humidity:    ROOM_BASE[r.id].humidity,
      smoke:       ROOM_BASE[r.id].smoke,
      spread: 0, onFire: false,
    }])
  );
}

// ── Fire scenarios ────────────────────────────────────────────────────────────
const SCENARIOS = [
  {
    id: "kitchen",
    label: "Kitchen Fire",
    desc: "Gas stove ignition — fast spread, high smoke",
    origin: "kitchen",
    originData: { temperature: 96, smoke: 860, humidity: 15, spread: 100, onFire: true },
    spreadOrder: [
      { id: "living",   delay: 2500, temp: 72, smoke: 580, humidity: 22, spread: 82 },
      { id: "hallway",  delay: 5000, temp: 58, smoke: 420, humidity: 28, spread: 65 },
      { id: "bedroom1", delay: 8000, temp: 44, smoke: 260, humidity: 35, spread: 42 },
      { id: "bedroom2", delay: 11000,temp: 36, smoke: 160, humidity: 42, spread: 28 },
      { id: "bathroom", delay: 14000,temp: 31, smoke: 90,  humidity: 55, spread: 14 },
    ],
  },
  {
    id: "bedroom",
    label: "Bedroom Fire",
    desc: "Electrical fault in Bedroom 1 — slow spread, moderate smoke",
    origin: "bedroom1",
    originData: { temperature: 88, smoke: 640, humidity: 20, spread: 100, onFire: true },
    spreadOrder: [
      { id: "bedroom2", delay: 3000, temp: 66, smoke: 480, humidity: 25, spread: 78 },
      { id: "hallway",  delay: 6000, temp: 50, smoke: 320, humidity: 32, spread: 58 },
      { id: "bathroom", delay: 9000, temp: 38, smoke: 180, humidity: 48, spread: 36 },
      { id: "living",   delay: 12000,temp: 34, smoke: 120, humidity: 44, spread: 22 },
      { id: "kitchen",  delay: 15000,temp: 30, smoke: 70,  humidity: 50, spread: 10 },
    ],
  },
  {
    id: "electrical",
    label: "Electrical Short",
    desc: "Hallway wiring fault — spreads to all rooms simultaneously",
    origin: "hallway",
    originData: { temperature: 78, smoke: 520, humidity: 24, spread: 100, onFire: true },
    spreadOrder: [
      { id: "living",   delay: 2000, temp: 55, smoke: 380, humidity: 30, spread: 68 },
      { id: "kitchen",  delay: 2000, temp: 52, smoke: 360, humidity: 32, spread: 64 },
      { id: "bedroom1", delay: 4000, temp: 46, smoke: 280, humidity: 36, spread: 52 },
      { id: "bedroom2", delay: 4000, temp: 44, smoke: 260, humidity: 38, spread: 48 },
      { id: "bathroom", delay: 6000, temp: 38, smoke: 180, humidity: 50, spread: 34 },
    ],
  },
];

function getRoomColor(room) {
  if (room.onFire)        return { bg: "rgba(220,38,38,0.12)",  border: "#dc2626", text: "#dc2626" };
  if (room.spread > 60)   return { bg: "rgba(249,115,22,0.12)", border: "#f97316", text: "#f97316" };
  if (room.spread > 30)   return { bg: "rgba(245,158,11,0.10)", border: "#d97706", text: "#d97706" };
  if (room.spread > 0)    return { bg: "rgba(234,179,8,0.08)",  border: "#ca8a04", text: "#ca8a04" };
  return                         { bg: "transparent",           border: "var(--border)", text: "var(--success)", safe: true };
}

function HomeMap({ rooms, selectedRoom, onSelect }) {
  const affectedCount = Object.values(rooms).filter(r => r.spread > 0 || r.onFire).length;
  const onFireCount   = Object.values(rooms).filter(r => r.onFire).length;

  return (
    <div className="home-map-wrap">
      <div className="home-map-header">
        <div className="home-map-title">
          <h2>Home Fire Map</h2>
          <p>Click any room to view sensor details</p>
        </div>
        <div className="home-map-controls">
          {affectedCount > 0 && (
            <div className="map-alert-chip">
              <span className="map-alert-dot" />
              {onFireCount} room{onFireCount !== 1 ? "s" : ""} on fire &middot; {affectedCount} affected
            </div>
          )}
          <select className="room-dropdown" value={selectedRoom} onChange={e => onSelect(e.target.value)}>
            <option value="">Select a room</option>
            {ROOMS.map(r => {
              const rd = rooms[r.id];
              return (
                <option key={r.id} value={r.id}>
                  {r.name} &mdash; {rd.temperature}&deg;C{rd.onFire ? " (ON FIRE)" : rd.spread > 0 ? " (Smoke)" : " (Safe)"}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      <div className="home-map-grid">
        {ROOMS.map(r => {
          const rd    = rooms[r.id];
          const color = getRoomColor(rd);
          const sel   = selectedRoom === r.id;
          const statusLabel = rd.onFire ? "On Fire" : rd.spread > 60 ? "Critical" : rd.spread > 30 ? "Smoke" : rd.spread > 0 ? "Warning" : "Safe";
          return (
            <div
              key={r.id}
              className={`room-tile room-${r.area}${sel ? " room-selected" : ""}${rd.onFire ? " room-on-fire" : ""}`}
              style={{
                background: color.bg,
                borderColor: sel ? "var(--accent)" : color.border,
              }}
              onClick={() => onSelect(sel ? "" : r.id)}
            >
              <div className="room-tile-top">
                <span className="room-abbr" style={{
                  color: color.safe ? "var(--success)" : color.border,
                  borderColor: color.safe ? "var(--success)" : color.border
                }}>{r.icon}</span>
                <span className={`room-status-dot status-${rd.onFire ? "fire" : rd.spread > 0 ? "warn" : "safe"}`} />
              </div>
              <div className="room-tile-body">
                <div className="room-name">{r.name}</div>
                <div className="room-temp" style={{ color: color.safe ? "var(--text)" : color.border }}>{rd.temperature}&deg;C</div>
              </div>
              <div className="room-tile-footer">
                {rd.spread > 0 && (
                  <div className="room-spread-bar">
                    <div className="room-spread-fill" style={{ width: `${rd.spread}%`, background: color.border }} />
                  </div>
                )}
                <span className="room-status-label" style={{ color: rd.spread > 0 || rd.onFire ? color.border : "var(--success)" }}>
                  {statusLabel}
                </span>
              </div>
              {rd.onFire && <div className="room-fire-badge">FIRE</div>}
            </div>
          );
        })}
      </div>

      {selectedRoom && (() => {
        const r     = ROOMS.find(x => x.id === selectedRoom);
        const rd    = rooms[selectedRoom];
        const color = getRoomColor(rd);
        return (
          <div className="room-detail" style={{ borderColor: color.border }}>
            <div className="room-detail-header" style={{ borderBottomColor: "var(--border)" }}>
              <div className="room-detail-name">
                <span className="room-detail-abbr" style={{ background: color.border + "22", color: color.border }}>{r.icon}</span>
                <div>
                  <strong>{r.name}</strong>
                  <span className="room-detail-sub">
                    {rd.onFire ? "Active fire — immediate action required" :
                     rd.spread > 0 ? `Smoke spreading — ${rd.spread}% intensity` :
                     "All sensors normal"}
                  </span>
                </div>
              </div>
              <span className="room-detail-badge" style={{ background: color.border + "22", color: color.border, border: `1px solid ${color.border}` }}>
                {rd.onFire ? "On Fire" : rd.spread > 0 ? "Affected" : "Safe"}
              </span>
            </div>
            <div className="room-detail-grid">
              <div className="room-stat">
                <span className="room-stat-label">Temperature</span>
                <span className="room-stat-value" style={{ color: rd.temperature > 60 ? "var(--danger)" : "var(--text)" }}>{rd.temperature}<small>&deg;C</small></span>
                <span className="room-stat-bar"><span style={{ width: `${Math.min(100, (rd.temperature / 100) * 100)}%`, background: rd.temperature > 60 ? "var(--danger)" : "var(--accent)" }} /></span>
              </div>
              <div className="room-stat">
                <span className="room-stat-label">Smoke Level</span>
                <span className="room-stat-value" style={{ color: rd.smoke > 300 ? "var(--warning)" : "var(--text)" }}>{rd.smoke}<small>ppm</small></span>
                <span className="room-stat-bar"><span style={{ width: `${Math.min(100, (rd.smoke / 1000) * 100)}%`, background: rd.smoke > 300 ? "var(--warning)" : "var(--accent)" }} /></span>
              </div>
              <div className="room-stat">
                <span className="room-stat-label">Humidity</span>
                <span className="room-stat-value">{rd.humidity}<small>%</small></span>
                <span className="room-stat-bar"><span style={{ width: `${rd.humidity}%`, background: "var(--accent)" }} /></span>
              </div>
              <div className="room-stat">
                <span className="room-stat-label">Fire Spread</span>
                <span className="room-stat-value" style={{ color: color.border }}>{rd.spread}<small>%</small></span>
                <span className="room-stat-bar"><span style={{ width: `${rd.spread}%`, background: color.border }} /></span>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ── Water Tank Widget ───────────────────────────────────────────────────────────────
function WaterTank({ level, pumpActive }) {
  const color  = level > 50 ? "#2563eb" : level > 25 ? "#d97706" : "#dc2626";
  const bgFill = level > 50 ? "rgba(37,99,235,0.15)"  : level > 25 ? "rgba(217,119,6,0.12)" : "rgba(220,38,38,0.12)";
  const label  = level > 50 ? "Sufficient" : level > 25 ? "Low — monitor" : "Critical — refill needed";
  const cardCls = level <= 25 ? "danger-card" : level <= 50 ? "warning-card" : "";

  return (
    <div className={`card tank-card ${cardCls}`}>
      <div className="card-label">Water Tank</div>
      <div className="tank-body">
        <div className="tank-visual">
          <div className="tank-shell">
            <div
              className="tank-fill"
              style={{ height: `${level}%`, background: color, opacity: 0.25 }}
            />
            <div className="tank-level-line" style={{ bottom: `${level}%`, borderColor: color }} />
            <div className="tank-pct" style={{ color }}>{Math.round(level)}%</div>
            {pumpActive && <div className="tank-pump-indicator">Draining</div>}
          </div>
          <div className="tank-ticks">
            {[100,75,50,25,0].map(t => (
              <span key={t} className="tank-tick" style={{ bottom: `${t}%` }}>{t}%</span>
            ))}
          </div>
        </div>
        <div className="tank-info">
          <div className="tank-stat">
            <span>Level</span>
            <strong style={{ color }}>{Math.round(level)}%</strong>
          </div>
          <div className="tank-stat">
            <span>Pump</span>
            <strong style={{ color: pumpActive ? "#2563eb" : "var(--muted)" }}>
              {pumpActive ? "Active" : "Standby"}
            </strong>
          </div>
          <div className="tank-stat">
            <span>Status</span>
            <strong style={{ color }}>{label}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, unit, icon, sub, className = "" }) {
  return (
    <div className={`card ${className}`}>
      <span className="card-icon">{icon}</span>
      <div className="card-label">{label}</div>
      <div className="card-value">
        {value ?? "--"}<span className="card-unit">{unit}</span>
      </div>
      <div className="card-sub">{sub}</div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ user, onLogout }) {
  const [data, setData]       = useState(INITIAL_STATE);
  const [history, setHistory] = useState(
    SAMPLE_LOGS.slice(0, 10).reverse().map(l => ({ temp: l.temperature, time: new Date(l.time).toLocaleTimeString() }))
  );
  const [mode, setMode]         = useState("simulation");
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [theme, setTheme]       = useState(() => localStorage.getItem("fire_theme") || "light");
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showLogs, setShowLogs]             = useState(false);
  const [rooms, setRooms]                   = useState(initRooms);
  const [selectedRoom, setSelectedRoom]     = useState("");
  const [scenario, setScenario]             = useState(SCENARIOS[0].id);
  const [waterLevel, setWaterLevel]         = useState(85);
  const waterRef = useRef(85);
  const spreadRef    = useRef(null);
  const suppressRef  = useRef(null);  // pump suppression interval
  const roomSimRef = useRef(Object.fromEntries(
    Object.entries(ROOM_BASE).map(([id, b]) => [id, { temp: b.temp, humidity: b.humidity, smoke: b.smoke }])
  ));
  const fireActiveRef = useRef(false);
  const [alertEmail, setAlertEmail]           = useState(() => {
    // Always read fresh from storage so new default is picked up
    const fresh = getUsers().find(u => u.id === user.id);
    return fresh?.alertEmail || user.alertEmail || "";
  });
  const [alertEmailSaved, setAlertEmailSaved] = useState(false);
  const prevFire = useRef(false);
  const simRef   = useRef({ temp: 31.4, humidity: 57, smoke: 52 });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("fire_theme", theme);
  }, [theme]);

  // Simulation tick — updates global sensors + per-room temperatures independently
  useEffect(() => {
    const id = setInterval(() => {
      if (mode !== "simulation") return;

      // Global sensor drift
      setData(prev => {
        if (prev.fire) return prev;
        const s = simRef.current;
        s.temp     = Math.min(45, Math.max(24, s.temp     + (Math.random() - 0.48) * 1.2));
        s.humidity = Math.min(80, Math.max(30, s.humidity + (Math.random() - 0.52) * 1.5));
        s.smoke    = Math.min(120, Math.max(20, s.smoke   + (Math.random() - 0.5)  * 5));
        const temperature = Math.round(s.temp * 10) / 10;
        const humidity    = Math.round(s.humidity);
        const smoke       = Math.round(s.smoke);
        const entry = { time: new Date(), temperature, humidity, smoke, fire: false, pump: false };
        return { ...prev, temperature, humidity, smoke, logs: [entry, ...prev.logs].slice(0, 30) };
      });

      // Per-room independent drift (only when no fire active)
      if (!fireActiveRef.current) {
        setRooms(prev => {
          const next = { ...prev };
          ROOMS.forEach(r => {
            const s  = roomSimRef.current[r.id];
            const b  = ROOM_BASE[r.id];
            // Drift slowly back toward base + small noise
            s.temp     = Math.min(b.temp + 6, Math.max(b.temp - 3, s.temp     + (Math.random() - 0.5) * 0.8));
            s.humidity = Math.min(b.humidity + 8, Math.max(b.humidity - 8, s.humidity + (Math.random() - 0.5) * 1.2));
            s.smoke    = Math.min(b.smoke + 20, Math.max(b.smoke - 10, s.smoke + (Math.random() - 0.5) * 3));
            next[r.id] = {
              ...prev[r.id],
              temperature: Math.round(s.temp * 10) / 10,
              humidity:    Math.round(s.humidity),
              smoke:       Math.round(s.smoke),
            };
          });
          return next;
        });
      }

      // Water level: drain when pump active, slow refill when safe
      setData(prev => {
        const drain  = prev.pump ? 3.5 : 0;
        const refill = (!prev.pump && !prev.fire) ? 0.4 : 0;
        const newLevel = Math.round(Math.min(100, Math.max(0, waterRef.current - drain + refill)) * 10) / 10;
        waterRef.current = newLevel;
        setWaterLevel(newLevel);
        return prev;
      });

      setHistory(h => {
        const s = simRef.current;
        return [...h.slice(-19), { temp: Math.round(s.temp * 10) / 10, time: new Date().toLocaleTimeString() }];
      });
      setLastUpdate(new Date());
    }, 3000);
    return () => clearInterval(id);
  }, [mode]);

  // Fire alert
  useEffect(() => {
    if (data.fire && !prevFire.current) {
      toast.error("Fire detected! Suppression pump activated.", { autoClose: 6000 });
    }
    if (!data.fire && prevFire.current) {
      toast.success("System cleared. All sensors normal.", { autoClose: 3000 });
    }
    prevFire.current = data.fire;
  }, [data.fire]);

  const saveAlertEmail = (e) => {
    e.preventDefault();
    const updated = { ...user, alertEmail };
    const users   = getUsers();
    saveUsers(users.map(u => u.id === user.id ? updated : u));
    saveCurrentUser(updated);
    setAlertEmailSaved(true);
    setTimeout(() => setAlertEmailSaved(false), 2500);
    toast.success("Alert email saved!", { autoClose: 2000 });
  };

  const simulateFire = () => {
    const sc = SCENARIOS.find(s => s.id === scenario);
    const originTemp = sc.originData.temperature;

    // Push spike into chart history immediately — rise from current to peak
    const t = new Date();
    setHistory(h => [
      ...h,
      { temp: Math.round(originTemp * 0.4), time: new Date(t.getTime() - 6000).toLocaleTimeString() },
      { temp: Math.round(originTemp * 0.7), time: new Date(t.getTime() - 3000).toLocaleTimeString() },
      { temp: originTemp,                   time: t.toLocaleTimeString() },
    ]);

    const entry = { time: new Date(), temperature: originTemp, humidity: sc.originData.humidity, smoke: sc.originData.smoke, fire: true, pump: true };
    setData(prev => ({ ...prev, ...entry, logs: [entry, ...prev.logs].slice(0, 30) }));
    setLastUpdate(new Date());
    fireActiveRef.current = true;
    simRef.current.temp = originTemp;

    toast.error(`${sc.label} — ${sc.desc}`, { autoClose: 5000 });
    setShowEmailModal(true);

    // Set origin room on fire immediately
    setRooms(prev => ({ ...prev, [sc.origin]: { ...sc.originData } }));

    // Clear existing timers
    if (spreadRef.current)   spreadRef.current.forEach(t => clearTimeout(t));
    if (suppressRef.current) clearInterval(suppressRef.current);

    // Schedule fire spread to each room
    spreadRef.current = sc.spreadOrder.map(({ id, delay, temp, smoke, humidity, spread }) =>
      setTimeout(() => {
        setRooms(prev => ({
          ...prev,
          [id]: { temperature: temp, smoke, humidity, spread, onFire: temp > 60 },
        }));
      }, delay)
    );

    // After 8s pump starts suppressing — cool origin room + reduce spread in all rooms
    setTimeout(() => {
      toast.info("Pump active — suppressing fire. Temperatures dropping.", { autoClose: 4000 });
      let coolStep = 0;
      suppressRef.current = setInterval(() => {
        coolStep++;
        const coolRate = 6 + coolStep * 2;   // accelerating cooling
        const smokeRate = 50 + coolStep * 15;

        // Cool global sensor
        setData(prev => {
          if (!prev.fire) { clearInterval(suppressRef.current); return prev; }
          const newTemp  = Math.max(28, Math.round((prev.temperature - coolRate) * 10) / 10);
          const newSmoke = Math.max(40, prev.smoke - smokeRate);
          const newHum   = Math.min(80, prev.humidity + 4);
          const autoOff  = newTemp <= 35 && newSmoke <= 80;
          const entry    = { time: new Date(), temperature: newTemp, humidity: newHum, smoke: newSmoke, fire: !autoOff, pump: !autoOff };

          // Push cooling curve into chart
          setHistory(h => [...h.slice(-19), { temp: newTemp, time: new Date().toLocaleTimeString() }]);
          setLastUpdate(new Date());
          simRef.current.temp = newTemp;

          if (autoOff) {
            clearInterval(suppressRef.current);
            fireActiveRef.current = false;
            toast.success("Fire suppressed! All areas returning to normal.", { autoClose: 4000 });
            setRooms(initRooms());
            ROOMS.forEach(r => { roomSimRef.current[r.id] = { ...ROOM_BASE[r.id] }; });
          }

          return { ...prev, ...entry, logs: [entry, ...prev.logs].slice(0, 30) };
        });

        // Cool each room proportionally
        setRooms(prev => {
          const next = { ...prev };
          ROOMS.forEach(r => {
            const rd = prev[r.id];
            if (!rd.onFire && rd.spread === 0) return;
            const newTemp   = Math.max(ROOM_BASE[r.id].temp, rd.temperature - (rd.onFire ? coolRate : coolRate * 0.5));
            const newSmoke  = Math.max(ROOM_BASE[r.id].smoke, rd.smoke - (rd.onFire ? smokeRate : smokeRate * 0.4));
            const newSpread = Math.max(0, rd.spread - (rd.onFire ? 12 : 8));
            const stillFire = newTemp > 55;
            next[r.id] = { ...rd, temperature: Math.round(newTemp * 10) / 10, smoke: Math.round(newSmoke), spread: newSpread, onFire: stillFire };
          });
          return next;
        });
      }, 3000);
    }, 8000);
  };

  const clearSystem = () => {
    const entry = { time: new Date(), temperature: 29, humidity: 57, smoke: 38, fire: false, pump: false };
    simRef.current = { temp: 29, humidity: 57, smoke: 38 };
    setData(prev => ({ ...prev, ...entry, logs: [entry, ...prev.logs].slice(0, 30) }));
    setHistory(h => [...h.slice(-19), { temp: 29, time: new Date().toLocaleTimeString() }]);
    setLastUpdate(new Date());
    fireActiveRef.current = false;
    toast.success("System reset. All rooms returning to normal.", { autoClose: 3000 });
    if (spreadRef.current)   spreadRef.current.forEach(t => clearTimeout(t));
    if (suppressRef.current)  clearInterval(suppressRef.current);
    waterRef.current = 85;
    setWaterLevel(85);
    // Reset room sim refs to base
    ROOMS.forEach(r => {
      roomSimRef.current[r.id] = { ...ROOM_BASE[r.id] };
    });
    setRooms(initRooms());
  };

  const tempHistory = history.map(h => h.temp);
  const maxTemp = tempHistory.length ? Math.max(...tempHistory) : "--";
  const minTemp = tempHistory.length ? Math.min(...tempHistory) : "--";

  const chartData = {
    labels: history.map(h => h.time),
    datasets: [{
      label: "Temperature (°C)",
      data: tempHistory,
      borderColor: data.fire ? "#dc2626" : "#2563eb",
      backgroundColor: data.fire ? "rgba(220,38,38,0.06)" : "rgba(37,99,235,0.06)",
      borderWidth: 2,
      pointRadius: 3,
      pointBackgroundColor: data.fire ? "#dc2626" : "#2563eb",
      tension: 0.4,
      fill: true,
    }],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      tooltip: {
        backgroundColor: theme === "dark" ? "#1c2333" : "#fff",
        borderColor: theme === "dark" ? "#2d3748" : "#e2e6ea",
        borderWidth: 1,
        titleColor: "#94a3b8",
        bodyColor: theme === "dark" ? "#f1f5f9" : "#1a202c",
        padding: 10,
        callbacks: { label: (ctx) => ` ${ctx.parsed.y} °C` },
      },
      legend: { display: false },
    },
    scales: {
      x: { ticks: { color: "#94a3b8", font: { size: 10 } }, grid: { color: theme === "dark" ? "#2d3748" : "#e2e6ea" } },
      y: { ticks: { color: "#94a3b8", font: { size: 10 } }, grid: { color: theme === "dark" ? "#2d3748" : "#e2e6ea" } },
    },
  };

  const logs = data.logs ?? [];

  return (
    <>
      <ToastContainer position="top-right" theme={theme === "dark" ? "dark" : "light"} />
      {showEmailModal && (
        <FireReportModal
          sensorData={{ temperature: data.temperature, humidity: data.humidity, smoke: data.smoke }}
          user={user}
          onClose={() => setShowEmailModal(false)}
        />
      )}
      <div className="dashboard">

        {/* Header */}
        <header className="header">
          <div className="header-left">
            <div className="logo-icon">&#128293;</div>
            <div>
              <h1>FireGuard IoT Dashboard</h1>
              <p>Real-time fire detection &amp; suppression monitoring</p>
            </div>
          </div>
          <div className="header-right">
            <div className="status-badge online">
              <span className="dot" /> Live
            </div>
            <span className="last-update">Updated {lastUpdate.toLocaleTimeString()}</span>
            <div className="user-chip">
              <span>&#128100;</span>
              <strong>{user.name}</strong>
              <span style={{ color: "var(--muted)", fontSize: 11 }}>({user.role})</span>
            </div>
            <button className="icon-btn" title="Toggle theme" onClick={() => setTheme(t => t === "dark" ? "light" : "dark")}>
              {theme === "dark" ? "☀" : "☾"}
            </button>
            <button className="icon-btn" title="Sign out" onClick={onLogout} style={{ color: "var(--danger)" }}>
              &#10005;
            </button>
          </div>
        </header>

        {/* Fire Alert Banner */}
        {data.fire && (
          <div className="fire-banner">
            <span className="banner-icon">&#9888;</span>
            <div className="banner-text">
              <h3>FIRE DETECTED — EMERGENCY ACTIVE</h3>
              <p>Suppression pump has been activated automatically</p>
            </div>
            <span className="banner-time">{new Date().toLocaleTimeString()}</span>
          </div>
        )}

        {/* Sensor Cards */}
        <div className="grid grid-5">
          <StatCard
            label="Temperature"
            value={data.temperature}
            unit="°C"
            icon="🌡️"
            sub={data.temperature > 60 ? "High — above threshold" : data.temperature > 40 ? "Elevated — monitor closely" : "Within normal range"}
            className={data.temperature > 60 ? "danger-card" : data.temperature > 40 ? "warning-card" : ""}
          />
          <StatCard
            label="Humidity"
            value={data.humidity}
            unit="%"
            icon="💧"
            sub={data.humidity < 25 ? "Low — dry conditions" : data.humidity > 70 ? "High — damp conditions" : "Relative humidity normal"}
            className={data.humidity < 25 ? "warning-card" : ""}
          />
          <StatCard
            label="Smoke Level"
            value={data.smoke}
            unit="ppm"
            icon="💨"
            sub={data.smoke > 300 ? "Elevated — smoke detected" : data.smoke > 100 ? "Slightly elevated" : "Air quality normal"}
            className={data.smoke > 300 ? "danger-card" : data.smoke > 100 ? "warning-card" : ""}
          />
          <div className={`card ${data.fire ? "danger-card" : "success-card"}`}>
            <div className="card-label">System Status</div>
            <div className={`status-value ${data.fire ? "fire" : "safe"}`}>
              {data.fire ? "Fire Detected" : "All Clear"}
            </div>
            <div className="card-sub" style={{ marginTop: 8 }}>
              Pump:&nbsp;
              <span className={`status-value ${data.pump ? "pump-on" : ""}`} style={{ fontSize: 14, display: "inline-flex" }}>
                {data.pump ? "Active" : "Standby"}
              </span>
            </div>
          </div>
          <WaterTank level={waterLevel} pumpActive={data.pump} />
        </div>

        {/* Home Map */}
        <HomeMap
          rooms={rooms}
          selectedRoom={selectedRoom}
          onSelect={setSelectedRoom}
          fireActive={data.fire}
        />

        {/* Chart + Controls */}
        <div className="grid-bottom">
          <div className="chart-card">
            <div className="chart-header">
              <h2>Temperature History</h2>
              <div className="chart-stats">
                <div className="chart-stat">
                  <span>Max</span>
                  <strong style={{ color: "var(--danger)" }}>{maxTemp}°C</strong>
                </div>
                <div className="chart-stat">
                  <span>Min</span>
                  <strong style={{ color: "var(--accent)" }}>{minTemp}°C</strong>
                </div>
                <div className="chart-stat">
                  <span>Now</span>
                  <strong>{data.temperature}°C</strong>
                </div>
              </div>
            </div>
            <Line data={chartData} options={chartOptions} />
          </div>

          <div className="controls-card">
            <h2>Controls</h2>
            <div className="controls-grid">
              <button className={`btn ${mode === "simulation" ? "btn-active" : ""}`} onClick={() => { setMode("simulation"); toast.info("Switched to Simulation mode", { autoClose: 2000 }); }}>
                Simulation Mode
              </button>
              <button className={`btn ${mode === "hardware" ? "btn-active" : ""}`} onClick={() => { setMode("hardware"); toast.info("Switched to Hardware mode", { autoClose: 2000 }); }}>
                Hardware Mode
              </button>
              <div className="scenario-wrap">
                <label className="scenario-label">Fire Scenario</label>
                <select
                  className="scenario-select"
                  value={scenario}
                  onChange={e => setScenario(e.target.value)}
                  disabled={data.fire}
                >
                  {SCENARIOS.map(s => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
                <p className="scenario-desc">
                  {SCENARIOS.find(s => s.id === scenario)?.desc}
                </p>
              </div>
              <button className="btn btn-danger" onClick={simulateFire} disabled={data.fire}>
                {data.fire ? "Fire Active" : "Simulate Fire Event"}
              </button>
              <button className="btn btn-success" onClick={clearSystem}>
                Clear / Reset System
              </button>
              <button className="btn btn-logout" onClick={onLogout}>
                Sign Out
              </button>
            </div>
            <div className="mode-indicator">
              Mode: <strong>{mode.charAt(0).toUpperCase() + mode.slice(1)}</strong>
            </div>
          </div>
        </div>

        {/* Past Events */}
        {showLogs && (
          <div className="logs-modal-overlay" onClick={() => setShowLogs(false)}>
            <div className="logs-modal" onClick={e => e.stopPropagation()}>
              <div className="logs-modal-header">
                <h2>Past Events</h2>
                <button className="modal-close" onClick={() => setShowLogs(false)}>&#10005;</button>
              </div>
              <div className="logs-modal-body">
                <table className="logs-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Time</th>
                      <th>Temp (°C)</th>
                      <th>Humidity (%)</th>
                      <th>Smoke (ppm)</th>
                      <th>Fire</th>
                      <th>Pump</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log, i) => (
                      <tr key={i}>
                        <td style={{ color: "var(--muted)" }}>{logs.length - i}</td>
                        <td>{new Date(log.time).toLocaleString()}</td>
                        <td style={{ color: log.temperature > 60 ? "var(--danger)" : "inherit", fontWeight: log.temperature > 60 ? 700 : 400 }}>{log.temperature}</td>
                        <td>{log.humidity}</td>
                        <td style={{ color: log.smoke > 300 ? "var(--warning)" : "inherit", fontWeight: log.smoke > 300 ? 700 : 400 }}>{log.smoke}</td>
                        <td><span className={`badge ${log.fire ? "badge-fire" : "badge-safe"}`}>{log.fire ? "Fire" : "Safe"}</span></td>
                        <td><span className={`badge ${log.pump ? "badge-pump-on" : "badge-pump-off"}`}>{log.pump ? "Active" : "Off"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="logs-modal-footer">{logs.length} records total</div>
            </div>
          </div>
        )}

        <div className="past-events-bar">
          <span className="past-events-info">{logs.length} events recorded</span>
          <button className="btn-past-events" onClick={() => setShowLogs(true)}>Past Events</button>
        </div>

        {/* Alert Settings */}
        <div className="alert-settings-card">
          <div className="alert-settings-header">
            <div>
              <h2>Alert Settings</h2>
              <p>Enter your real email address to receive fire alert notifications.</p>
            </div>
          </div>
          <form className="alert-settings-form" onSubmit={saveAlertEmail}>
            <div className="alert-email-wrap">
              <input
                type="email"
                placeholder="yourname@gmail.com"
                value={alertEmail}
                onChange={e => setAlertEmail(e.target.value)}
                required
              />
              <button type="submit" className="btn-save-email">
                {alertEmailSaved ? "Saved!" : "Save"}
              </button>
            </div>
            <p className="alert-settings-note">
              Web3Forms delivers the alert to the inbox of the email used to generate the access key.
              Make sure this matches that email, or use the same address for both.
            </p>
          </form>
        </div>

        <footer className="footer">
          FireGuard IoT System &nbsp;&middot;&nbsp; Simulation Mode &nbsp;&middot;&nbsp; {new Date().getFullYear()}
        </footer>
      </div>
    </>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => getUser());

  const handleLogin  = (u) => setUser(u);
  const handleLogout = () => {
    localStorage.removeItem("fire_user");
    setUser(null);
  };

  if (!user) return <AuthPage onLogin={handleLogin} />;
  return <Dashboard user={user} onLogout={handleLogout} />;
}
