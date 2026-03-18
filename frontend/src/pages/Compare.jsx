import React from 'react';
import { Swords } from 'lucide-react';

const Compare = () => {
  const competitors = [
    { id: 1, img: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6", name: "User_Alpha", roast: "Looking like a background character in a low-budget indie film." },
    { id: 2, img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d", name: "User_Beta", roast: "The 'I just woke up' look only works if you actually look good." }
  ];

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black italic tracking-tighter text-[var(--accent)]">THE SHOWDOWN</h1>
        <p className="text-[10px] font-bold opacity-40 uppercase tracking-[0.4em] mt-2">Pick the worst burn</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-center relative">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 bg-[var(--bg)] p-4 rounded-full border-4 border-[var(--card)] text-[var(--accent)] shadow-xl shadow-indigo-500/20 hidden md:block">
          <Swords size={32} />
        </div>

        {competitors.map((user) => (
          <div key={user.id} className="group relative bg-[var(--card)] rounded-[3rem] overflow-hidden shadow-xl hover:shadow-indigo-500/10 transition-all cursor-pointer">
            <img src={user.img} alt="comp" className="w-full h-[400px] object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8 text-white">
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">@{user.name}</span>
              <p className="text-sm font-medium mt-2 italic leading-relaxed">"{user.roast}"</p>
              <button className="mt-6 w-full py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl font-black text-xs uppercase tracking-widest group-hover:bg-[var(--accent)] group-hover:border-transparent transition-all">
                VOTE THIS BURN
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Compare;