import { useEffect, useCallback, useState } from 'react';
import { supabase, supabaseConfigured } from '../lib/supabase';

export function useVoting(battleId, roundNumber) {
  const [votes, setVotes] = useState({ votes1: 0, votes2: 0 });
  const [hasVoted, setHasVoted] = useState(false);

  // Subscribe to realtime vote updates
  useEffect(() => {
    if (!battleId || !roundNumber || !supabaseConfigured) return;

    // Fetch current vote counts
    async function fetchVotes() {
      const { data } = await supabase
        .from('votes')
        .select('choice')
        .eq('round_id', `${battleId}-${roundNumber}`);

      if (data) {
        const v1 = data.filter((v) => v.choice === 1).length;
        const v2 = data.filter((v) => v.choice === 2).length;
        setVotes({ votes1: v1, votes2: v2 });
      }
    }

    fetchVotes();

    const channel = supabase
      .channel(`votes-${battleId}-${roundNumber}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'votes',
          filter: `round_id=eq.${battleId}-${roundNumber}`,
        },
        (payload) => {
          setVotes((prev) => ({
            votes1:
              payload.new.choice === 1 ? prev.votes1 + 1 : prev.votes1,
            votes2:
              payload.new.choice === 2 ? prev.votes2 + 1 : prev.votes2,
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [battleId, roundNumber]);

  // Check if this device already voted this round
  useEffect(() => {
    if (!supabaseConfigured) {
      setHasVoted(false);
      return;
    }
    const voterId = localStorage.getItem('versus_voter_id');
    if (!voterId || !battleId || !roundNumber) {
      setHasVoted(false);
      return;
    }

    async function checkVote() {
      const { data } = await supabase
        .from('votes')
        .select('id')
        .eq('round_id', `${battleId}-${roundNumber}`)
        .eq('voter_id', voterId)
        .maybeSingle();

      setHasVoted(!!data);
    }

    checkVote();
  }, [battleId, roundNumber]);

  const castVote = useCallback(
    async (choice) => {
      if (!supabaseConfigured) return;

      let voterId = localStorage.getItem('versus_voter_id');
      if (!voterId) {
        voterId = crypto.randomUUID();
        localStorage.setItem('versus_voter_id', voterId);
      }

      const { error } = await supabase.from('votes').insert({
        round_id: `${battleId}-${roundNumber}`,
        voter_id: voterId,
        choice,
      });

      if (error) {
        if (error.code === '23505') {
          // Unique violation — already voted
          setHasVoted(true);
          return;
        }
        throw error;
      }

      setHasVoted(true);
    },
    [battleId, roundNumber]
  );

  return { votes, hasVoted, castVote };
}
