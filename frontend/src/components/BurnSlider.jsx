import React from 'react';

const BurnSlider = ({ level, setLevel }) => {
  // Fun, teen-centric labels for the intensity
  const vibes = [
    "Soft", 
    "Sassy", 
    "Spicy", 
    "Roasted", 
    "Burnt", 
    "Savage", 
    "Violent", 
    "Emotional Damage", 
    "Fatal", 
    "Nuclear"
  ];
  
  return (
    <div className="w-full space-y-4 p-6 bg-black/30 rounded-[2rem] border border-gray-800/50 backdrop-blur-sm">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Intensity</p>
          <p className="text-lg font-bold text-[var(--accent)] italic uppercase tracking-tighter">
            {vibes[level - 1]}
          </p>
        </div>
        <span className="text-2xl font-black opacity-20 italic">0{level}</span>
      </div>

      <div className="relative flex items-center">
        <input 
          type="range" 
          min="1" 
          max="10" 
          value={level} 
          onChange={(e) => setLevel(parseInt(e.target.value))}
          className="burn-range w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-[var(--accent)]"
        />
      </div>

      <style jsx>{`
        .burn-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 24px;
          height: 24px;
          background: var(--accent);
          border-radius: 8px;
          cursor: pointer;
          box-shadow: 0 0 15px var(--accent);
          transition: transform 0.2s ease;
        }
        .burn-range::-webkit-slider-thumb:hover {
          transform: scale(1.1) rotate(5deg);
        }
      `}</style>
    </div>
  );
};

export default BurnSlider;