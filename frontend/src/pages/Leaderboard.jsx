import React from 'react';
import { Trophy } from 'lucide-react';

const Leaderboard = () => {
  const leaders = [
    { name: "Salty_Boi", score: 1500, roast: "The '30KB' look" },
    { name: "Anon_User", score: 1200, roast: "Mirror Breaker" },
    { name: "ReactGod", score: 900, roast: "Walking Syntax Error" },
  ];

  return (
    <div className="max-w-md mx-auto pt-10 px-4">
      <div className="flex items-center justify-center gap-4 mb-10">
        <Trophy className="text-yellow-500" size={40} />
        <h1 className="text-4xl font-black italic">HALL OF SHAME</h1>
      </div>

      <div className="space-y-4">
        {leaders.map((lead, i) => (
          <div key={i} className="flex items-center justify-between p-4 bg-gray-950 border border-gray-900 rounded-2xl">
            <div>
              <p className="text-xs text-red-500 font-bold">RANK #{i+1}</p>
              <p className="font-bold">{lead.name}</p>
              <p className="text-xs text-gray-500 italic">"{lead.roast}"</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-black">{lead.score}</p>
              <p className="text-[10px] text-gray-600">STING POINTS</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Leaderboard;