import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import publicRoutes from "./routes/public.js";
import formRoutes from "./routes/forms.js";
import adminRoutes from "./routes/admin.js";
import authRoutes from "./routes/auth.js";
import passRoutes from "./routes/pass.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "x-admin-key"],
  })
);

app.use(express.json({ limit: "200kb" }));

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many submissions from this IP. Please try again shortly." },
});

app.use("/api", publicRoutes);
app.use("/api", formLimiter, formRoutes);
app.use("/api/auth", formLimiter, authRoutes);
app.use("/api/pass", passRoutes);
app.use("/api/admin", adminRoutes);

/* Serve built React app in production (after `npm run build`) */
const clientDist = path.resolve(__dirname, "../../client/dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

/* Central error handler */
app.use((err, req, res, next) => {
  console.error("[API ERROR]", err);
  if (err?.code === 11000) {
    return res.status(409).json({ error: "This record already exists." });
  }
  return res.status(err.status || 500).json({ error: err.message || "Internal server error." });
});

async function start() {
  await connectDB(process.env.MONGO_URI);
  app.listen(PORT, () => {
    console.log(`[SERVER] HackAstra 1.0 API running on http://localhost:${PORT}`);
  });
}

start();
