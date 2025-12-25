
import React, { useState, useEffect, useRef } from 'react';
import { GameEngine } from './services/geminiService';
import { GuessResult, Temperature } from './types';
import { 
  Send, Flame, Info, Bell, Briefcase, Menu, 
  MessageCircle, Ghost, Trophy, RefreshCw, HelpCircle 
} from 'lucide-react';

const App: React.FC = () => {
  const [engine, setEngine] = useState<GameEngine | null>(null);
  const [guesses, setGuesses] = useState<GuessResult[]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEngine(new GameEngine());
  }, []);

  const handleGuess = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentGuess.trim() || !engine || isLoading || isWon) return;

    const word = currentGuess.trim().toLowerCase();
    setCurrentGuess('');
    setIsLoading(true);

    try {
      const result = await engine.submitGuess(word);
      if ('word' in result) {
        setGuesses(prev => [result, ...prev]);
        if (result.rank === 1) setIsWon(true);
      } else {
        setExplanation(result.explanation);
      }
    } catch (error) {
      console.error("Game Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGiveUp = async () => {
    if (!engine || isLoading || isWon) return;
    setIsLoading(true);
    try {
      const result = await engine.submitGuess("I give up. Reveal the word.");
      if ('explanation' in result) {
        setExplanation(result.explanation);
        setIsWon(true);
      }
    } catch (error) {
      console.error("Error giving up:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetGame = () => {
    setEngine(new GameEngine());
    setGuesses([]);
    setIsWon(false);
    setExplanation(null);
    setCurrentGuess('');
  };

  const getRankStyles = (rank: number) => {
    if (rank === 1) return { color: 'text-emerald-400', emoji: '🏆' };
    if (rank <= 100) return { color: 'text-[#FF4500]', emoji: '🔥' };
    if (rank <= 1000) return { color: 'text-[#FFD700]', emoji: '💥' };
    return { color: 'text-[#00FFFF]', emoji: null };
  };

  return (
    <div className="flex flex-col min-h-screen font-nunito bg-[#050510] text-white selection:bg-[#00FFFF]/30">
      
      {/* Header Section */}
      <header className="px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-4 group">
          <div className="relative flex items-center">
            <h1 className="text-3xl font-black tracking-tighter flex">
              <span className="dripping-hot">HOT</span>
              <span className="dripping-cold">COLD</span>
            </h1>
            <div className="ml-3 flex items-center gap-2 group-hover:scale-110 transition-transform">
              <div className="relative p-2 bg-[#FF4500]/20 rounded-full">
                <Ghost size={24} className="text-[#FF4500] floating" />
                <div className="absolute -top-1 -right-8 bg-white text-black text-[10px] font-black px-2 py-1 rounded-bl-none rounded-lg shadow-xl whitespace-nowrap">
                  Pssst...
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          {[Info, Bell, Briefcase, Menu].map((Icon, idx) => (
            <button key={idx} className="glass-btn p-3 rounded-full hover:bg-white/10 transition-colors text-white/70 hover:text-white">
              <Icon size={20} />
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center px-4 max-w-2xl mx-auto w-full pb-32">
        
        {/* Counter */}
        <div className="mb-12 text-center">
          <h2 className="text-5xl font-black mb-1 drop-shadow-lg">
            Guesses: <span className="text-[#00FFFF]">{guesses.length}</span>
          </h2>
          {isWon && <p className="text-emerald-400 font-bold tracking-widest uppercase animate-pulse">Secret Word Found!</p>}
        </div>

        {/* Input Bar Area */}
        <div className="w-full mb-8 relative">
          <form 
            onSubmit={handleGuess}
            className="flex items-center bg-[#1a1a2e] rounded-full p-2 pl-6 pr-2 shadow-2xl border border-white/5 focus-within:border-[#00FFFF]/50 transition-all"
          >
            <input 
              type="text"
              value={currentGuess}
              onChange={(e) => setCurrentGuess(e.target.value)}
              disabled={isLoading || isWon}
              placeholder="Try pizza"
              className="bg-transparent border-none focus:ring-0 flex-grow text-xl font-bold placeholder:text-white/20"
            />
            <button 
              type="submit"
              disabled={isLoading || isWon || !currentGuess.trim()}
              className="bg-white text-black px-8 py-3 rounded-full font-black text-sm uppercase tracking-widest hover:bg-[#00FFFF] hover:text-black transition-all active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
            >
              {isLoading ? '...' : 'Guess'}
            </button>
          </form>
          <p className="text-center mt-3 text-white/30 text-xs font-black uppercase tracking-widest">
            Keep it rolling!
          </p>
        </div>

        {/* Results List */}
        <div className="w-full space-y-2 overflow-y-auto max-h-[50vh] pr-2 custom-scrollbar">
          {guesses.map((g, i) => {
            const styles = getRankStyles(g.rank);
            const isActive = i === 0;
            return (
              <div 
                key={g.timestamp}
                className={`flex items-center justify-between p-4 rounded-xl transition-all ${
                  isActive ? 'active-guess' : 'bg-transparent border border-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`text-xl font-black tracking-tight ${isActive ? 'text-[#00FFFF]' : 'text-white'}`}>
                    {g.word}
                  </span>
                  {styles.emoji && <span className="text-lg">{styles.emoji}</span>}
                </div>
                <span className={`text-2xl font-black ${styles.color}`}>
                  #{g.rank === 1 ? '1' : g.rank}
                </span>
              </div>
            );
          })}
          
          {explanation && (
            <div className="p-6 bg-[#1a1a2e] rounded-2xl border border-white/10 mt-6 animate-in fade-in zoom-in-95">
              <h4 className="text-[#FFD700] font-black uppercase tracking-tighter mb-2 flex items-center gap-2">
                <HelpCircle size={18} /> The Truth Revealed
              </h4>
              <p className="text-white/70 text-sm leading-relaxed italic">{explanation}</p>
              <button 
                onClick={resetGame}
                className="mt-4 flex items-center gap-2 text-xs font-black bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full"
              >
                <RefreshCw size={14} /> NEW CHALLENGE
              </button>
            </div>
          )}
          
          {guesses.length === 0 && !explanation && (
            <div className="text-center py-20 opacity-20 select-none">
              <Ghost size={64} className="mx-auto mb-4" />
              <p className="font-black uppercase tracking-widest">Awaiting First Guess</p>
            </div>
          )}
        </div>
      </main>

      {/* Multiplayer Progress Bar Footer */}
      <footer className="fixed bottom-0 left-0 w-full bg-[#050510] border-t border-white/5 px-8 py-6">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          <div className="relative h-1 bg-white/10 rounded-full w-full">
            {/* Mock players on the progress line */}
            {[0.1, 0.25, 0.45, 0.7, 0.85].map((pos, i) => (
              <div 
                key={i}
                className="absolute top-1/2 -translate-y-1/2 group"
                style={{ left: `${pos * 100}%` }}
              >
                <div className="w-3 h-3 bg-white/20 rounded-full hover:bg-[#00FFFF] transition-colors cursor-help border-2 border-[#050510]" />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white text-black text-[8px] font-black px-1 rounded">
                  PLAYER_{i+100}
                </div>
              </div>
            ))}
            {/* Current Player Indicator */}
            <div 
              className="absolute top-1/2 -translate-y-1/2 transition-all duration-1000"
              style={{ left: `${Math.min(guesses.length * 2, 98)}%` }}
            >
              <div className="w-5 h-5 bg-[#FF4500] rounded-full shadow-[0_0_15px_#FF4500] border-2 border-white" />
            </div>
          </div>
          
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
            <div className="flex gap-4">
              <button onClick={resetGame} className="hover:text-white transition-colors">Restart</button>
              {!isWon && guesses.length > 5 && (
                <button onClick={handleGiveUp} className="hover:text-white transition-colors">Give Up</button>
              )}
            </div>
            <span>1 / 3 Session Progress</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default App;
