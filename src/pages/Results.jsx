import { useNavigate } from 'react-router-dom';
import { useBattle } from '../hooks/useBattle';
import './Results.css';

export default function Results() {
  const navigate = useNavigate();
  const battle = useBattle();

  if (!battle.artist1 || !battle.artist2) {
    navigate('/');
    return null;
  }

  const winner =
    battle.score1 > battle.score2
      ? battle.artist1
      : battle.score2 > battle.score1
        ? battle.artist2
        : null;

  const isDraw = battle.score1 === battle.score2;

  function handleNewBattle() {
    battle.resetBattle();
    navigate('/');
  }

  return (
    <div className="results-page">
      <header className="results-header">
        {isDraw ? (
          <>
            <h1 className="results-title draw">It's a Draw!</h1>
            <p className="results-score">
              {battle.score1} — {battle.score2}
            </p>
          </>
        ) : (
          <>
            <h1 className="results-title">{winner?.name} Wins!</h1>
            <p className="results-score">
              {battle.score1} — {battle.score2}
            </p>
          </>
        )}
        <div className="results-artists">
          <div className="results-artist">
            {battle.artist1?.image && (
              <img
                src={battle.artist1.image}
                alt={battle.artist1.name}
                className={`results-avatar ${battle.score1 > battle.score2 ? 'winner' : ''}`}
              />
            )}
            <span className="results-artist-name">{battle.artist1?.name}</span>
          </div>
          <span className="results-vs">VS</span>
          <div className="results-artist">
            {battle.artist2?.image && (
              <img
                src={battle.artist2.image}
                alt={battle.artist2.name}
                className={`results-avatar ${battle.score2 > battle.score1 ? 'winner' : ''}`}
              />
            )}
            <span className="results-artist-name">{battle.artist2?.name}</span>
          </div>
        </div>
      </header>

      <section className="round-breakdown">
        <h2>Round Breakdown</h2>
        <div className="rounds-list">
          {battle.rounds.map((round) => (
            <div key={round.roundNumber} className="round-row">
              <span className="round-num">R{round.roundNumber}</span>
              <div
                className={`round-song left ${round.winner === 1 ? 'won' : ''}`}
              >
                {round.song1?.albumArt && (
                  <img
                    src={round.song1.albumArt}
                    alt=""
                    className="round-art"
                  />
                )}
                <span>{round.song1?.name || '—'}</span>
              </div>
              <span className="round-result">
                {round.winner === 1
                  ? '<'
                  : round.winner === 2
                    ? '>'
                    : '—'}
              </span>
              <div
                className={`round-song right ${round.winner === 2 ? 'won' : ''}`}
              >
                <span>{round.song2?.name || '—'}</span>
                {round.song2?.albumArt && (
                  <img
                    src={round.song2.albumArt}
                    alt=""
                    className="round-art"
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <button className="new-battle-btn" onClick={handleNewBattle}>
        New Battle
      </button>
    </div>
  );
}
