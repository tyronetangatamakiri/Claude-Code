import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { BattleProvider } from './context/BattleContext';
import Home from './pages/Home';
import Battle from './pages/Battle';
import Results from './pages/Results';
import AudienceVote from './pages/AudienceVote';
import './App.css';

export default function App() {
  return (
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
  );
}
