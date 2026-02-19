import { createContext, useContext, useReducer } from 'react';

const BattleContext = createContext(null);

const TOTAL_ROUNDS = 20;

const initialState = {
  // Battle config
  mode: null, // 'ai' | 'custom' | 'youvsai'
  votingMode: null, // 'solo' | 'audience'
  artist1: null,
  artist2: null,
  songs1: [],
  songs2: [],

  // Battle progress
  battleId: null,
  status: 'idle', // 'idle' | 'setup' | 'active' | 'finished'
  currentRound: 0,
  rounds: [], // { roundNumber, song1, song2, winner, votes1, votes2 }
  matchups: [], // Pre-generated for AI mode

  // Audience mode
  sessionToken: null,
  qrUrl: null,

  // You vs AI
  aiControlledArtist: null, // 1 or 2

  // Scores
  score1: 0,
  score2: 0,
};

function battleReducer(state, action) {
  switch (action.type) {
    case 'SET_MODE':
      return { ...state, mode: action.payload };

    case 'SET_VOTING_MODE':
      return { ...state, votingMode: action.payload };

    case 'SET_ARTISTS':
      return {
        ...state,
        artist1: action.payload.artist1,
        artist2: action.payload.artist2,
      };

    case 'SET_SONGS':
      return {
        ...state,
        songs1: action.payload.songs1,
        songs2: action.payload.songs2,
      };

    case 'SET_BATTLE_ID':
      return { ...state, battleId: action.payload };

    case 'SET_MATCHUPS':
      return { ...state, matchups: action.payload };

    case 'START_BATTLE':
      return {
        ...state,
        status: 'active',
        currentRound: 1,
        rounds: [],
        score1: 0,
        score2: 0,
      };

    case 'SET_CURRENT_ROUND_SONGS': {
      const existingRound = state.rounds.find(
        (r) => r.roundNumber === state.currentRound
      );
      if (existingRound) {
        return {
          ...state,
          rounds: state.rounds.map((r) =>
            r.roundNumber === state.currentRound
              ? { ...r, song1: action.payload.song1, song2: action.payload.song2 }
              : r
          ),
        };
      }
      return {
        ...state,
        rounds: [
          ...state.rounds,
          {
            roundNumber: state.currentRound,
            song1: action.payload.song1,
            song2: action.payload.song2,
            winner: null,
            votes1: 0,
            votes2: 0,
          },
        ],
      };
    }

    case 'RECORD_VOTE': {
      const { roundNumber, choice } = action.payload;
      return {
        ...state,
        rounds: state.rounds.map((r) => {
          if (r.roundNumber !== roundNumber) return r;
          return {
            ...r,
            votes1: choice === 1 ? r.votes1 + 1 : r.votes1,
            votes2: choice === 2 ? r.votes2 + 1 : r.votes2,
          };
        }),
      };
    }

    case 'SET_ROUND_VOTES': {
      const { roundNumber, votes1, votes2 } = action.payload;
      return {
        ...state,
        rounds: state.rounds.map((r) =>
          r.roundNumber === roundNumber ? { ...r, votes1, votes2 } : r
        ),
      };
    }

    case 'FINISH_ROUND': {
      const { roundNumber, winner } = action.payload;
      const newScore1 =
        state.score1 + (winner === 1 ? 1 : 0);
      const newScore2 =
        state.score2 + (winner === 2 ? 1 : 0);
      const nextRound = state.currentRound + 1;
      const isFinished = state.currentRound >= TOTAL_ROUNDS;

      return {
        ...state,
        rounds: state.rounds.map((r) =>
          r.roundNumber === roundNumber ? { ...r, winner } : r
        ),
        score1: newScore1,
        score2: newScore2,
        currentRound: isFinished ? state.currentRound : nextRound,
        status: isFinished ? 'finished' : state.status,
      };
    }

    case 'SET_SESSION': {
      return {
        ...state,
        sessionToken: action.payload.token,
        qrUrl: action.payload.qrUrl,
      };
    }

    case 'SET_AI_CONTROLLED_ARTIST':
      return { ...state, aiControlledArtist: action.payload };

    case 'SET_STATUS':
      return { ...state, status: action.payload };

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}

export function BattleProvider({ children }) {
  const [state, dispatch] = useReducer(battleReducer, initialState);

  return (
    <BattleContext.Provider value={{ state, dispatch }}>
      {children}
    </BattleContext.Provider>
  );
}

export function useBattleContext() {
  const context = useContext(BattleContext);
  if (!context) {
    throw new Error('useBattleContext must be used within a BattleProvider');
  }
  return context;
}

export { TOTAL_ROUNDS };
