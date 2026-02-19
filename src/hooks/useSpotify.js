import { useState, useCallback, useRef } from 'react';
import { searchArtists, getArtistTopTracks, getFullCatalog, spotifyConfigured } from '../lib/spotify';
import { demoSearchArtists, demoGetFullCatalog } from '../lib/demo';

export function useSpotify() {
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const debounceRef = useRef(null);

  const search = useCallback((query) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    if (!spotifyConfigured) {
      // Demo mode — instant local search
      setSearchResults(demoSearchArtists(query));
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const results = await searchArtists(query);
        setSearchResults(results);
      } catch (err) {
        setError(err.message);
        setSearchResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  }, []);

  const fetchTopTracks = useCallback(async (artistId) => {
    setLoading(true);
    setError(null);
    try {
      const tracks = await getArtistTopTracks(artistId);
      return tracks;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFullCatalog = useCallback(async (artistId) => {
    if (!spotifyConfigured) {
      return demoGetFullCatalog(artistId);
    }
    setLoading(true);
    setError(null);
    try {
      const tracks = await getFullCatalog(artistId);
      return tracks;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setError(null);
  }, []);

  return {
    searchResults,
    loading,
    error,
    search,
    fetchTopTracks,
    fetchFullCatalog,
    clearSearch,
    isDemo: !spotifyConfigured,
  };
}
