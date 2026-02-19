import { supabase, supabaseConfigured } from './supabase';

function requireSupabase() {
  if (!supabaseConfigured) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
  }
}

/**
 * Calls the battle-setup edge function to get AI-generated matchups.
 * Claude picks the 20 best song pairings given two artists' catalogs.
 */
export async function getAIMatchups(artist1, artist2, songs1, songs2) {
  requireSupabase();
  const { data, error } = await supabase.functions.invoke('battle-setup', {
    body: {
      artist1,
      artist2,
      songs1,
      songs2,
    },
  });

  if (error) throw new Error(`battle-setup failed: ${error.message}`);
  return data.matchups;
}

/**
 * Calls the claude-pick edge function for "You vs AI" mode.
 * Claude picks the next song for the AI-controlled artist,
 * responding strategically to the user's pick.
 */
export async function getAIPick({
  aiArtist,
  aiSongs,
  userPick,
  history,
  roundNumber,
}) {
  requireSupabase();
  const { data, error } = await supabase.functions.invoke('claude-pick', {
    body: {
      aiArtist,
      aiSongs,
      userPick,
      history,
      roundNumber,
    },
  });

  if (error) throw new Error(`claude-pick failed: ${error.message}`);
  return data;
}

/**
 * Generates a QR session for audience voting.
 */
export async function generateQRSession(battleId) {
  requireSupabase();
  const { data, error } = await supabase.functions.invoke('generate-qr', {
    body: { battleId },
  });

  if (error) throw new Error(`generate-qr failed: ${error.message}`);
  return data;
}
