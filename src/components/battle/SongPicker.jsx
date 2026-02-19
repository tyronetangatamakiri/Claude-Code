import { useState } from 'react';
import './SongPicker.css';

export default function SongPicker({ songs, usedSongIds, onPick, artistName }) {
  const [filter, setFilter] = useState('');

  const availableSongs = songs.filter(
    (s) => !usedSongIds.includes(s.id)
  );

  const filtered = filter.trim()
    ? availableSongs.filter((s) =>
        s.name.toLowerCase().includes(filter.toLowerCase())
      )
    : availableSongs;

  return (
    <div className="song-picker">
      <div className="picker-header">
        <span>Pick a song for {artistName}</span>
        <span className="picker-count">{availableSongs.length} available</span>
      </div>
      <input
        type="text"
        placeholder="Filter songs..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="picker-filter"
      />
      <ul className="picker-list">
        {filtered.map((song) => (
          <li key={song.id} onClick={() => onPick(song)}>
            {song.albumArt && (
              <img
                src={song.albumArt}
                alt={song.albumName}
                className="picker-art"
              />
            )}
            <div className="picker-info">
              <span className="picker-song-name">{song.name}</span>
              <span className="picker-album">{song.albumName}</span>
            </div>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="picker-empty">No songs found</li>
        )}
      </ul>
    </div>
  );
}
