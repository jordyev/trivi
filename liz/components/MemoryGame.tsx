import React, { useState, useEffect } from 'react';
import { Heart, Star, Sun, Moon, Cloud, Flower, Music, Gift, Zap, Coffee, Smile } from 'lucide-react';

interface Card {
  id: number;
  iconId: number;
  isFlipped: boolean;
  isMatched: boolean;
}

interface MemoryGameProps {
  onWin: () => void;
}

const ICONS = [
  { id: 1, component: Heart, color: 'text-red-500' },
  { id: 2, component: Star, color: 'text-yellow-500' },
  { id: 3, component: Sun, color: 'text-orange-500' },
  { id: 4, component: Moon, color: 'text-indigo-500' },
  { id: 5, component: Cloud, color: 'text-sky-400' },
  { id: 6, component: Flower, color: 'text-pink-500' },
  { id: 7, component: Music, color: 'text-violet-500' },
  { id: 8, component: Gift, color: 'text-emerald-500' },
  { id: 9, component: Zap, color: 'text-amber-500' },
  { id: 10, component: Coffee, color: 'text-amber-800' },
];

const MemoryGame: React.FC<MemoryGameProps> = ({ onWin }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    initializeGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initializeGame = () => {
    // Create pairs for all 10 icons (20 cards total for increased difficulty)
    const gameIcons = [...ICONS, ...ICONS];
    const shuffled = gameIcons
      .sort(() => Math.random() - 0.5)
      .map((icon, index) => ({
        id: index,
        iconId: icon.id,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(shuffled);
  };

  const handleCardClick = (id: number) => {
    if (isProcessing) return;
    
    const clickedCard = cards.find(c => c.id === id);
    if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched) return;

    // Flip the card
    const newCards = cards.map(c => 
      c.id === id ? { ...c, isFlipped: true } : c
    );
    setCards(newCards);

    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setIsProcessing(true);
      checkForMatch(newFlipped, newCards);
    }
  };

  const checkForMatch = (currentFlippedIds: number[], currentCards: Card[]) => {
    const [firstId, secondId] = currentFlippedIds;
    const firstCard = currentCards.find(c => c.id === firstId);
    const secondCard = currentCards.find(c => c.id === secondId);

    if (firstCard && secondCard && firstCard.iconId === secondCard.iconId) {
      // Match found
      setTimeout(() => {
        const matchedCards = currentCards.map(c => 
          c.id === firstId || c.id === secondId 
            ? { ...c, isMatched: true, isFlipped: true } 
            : c
        );
        setCards(matchedCards);
        setFlippedCards([]);
        setIsProcessing(false);

        // Check win condition
        if (matchedCards.every(c => c.isMatched)) {
          onWin();
        }
      }, 500);
    } else {
      // No match - slightly faster reset (800ms) for "Hard" mode feel
      setTimeout(() => {
        const resetCards = currentCards.map(c => 
          c.id === firstId || c.id === secondId 
            ? { ...c, isFlipped: false } 
            : c
        );
        setCards(resetCards);
        setFlippedCards([]);
        setIsProcessing(false);
      }, 800);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto p-2 sm:p-4">
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 sm:gap-3">
        {cards.map((card) => {
          const iconData = ICONS.find(i => i.id === card.iconId);
          const IconComponent = iconData ? iconData.component : Smile;
          
          return (
            <div
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className="relative aspect-square cursor-pointer perspective-1000 group"
            >
              <div 
                className={`w-full h-full transition-all duration-500 transform-style-3d ${
                  card.isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front of card (Hidden) */}
                <div className="absolute w-full h-full bg-white border-2 border-romantic-300 rounded-lg sm:rounded-xl shadow-sm flex items-center justify-center backface-hidden z-10 hover:shadow-md transition-shadow">
                  <Heart className="w-6 h-6 sm:w-8 sm:h-8 text-romantic-200 fill-romantic-100" />
                </div>

                {/* Back of card (Revealed) */}
                <div className="absolute w-full h-full bg-romantic-50 border-2 border-romantic-400 rounded-lg sm:rounded-xl shadow-inner flex items-center justify-center backface-hidden rotate-y-180">
                  {iconData && (
                    <IconComponent 
                      className={`w-8 h-8 sm:w-10 sm:h-10 ${iconData.color} drop-shadow-sm`} 
                      strokeWidth={2.5}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MemoryGame;