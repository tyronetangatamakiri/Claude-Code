import { useState } from 'react';
import { useSpotify } from '../../hooks/useSpotify';
import './ArtistSearch.css';

export default function ArtistSearch({ label, onSelect, selectedArtist }) {
  const [query, setQuery] = useState('');
  const { searchResults, loading, search, clearSearch } = useSpotify();

  function handleChange(e) {
    const value = e.target.value;
    setQuery(value);
    search(value);
  }

  function handleSelect(artist) {
    onSelect(artist);
    setQuery('');
    clearSearch();
  }

  function handleClear() {
    onSelect(null);
    setQuery('');
    clearSearch();
  }

  if (selectedArtist) {
    return (
      <div className="artist-search selected">
        <span className="search-label">{label}</span>
        <div className="selected-artist">
          {selectedArtist.image && (
            <img
              src={selectedArtist.image}
              alt={selectedArtist.name}
              className="artist-thumb"
            />
          )}
          <span className="artist-name">{selectedArtist.name}</span>
          <button className="clear-btn" onClick={handleClear}>
            &times;
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="artist-search">
      <span className="search-label">{label}</span>
      <input
        type="text"
        placeholder="Search for an artist..."
        value={query}
        onChange={handleChange}
        className="search-input"
      />
      {loading && <div className="search-loading">Searching...</div>}
      {searchResults.length > 0 && (
        <ul className="search-results">
          {searchResults.map((artist) => (
            <li key={artist.id} onClick={() => handleSelect(artist)}>
              {artist.image && (
                <img
                  src={artist.image}
                  alt={artist.name}
                  className="result-thumb"
                />
              )}
              <div className="result-info">
                <span className="result-name">{artist.name}</span>
                {artist.genres.length > 0 && (
                  <span className="result-genres">
                    {artist.genres.slice(0, 2).join(', ')}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
