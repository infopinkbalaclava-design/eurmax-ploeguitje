// Minimal Express backend to support frontend fetches like /api/places
// This is a simple stub that returns canned results based on the query.
// For production, replace with a proper Places API integration and secure keys.

import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'team-shift-manager', ts: Date.now() });
});

// Simple places endpoint: returns up to 10 mock results for a given query
app.get('/api/places', (req, res) => {
  const q = String(req.query.q || '').toLowerCase();
  const near = String(req.query.near || 'Roermond');
  const db = [
    'RMRD Steakhouse — Roermond',
    'Brasserie De Lobby — Roermond',
    'Zinc — Roermond',
    'Bistro Two — Roermond',
    'Restaurant ONE — Roermond',
    'Beegderhei — Beegden',
    'The Grill Company — Horn',
    'Foroxity Cinema — Roermond',
    'Bowling Roermond',
    'Worldkarts — Echt',
    'Pizzeria L’Etna — Roermond',
    'SushiPoint — Roermond',
    'Akito Sushi & Grill — Roermond',
    'La Cubanita — Roermond',
  ];
  const results = db
    .filter(nm => !q || nm.toLowerCase().includes(q))
    .slice(0, 10)
    .map(name => ({ name, near }));
  res.json({ results });
});

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
