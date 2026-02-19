import './LiveVoteTally.css';

export default function LiveVoteTally({ votes1, votes2, artist1Name, artist2Name }) {
  const total = votes1 + votes2;
  const pct1 = total > 0 ? Math.round((votes1 / total) * 100) : 50;
  const pct2 = total > 0 ? 100 - pct1 : 50;

  return (
    <div className="live-tally">
      <div className="tally-header">
        <span className="tally-label left">{artist1Name}</span>
        <span className="tally-total">{total} votes</span>
        <span className="tally-label right">{artist2Name}</span>
      </div>
      <div className="tally-bar">
        <div
          className="tally-fill left"
          style={{ width: `${pct1}%` }}
        >
          {total > 0 && <span>{pct1}%</span>}
        </div>
        <div
          className="tally-fill right"
          style={{ width: `${pct2}%` }}
        >
          {total > 0 && <span>{pct2}%</span>}
        </div>
      </div>
      <div className="tally-counts">
        <span>{votes1}</span>
        <span>{votes2}</span>
      </div>
    </div>
  );
}
