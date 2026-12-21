import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { matchResumeWithAI, parseJDWithAI } from './gemini';

// Load local .env if present (without overriding explicit shell env vars)
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  for (const rawLine of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

const eventLog: Array<{ id: string; event: string; timestamp: string; props: Record<string, unknown> }> = [];

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'placetrack-api',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/ai/parse-jd', async (req, res) => {
  const { jdText = '', jdUrl } = req.body ?? {};
  if (!jdText && !jdUrl) {
    res.status(400).json({ error: 'Provide jdText or jdUrl' });
    return;
  }
  const parsed = await parseJDWithAI(String(jdText), jdUrl ? String(jdUrl) : undefined);
  res.json(parsed);
});

app.post('/api/ai/match', async (req, res) => {
  const body = req.body ?? {};
  if (!body.jdText || !body.resumeText) {
    res.status(400).json({ error: 'Provide jdText and resumeText' });
    return;
  }
  const result = await matchResumeWithAI(body);
  res.json(result);
});

app.post('/api/events', (req, res) => {
  const item = req.body;
  if (item && item.event) {
    eventLog.push({
      id: item.id ?? `evt_${Date.now()}`,
      event: String(item.event),
      timestamp: item.timestamp ?? new Date().toISOString(),
      props: item.props ?? {},
    });
  }
  res.status(201).json({ ok: true, count: eventLog.length });
});

app.get('/api/events', (_req, res) => {
  res.json({ events: eventLog });
});

// Serve built Vite SPA in production (e.g. Render)
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`PlaceTrack server listening on http://localhost:${PORT}`);
});
