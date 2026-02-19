import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import VoteButtons from '../components/voting/VoteButtons';
import LiveVoteTally from '../components/voting/LiveVoteTally';
import { useVoting } from '../hooks/useVoting';
import './AudienceVote.css';

export default function AudienceVote() {
  const { sessionToken } = useParams();
  const [session, setSession] = useState(null);
  const [battle, setBattle] = useState(null);
  const [currentRound, setCurrentRound] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { votes, hasVoted, castVote } = useVoting(
    battle?.id,
    currentRound?.round_number
  );

  // Load session and battle data
  useEffect(() => {
    async function loadSession() {
      try {
        const { data: sess, error: sessErr } = await supabase
          .from('sessions')
          .select('*, battles(*)')
          .eq('qr_token', sessionToken)
          .eq('is_active', true)
          .single();

        if (sessErr || !sess) {
          setError('Session not found or expired.');
          setLoading(false);
          return;
        }

        setSession(sess);
        setBattle(sess.battles);

        // Get current active round
        const { data: rounds } = await supabase
          .from('rounds')
          .select('*')
          .eq('battle_id', sess.battle_id)
          .is('winner', null)
          .order('round_number', { ascending: true })
          .limit(1);

        if (rounds?.length) {
          setCurrentRound(rounds[0]);
        }

        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }

    loadSession();
  }, [sessionToken]);

  // Subscribe to round changes
  useEffect(() => {
    if (!battle?.id) return;

    const channel = supabase
      .channel(`rounds-${battle.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rounds',
          filter: `battle_id=eq.${battle.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            if (!payload.new.winner) {
              setCurrentRound(payload.new);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [battle?.id]);

  if (loading) {
    return (
      <div className="audience-page">
        <div className="audience-loading">Joining battle...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="audience-page">
        <div className="audience-error">{error}</div>
      </div>
    );
  }

  if (!currentRound) {
    return (
      <div className="audience-page">
        <div className="audience-waiting">
          <h2>Waiting for next round...</h2>
          <p>The host will start the next round soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="audience-page">
      <header className="audience-header">
        <span className="audience-title">VERSUS</span>
        <span className="audience-round">
          Round {currentRound.round_number}
        </span>
      </header>

      {hasVoted ? (
        <div className="audience-voted">
          <h2>Vote recorded!</h2>
          <LiveVoteTally
            votes1={votes.votes1}
            votes2={votes.votes2}
            artist1Name={currentRound.song1_name || 'Song 1'}
            artist2Name={currentRound.song2_name || 'Song 2'}
          />
          <p className="audience-wait-msg">Waiting for round to finish...</p>
        </div>
      ) : (
        <div className="audience-vote-section">
          <h2>Who wins this round?</h2>
          <VoteButtons
            song1={{
              name: currentRound.song1_name,
              artistName: currentRound.song1_artist,
            }}
            song2={{
              name: currentRound.song2_name,
              artistName: currentRound.song2_artist,
            }}
            onVote={castVote}
            disabled={hasVoted}
          />
        </div>
      )}
    </div>
  );
}
