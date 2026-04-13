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
