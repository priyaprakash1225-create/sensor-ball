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
