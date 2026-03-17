import React from 'react';

const BurnSlider = ({ level, setLevel }) => {
  const vibes = ["Friendly", "Sassy", "Spicy", "Mean", "Brutal", "Savage", "Violent", "War Crime", "Fatal", "Delete Life"];
  
  return (
    <div className="w-full space-y-4 p-4 bg-gray-900 rounded-lg border border-red-900">
      <div className="flex justify-between font-mono text-xs">
        <span className="text-gray-400">LEVEL: {level}</span>
        <span className="text-red-500 uppercase tracking-widest">{vibes[level - 1]}</span>
      </div>
      <input 
        type="range" min="1" max="10" value={level} 
        onChange={(e) => setLevel(e.target.value)}
        className="w-full accent-red-600 cursor-pointer"
      />
    </div>
  );
};

export default BurnSlider;