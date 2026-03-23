import React from 'react';
import { Skull, Flame, TrendingDown } from 'lucide-react';
import api from '../api/axiosConfig';

const Leaderboard = () => {
  const [scope, setScope] = React.useState('country');
  const [victims, setVictims] = React.useState([]);

  React.useEffect(() => {
    const loadRankings = async () => {
      try {
        const res = await api.get('/roasts/rankings', {
          params: { scope, country: 'Unknown', region: 'Unknown' },
        });
        const rows = (res.data?.rankings || []).map((r) => ({
          rank: r.rank,
          name: r.username,
          score: r.roastScore.toFixed(1),
          status: r.roastScore >= 80 ? 'Nuclear' : r.roastScore >= 40 ? 'Charred' : 'Heating Up',
        }));
        setVictims(rows);
      } catch (error) {
        console.error('Ranking fetch failed', error);
        setVictims([]);
      }
    };
    loadRankings();
  }, [scope]);

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-black italic tracking-tighter text-red-500 uppercase">Hall of Shame</h1>
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-[0.3em] mt-1 text-[var(--text)]">The most cooked users on the platform</p>
        </div>
        <Skull size={40} className="text-red-500/20" />
      </div>

      <div className="space-y-4">
        <div className="flex gap-2 mb-3">
          {['country', 'region', 'world'].map((value) => (
            <button
              key={value}
              onClick={() => setScope(value)}
              className={`px-3 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${
                scope === value ? 'bg-red-500 text-white' : 'bg-[var(--card)] border border-white/10'
              }`}
            >
              {value}
            </button>
          ))}
        </div>
        {victims.map((v) => (
          <div key={v.rank} className="flex items-center gap-4 bg-[var(--card)] p-2 pr-8 rounded-[2rem] shadow-lg shadow-indigo-500/5 hover:scale-[1.02] transition-transform cursor-default">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl 
              ${v.rank === 1 ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'bg-indigo-50 dark:bg-white/5 text-[var(--accent)]'}`}>
              #{v.rank}
            </div>
            
            <div className="flex-1">
              <h3 className="font-bold text-lg">{v.name}</h3>
              <div className="flex items-center gap-2">
                <Flame size={12} className="text-orange-500" />
                <span className="text-[10px] font-black uppercase tracking-tighter opacity-40">{v.status}</span>
              </div>
            </div>

            <div className="text-right">
              <p className="text-2xl font-black italic tracking-tighter text-red-500">{v.score}</p>
              <p className="text-[8px] font-bold opacity-30 uppercase tracking-widest">Heat Level</p>
            </div>
          </div>
        ))}
        {victims.length === 0 && (
          <p className="text-sm opacity-50 font-bold">No ranking data yet.</p>
        )}
      </div>

      <div className="mt-12 p-8 bg-indigo-50/50 dark:bg-white/5 rounded-[2.5rem] border-2 border-dashed border-indigo-500/10 text-center">
        <TrendingDown className="mx-auto mb-4 opacity-20" size={32} />
        <p className="text-xs font-bold opacity-40 uppercase tracking-widest leading-loose">
          Keep getting roasted to <br /> find your name here.
        </p>
      </div>
    </div>
  );
};

export default Leaderboard;