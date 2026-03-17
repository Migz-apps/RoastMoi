import React, { useState } from 'react';
import { Layers } from 'lucide-react';

const Compare = () => {
  const [img1, setImg1] = useState(null);
  const [img2, setImg2] = useState(null);

  const checkSize = (file) => file && file.size <= 30 * 1024;

  return (
    <div className="max-w-md mx-auto pt-10 px-4 text-center">
      <h1 className="text-3xl font-black italic mb-8 text-orange-500 uppercase">Comparison Mode</h1>
      
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="border-2 border-dashed border-gray-700 aspect-square rounded-xl flex items-center justify-center p-2 text-xs">
          <input type="file" onChange={(e) => setImg1(e.target.files[0])} className="hidden" id="c1" />
          <label htmlFor="c1" className="cursor-pointer">{img1 ? "Ready" : "Image 1"}</label>
        </div>
        <div className="border-2 border-dashed border-gray-700 aspect-square rounded-xl flex items-center justify-center p-2 text-xs">
          <input type="file" onChange={(e) => setImg2(e.target.files[0])} className="hidden" id="c2" />
          <label htmlFor="c2" className="cursor-pointer">{img2 ? "Ready" : "Image 2"}</label>
        </div>
      </div>

      <button className="w-full bg-orange-600 p-4 rounded-xl font-bold flex items-center justify-center gap-2">
        <Layers size={20}/> WHO IS WORSE?
      </button>
    </div>
  );
};

export default Compare;