require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { validateInput } = require('./validate');
const { summarize } = require('./summarizer');

if (!process.env.OPENAI_API_KEY) {
  console.warn('[WARNING] OPENAI_API_KEY is not set.');
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://appzoo-frontend.onrender.com'
  ]
}));

app.post('/api/summarize', async (req, res) => {
  const result = validateInput(req.body);
  if (!result.valid) {
    return res.status(400).json({ error: result.error });
  }

  try {
    const summaryResult = await summarize(req.body.inputText);
    return res.json(summaryResult);
  } catch (err) {
    const validStatusCodes = [502, 503, 504];
    const code = validStatusCodes.includes(err.statusCode) ? err.statusCode : 500;
    if (code === 500) {
      console.error('[ERROR] Unhandled exception in /api/summarize:', err);
    }
    return res.status(code).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log('Server running on port ' + PORT));

module.exports = app;