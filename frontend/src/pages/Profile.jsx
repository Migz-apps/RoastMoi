import React, { useState, useEffect } from 'react';
import { Sun, Moon, Bell, ShieldCheck, Edit3 } from 'lucide-react';
import StealthToggle from '../components/StealthToggle';
import api from '../api/axiosConfig';

const Profile = () => {
  // ── Theme state — initialise from what main.jsx already applied ──────────
  const [isDark, setIsDark] = useState(
    () => document.documentElement.classList.contains('dark')
  );

  // ── Stealth & notifications ───────────────────────────────────────────────
  const [isStealth, setIsStealth] = useState(
    () => localStorage.getItem('isStealth') === 'true'
  );
  const [victimTag, setVictimTag] = useState(true);
  const [myPosts, setMyPosts] = useState([]);
  const [interactionNotifications] = useState([
    'Alex_Code commented on your post.',
    'S_Lila followed you.',
    'Miguel liked your roast.',
  ]);

  // ── Keep <html> class in sync when user manually toggles ─────────────────
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [isDark]);

  // ── If the OS theme changes while on this page, keep the toggle in sync ──
  // (only if the user hasn't manually overridden it this session)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      // Only follow the OS if the user hasn't explicitly clicked the toggle
      // We detect "explicit" by whether localStorage has a stored preference
      if (!localStorage.getItem('themeOverride')) {
        setIsDark(e.matches);
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // ── Persist stealth ───────────────────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem('isStealth', isStealth);
  }, [isStealth]);

  useEffect(() => {
    const fetchMine = async () => {
      try {
        const [meRes, feedRes] = await Promise.all([api.get('/auth/me'), api.get('/roasts/feed')]);
        const me = meRes.data?.user?.username;
        const mine = (feedRes.data || []).filter((p) => p.username === me);
        setMyPosts(mine);
      } catch (error) {
        console.error('Profile content fetch failed', error);
      }
    };
    fetchMine();
  }, []);

  // ── Manual theme toggle — mark as user override ───────────────────────────
  const handleThemeToggle = () => {
    const next = !isDark;
    setIsDark(next);
    // Remember the user's explicit choice so OS changes don't override it
    localStorage.setItem('themeOverride', next ? 'dark' : 'light');
  };

  return (
    <div className="max-w-xl mx-auto py-12 px-6 animate-in fade-in
                    slide-in-from-bottom-4 duration-700">
      <div className="bg-[var(--card)] rounded-[3rem] p-10 shadow-2xl
                      shadow-indigo-500/5 transition-all duration-500">

        {/* ── Header ──────────────────────────────────────────────────── */}
        <div className="flex justify-between items-start mb-10">
          <div className="relative">
            <div className={`w-24 h-24 rounded-[2rem] flex items-center justify-center
                            text-4xl font-black text-white italic shadow-lg
                            transition-all duration-500
                            ${isStealth
                              ? 'bg-slate-800 shadow-slate-900/40 grayscale'
                              : 'bg-gradient-to-br from-[var(--accent)] to-fuchsia-400 shadow-indigo-500/20'}`}>
              {isStealth ? '?' : 'M'}
            </div>
            {/* Online indicator */}
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[var(--bg)]
                            rounded-full flex items-center justify-center
                            border-4 border-[var(--card)]">
              <div className={`w-2 h-2 rounded-full animate-pulse
                              ${isStealth ? 'bg-slate-400' : 'bg-green-500'}`} />
            </div>
          </div>

          {/* Theme toggle */}
          <button
            onClick={handleThemeToggle}
            className="p-4 bg-indigo-50 dark:bg-white/5 rounded-2xl
                       hover:scale-110 active:scale-95 transition-all
                       text-[var(--accent)]"
            title="Toggle appearance"
          >
            {isDark ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        </div>

        {/* ── Identity ────────────────────────────────────────────────── */}
        <div className="mb-10">
          <h1 className="text-4xl font-black tracking-tighter mb-1">
            {isStealth ? 'Ghost Roaster' : 'Miguel Mazimpaka'}
          </h1>
          <p className="text-[var(--accent)] font-bold text-sm tracking-wide
                        opacity-80 uppercase">
            {isStealth ? '@anonymous_entity' : '@miguel_m • Professional Roaster'}
          </p>
        </div>

        {/* ── Stealth toggle ───────────────────────────────────────────── */}
        <StealthToggle isStealth={isStealth} onToggle={setIsStealth} />

        {/* ── Victim Tags ──────────────────────────────────────────────── */}
        <div className="mt-4 flex items-center justify-between p-6
                        bg-indigo-50/30 dark:bg-black/20 rounded-[2rem] mb-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-white/5
                            flex items-center justify-center text-orange-500">
              <Bell size={20} />
            </div>
            <div>
              <h4 className="font-black text-sm uppercase tracking-tight">Victim Tags</h4>
              <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">
                Alerts on new roasts
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={victimTag}
            onChange={() => setVictimTag(!victimTag)}
            className="w-6 h-6 accent-[var(--accent)] cursor-pointer"
          />
        </div>

        {/* ── Stats ───────────────────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className="text-center bg-indigo-50/50 dark:bg-black/20
                          py-6 rounded-[2rem]">
            <p className="text-2xl font-black tracking-tighter">128</p>
            <p className="text-[10px] font-bold uppercase opacity-40
                          tracking-widest mt-1">Victims</p>
          </div>
          <div className="text-center bg-indigo-50/50 dark:bg-black/20
                          py-6 rounded-[2rem]">
            <p className="text-2xl font-black tracking-tighter">45</p>
            <p className="text-[10px] font-bold uppercase opacity-40
                          tracking-widest mt-1">Following</p>
          </div>
          <div className="text-center bg-red-50 dark:bg-red-500/10
                          py-6 rounded-[2rem]">
            <p className="text-2xl font-black tracking-tighter text-red-500">12k</p>
            <p className="text-[10px] font-bold uppercase text-red-400/60
                          tracking-widest mt-1">Heat Score</p>
          </div>
        </div>

        {/* ── Actions ─────────────────────────────────────────────────── */}
        <div className="space-y-4">
          <button className="w-full py-5 bg-[var(--accent)] text-white
                             dark:text-black font-black rounded-3xl
                             hover:brightness-110 active:scale-[0.98] transition-all
                             flex items-center justify-center gap-3
                             shadow-xl shadow-indigo-500/20">
            <Edit3 size={20} /> Edit Identity
          </button>
          <button className="w-full py-5 border-2 border-indigo-50
                             dark:border-white/5 text-gray-400 font-bold
                             rounded-3xl hover:bg-indigo-50 dark:hover:bg-white/5
                             transition-all flex items-center justify-center gap-3">
            <ShieldCheck size={20} /> Privacy Vault
          </button>
        </div>

        <div className="mt-10">
          <h3 className="font-black text-lg mb-3">Interaction Notifications</h3>
          <div className="space-y-2">
            {interactionNotifications.map((note, i) => (
              <div key={i} className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-black/20 text-sm">
                {note}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <h3 className="font-black text-lg mb-3">My Content</h3>
          <div className="space-y-3">
            {myPosts.map((post) => (
              <div key={post.id} className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-black/20">
                <p className="text-sm font-bold mb-2">{post.caption || post.roast_text}</p>
                <div className="text-xs opacity-50">Likes: 0 • Comments: 0</div>
              </div>
            ))}
            {myPosts.length === 0 && <p className="text-sm opacity-50">No content yet.</p>}
          </div>
        </div>

        {/* ── Footer ──────────────────────────────────────────────────── */}
        <p className="text-center mt-10 text-[10px] font-bold opacity-20
                      uppercase tracking-[0.3em]">
          Member since Dec 2025
        </p>
      </div>
    </div>
  );
};

export default Profile;