import React, { useState } from 'react';
import { Heart } from 'lucide-react';

const HeartSlider = ({ initialValue = 50, onChange }) => {
  const [val, setVal] = useState(initialValue);

  const handleChange = (e) => {
    const newVal = e.target.value;
    setVal(newVal);
    if (onChange) onChange(newVal);
  };

  return (
    <div className="flex items-center gap-3 w-full max-w-[160px] py-2">
      <Heart 
        size={16} 
        className={`transition-all duration-300 ${val > 60 ? 'fill-red-500 text-red-500 scale-110' : 'text-gray-400'}`} 
      />
      <input 
        type="range" 
        min="0" 
        max="100" 
        value={val} 
        onChange={handleChange}
        className="heart-range flex-1 cursor-pointer"
      />
    </div>
  );
};

export default HeartSlider;