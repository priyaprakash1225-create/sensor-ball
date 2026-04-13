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
