import React, { useState, useEffect, useRef } from 'react';
import { Heart, Phone, Calculator, AlertCircle, CheckCircle, XCircle, Trophy, ScrollText, Sword, Shield, Skull, Sparkles, Eye } from 'lucide-react';

interface Question {
  id: number;
  category: string;
  text: string;
  options: string[];
  correctAnswer: number; // Index 0-3
  explanation: string;
}

interface TriviaGameProps {
  onWin: () => void;
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    category: "Fisiología Cardíaca",
    text: "¿Cuál es el principal ión responsable de la fase 0 de despolarización rápida en los miocitos ventriculares?",
    options: ["Calcio (Ca++)", "Potasio (K+)", "Sodio (Na+)", "Cloro (Cl-)"],
    correctAnswer: 2,
    explanation: "La entrada rápida de Na+ a través de los canales rápidos de sodio causa la fase 0."
  },
  {
    id: 2,
    category: "Patología",
    text: "¿Qué hallazgo histológico se considera patognomónico del Linfoma de Hodgkin?",
    options: ["Cuerpos de Psammoma", "Células de Reed-Sternberg", "Células en anillo de sello", "Granulomas caseificantes"],
    correctAnswer: 1,
    explanation: "Las células de Reed-Sternberg (ojos de búho) son clásicas del Hodgkin."
  },
  {
    id: 3,
    category: "Farmacología",
    text: "¿Cuál es el mecanismo de acción principal del Ondansetrón utilizado como antiemético?",
    options: ["Antagonista dopaminérgico D2", "Agonista serotoninérgico 5-HT4", "Antagonista serotoninérgico 5-HT3", "Antagonista histaminérgico H1"],
    correctAnswer: 2,
    explanation: "Bloquea selectivamente los receptores 5-HT3 en la zona gatillo quimiorreceptora."
  },
  {
    id: 4,
    category: "Semiología",
    text: "En la auscultación cardíaca, ¿qué patología sugiere un desdoblamiento FIJO del segundo ruido (S2)?",
    options: ["Estenosis Aórtica", "Comunicación Interauricular (CIA)", "Bloqueo de rama izquierda", "Insuficiencia Mitral"],
    correctAnswer: 1,
    explanation: "La CIA provoca un volumen constante en el VD, manteniendo el desdoblamiento en inspiración y espiración."
  },
  {
    id: 5,
    category: "Anatomía",
    text: "¿Cuál es el hueso sesamoideo más grande del cuerpo humano?",
    options: ["Pisiforme", "Hioides", "Rótula (Patela)", "Fabela"],
    correctAnswer: 2,
    explanation: "La rótula es el hueso sesamoideo más grande, ubicado en el tendón del cuádriceps femoral."
  },
  {
    id: 6,
    category: "Biología Celular",
    text: "¿En qué organelo celular se lleva a cabo principalmente el Ciclo de Krebs?",
    options: ["Retículo Endoplasmático", "Citosol", "Matriz Mitocondrial", "Aparato de Golgi"],
    correctAnswer: 2,
    explanation: "El Ciclo de Krebs (ácido cítrico) ocurre en la matriz mitocondrial en eucariotas."
  },
  {
    id: 7,
    category: "Inmunología",
    text: "¿Cuál es la inmunoglobulina más abundante en el suero sanguíneo?",
    options: ["IgA", "IgM", "IgE", "IgG"],
    correctAnswer: 3,
    explanation: "La IgG representa aproximadamente el 75-80% de los anticuerpos en el suero."
  },
  {
    id: 8,
    category: "Neumología",
    text: "¿Qué células del epitelio alveolar son las responsables de la producción de surfactante pulmonar?",
    options: ["Neumocitos tipo I", "Neumocitos tipo II", "Macrófagos alveolares", "Células de Clara"],
    correctAnswer: 1,
    explanation: "Los neumocitos tipo II sintetizan y secretan el surfactante para reducir la tensión superficial."
  },
  {
    id: 9,
    category: "Genética",
    text: "¿Cuál es el codón de inicio universal que codifica para la Metionina en eucariotas?",
    options: ["UAA", "UAG", "AUG", "UGA"],
    correctAnswer: 2,
    explanation: "AUG es el codón de inicio (Start codon) en la traducción del ARNm."
  },
  {
    id: 10,
    category: "Cardiología Romántica",
    text: "Jordy presenta taquicardia sinusal severa, midriasis y euforia solo al ver a la Dra. Liz. ¿Cuál es el tratamiento definitivo?",
    options: ["Adenosina 6mg IV", "Maniobras vagales", "Un beso de Liz", "Amiodarona 300mg"],
    correctAnswer: 2,
    explanation: "Es la única cura para este tipo de arritmia sentimental. ❤️"
  }
];

