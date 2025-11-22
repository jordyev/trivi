import React, { useState, useEffect, useRef } from 'react';
import { Heart, Sparkles, ArrowRight, RefreshCw, Stethoscope, PenTool, Trophy, Music, Volume2, VolumeX, Scroll, Crown, Upload } from 'lucide-react';
import TriviaGame from './components/TriviaGame';
import { generateLoveLetter } from './services/geminiService';

enum GameState {
  INTRO = 'INTRO',
  PLAYING = 'PLAYING',
  WON = 'WON',
  LETTER = 'LETTER',
}

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.INTRO);
  const [loveLetter, setLoveLetter] = useState<string>("");
  const [displayedLetter, setDisplayedLetter] = useState<string>("");
  const [isLoadingLetter, setIsLoadingLetter] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [particles, setParticles] = useState<{id: number, x: number, y: number, color: string}[]>([]);

  // Effect for Typewriter
  useEffect(() => {
    if (gameState === GameState.LETTER && loveLetter) {
      setDisplayedLetter("");
      let i = 0;
      const timer = setInterval(() => {
        if (i < loveLetter.length) {
          setDisplayedLetter((prev) => prev + loveLetter.charAt(i));
          i++;
        } else {
          clearInterval(timer);
        }
      }, 60); // Slightly slower for story reading feel
      return () => clearInterval(timer);
    }
  }, [gameState, loveLetter]);

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log("Audio play failed:", e));
      }
      setIsMusicPlaying(!isMusicPlaying);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && audioRef.current) {
      const url = URL.createObjectURL(file);
      audioRef.current.src = url;
      audioRef.current.play().then(() => {
        setIsMusicPlaying(true);
      }).catch(e => console.error("Error playing uploaded file:", e));
    }
  };

  const startGame = () => {
    setGameState(GameState.PLAYING);
    // Try to start music on user interaction if not already playing
    if (audioRef.current && !isMusicPlaying) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          setIsMusicPlaying(true);
        }).catch(e => console.log("Auto-play blocked, user must click music button manually"));
      }
    }
  };

  const startConfetti = () => {
    const colors = ['#f43f5e', '#fb7185', '#fda4af', '#e11d48', '#FFD700'];
    const newParticles = [];
    for(let i=0; i<50; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: -10 - Math.random() * 20,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    setParticles(newParticles);
  };

  const handleWin = () => {
    setGameState(GameState.WON);
    startConfetti();
  };

  const handleRevealSurprise = async () => {
    setIsLoadingLetter(true);
    const letter = await generateLoveLetter();
    setLoveLetter(letter);
    setIsLoadingLetter(false);
    setGameState(GameState.LETTER);
  };

  const restartGame = () => {
    setGameState(GameState.PLAYING);
    setParticles([]);
    setDisplayedLetter("");
  };

  // Determine background based on state
  const getBackgroundClass = () => {
    switch (gameState) {
      case GameState.LETTER:
        return "bg-black"; // Pitch black for magic story
      case GameState.PLAYING:
        return ""; // Transparent to let TriviaGame dynamic background show
      case GameState.WON:
        return "bg-gradient-to-br from-amber-950 via-yellow-900 to-stone-950"; // Royal Golden Finale
      default: // INTRO
        return "bg-[conic-gradient(at_top,_var(--tw-gradient-stops))] from-rose-100 via-indigo-50 to-amber-50"; // Light magical dawn for intro
    }
  };

  const bgClass = getBackgroundClass();

  return (
    <div className={`min-h-screen ${bgClass} flex flex-col items-center justify-center font-sans overflow-hidden relative selection:bg-romantic-200 transition-colors duration-1000`}>
      
      {/* Background Audio - Sin Bandera: Te Vi Venir */}
      <audio 
        ref={audioRef} 
        loop 
        src="https://ia601406.us.archive.org/16/items/sin-bandera-te-vi-venir/Sin%20Bandera%20-%20Te%20Vi%20Venir.mp3" 
      />

      {/* Music Controls */}
      <div className="fixed top-4 right-4 z-50 flex gap-2">
        <label className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all shadow-lg cursor-pointer group" title="Cargar tu música">
          <Upload size={24} className="text-slate-500 group-hover:text-white transition-colors" />
          <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
        </label>

        <button
          onClick={toggleMusic}
          className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all shadow-lg group"
          title={isMusicPlaying ? "Pausar música" : "Reproducir música"}
        >
          {isMusicPlaying ? (
            <div className="relative">
              <Volume2 size={24} className="text-slate-600 group-hover:text-white transition-colors" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
            </div>
          ) : (
            <VolumeX size={24} className="text-slate-400" />
          )}
        </button>
      </div>

      {/* Background Decor (Only show in light modes/Intro) */}
      {gameState === GameState.INTRO && (
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <div className="absolute top-10 left-10 text-romantic-200 animate-float opacity-50">
            <Heart size={48} />
          </div>
          <div className="absolute bottom-20 right-10 text-romantic-200 animate-pulse-slow opacity-50">
            <Heart size={64} />
          </div>
          <div className="absolute top-1/2 left-4 text-romantic-100 animate-bounce opacity-30">
            <Sparkles size={32} />
          </div>
          {/* Extra magical particles */}
          <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-gold-300 rounded-full animate-ping"></div>
          <div className="absolute bottom-1/3 left-1/3 w-1 h-1 bg-romantic-300 rounded-full animate-ping delay-300"></div>
        </div>
      )}

      {/* Star Field for Trivia & Story Mode (Dark backgrounds) */}
      {(gameState === GameState.LETTER || gameState === GameState.PLAYING || gameState === GameState.WON) && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
           <div className="absolute top-1/4 left-1/4 w-0.5 h-0.5 bg-white rounded-full animate-pulse shadow-[0_0_5px_white]"></div>
           <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-blue-200 rounded-full animate-pulse delay-300 shadow-[0_0_8px_cyan]"></div>
           <div className="absolute bottom-1/4 right-1/4 w-0.5 h-0.5 bg-purple-200 rounded-full animate-pulse delay-700"></div>
           <div className="absolute top-10 right-20 w-1 h-1 bg-gold-200 rounded-full animate-twinkle"></div>
           {gameState === GameState.LETTER && (
             <div className="absolute top-10 right-10 text-gold-500 opacity-20 animate-float">
               <Crown size={100} />
             </div>
           )}
        </div>
      )}

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-4xl px-4">
        
        {/* Header - Conditional Rendering */}
        {gameState === GameState.INTRO && (
          <header className="text-center mb-8 relative z-20">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gold-300/20 rounded-full blur-3xl -z-10 animate-pulse"></div>
            <h1 className="font-fantasy text-6xl sm:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-romantic-600 via-gold-500 to-romantic-600 drop-shadow-sm mb-4 animate-float">
              Princesa Liz
            </h1>
            <div className="flex items-center justify-center gap-2 text-gold-600 font-fantasy tracking-[0.2em] uppercase text-sm sm:text-base">
              <div className="h-[1px] w-8 bg-gold-400"></div>
              <span>La Aventura Comienza</span>
              <div className="h-[1px] w-8 bg-gold-400"></div>
            </div>
          </header>
        )}

        {/* Dynamic Content */}
        <div className={`${gameState === GameState.PLAYING || gameState === GameState.LETTER ? 'w-full' : 'bg-white/90 backdrop-blur-md rounded-[2rem] shadow-2xl border-4 border-double border-gold-200 p-8 sm:p-12 max-w-2xl mx-auto relative overflow-hidden'} min-h-[450px] flex flex-col items-center justify-center transition-all duration-500`}>
          
          {/* Decorative corners for Intro */}
          {gameState === GameState.INTRO && (
             <>
                <div className="absolute top-4 left-4 w-16 h-16 border-t-4 border-l-4 border-gold-300 rounded-tl-3xl opacity-50"></div>
                <div className="absolute top-4 right-4 w-16 h-16 border-t-4 border-r-4 border-gold-300 rounded-tr-3xl opacity-50"></div>
                <div className="absolute bottom-4 left-4 w-16 h-16 border-b-4 border-l-4 border-gold-300 rounded-bl-3xl opacity-50"></div>
                <div className="absolute bottom-4 right-4 w-16 h-16 border-b-4 border-r-4 border-gold-300 rounded-br-3xl opacity-50"></div>
             </>
          )}
          
          {gameState === GameState.INTRO && (
            <div className="text-center space-y-8 animate-fade-in relative z-10">
              <div className="relative mx-auto w-40 h-40">
                 <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-20"></div>
                 <div className="relative w-full h-full bg-gradient-to-tr from-blue-50 to-white rounded-full border-4 border-gold-200 flex items-center justify-center shadow-lg group overflow-hidden">
                    <Stethoscope className="w-20 h-20 text-blue-500 group-hover:scale-110 transition-transform duration-500" />
                    <Crown className="absolute -top-1 w-12 h-12 text-gold-500 drop-shadow-md animate-bounce" />
                 </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl sm:text-4xl font-fantasy text-slate-800">
                  ¿Quién salvará el Reino?
                </h2>
                <p className="text-slate-600 text-lg font-serif leading-relaxed max-w-md mx-auto italic">
                  "Solo una doctora con un corazón puro y una mente brillante puede superar las 10 pruebas y reclamar su destino."
                </p>
              </div>
              
              <button 
                onClick={startGame}
                className="group relative inline-flex items-center justify-center px-10 py-4 text-lg font-bold text-white transition-all duration-300 bg-gradient-to-r from-romantic-500 to-gold-500 font-fantasy rounded-full hover:shadow-[0_0_20px_rgba(244,63,94,0.5)] hover:-translate-y-1 focus:outline-none ring-offset-2 focus:ring-2 ring-gold-400 overflow-hidden"
              >
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-gold-400 to-romantic-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                <span className="relative flex items-center">
                   Iniciar Travesía <Sparkles className="ml-2 w-5 h-5 animate-pulse" />
                </span>
              </button>
            </div>
          )}

          {gameState === GameState.PLAYING && (
            <div className="w-full animate-fade-in">
              <TriviaGame onWin={handleWin} />
            </div>
          )}

          {gameState === GameState.WON && (
            <div className="text-center space-y-6 animate-fade-in relative z-10">
              {/* Simple CSS Confetti */}
              {particles.map((p) => (
                <div 
                  key={p.id}
                  className="fixed w-3 h-3 rounded-full"
                  style={{
                    left: `${p.x}%`,
                    top: `${Math.abs(p.y)}%`,
                    backgroundColor: p.color,
                    animation: `fall 3s linear infinite`,
                    animationDelay: `${Math.random()}s`
                  }}
                />
              ))}
              
              <div className="w-24 h-24 bg-green-900/50 backdrop-blur-sm border-2 border-green-500 rounded-full flex items-center justify-center mx-auto text-green-400 animate-bounce shadow-[0_0_20px_rgba(74,222,128,0.4)]">
                <Trophy size={48} />
              </div>
              <h2 className="text-3xl font-handwriting text-gold-300 drop-shadow-lg">¡Felicidades Doctora!</h2>
              <p className="text-indigo-100 text-lg">
                Has superado todas las pruebas del reino.<br/>
                Tu leyenda está lista para ser contada.
              </p>
              
              <button 
                onClick={handleRevealSurprise}
                disabled={isLoadingLetter}
                className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold shadow-lg hover:shadow-[0_0_20px_rgba(236,72,153,0.6)] hover:scale-105 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 border border-white/20 mx-auto"
              >
                {isLoadingLetter ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Invocando Magia...</span>
                  </>
                ) : (
                  <>
                    <Scroll className="w-5 h-5 fill-current" />
                    <span>Leer Historia</span>
                  </>
                )}
              </button>
            </div>
          )}

          {gameState === GameState.LETTER && (
            <div className="text-center w-full max-w-3xl animate-fade-in flex flex-col items-center justify-center min-h-[60vh]">
              
              <div className="relative p-8 md:p-16 border-y-2 border-gold-500/30 bg-gradient-to-b from-transparent via-gold-900/5 to-transparent">
                {/* Glow Effect Container */}
                <div className="mb-10">
                  <Crown className="w-12 h-12 mx-auto text-gold-500 mb-4 animate-pulse drop-shadow-[0_0_15px_rgba(234,179,8,0.8)]" />
                  <h3 className="font-fantasy text-4xl md:text-6xl text-gold-300 drop-shadow-[0_0_10px_rgba(234,179,8,0.3)] tracking-widest">
                    Érase una vez...
                  </h3>
                </div>
                
                <div className="font-fantasy text-xl md:text-3xl leading-loose text-gold-100 text-shadow-magic text-justify md:text-center">
                  {displayedLetter}
                  <span className="inline-block w-2 h-8 md:h-10 bg-gold-400 ml-1 animate-pulse align-middle shadow-[0_0_10px_#facc15]"></span>
                </div>
                
                {displayedLetter.length === loveLetter.length && (
                   <div className="mt-12 animate-fade-in transition-opacity duration-1000">
                      <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-gold-500 to-transparent mb-4"></div>
                      <p className="text-gold-400 font-handwriting text-2xl">Con amor eterno</p>
                   </div>
                )}
              </div>
              
              {displayedLetter.length === loveLetter.length && (
                <div className="mt-8 flex justify-center gap-4 opacity-50 hover:opacity-100 transition-opacity">
                  <button 
                    onClick={restartGame}
                    className="text-slate-400 hover:text-white text-sm font-semibold uppercase tracking-wider flex items-center gap-2 transition-colors"
                  >
                    <RefreshCw size={16} /> Volver al inicio
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
      
      {/* Footer */}
      {gameState !== GameState.LETTER && (
        <footer className={`absolute bottom-4 text-center w-full text-sm ${gameState === GameState.PLAYING ? 'text-slate-500' : 'text-romantic-400'} transition-colors`}>
          Hecho con amor ❤️ para Liz de Jordy
        </footer>
      )}

      {/* Global Styles for Animations */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
        .text-shadow-magic {
          text-shadow: 0 0 5px #ca8a04, 0 0 15px #eab308;
        }
        @keyframes twinkle {
            0%, 100% { opacity: 0.2; transform: scale(0.8); }
            50% { opacity: 1; transform: scale(1.2); }
        }
        .animate-twinkle {
            animation: twinkle 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default App;