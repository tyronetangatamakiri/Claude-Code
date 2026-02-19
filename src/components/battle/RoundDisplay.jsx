import SongCard from './SongCard';
import './RoundDisplay.css';

export default function RoundDisplay({
  round,
  onVote,
  hasVoted,
  votes,
  votingMode,
}) {
  if (!round) return null;

  const { song1, song2, winner } = round;
  const totalVotes = (votes?.votes1 || 0) + (votes?.votes2 || 0);
  const showResults = winner !== null && winner !== undefined;

  return (
    <div className="round-display">
      <div className="matchup">
        <div className="matchup-side">
          <SongCard
            song={song1}
            side="left"
            isWinner={winner === 1}
            onClick={() => !hasVoted && !showResults && onVote?.(1)}
            disabled={hasVoted || showResults}
          />
          {showResults && (
            <div className="vote-count">
              {votes?.votes1 || 0} vote{(votes?.votes1 || 0) !== 1 ? 's' : ''}
              {totalVotes > 0 && (
                <span className="vote-pct">
                  ({Math.round(((votes?.votes1 || 0) / totalVotes) * 100)}%)
                </span>
              )}
            </div>
          )}
        </div>

        <div className="matchup-vs">VS</div>

        <div className="matchup-side">
          <SongCard
            song={song2}
            side="right"
            isWinner={winner === 2}
            onClick={() => !hasVoted && !showResults && onVote?.(2)}
            disabled={hasVoted || showResults}
          />
          {showResults && (
            <div className="vote-count">
              {votes?.votes2 || 0} vote{(votes?.votes2 || 0) !== 1 ? 's' : ''}
              {totalVotes > 0 && (
                <span className="vote-pct">
                  ({Math.round(((votes?.votes2 || 0) / totalVotes) * 100)}%)
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {!showResults && hasVoted && votingMode === 'audience' && (
        <div className="vote-waiting">
          Waiting for more votes... ({totalVotes} so far)
        </div>
      )}

      {!showResults && hasVoted && votingMode === 'solo' && (
        <div className="vote-waiting">Vote recorded!</div>
      )}
    </div>
  );
}
