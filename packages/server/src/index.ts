import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT ? Number(process.env.PORT) : 8787;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/token', async (req, res) => {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    const agentId = (req.query.agentId as string) || process.env.ELEVENLABS_AGENT_ID;
    if (!apiKey || !agentId) {
      return res.status(400).json({ error: 'Missing ELEVENLABS_API_KEY or agentId' });
    }

    // TODO: Replace this with the real ElevenLabs Agents/Realtimes token/session creation flow.
    // This is a placeholder to unblock frontend development.
    return res.status(200).json({ token: 'TODO_REPLACE_WITH_REAL_TOKEN', agentId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create token' });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
