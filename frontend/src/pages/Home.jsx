import React, { useState, useEffect } from 'react';
import { MessageCircle, Flame, Share2, AlertCircle, Loader2 } from 'lucide-react';
import ReportModal from '../components/ReportModal';
import api from '../api/axiosConfig';

const Home = () => {
  const [reportOpen, setReportOpen] = useState(false);
  const [activeTarget, setActiveTarget] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const res = await api.get('/roasts/feed');
        setPosts(res.data);
      } catch (err) {
        console.error("Feed error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeed();
  }, []);

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-[var(--accent)]" size={40} /></div>;

  return (
    <div className="max-w-xl mx-auto pt-6 px-4">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-3xl font-black italic text-[var(--accent)] uppercase tracking-tighter">Home</h1>
          <p className="text-xs font-bold opacity-50 uppercase tracking-[0.2em]">Latest posts and roasts</p>
        </div>
      </div>

      <div className="space-y-12 pb-24">
        {posts.length === 0 ? (
          <p className="text-center opacity-40 font-bold uppercase tracking-widest py-20">No roasts yet. Be the first victim.</p>
        ) : (
          posts.map(post => (
            <div key={post.id} className="bg-[var(--card)] rounded-[3rem] overflow-hidden shadow-2xl">
              <div className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[var(--accent)] flex items-center justify-center font-bold text-white uppercase">{post.username?.[0] || 'U'}</div>
                  <span className="font-black text-sm uppercase tracking-tight">{post.is_anonymous ? "Ghost User" : post.username}</span>
                </div>
                <button onClick={() => { setActiveTarget(post.username); setReportOpen(true); }} className="p-2 opacity-20 hover:opacity-100 hover:text-red-500 transition-all">
                  <AlertCircle size={18} />
                </button>
              </div>
              {post.media_type === 'video' ? (
                <video src={`http://localhost:5000${post.image_url}`} className="w-full h-80 object-cover" controls />
              ) : (
                <img src={`http://localhost:5000${post.image_url}`} className="w-full h-80 object-cover grayscale hover:grayscale-0 transition-all duration-700" alt="target" />
              )}
              <div className="p-8">
                {post.caption && <p className="text-sm opacity-80 mb-3">{post.caption}</p>}
                <p className="text-lg font-bold leading-relaxed italic mb-6">"{post.roast_text}"</p>
                {post.post_type === 'vs' && post.vs_image_url && (
                  <img src={`http://localhost:5000${post.vs_image_url}`} className="w-full h-40 object-cover rounded-2xl mb-6" alt="vs target" />
                )}
                <div className="flex items-center justify-between opacity-60">
                   <div className="flex items-center gap-6">
                    <button className="flex items-center gap-2 font-black text-xs uppercase"><Flame size={20} className="text-orange-500" /> 0</button>
                    <button className="flex items-center gap-2 font-black text-xs uppercase"><MessageCircle size={20} /> 0</button>
                  </div>
                  <Share2 size={20} className="cursor-pointer" />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <ReportModal isOpen={reportOpen} onClose={() => setReportOpen(false)} targetName={activeTarget} />
    </div>
  );
};

export default Home;