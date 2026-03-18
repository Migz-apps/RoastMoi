import React, { useState } from 'react';
import { MessageCircle, Flame, Share2, AlertCircle, Skull, Ghost, Laugh } from 'lucide-react';
import ReportModal from '../components/ReportModal';

const Home = () => {
  const [reportOpen, setReportOpen] = useState(false);
  const [activeTarget, setActiveTarget] = useState("");

  const dummyPosts = [
    { id: 1, username: "Miguel_Dev", imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500", roastText: "You look like a high-end fashion model... for a store that only sells disappointment.", likes: 84 },
    { id: 2, username: "Leila_Rose", imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500", roastText: "The AI found more bugs in your outfit than in your last React project.", likes: 120 }
  ];

  const triggerReport = (name) => {
    setActiveTarget(name);
    setReportOpen(true);
  };

  return (
    <div className="max-w-xl mx-auto pt-6 px-4">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-3xl font-black italic text-[var(--accent)] uppercase tracking-tighter">RoastMoi</h1>
          <p className="text-xs font-bold opacity-50 uppercase tracking-[0.2em]">Latest Carnage</p>
        </div>
      </div>

      <div className="space-y-12 pb-24">
        {dummyPosts.map(post => (
          <div key={post.id} className="bg-[var(--card)] rounded-[3rem] overflow-hidden shadow-2xl shadow-indigo-500/5">
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[var(--accent)]" />
                <span className="font-black text-sm uppercase tracking-tight">{post.username}</span>
              </div>
              <button onClick={() => triggerReport(post.username)} className="p-2 opacity-20 hover:opacity-100 hover:text-red-500 transition-all">
                <AlertCircle size={18} />
              </button>
            </div>

            <img src={post.imageUrl} className="w-full h-80 object-cover grayscale hover:grayscale-0 transition-all duration-700" alt="target" />

            <div className="p-8">
              <p className="text-lg font-bold leading-relaxed italic mb-6">"{post.roastText}"</p>
              
              {/* Quick-Sting Emoji Buttons */}
              <div className="flex gap-2 mb-8">
                {['💀', '🔥', '🤣', '🤌'].map((emoji) => (
                  <button key={emoji} className="flex-1 py-3 bg-indigo-50/50 dark:bg-white/5 rounded-2xl text-xl hover:scale-110 active:scale-90 transition-all">
                    {emoji}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between opacity-60">
                <div className="flex items-center gap-6">
                  <button className="flex items-center gap-2 font-black text-xs uppercase"><Flame size={20} className="text-orange-500" /> {post.likes}</button>
                  <button className="flex items-center gap-2 font-black text-xs uppercase"><MessageCircle size={20} /> 12</button>
                </div>
                <Share2 size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <ReportModal isOpen={reportOpen} onClose={() => setReportOpen(false)} targetName={activeTarget} />
    </div>
  );
};

export default Home;