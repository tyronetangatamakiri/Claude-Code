import { useCallback } from 'react';
import { useBattleContext, TOTAL_ROUNDS } from '../context/BattleContext';
import { supabase, supabaseConfigured } from '../lib/supabase';
import { getAIMatchups, getAIPick, generateQRSession } from '../lib/claude';

export function useBattle() {
  const { state, dispatch } = useBattleContext();

  const setMode = useCallback(
    (mode) => dispatch({ type: 'SET_MODE', payload: mode }),
    [dispatch]
  );

  const setVotingMode = useCallback(
    (mode) => dispatch({ type: 'SET_VOTING_MODE', payload: mode }),
    [dispatch]
  );

  const setArtists = useCallback(
    (artist1, artist2) =>
      dispatch({ type: 'SET_ARTISTS', payload: { artist1, artist2 } }),
    [dispatch]
  );

  const setSongs = useCallback(
    (songs1, songs2) =>
      dispatch({ type: 'SET_SONGS', payload: { songs1, songs2 } }),
    [dispatch]
  );

  const initBattle = useCallback(async () => {
    dispatch({ type: 'SET_STATUS', payload: 'setup' });

    let battleId = crypto.randomUUID();

    // Create battle record in Supabase (if configured)
    if (supabaseConfigured) {
      const { data: battle, error } = await supabase
        .from('battles')
        .insert({
          mode: state.mode,
          artist1_id: state.artist1.id,
          artist2_id: state.artist2.id,
          status: 'active',
        })
        .select()
        .single();

      if (error) throw error;
      battleId = battle.id;
    }

    dispatch({ type: 'SET_BATTLE_ID', payload: battleId });

    // For AI mode, get matchups from Claude
    if (state.mode === 'ai') {
      const matchups = await getAIMatchups(
        state.artist1,
        state.artist2,
        state.songs1,
        state.songs2
      );
      dispatch({ type: 'SET_MATCHUPS', payload: matchups });
    }

    // For audience mode, generate QR session
    if (state.votingMode === 'audience') {
      const session = await generateQRSession(battleId);
      dispatch({
        type: 'SET_SESSION',
        payload: { token: session.token, qrUrl: session.qrUrl },
      });
    }

    dispatch({ type: 'START_BATTLE' });
    return battleId;
  }, [state.mode, state.votingMode, state.artist1, state.artist2, state.songs1, state.songs2, dispatch]);

  const setRoundSongs = useCallback(
    (song1, song2) =>
      dispatch({
        type: 'SET_CURRENT_ROUND_SONGS',
        payload: { song1, song2 },
      }),
    [dispatch]
  );

  const voteRound = useCallback(
    (choice) => {
      dispatch({
        type: 'RECORD_VOTE',
        payload: { roundNumber: state.currentRound, choice },
      });
    },
    [state.currentRound, dispatch]
  );

  const finishRound = useCallback(
    (winner) => {
      dispatch({
        type: 'FINISH_ROUND',
        payload: { roundNumber: state.currentRound, winner },
      });
    },
    [state.currentRound, dispatch]
  );

  const getAISongPick = useCallback(
    async (userPick) => {
      const aiArtist =
        state.aiControlledArtist === 1 ? state.artist1 : state.artist2;
      const aiSongs =
        state.aiControlledArtist === 1 ? state.songs1 : state.songs2;

      const usedSongs = state.rounds
        .map((r) => (state.aiControlledArtist === 1 ? r.song1 : r.song2))
        .filter(Boolean)
        .map((s) => s.id);

      const availableSongs = aiSongs.filter((s) => !usedSongs.includes(s.id));

      const result = await getAIPick({
        aiArtist,
        aiSongs: availableSongs,
        userPick,
        history: state.rounds,
        roundNumber: state.currentRound,
      });

      return result;
    },
    [
      state.aiControlledArtist,
      state.artist1,
      state.artist2,
      state.songs1,
      state.songs2,
      state.rounds,
      state.currentRound,
    ]
  );

  const setAIControlledArtist = useCallback(
    (artistNum) =>
      dispatch({ type: 'SET_AI_CONTROLLED_ARTIST', payload: artistNum }),
    [dispatch]
  );

  const resetBattle = useCallback(
    () => dispatch({ type: 'RESET' }),
    [dispatch]
  );

  return {
    ...state,
    totalRounds: TOTAL_ROUNDS,
    setMode,
    setVotingMode,
    setArtists,
    setSongs,
    initBattle,
    setRoundSongs,
    voteRound,
    finishRound,
    getAISongPick,
    setAIControlledArtist,
    resetBattle,
  };
}
