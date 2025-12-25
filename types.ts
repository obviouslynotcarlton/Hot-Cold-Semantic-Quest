
export enum Temperature {
  WINNER = 'WINNER!',
  BURNING_HOT = 'Burning Hot!!',
  VERY_HOT = 'Very Hot',
  HOT = 'Hot',
  WARMER = 'Getting Warmer',
  COLD = 'Cold / Not Close'
}

export interface GuessResult {
  word: string;
  rank: number;
  temperature: Temperature;
  timestamp: number;
}

export interface GameState {
  guesses: GuessResult[];
  status: 'playing' | 'won' | 'revealed';
  secretWord?: string;
}
