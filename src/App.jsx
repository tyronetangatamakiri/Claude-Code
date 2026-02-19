import { Component } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { BattleProvider } from './context/BattleContext';
import Home from './pages/Home';
import Battle from './pages/Battle';
import Results from './pages/Results';
import AudienceVote from './pages/AudienceVote';
import './App.css';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: '2rem', color: '#ef4444', fontFamily: 'monospace' }}>
          <h1>Something went wrong</h1>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error.message}</pre>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem', opacity: 0.7 }}>
            {this.state.error.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <BattleProvider>
        <BrowserRouter>
          <div className="app">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/battle" element={<Battle />} />
              <Route path="/results" element={<Results />} />
              <Route path="/vote/:sessionToken" element={<AudienceVote />} />
            </Routes>
          </div>
        </BrowserRouter>
      </BattleProvider>
    </ErrorBoundary>
  );
}
