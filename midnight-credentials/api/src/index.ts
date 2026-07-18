import "dotenv/config";
import express from "express";
import cors from "cors";
import credentialRoutes from "./routes/credentials";

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors());
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/credentials", credentialRoutes);

app.get("/health", (_req, res) =>
  res.json({ ok: true, service: "midnight-credentials-api", mock: process.env.MIDNIGHT_MOCK })
);

app.listen(PORT, () => {
  console.log(`🎓 Credential API running on http://localhost:${PORT}`);
  console.log(`   MIDNIGHT_MOCK=${process.env.MIDNIGHT_MOCK ?? "false"}`);
});