const TriviaGame: React.FC<TriviaGameProps> = ({ onWin }) => {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [gameState, setGameState] = useState<'thinking' | 'revealing' | 'correct' | 'wrong'>('thinking');
  const [lifelines, setLifelines] = useState({ fifty: true, phone: true });
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]); // Indices to hide
  const [slashingIndices, setSlashingIndices] = useState<number[]>([]); // Indices currently being "cut"
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [isConsulting, setIsConsulting] = useState(false);

  const applauseAudioRef = useRef<HTMLAudioElement | null>(null);

  const currentQuestion = QUESTIONS[currentQIndex];
  const isLastQuestion = currentQIndex === QUESTIONS.length - 1;

  const handleOptionClick = (index: number) => {
    if (gameState !== 'thinking' || hiddenOptions.includes(index) || slashingIndices.includes(index) || isConsulting) return;
    setSelectedOption(index);
    setGameState('revealing');

    // Dramatic pause
    setTimeout(() => {
      if (index === currentQuestion.correctAnswer) {
        setGameState('correct');
        
        // Reproducir sonido de aplausos
        if (applauseAudioRef.current) {
            applauseAudioRef.current.volume = 0.4;
            applauseAudioRef.current.currentTime = 0;
            applauseAudioRef.current.play().catch(e => console.log("Error reproducir audio aplausos", e));
        }

        setTimeout(() => {
          if (isLastQuestion) {
            onWin();
          } else {
            nextQuestion();
          }
        }, 1500);
      } else {
        setGameState('wrong');
      }
    }, 1500);
  };

  const nextQuestion = () => {
    setCurrentQIndex(prev => prev + 1);
    setSelectedOption(null);
    setGameState('thinking');
    setHiddenOptions([]);
    setHintMessage(null);
  };

  const handleFiftyFifty = () => {
    if (!lifelines.fifty || isConsulting) return;
    
    const correct = currentQuestion.correctAnswer;
    const wrongs = [0, 1, 2, 3].filter(i => i !== correct);
    // Hide 2 random wrongs
    const shuffledWrongs = wrongs.sort(() => Math.random() - 0.5).slice(0, 2);
    
    // 1. Start Slashing Animation
    setSlashingIndices(shuffledWrongs);
    setLifelines({ ...lifelines, fifty: false });

    // 2. After animation finishes, actually hide them
    setTimeout(() => {
      setHiddenOptions(shuffledWrongs);
      setSlashingIndices([]);
    }, 500); // Matches CSS animation duration
  };

  const handlePhoneFriend = () => {
    if (!lifelines.phone || isConsulting) return;
    
    setIsConsulting(true);
    
    // Magic Animation delay
    setTimeout(() => {
      const hints = [
        "Los pergaminos antiguos sugieren que NO es la opción A.",
        "Un hechicero sabio susurró que podría ser la C.",
        "Princesa Liz, confía en tu intuición real.",
        `La runa mágica apunta hacia la letra "${String.fromCharCode(65 + currentQuestion.correctAnswer)}".`
      ];
      setHintMessage(hints[Math.floor(Math.random() * hints.length)]);
      setLifelines({ ...lifelines, phone: false });
      setIsConsulting(false);
    }, 3000); // 3 seconds of mystery
  };

  const restartGame = () => {
    setCurrentQIndex(0);
    setSelectedOption(null);
    setGameState('thinking');
    setHiddenOptions([]);
    setSlashingIndices([]);
    setHintMessage(null);
    setLifelines({ fifty: true, phone: true });
    setIsConsulting(false);
  };

  const getOptionColor = (index: number) => {
    if (hiddenOptions.includes(index)) return 'invisible';
    
    // If currently being slashed, keep it visible but emphasize it slightly
    if (slashingIndices.includes(index)) {
      return "border-2 shadow-md bg-red-950 border-red-800 text-stone-500 scale-95 transition-transform duration-75";
    }

    // Common medieval button styles
    const base = "border-2 shadow-md";

    if (gameState === 'thinking') {
      return selectedOption === index 
        ? `${base} bg-amber-700 border-gold-300 text-white scale-105` 
        : `${base} bg-stone-800 border-stone-600 text-stone-200 hover:bg-stone-700 hover:border-stone-400`;
    }
    
    if (gameState === 'revealing') {
      return selectedOption === index 
        ? `${base} bg-amber-600 border-gold-300 text-white animate-pulse` 
        : `${base} bg-stone-900 border-stone-800 text-stone-600`;
    }

    if (gameState === 'correct' || gameState === 'wrong') {
      if (index === currentQuestion.correctAnswer) {
        return `${base} bg-green-800 border-green-400 text-white shadow-[0_0_15px_rgba(34,197,94,0.6)]`;
      }
      if (index === selectedOption && gameState === 'wrong') {
        return `${base} bg-red-900 border-red-500 text-white`;
      }
      return `${base} bg-stone-900 border-stone-800 text-stone-700 opacity-50`;
    }
    
    return 'bg-stone-800';
  };

  // Dynamic Background Logic based on progress
  const getDynamicBackground = () => {
    if (currentQIndex < 3) {
      // Stage 1: Night / Intellectual (Blue/Slate)
      return "from-slate-900 via-indigo-950 to-black";
    }
    if (currentQIndex < 6) {
      // Stage 2: Mystic / Magic (Purple/Pink)
      return "from-indigo-950 via-purple-900 to-fuchsia-950";
    }
    if (currentQIndex < 9) {
      // Stage 3: Danger / Passion (Red/Rose)
      return "from-rose-950 via-red-900 to-stone-950";
    }
    // Stage 4: Royal / Victory (Gold/Amber)
    return "from-amber-950 via-yellow-900 to-stone-950";
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center font-sans relative">
      {/* Audio Element for Applause */}
      <audio ref={applauseAudioRef} src="https://pixabay.com/es/sound-effects/aplausos-433039/" preload="auto" />
      
      {/* Dynamic Background Overlay */}
      {/* z-0 ensures it is above body background but below content which is usually z-10 or z-auto */}
      <div className={`fixed inset-0 transition-all duration-1000 z-0 bg-gradient-to-br ${getDynamicBackground()}`} />

      {/* Header Title */}
      <div className="mb-4 text-center relative z-10">
        <h2 className="font-fantasy text-2xl text-gold-400 drop-shadow-md tracking-widest uppercase">
          Prueba de Sabiduría
        </h2>
      </div>

      {/* Progress Steps (Shields) */}
      <div className="flex gap-1 sm:gap-2 mb-6 flex-wrap justify-center relative z-10">
        {QUESTIONS.map((_, idx) => (
          <div 
            key={idx} 
            className={`transition-all duration-500 ${
              idx === currentQIndex ? 'text-gold-400 scale-125 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]' : 
              idx < currentQIndex ? 'text-green-500' : 'text-slate-600 opacity-50'
            }`}
          >
            <Shield size={idx === currentQIndex ? 24 : 18} fill={idx <= currentQIndex ? "currentColor" : "none"} />
          </div>
        ))}
      </div>

      {/* Question Scroll */}
      <div className="relative z-10 w-full mb-8 p-6 sm:p-10 animate-fade-in">
        {/* Scroll Background simulation using CSS */}
        <div className="absolute inset-0 bg-amber-50 rounded-sm shadow-xl transform rotate-1 border-y-8 border-amber-800"></div>
        <div className="absolute inset-0 bg-amber-50/80 rounded-sm shadow-inner -rotate-1"></div>
        
        {/* Scroll Rollers */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-[105%] h-6 bg-amber-900 rounded-full shadow-md flex items-center justify-between px-2">
           <div className="w-2 h-2 bg-gold-500 rounded-full"></div>
           <div className="w-2 h-2 bg-gold-500 rounded-full"></div>
        </div>
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-[105%] h-6 bg-amber-900 rounded-full shadow-md flex items-center justify-between px-2">
            <div className="w-2 h-2 bg-gold-500 rounded-full"></div>
            <div className="w-2 h-2 bg-gold-500 rounded-full"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 text-center">
          <span className="block text-amber-800/60 text-xs font-serif tracking-[0.2em] mb-2">
             — {currentQuestion.category} —
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 leading-relaxed">
            {currentQuestion.text}
          </h2>
          <div className="mt-4 text-gold-600 opacity-50">
            <div className="h-[1px] w-24 mx-auto bg-current"></div>
          </div>
        </div>
      </div>

      {/* Lifelines */}
      <div className="flex gap-6 mb-8 w-full justify-center relative z-10">
        <button 
          onClick={handleFiftyFifty}
          disabled={!lifelines.fifty || gameState !== 'thinking' || isConsulting}
          className={`group relative flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
            lifelines.fifty 
              ? 'border-stone-500 bg-stone-800 hover:bg-stone-700 hover:border-gold-400 cursor-pointer' 
              : 'border-stone-800 bg-stone-900 text-stone-700 cursor-not-allowed opacity-50'
          }`}
          title="Espada de la Verdad (50:50)"
        >
          <Sword className={`w-6 h-6 mb-1 ${lifelines.fifty ? 'text-sky-400 group-hover:text-sky-200' : 'text-stone-700'}`} />
          <span className="text-[10px] uppercase tracking-widest text-stone-400">Espada</span>
        </button>
        
        <button 
          onClick={handlePhoneFriend}
          disabled={!lifelines.phone || gameState !== 'thinking' || isConsulting}
          className={`group relative flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
            lifelines.phone
              ? 'border-stone-500 bg-stone-800 hover:bg-stone-700 hover:border-gold-400 cursor-pointer' 
              : 'border-stone-800 bg-stone-900 text-stone-700 cursor-not-allowed opacity-50'
          }`}
          title="Pergamino Ancestral (Pista)"
        >
          <ScrollText className={`w-6 h-6 mb-1 ${lifelines.phone ? 'text-amber-400 group-hover:text-amber-200' : 'text-stone-700'}`} />
          <span className="text-[10px] uppercase tracking-widest text-stone-400">Oráculo</span>
        </button>
      </div>

      {/* ORACLE ANIMATION OVERLAY */}
      {isConsulting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in">
           <div className="relative mb-8">
              {/* Spinning Runes Circle */}
              <div className="w-40 h-40 border-2 border-dashed border-purple-500 rounded-full animate-spin-slow opacity-50 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
              <div className="w-32 h-32 border border-purple-400 rounded-full animate-ping absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20"></div>
              
              {/* Center Eye/Ball */}
              <div className="relative z-10 bg-purple-900 p-6 rounded-full shadow-[0_0_50px_rgba(168,85,247,0.6)] border-2 border-purple-400">
                 <Eye className="w-12 h-12 text-purple-200 animate-pulse" />
              </div>
              
              {/* Floating Particles */}
              <div className="absolute top-0 left-0 animate-float-up text-gold-300 text-xl">✨</div>
              <div className="absolute bottom-0 right-0 animate-float-up text-purple-300 text-xl" style={{ animationDelay: '0.5s' }}>🔮</div>
              <div className="absolute top-10 -right-10 animate-float-up text-blue-300 text-xl" style={{ animationDelay: '1s' }}>📜</div>
           </div>
           
           <p className="text-2xl font-fantasy text-purple-200 tracking-widest animate-pulse text-center px-4">
             Interpretando las Runas...
           </p>
        </div>
      )}

      {/* HINT MESSAGE BOX */}
      {hintMessage && (
        <div className="mb-6 bg-purple-900/80 border border-purple-500 text-purple-100 px-6 py-4 rounded-lg animate-fade-in flex items-start gap-4 shadow-[0_0_20px_rgba(168,85,247,0.3)] max-w-xl relative overflow-hidden z-10">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent"></div>
          <Sparkles size={24} className="shrink-0 text-yellow-400 mt-1 animate-spin-slow" />
          <div>
             <p className="text-xs text-purple-300 uppercase tracking-wider font-bold mb-1">El Oráculo dice:</p>
             <span className="italic font-serif text-lg leading-relaxed">"{hintMessage}"</span>
          </div>
        </div>
      )}

      {/* Options Grid */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
        {currentQuestion.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => handleOptionClick(idx)}
            disabled={gameState !== 'thinking' || slashingIndices.includes(idx) || isConsulting}
            className={`
              relative w-full py-4 px-10 rounded-sm text-left transition-all duration-300 group overflow-hidden
              ${getOptionColor(idx)}
            `}
          >
            {/* Slashing Animation Overlay */}
            {slashingIndices.includes(idx) && (
               <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center overflow-hidden">
                  {/* Diagonal Sword Cut */}
                  <div className="absolute w-full h-1 bg-white shadow-[0_0_15px_white] rotate-[-15deg] animate-slash top-1/2 -left-1/4"></div>
                  <div className="absolute w-full h-[2px] bg-sky-300 shadow-[0_0_10px_cyan] rotate-[-15deg] animate-slash delay-75 top-1/2 -left-1/4"></div>
               </div>
            )}

            {/* Decorative corners for buttons */}
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-current opacity-50"></div>
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-current opacity-50"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-current opacity-50"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-current opacity-50"></div>

            <span className="absolute left-4 text-gold-500 font-serif font-bold text-xl opacity-80">
              {String.fromCharCode(65 + idx)}
            </span>
            <span className="font-serif font-medium text-lg relative z-10">{opt}</span>
          </button>
        ))}
      </div>

      {/* Game Over / Explanation Modal */}
      {gameState === 'wrong' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-stone-900 border-4 border-red-900 rounded-lg p-8 max-w-md text-center shadow-[0_0_50px_rgba(153,27,27,0.5)] relative">
            {/* Chains or decor */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-red-950 px-4 py-1 rounded border border-red-800">
               <span className="text-red-500 font-fantasy tracking-widest text-sm">MISIÓN FALLIDA</span>
            </div>

            <Skull className="w-16 h-16 text-stone-500 mx-auto mb-4" />
            <h3 className="text-2xl font-fantasy text-red-500 mb-4 tracking-wide">¡Has caído en batalla!</h3>
            
            <div className="bg-stone-950 p-4 rounded border border-stone-800 mb-6">
               <p className="text-stone-500 text-sm mb-2 font-serif uppercase">La verdad oculta era:</p>
               <p className="font-bold text-amber-500 text-xl font-serif">
                 {currentQuestion.options[currentQuestion.correctAnswer]}
               </p>
            </div>

            <button 
              onClick={restartGame}
              className="bg-red-900 hover:bg-red-800 text-red-100 font-bold py-3 px-8 rounded-sm border border-red-700 transition-transform hover:scale-105 font-fantasy tracking-wider"
            >
              Reintentar Misión
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default TriviaGame;