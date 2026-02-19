import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Scoreboard from '../components/battle/Scoreboard';
import RoundDisplay from '../components/battle/RoundDisplay';
import SongPicker from '../components/battle/SongPicker';
import QRCodeDisplay from '../components/voting/QRCodeDisplay';
import LiveVoteTally from '../components/voting/LiveVoteTally';
import { useBattle } from '../hooks/useBattle';
import { useVoting } from '../hooks/useVoting';
import './Battle.css';

export default function Battle() {
  const navigate = useNavigate();
  const battle = useBattle();
  const [initialized, setInitialized] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [roundLocked, setRoundLocked] = useState(false);
  const [commentary, setCommentary] = useState('');

  const currentRound = battle.rounds.find(
    (r) => r.roundNumber === battle.currentRound
  );

  const { votes, hasVoted, castVote } = useVoting(
    battle.battleId,
    battle.currentRound
  );

  // Initialize battle on mount
  useEffect(() => {
    if (!battle.artist1 || !battle.artist2) {
      navigate('/');
      return;
    }
    if (!initialized) {
      battle
        .initBattle()
        .then(() => setInitialized(true))
        .catch((err) => console.error('Failed to init battle:', err));
    }
  }, []);

  // For AI mode: set round songs from pre-generated matchups
  useEffect(() => {
    if (
      battle.status !== 'active' ||
      battle.mode !== 'ai' ||
      !battle.matchups.length
    )
      return;

    const matchup = battle.matchups[battle.currentRound - 1];
    if (matchup) {
      battle.setRoundSongs(matchup.song1, matchup.song2);
    }
  }, [battle.status, battle.currentRound, battle.mode, battle.matchups]);

  // Navigate to results when finished
  useEffect(() => {
    if (battle.status === 'finished') {
      navigate('/results');
    }
  }, [battle.status, navigate]);

  // Collect used song IDs
  const usedSong1Ids = battle.rounds.map((r) => r.song1?.id).filter(Boolean);
  const usedSong2Ids = battle.rounds.map((r) => r.song2?.id).filter(Boolean);

  function handleCustomPick1(song) {
    const song2 = currentRound?.song2 || null;
    battle.setRoundSongs(song, song2);
  }

  function handleCustomPick2(song) {
    const song1 = currentRound?.song1 || null;
    battle.setRoundSongs(song1, song);
  }

  async function handleYouVsAIPick(song) {
    // User picks for their artist, then AI responds
    const userArtistNum = battle.aiControlledArtist === 1 ? 2 : 1;

    if (userArtistNum === 1) {
      battle.setRoundSongs(song, null);
    } else {
      battle.setRoundSongs(null, song);
    }

    setAiLoading(true);
    try {
      const aiResult = await battle.getAISongPick(song);
      if (userArtistNum === 1) {
        battle.setRoundSongs(song, aiResult.song);
      } else {
        battle.setRoundSongs(aiResult.song, song);
      }
      if (aiResult.commentary) {
        setCommentary(aiResult.commentary);
      }
    } catch (err) {
      console.error('AI pick failed:', err);
    } finally {
      setAiLoading(false);
    }
  }

  const handleVote = useCallback(
    async (choice) => {
      if (battle.votingMode === 'audience') {
        await castVote(choice);
      } else {
        // Solo mode — immediately decide
        battle.voteRound(choice);
        setRoundLocked(true);
        setTimeout(() => {
          battle.finishRound(choice);
          setRoundLocked(false);
          setCommentary('');
        }, 1200);
      }
    },
    [battle, castVote]
  );

  // For audience mode: check if enough votes to auto-advance
  useEffect(() => {
    if (battle.votingMode !== 'audience' || !currentRound) return;
    // Auto-advance after voting window (host can also manually advance)
  }, [votes]);

  function handleAdvanceRound() {
    if (!currentRound) return;
    const winner = votes.votes1 >= votes.votes2 ? 1 : 2;
    battle.finishRound(winner);
    setCommentary('');
  }

  const bothSongsReady = currentRound?.song1 && currentRound?.song2;
  const showPickers =
    (battle.mode === 'custom' || battle.mode === 'youvsai') &&
    battle.status === 'active';

  if (!initialized && battle.status !== 'active') {
    return (
      <div className="battle-page">
        <div className="battle-loading">Setting up the battle...</div>
      </div>
    );
  }

  return (
    <div className="battle-page">
      <Scoreboard
        artist1={battle.artist1}
        artist2={battle.artist2}
        score1={battle.score1}
        score2={battle.score2}
        currentRound={battle.currentRound}
        totalRounds={battle.totalRounds}
      />

      {battle.votingMode === 'audience' && battle.qrUrl && (
        <QRCodeDisplay url={battle.qrUrl} sessionToken={battle.sessionToken} />
      )}

      {commentary && <div className="battle-commentary">{commentary}</div>}

      <RoundDisplay
        round={currentRound}
        onVote={handleVote}
        hasVoted={hasVoted || roundLocked}
        votes={votes}
        votingMode={battle.votingMode}
      />

      {battle.votingMode === 'audience' && bothSongsReady && (
        <LiveVoteTally
          votes1={votes.votes1}
          votes2={votes.votes2}
          artist1Name={battle.artist1?.name}
          artist2Name={battle.artist2?.name}
        />
      )}

      {battle.votingMode === 'audience' && bothSongsReady && (
        <button className="advance-btn" onClick={handleAdvanceRound}>
          Lock in votes & next round
        </button>
      )}

      {showPickers && (
        <div className="battle-pickers">
          {battle.mode === 'custom' && (
            <>
              {!currentRound?.song1 && (
                <SongPicker
                  songs={battle.songs1}
                  usedSongIds={usedSong1Ids}
                  onPick={handleCustomPick1}
                  artistName={battle.artist1?.name}
                />
              )}
              {!currentRound?.song2 && (
                <SongPicker
                  songs={battle.songs2}
                  usedSongIds={usedSong2Ids}
                  onPick={handleCustomPick2}
                  artistName={battle.artist2?.name}
                />
              )}
            </>
          )}

          {battle.mode === 'youvsai' && !bothSongsReady && !aiLoading && (
            <SongPicker
              songs={
                battle.aiControlledArtist === 1 ? battle.songs2 : battle.songs1
              }
              usedSongIds={
                battle.aiControlledArtist === 1 ? usedSong2Ids : usedSong1Ids
              }
              onPick={handleYouVsAIPick}
              artistName={
                battle.aiControlledArtist === 1
                  ? battle.artist2?.name
                  : battle.artist1?.name
              }
            />
          )}

          {aiLoading && (
            <div className="ai-thinking">Claude is picking a counter...</div>
          )}
        </div>
      )}
    </div>
  );
}
