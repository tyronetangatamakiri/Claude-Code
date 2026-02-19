import './Scoreboard.css';

export default function Scoreboard({
  artist1,
  artist2,
  score1,
  score2,
  currentRound,
  totalRounds,
}) {
  return (
    <div className="scoreboard">
      <div className="scoreboard-artist left">
        {artist1?.image && (
          <img src={artist1.image} alt={artist1.name} className="sb-avatar" />
        )}
        <span className="sb-name">{artist1?.name || '???'}</span>
        <span className="sb-score">{score1}</span>
      </div>

      <div className="scoreboard-center">
        <span className="sb-round">
          Round {currentRound} / {totalRounds}
        </span>
        <span className="sb-vs">VS</span>
      </div>

      <div className="scoreboard-artist right">
        <span className="sb-score">{score2}</span>
        <span className="sb-name">{artist2?.name || '???'}</span>
        {artist2?.image && (
          <img src={artist2.image} alt={artist2.name} className="sb-avatar" />
        )}
      </div>
    </div>
  );
}
