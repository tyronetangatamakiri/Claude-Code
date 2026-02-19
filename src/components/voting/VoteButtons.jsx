import './VoteButtons.css';

export default function VoteButtons({ song1, song2, onVote, disabled }) {
  return (
    <div className="vote-buttons">
      <button
        className="vote-btn left"
        onClick={() => onVote(1)}
        disabled={disabled}
      >
        <span className="vote-song-name">{song1?.name || 'Song 1'}</span>
        <span className="vote-artist">{song1?.artistName}</span>
      </button>

      <span className="vote-or">or</span>

      <button
        className="vote-btn right"
        onClick={() => onVote(2)}
        disabled={disabled}
      >
        <span className="vote-song-name">{song2?.name || 'Song 2'}</span>
        <span className="vote-artist">{song2?.artistName}</span>
      </button>
    </div>
  );
}
