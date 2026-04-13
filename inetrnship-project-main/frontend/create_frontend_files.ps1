# create_frontend_files.ps1
# Run this from the frontend folder (PowerShell)

# Ensure components folder exists
New-Item -ItemType Directory -Force -Path .\src\components | Out-Null

# PromptForm.jsx
@"
import React, { useState } from 'react';
import axios from 'axios';

export default function PromptForm() {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    if (!prompt.trim()) { setError('Please enter a topic'); return; }
    setLoading(true);
    setResult('');
    try {
      const res = await axios.post('http://localhost:5000/api/generate', { prompt, max_tokens: 350 });
      setResult(res.data.result || 'No result returned');
      setPrompt('');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <form onSubmit={handleGenerate}>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter a topic (e.g. 'Benefits of walking daily')"
          rows={4}
          className="input"
        />
        <div style={{ marginTop: 8 }}>
          <button type="submit" disabled={loading}>{loading ? 'Generating...' : 'Generate Content'}</button>
        </div>
      </form>

      {error && <div className="error">{error}</div>}

      {result && (
        <article className="result">
          <h3>Generated Content</h3>
          <div style={{ whiteSpace: 'pre-wrap' }}>{result}</div>
        </article>
      )}
    </section>
  );
}
"@ | Out-File -Encoding utf8 .\src\components\PromptForm.jsx

# HistoryList.jsx
@"
import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function HistoryList() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await axios.get('http://localhost:5000/api/generate/history');
        setHistory(res.data.data || []);
      } catch (err) {
        // history may not be enabled if MONGO_URI missing
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, []);

  if (loading) return <p>Loading history...</p>;
  if (!history.length) return <p>No saved history found.</p>;

  return (
    <section>
      <h3>History (latest)</h3>
      <ul>
        {history.map(item => (
          <li key={item._id} style={{ marginBottom: 12 }}>
            <strong>{new Date(item.createdAt).toLocaleString()}:</strong> <em>{item.prompt}</em>
            <div style={{ marginTop: 6, whiteSpace: 'pre-wrap' }}>{item.result}</div>
            <hr />
          </li>
        ))}
      </ul>
    </section>
  );
}
"@ | Out-File -Encoding utf8 .\src\components\HistoryList.jsx

# styles.css
@"
body { font-family: Inter, Arial, sans-serif; background:#f7f7f8; color:#111; margin:0; padding:24px; }
.container { max-width:900px; margin:0 auto; background:white; padding:24px; border-radius:8px; box-shadow:0 6px 18px rgba(0,0,0,0.06); }
header h1 { margin:0 }
.input { width:100%; padding:10px; border:1px solid #ddd; border-radius:6px; resize:vertical; }
button { background:#2563eb; color:white; border:none; padding:8px 12px; border-radius:6px; cursor:pointer; }
button:disabled { opacity:0.6; cursor:not-allowed; }
.result { margin-top:16px; padding:12px; border:1px solid #eee; border-radius:6px; background:#fbfbff; }
.error { color:#b91c1c; margin-top:8px; }
hr { margin:24px 0; border:none; border-top:1px solid #eee; }
"@ | Out-File -Encoding utf8 .\src\styles.css

# App.jsx (fixed)
@"
import React from 'react';
import PromptForm from './components/PromptForm';
import HistoryList from './components/HistoryList';

export default function App() {
  return (
    <div className='container'>
      <header>
        <h1>AI Content Generator</h1>
        <p>Type a topic and get instant AI-generated content.</p>
      </header>

      <main>
        <PromptForm />
        <hr />
        <HistoryList />
      </main>

      <footer style={{ marginTop: 20 }}>
        <small>Built with MERN + OpenAI</small>
      </footer>
    </div>
  );
}
"@ | Out-File -Encoding utf8 .\src\App.jsx

# main.jsx
@"
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
"@ | Out-File -Encoding utf8 .\src\main.jsx

Write-Host "`nCreated/ensured components and styles. Now restart Vite if needed."
