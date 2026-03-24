import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Settings, Moon, Sun, ShieldCheck, Pencil, BadgeCheck, Grid3X3, MessageCircle, Clapperboard, Tags } from 'lucide-react';
import api from '../api/axiosConfig';

const Profile = () => {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');
  const [profile, setProfile] = useState(null);
  const [myPosts, setMyPosts] = useState([]);
  const [formData, setFormData] = useState({ fullName: '', notificationsEnabled: true, isStealth: false });
  const settingsRef = useRef(null);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [isDark]);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [profileRes, feedRes] = await Promise.all([api.get('/auth/profile'), api.get('/roasts/feed')]);
        const p = profileRes.data?.profile;
        setProfile(p);
        setFormData({
          fullName: p?.full_name || '',
          notificationsEnabled: Boolean(p?.notifications_enabled),
          isStealth: Boolean(p?.is_stealth),
        });
        const me = p?.username;
        const mine = (feedRes.data || []).filter((p) => p.username === me);
        setMyPosts(mine);
      } catch (error) {
        console.error('Profile content fetch failed', error);
      }
    };
    fetchProfileData();
  }, []);

  useEffect(() => {
    const onPointerDown = (event) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const handleThemeToggle = async () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem('themeOverride', next ? 'dark' : 'light');
    setFormData((prev) => ({ ...prev }));
  };

  const tabbedContent = useMemo(() => {
    if (activeTab === 'videos') return myPosts.filter((p) => p.media_type === 'video');
    if (activeTab === 'comments') return [];
    if (activeTab === 'tags') return [];
    return myPosts;
  }, [activeTab, myPosts]);

  const handleSaveProfile = async () => {
    try {
      await api.patch('/auth/profile', formData);
      const res = await api.get('/auth/profile');
      setProfile(res.data.profile);
      setEditOpen(false);
      setSettingsOpen(false);
    } catch (error) {
      console.error('Save profile failed', error);
    }
  };

  const handleVerify = async () => {
    try {
      await api.post('/auth/profile/verify');
      setProfile((prev) => ({ ...prev, is_verified: true }));
      setSettingsOpen(false);
    } catch (error) {
      console.error('Verification update failed', error);
    }
  };

  if (!profile) {
    return <div className="max-w-5xl mx-auto px-6 py-12">Loading profile...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-start justify-between gap-8">
        <div className="flex items-start gap-5">
          <div className={`w-24 h-24 rounded-full overflow-hidden grid place-items-center text-3xl font-black ${formData.isStealth ? 'bg-slate-700' : 'bg-[var(--accent)] text-white'}`}>
            {formData.isStealth ? '?' : profile.username?.charAt(0)?.toUpperCase()}
          </div>
          <div className="pt-3">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-black tracking-tight">{profile.username}</h1>
              {profile.is_verified ? <BadgeCheck size={18} className="text-sky-500" /> : null}
            </div>
            <p className="text-xs md:text-sm font-bold opacity-50 uppercase tracking-wide mt-1">{profile.full_name || 'No full name yet'}</p>
            <div className="mt-3 flex items-center gap-2 md:gap-3 text-xs md:text-sm font-bold uppercase tracking-wide tabular-nums">
              <button className="px-2 py-1 rounded-md hover:underline hover:bg-white/5">{profile.followers} followers</button>
              <button className="px-2 py-1 rounded-md hover:underline hover:bg-white/5">{profile.following} following</button>
              <span className="px-2 py-1 rounded-md bg-white/5">{profile.victimScore} victims</span>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-start justify-end" ref={settingsRef}>
            <button
              onClick={() => setSettingsOpen((prev) => !prev)}
              className="w-10 h-10 rounded-xl border border-white/10 grid place-items-center hover:bg-white/5"
              title="Settings"
            >
              <Settings size={18} />
            </button>
            {settingsOpen && (
              <div className="absolute top-24 right-6 w-72 rounded-2xl bg-[var(--card)] border border-white/10 shadow-2xl z-20 p-2">
                <button className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 text-xs font-bold uppercase tracking-wide">Notifications</button>
                <button onClick={handleThemeToggle} className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 text-xs font-bold uppercase tracking-wide flex items-center justify-between">
                  App Theme {isDark ? <Moon size={16} /> : <Sun size={16} />}
                </button>
                <button onClick={handleVerify} className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 text-xs font-bold uppercase tracking-wide">Get Verification</button>
                <button className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 text-xs font-bold uppercase tracking-wide">Login Activity</button>
                <button
                  onClick={() => setFormData((prev) => ({ ...prev, isStealth: !prev.isStealth }))}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 text-xs font-bold uppercase tracking-wide flex items-center justify-between"
                >
                  Stealth Mode
                  <span className={`w-10 h-6 rounded-full p-1 transition-all ${formData.isStealth ? 'bg-[var(--accent)]' : 'bg-white/20'}`}>
                    <span className={`block w-4 h-4 rounded-full bg-white transition-all ${formData.isStealth ? 'translate-x-4' : ''}`} />
                  </span>
                </button>
                <button onClick={() => setSettingsOpen(false)} className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 text-xs font-bold uppercase tracking-wide">Cancel</button>
              </div>
            )}
          </div>
          <div className="mt-4 flex justify-start md:justify-end">
            <button
              onClick={() => setEditOpen(true)}
              className="px-3 py-2 rounded-lg border border-white/10 text-xs font-bold uppercase tracking-wide flex items-center gap-2 hover:bg-white/5"
            >
              <Pencil size={14} /> Edit
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-white/10 pt-4">
        <div className="flex items-center gap-2 md:gap-5 overflow-x-auto pb-2">
          {[
            { id: 'posts', label: 'Posts', icon: <Grid3X3 size={16} /> },
            { id: 'comments', label: 'Comments', icon: <MessageCircle size={16} /> },
            { id: 'videos', label: 'Videos', icon: <Clapperboard size={16} /> },
            { id: 'tags', label: 'Tags', icon: <Tags size={16} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center gap-2 border ${
                activeTab === tab.id ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent hover:bg-white/5'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
          {tabbedContent.map((item) => (
            <div key={item.id} className="rounded-xl overflow-hidden bg-[var(--card)] border border-white/10">
              {item.media_type === 'video' ? (
                <video src={`http://localhost:5000${item.image_url}`} className="w-full h-40 object-cover" />
              ) : (
                <img src={`http://localhost:5000${item.image_url}`} alt="content" className="w-full h-40 object-cover" />
              )}
            </div>
          ))}
          {tabbedContent.length === 0 && <p className="text-xs font-bold uppercase tracking-wide opacity-50">No content in this section yet.</p>}
        </div>
      </div>

      {editOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditOpen(false)}>
          <div className="w-full max-w-md bg-[var(--card)] rounded-2xl border border-white/10 p-5" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-black uppercase tracking-tight mb-4">Edit Profile</h2>
            <label className="text-xs font-bold uppercase tracking-wide opacity-70">Full Name</label>
            <input
              value={formData.fullName}
              onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
              className="mt-2 mb-4 w-full p-3 rounded-xl bg-black/20 border border-white/10 outline-none"
            />
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wide">Notifications</span>
              <input
                type="checkbox"
                checked={formData.notificationsEnabled}
                onChange={(e) => setFormData((prev) => ({ ...prev, notificationsEnabled: e.target.checked }))}
              />
            </div>
            <div className="flex items-center justify-between mb-5">
              <span className="text-xs font-bold uppercase tracking-wide">Stealth mode</span>
              <input
                type="checkbox"
                checked={formData.isStealth}
                onChange={(e) => setFormData((prev) => ({ ...prev, isStealth: e.target.checked }))}
              />
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleSaveProfile} className="flex-1 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold uppercase tracking-wide">Save</button>
              <button onClick={() => setEditOpen(false)} className="flex-1 py-2 rounded-xl border border-white/10 text-xs font-bold uppercase tracking-wide">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 p-4 rounded-xl bg-[var(--card)] border border-white/10 text-xs font-bold uppercase tracking-wide flex items-center gap-2 opacity-80">
        <ShieldCheck size={16} />
        Victim scoring only counts comments with at least 10 reactions.
      </div>
    </div>
  );
};

export default Profile;