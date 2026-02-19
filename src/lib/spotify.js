const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = import.meta.env.VITE_SPOTIFY_CLIENT_SECRET;

export const spotifyConfigured = !!(CLIENT_ID && CLIENT_SECRET);

let accessToken = null;
let tokenExpiry = 0;

async function getAccessToken() {
  if (accessToken && Date.now() < tokenExpiry) {
    return accessToken;
  }

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${btoa(`${CLIENT_ID}:${CLIENT_SECRET}`)}`,
    },
    body: 'grant_type=client_credentials',
  });

  if (!response.ok) {
    throw new Error('Failed to authenticate with Spotify');
  }

  const data = await response.json();
  accessToken = data.access_token;
  tokenExpiry = Date.now() + data.expires_in * 1000 - 60000;
  return accessToken;
}

async function spotifyFetch(endpoint) {
  const token = await getAccessToken();
  const response = await fetch(`https://api.spotify.com/v1${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error(`Spotify API error: ${response.status}`);
  }

  return response.json();
}

export async function searchArtists(query) {
  if (!query.trim()) return [];
  const data = await spotifyFetch(
    `/search?q=${encodeURIComponent(query)}&type=artist&limit=5`
  );
  return data.artists.items.map((artist) => ({
    id: artist.id,
    name: artist.name,
    image: artist.images?.[0]?.url || null,
    genres: artist.genres,
    popularity: artist.popularity,
  }));
}

export async function getArtistTopTracks(artistId) {
  const data = await spotifyFetch(`/artists/${artistId}/top-tracks`);
  return data.tracks.map((track) => ({
    id: track.id,
    name: track.name,
    albumName: track.album.name,
    albumArt: track.album.images?.[0]?.url || null,
    artistName: track.artists[0].name,
    durationMs: track.duration_ms,
    previewUrl: track.preview_url,
    spotifyUrl: track.external_urls.spotify,
  }));
}

export async function getArtistAlbums(artistId) {
  const data = await spotifyFetch(
    `/artists/${artistId}/albums?include_groups=album,single&limit=50`
  );
  return data.items.map((album) => ({
    id: album.id,
    name: album.name,
    image: album.images?.[0]?.url || null,
    releaseDate: album.release_date,
    totalTracks: album.total_tracks,
  }));
}

export async function getAlbumTracks(albumId) {
  const data = await spotifyFetch(`/albums/${albumId}/tracks?limit=50`);
  const album = await spotifyFetch(`/albums/${albumId}`);
  return data.items.map((track) => ({
    id: track.id,
    name: track.name,
    albumName: album.name,
    albumArt: album.images?.[0]?.url || null,
    artistName: track.artists[0].name,
    durationMs: track.duration_ms,
    spotifyUrl: track.external_urls?.spotify,
  }));
}

export async function getFullCatalog(artistId) {
  const albums = await getArtistAlbums(artistId);
  const trackPromises = albums.map((album) => getAlbumTracks(album.id));
  const trackArrays = await Promise.all(trackPromises);
  const allTracks = trackArrays.flat();

  // Deduplicate by track name (case-insensitive)
  const seen = new Set();
  return allTracks.filter((track) => {
    const key = track.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
