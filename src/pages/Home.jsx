import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ArtistSearch from '../components/search/ArtistSearch';
import { useBattle } from '../hooks/useBattle';
import { useSpotify } from '../hooks/useSpotify';
import { supabaseConfigured } from '../lib/supabase';
import './Home.css';

const MODES = [
  {
    id: 'ai',
    name: 'AI Mode',
    desc: 'Claude picks the matchups based on thematic and sonic fit',
    requiresSupabase: true,
  },
  {
    id: 'custom',
    name: 'Custom Mode',
    desc: 'You manually select which songs face off each round',
  },
  {
    id: 'youvsai',
    name: 'You vs AI',
    desc: 'You pick for one artist, Claude controls the other',
    requiresSupabase: true,
  },
];

const VOTING_MODES = [
  {
    id: 'solo',
    name: 'Solo',
    desc: 'You decide the round winners yourself',
  },
  {
    id: 'audience',
    name: 'Audience',
    desc: 'Real-time voting via QR code — perfect for groups',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const battle = useBattle();
  const spotify = useSpotify();
  const [artist1, setArtist1] = useState(null);
  const [artist2, setArtist2] = useState(null);
  const [mode, setMode] = useState(null);
  const [votingMode, setVotingMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const canStart = artist1 && artist2 && mode && votingMode;

  async function handleStart() {
    if (!canStart) return;
    setLoading(true);
    setError(null);

    try {
      // Set battle config
      battle.setMode(mode);
      battle.setVotingMode(votingMode);
      battle.setArtists(artist1, artist2);

      if (mode === 'youvsai') {
        battle.setAIControlledArtist(2);
      }

      // Fetch song catalogs
      const [songs1, songs2] = await Promise.all([
        spotify.fetchFullCatalog(artist1.id),
        spotify.fetchFullCatalog(artist2.id),
      ]);
      battle.setSongs(songs1, songs2);

      navigate('/battle');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const isDemo = spotify.isDemo;

  return (
    <div className="home-page">
      <header className="home-header">
        <h1 className="home-title">VERSUS</h1>
        <p className="home-subtitle">Artist Battle</p>
      </header>

      {isDemo && (
        <div className="demo-banner">
          Demo Mode — using sample artists. Add API keys to <code>.env</code> for full experience.
        </div>
      )}

      <section className="home-section">
        <h2>Choose your fighters</h2>
        <div className="artist-pickers">
          <ArtistSearch
            label="Artist 1"
            onSelect={setArtist1}
            selectedArtist={artist1}
          />
          <div className="vs-divider">VS</div>
          <ArtistSearch
            label="Artist 2"
            onSelect={setArtist2}
            selectedArtist={artist2}
          />
        </div>
      </section>

      <section className="home-section">
        <h2>Battle Mode</h2>
        <div className="mode-grid">
          {MODES.map((m) => {
            const disabled = m.requiresSupabase && !supabaseConfigured;
            return (
              <button
                key={m.id}
                className={`mode-card ${mode === m.id ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
                onClick={() => !disabled && setMode(m.id)}
                disabled={disabled}
                title={disabled ? 'Requires Supabase + Claude API keys' : ''}
              >
                <span className="mode-name">{m.name}</span>
                <span className="mode-desc">{m.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="home-section">
        <h2>Voting</h2>
        <div className="mode-grid voting">
          {VOTING_MODES.map((m) => {
            const disabled = m.id === 'audience' && !supabaseConfigured;
            return (
              <button
                key={m.id}
                className={`mode-card ${votingMode === m.id ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
                onClick={() => !disabled && setVotingMode(m.id)}
                disabled={disabled}
                title={disabled ? 'Requires Supabase keys' : ''}
              >
                <span className="mode-name">{m.name}</span>
                <span className="mode-desc">{m.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {error && <div className="home-error">{error}</div>}

      <button
        className="start-btn"
        onClick={handleStart}
        disabled={!canStart || loading}
      >
        {loading ? 'Loading catalogs...' : 'Start Battle'}
      </button>
    </div>
  );
}
