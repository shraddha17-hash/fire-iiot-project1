const express = require("express");
const cors    = require("cors");
const fs      = require("fs");
const crypto  = require("crypto");

const app       = express();
const DATA_FILE = "data.json";
const USER_FILE = "users.json";

app.use(cors());
app.use(express.json());

// ── Helpers ──────────────────────────────────────────────────────────────────
const readJSON  = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const writeJSON = (f, d) => fs.writeFileSync(f, JSON.stringify(d, null, 2));
const hash      = (p) => crypto.createHash("sha256").update(p).digest("hex");

// Simple JWT-like token (base64 payload + signature) — no external deps
const SECRET = "fire_iot_secret_2024";
const sign   = (payload) => {
  const b64  = Buffer.from(JSON.stringify(payload)).toString("base64");
  const sig  = crypto.createHmac("sha256", SECRET).update(b64).digest("hex");
  return `${b64}.${sig}`;
};
const verify = (token) => {
  try {
    const [b64, sig] = token.split(".");
    const expected   = crypto.createHmac("sha256", SECRET).update(b64).digest("hex");
    if (sig !== expected) return null;
    return JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
  } catch { return null; }
};

const authMiddleware = (req, res, next) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  const user  = verify(token);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  req.user = user;
  next();
};

// ── Init files ───────────────────────────────────────────────────────────────
if (!fs.existsSync(USER_FILE)) {
  // Default admin account: admin / admin123
  writeJSON(USER_FILE, [
    { id: 1, name: "Admin", email: "admin@fire.iot", password: hash("admin123"), role: "admin" }
  ]);
}

if (!fs.existsSync(DATA_FILE)) {
  writeJSON(DATA_FILE, { temperature: 30, humidity: 55, smoke: 50, fire: false, pump: false, logs: [] });
}

// ── Auth Routes ───────────────────────────────────────────────────────────────
app.post("/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: "All fields required" });

  const users = readJSON(USER_FILE);
  if (users.find(u => u.email === email))
    return res.status(409).json({ error: "Email already registered" });

  const user = { id: Date.now(), name, email, password: hash(password), role: "user" };
  users.push(user);
  writeJSON(USER_FILE, users);

  const token = sign({ id: user.id, name: user.name, email: user.email, role: user.role });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.post("/auth/login", (req, res) => {
  const { email, password } = req.body;
  const users = readJSON(USER_FILE);
  const user  = users.find(u => u.email === email && u.password === hash(password));
  if (!user) return res.status(401).json({ error: "Invalid email or password" });

  const token = sign({ id: user.id, name: user.name, email: user.email, role: user.role });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// ── Data Routes (protected) ───────────────────────────────────────────────────
app.get("/data", authMiddleware, (req, res) => res.json(readJSON(DATA_FILE)));

app.post("/update", authMiddleware, (req, res) => {
  const data    = readJSON(DATA_FILE);
  const newData = {
    ...data, ...req.body,
    logs: [{ time: new Date(), ...req.body }, ...data.logs].slice(0, 30),
  };
  writeJSON(DATA_FILE, newData);
  res.send("Updated");
});

let mode = "simulation";

app.get("/mode/:type", authMiddleware, (req, res) => {
  mode = req.params.type;
  res.send("Mode: " + mode);
});

app.get("/simulate/fire", authMiddleware, (req, res) => {
  const data = readJSON(DATA_FILE);
  const entry = { time: new Date(), temperature: 94, humidity: 18, smoke: 820, fire: true, pump: true };
  writeJSON(DATA_FILE, { ...data, ...entry, logs: [entry, ...data.logs].slice(0, 30) });
  res.send("Fire simulated");
});

app.get("/simulate/clear", authMiddleware, (req, res) => {
  const data  = readJSON(DATA_FILE);
  const entry = { time: new Date(), temperature: 29, humidity: 58, smoke: 45, fire: false, pump: false };
  writeJSON(DATA_FILE, { ...data, ...entry, logs: [entry, ...data.logs].slice(0, 30) });
  res.send("Cleared");
});

// ── Simulation Loop ───────────────────────────────────────────────────────────
// Realistic sensor drift: temperature walks slowly, humidity inversely correlated
let simTemp = 29, simHumidity = 58, simSmoke = 45;

setInterval(() => {
  if (mode !== "simulation") return;
  const data = readJSON(DATA_FILE);
  if (data.fire) return;

  // Gradual realistic drift
  simTemp     = Math.min(45, Math.max(24, simTemp     + (Math.random() - 0.48) * 1.2));
  simHumidity = Math.min(80, Math.max(30, simHumidity + (Math.random() - 0.52) * 1.5));
  simSmoke    = Math.min(120, Math.max(20, simSmoke   + (Math.random() - 0.5)  * 5));

  const temperature = Math.round(simTemp * 10) / 10;
  const humidity    = Math.round(simHumidity);
  const smoke       = Math.round(simSmoke);
  const entry       = { time: new Date(), temperature, humidity, smoke, fire: false, pump: false };

  writeJSON(DATA_FILE, { ...data, temperature, humidity, smoke, logs: [entry, ...data.logs].slice(0, 30) });
}, 3000);

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
  console.log("Default login → admin@fire.iot / admin123");
});
