const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const express = require('express');
const app = express();
app.use(express.json());

app.post('/generate', async (req, res) => {
  const { difficulty, theme } = req.body;

  const diffMap = {
    easy:   '3 people, 2 categories of 3 values each',
    medium: '4 people, 3 categories of 4 values each',
    hard:   '5 people, 4 categories of 5 values each'
  };

  const themeMap = {
    heist:   'a museum heist',
    mansion: 'a mansion murder mystery',
    space:   'sabotage on a space station',
    random:  'any creative mystery setting'
  };

  const prompt = `Generate a logic grid puzzle. Specs: ${diffMap[difficulty] || diffMap.easy}. Theme: ${themeMap[theme] || themeMap.random}. Must have exactly one valid solution. Return ONLY valid JSON, no markdown:
{
  "title": "...",
  "desc": "...",
  "people": [...],
  "categories": [{"name": "...", "values": [...]}, ...],
  "solution": {"PersonName": {"CategoryName": "value", ...}, ...},
  "clues": ["...", ...]
}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const text = data.content[0].text.trim().replace(/^```json\s*/i, '').replace(/```\s*$/i, '');
    res.json({ puzzle: text });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("Proxy running on port 3000");
});
