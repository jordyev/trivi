import React, { useState, useEffect, useRef } from 'react';

interface LoveCatcherProps {
  onWin: () => void;
}

interface Point {
  x: number;
  y: number;
  life: number; // For fading trail
}

interface GameObject {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  emoji: string;
  type: 'heart' | 'gift' | 'bomb';
  radius: number;
  sliced: boolean;
  opacity: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const LoveCatcher: React.FC<LoveCatcherProps> = ({ onWin }) => {
  const [score, setScore] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const [isGameActive, setIsGameActive] = useState(true);

  // Game State Refs (to avoid re-renders on every frame)
  const scoreRef = useRef(0);
  const objectsRef = useRef<GameObject[]>([]);
  const trailRef = useRef<Point[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const lastSpawnTime = useRef(0);
  const nextId = useRef(0);
  const mousePos = useRef({ x: 0, y: 0, isDown: false });

  const GRAVITY = 0.25;
  const WIN_SCORE = 100;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Handle Resize
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = 400; // Fixed height
      }
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Input Handlers
    const handleStart = (e: MouseEvent | TouchEvent) => {
      mousePos.current.isDown = true;
      updateMousePos(e);
    };

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!mousePos.current.isDown) return; // Only cut when pressing/dragging? Or just hovering?
      // For Fruit Ninja usually it's always cutting if holding down, 
      // but for web mouse it's easier to just track mouse move as a cut or require click-drag.
      // Let's require click-drag (or touch-drag) for the "Ninja" feel.
      updateMousePos(e);
    };

    const handleEnd = () => {
      mousePos.current.isDown = false;
      // Clear trail on lift? No, let it fade naturally.
    };

    const updateMousePos = (e: any) => {
      const rect = canvas.getBoundingClientRect();
      let clientX, clientY;
      
      if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      const x = clientX - rect.left;
      const y = clientY - rect.top;
      
      mousePos.current.x = x;
      mousePos.current.y = y;

      // Add point to trail if down
      if (mousePos.current.isDown) {
        trailRef.current.push({ x, y, life: 1.0 });
      }
    };

    // Add Listeners
    canvas.addEventListener('mousedown', handleStart);
    canvas.addEventListener('mousemove', handleMove);
    canvas.addEventListener('mouseup', handleEnd);
    canvas.addEventListener('touchstart', handleStart, { passive: false });
    canvas.addEventListener('touchmove', handleMove, { passive: false });
    canvas.addEventListener('touchend', handleEnd);

    // Game Loop
    const update = (time: number) => {
      if (!isGameActive) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Clear Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // --- 1. Spawn Objects ---
      if (time - lastSpawnTime.current > 700) { // Every 700ms
        spawnObject(canvas.width, canvas.height);
        lastSpawnTime.current = time;
      }

      // --- 2. Update & Draw Trail ---
      updateTrail(ctx);

      // --- 3. Update & Draw Objects ---
      updateObjects(ctx, canvas.width, canvas.height);

      // --- 4. Update & Draw Particles ---
      updateParticles(ctx);

      // Check Win
      if (scoreRef.current >= WIN_SCORE) {
        setIsGameActive(false);
        onWin();
        return;
      }

      requestRef.current = requestAnimationFrame(update);
    };

    requestRef.current = requestAnimationFrame(update);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(requestRef.current);
      canvas.removeEventListener('mousedown', handleStart);
      canvas.removeEventListener('mousemove', handleMove);
      canvas.removeEventListener('mouseup', handleEnd);
      canvas.removeEventListener('touchstart', handleStart);
      canvas.removeEventListener('touchmove', handleMove);
      canvas.removeEventListener('touchend', handleEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  const spawnObject = (w: number, h: number) => {
    const margin = 40;
    const x = margin + Math.random() * (w - margin * 2);
    // Throw upwards
    const vy = -10 - Math.random() * 5; // Velocity Y
    // Throw towards center horizontally
    const direction = x < w / 2 ? 1 : -1;
    const vx = direction * (1 + Math.random() * 3);

    const rand = Math.random();
    let type: GameObject['type'] = 'heart';
    let emoji = '❤️';
    
    if (rand > 0.8) {
      type = 'bomb';
      emoji = '🌩️';
    } else if (rand > 0.6) {
      type = 'gift';
      emoji = '🎁';
    }

    objectsRef.current.push({
      id: nextId.current++,
      x,
      y: h + 50, // Start below screen
      vx,
      vy,
      rotation: 0,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      emoji,
      type,
      radius: 30,
      sliced: false,
      opacity: 1,
    });
  };

  const updateTrail = (ctx: CanvasRenderingContext2D) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // Fade trail points
    for (let i = trailRef.current.length - 1; i >= 0; i--) {
      trailRef.current[i].life -= 0.1;
      if (trailRef.current[i].life <= 0) {
        trailRef.current.splice(i, 1);
      }
    }

    if (trailRef.current.length < 2) return;

    // Draw trail
    ctx.beginPath();
    ctx.moveTo(trailRef.current[0].x, trailRef.current[0].y);
    for (let i = 1; i < trailRef.current.length; i++) {
      const p = trailRef.current[i];
      // Quadratic bezier for smoothness
      // ctx.lineTo(p.x, p.y); 
       const prev = trailRef.current[i - 1];
       const xc = (prev.x + p.x) / 2;
       const yc = (prev.y + p.y) / 2;
       ctx.quadraticCurveTo(prev.x, prev.y, xc, yc);
    }
    // Final stroke
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'; // Outer glow
    ctx.stroke();
    
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f43f5e'; // Inner core
    ctx.stroke();
  };

  const updateObjects = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Check collisions with blade (last few points of trail)
    // We check the line segments of the trail against the circle of the object
    
    const activeTrail = trailRef.current.filter(p => p.life > 0.5); // Only fresh trail cuts

    for (let i = objectsRef.current.length - 1; i >= 0; i--) {
      const obj = objectsRef.current[i];

      // Physics
      obj.x += obj.vx;
      obj.y += obj.vy;
      obj.vy += GRAVITY;
      obj.rotation += obj.rotationSpeed;

      // Remove if fallen off screen
      if (obj.y > h + 100) {
        objectsRef.current.splice(i, 1);
        continue;
      }

      // Check Collision if not sliced
      if (!obj.sliced && activeTrail.length >= 2) {
        // Simple distance check to mouse/last trail point is often enough for fast movement
        // But let's check distance to latest trail points
        for (const p of activeTrail) {
          const dx = p.x - obj.x;
          const dy = p.y - obj.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          
          if (dist < obj.radius + 10) { // Hit!
            sliceObject(obj);
            break;
          }
        }
      }

      // Draw
      ctx.save();
      ctx.translate(obj.x, obj.y);
      ctx.rotate(obj.rotation);
      ctx.globalAlpha = obj.opacity;
      
      if (obj.sliced) {
        // Fading out
        obj.opacity -= 0.05;
        obj.x += obj.vx; // Continue moving
        obj.y += obj.vy; 
        if (obj.opacity <= 0) {
           objectsRef.current.splice(i, 1);
        }
      } 
      
      ctx.font = "48px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(obj.emoji, 0, 5); // Slight offset for baseline
      
      ctx.restore();
    }
  };

  const sliceObject = (obj: GameObject) => {
    obj.sliced = true;
    
    // Spawn particles
    const color = obj.type === 'bomb' ? '#64748b' : (obj.type === 'gift' ? '#a855f7' : '#f43f5e');
    for(let i=0; i<8; i++) {
        particlesRef.current.push({
            id: Math.random(),
            x: obj.x,
            y: obj.y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 1.0,
            color
        });
    }

    // Logic
    if (obj.type === 'bomb') {
        scoreRef.current = Math.max(0, scoreRef.current - 15);
        // Maybe screen shake?
    } else if (obj.type === 'gift') {
        scoreRef.current = Math.min(WIN_SCORE, scoreRef.current + 15);
    } else {
        scoreRef.current = Math.min(WIN_SCORE, scoreRef.current + 5);
    }
    setScore(scoreRef.current);
  };

  const updateParticles = (ctx: CanvasRenderingContext2D) => {
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const p = particlesRef.current[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.05;

          if (p.life <= 0) {
              particlesRef.current.splice(i, 1);
              continue;
          }

          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
      }
  };

  return (
    <div className="w-full h-full flex flex-col items-center">
      {/* Score Bar */}
      <div className="mb-2 w-full max-w-md bg-white rounded-full h-6 border-2 border-romantic-200 overflow-hidden relative shadow-sm z-10">
        <div 
          className="h-full bg-gradient-to-r from-romantic-400 to-romantic-600 transition-all duration-200 ease-out flex items-center justify-center text-xs font-bold text-white"
          style={{ width: `${score}%` }}
        >
          {score > 0 && `${score}%`}
        </div>
      </div>

      <div className="relative w-full flex-1 rounded-2xl overflow-hidden cursor-none touch-none border-2 border-romantic-100 bg-gradient-to-b from-blue-50/50 to-white/50 shadow-inner">
         <canvas ref={canvasRef} className="w-full h-full block" />
         
         {!isGameActive && (
             <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-20">
                 <p className="text-xl font-bold text-romantic-600">¡Completado!</p>
             </div>
         )}
         
         <div className="absolute top-4 right-4 pointer-events-none text-right opacity-40">
            <p className="text-xs text-romantic-800 font-bold">PUNTOS</p>
            <p className="text-2xl font-handwriting text-romantic-600">{score}</p>
         </div>
      </div>
      
      <p className="mt-2 text-xs text-romantic-400 text-center">
         Usa tu mouse o dedo como una espada
      </p>
    </div>
  );
};

export default LoveCatcher;