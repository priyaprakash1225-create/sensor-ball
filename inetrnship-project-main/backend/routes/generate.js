// backend/routes/generate.js
const express = require('express');
const router = express.Router();
const axios = require('axios');
const History = require('../models/History'); // safe to require even if MONGO_URI not set

// POST /api/generate
router.post('/', async (req, res) => {
  try {
    const { prompt, max_tokens = 350, temperature = 0.7 } = req.body;
    if (!prompt || prompt.trim().length === 0) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Prepare messages for chat completion
    const messages = [
      { role: 'system', content: 'You are a helpful assistant that writes clear, concise blog-style content.' },
      { role: 'user', content: `Write a short blog post (2-4 paragraphs) about: ${prompt}. Keep it informative and reader-friendly.` }
    ];

    const openaiResp = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens,
      temperature
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const resultText = openaiResp.data.choices[0].message.content.trim();

    // Save to MongoDB if configured
    if (process.env.MONGO_URI) {
      try {
        const doc = new History({ prompt, result: resultText });
        await doc.save();
      } catch (saveErr) {
        console.warn('Failed to save history:', saveErr.message);
      }
    }

    return res.json({ result: resultText });
  } catch (err) {
    console.error('Generation error:', err.response?.data || err.message);
    return res.status(500).json({ error: 'Generation failed', details: err.response?.data || err.message });
  }
});

// Optional: GET /api/history to fetch saved entries (only works if MONGO_URI set)
router.get('/history', async (req, res) => {
  if (!process.env.MONGO_URI) return res.status(400).json({ error: 'History not enabled (MONGO_URI missing)' });
  try {
    const History = require('../models/History');
    const rows = await History.find().sort({ createdAt: -1 }).limit(50);
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history', details: err.message });
  }
});

module.exports = router;
