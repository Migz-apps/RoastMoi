import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Sparkles, Globe, Users, Ghost, ChevronDown, ImagePlus, Clapperboard, Swords } from 'lucide-react';
import api from '../api/axiosConfig';

const POST_TYPES = [
  { id: 'post', label: 'Post', icon: <ImagePlus size={16} /> },
  { id: 'vs', label: 'VS', icon: <Swords size={16} /> },
  { id: 'video', label: 'Reel', icon: <Clapperboard size={16} /> },
];

const Post = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [postType, setPostType] = useState('post');
  const [selectedTarget, setSelectedTarget] = useState({ name: 'Global Feed', id: null });
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showTargetDropdown, setShowTargetDropdown] = useState(false);
  const [circles, setCircles] = useState([]);
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [vsFile, setVsFile] = useState(null);

  useEffect(() => {
    const fetchCircles = async () => {
      try {
        const res = await api.get('/groups/my-circles');
        setCircles([{ name: 'Global Feed', id: null }, ...res.data]);
      } catch (e) {
        console.error('Circle fetch failed', e);
        setCircles([{ name: 'Global Feed', id: null }]);
      }
    };
    fetchCircles();
  }, []);

  useEffect(() => {
    if (!location.state?.generatedAsset) return;
    const asset = location.state.generatedAsset;
    setCaption((prev) => (prev ? prev : `Created with RoastMoi: ${asset.prompt || ''}`.trim()));
    setStatusText('Creation imported. Add options then publish.');
  }, [location.state]);

  const mediaHint = useMemo(() => {
    if (postType === 'video') return 'MP4/MOV/WebM - max 90 seconds';
    if (postType === 'vs') return 'Upload the first and second image';
    return 'PNG/JPG/WEBP image';
  }, [postType]);

  const handleSubmit = async () => {
    if (!file) {
      alert('Select a media file first.');
      return;
    }
    if (postType === 'vs' && !vsFile) {
      alert('VS requires two images.');
      return;
    }

    setIsSubmitting(true);
    setStatusText('Generating opening roast...');

    const formData = new FormData();
    formData.append('media', file);
    if (vsFile) formData.append('opponentMedia', vsFile);
    formData.append('postType', postType);
    formData.append('caption', caption);
    formData.append('isAnonymous', isAnonymous);
    if (selectedTarget.id) formData.append('circleId', selectedTarget.id);

    try {
      const res = await api.post('/roasts/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert(`Posted. AI opening roast: ${res.data.roast}`);
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || 'Failed to post.');
    } finally {
      setIsSubmitting(false);
      setStatusText('');
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-6">
      <h1 className="text-4xl font-black italic tracking-tighter text-[var(--accent)] mb-2">POST</h1>
      <p className="text-xs opacity-60 uppercase tracking-[0.2em] mb-8">Choose format: post, VS, or reel</p>

      <div className="flex gap-2 mb-6 flex-wrap">
        {POST_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => setPostType(type.id)}
            className={`px-4 py-3 rounded-2xl border text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all ${
              postType === type.id ? 'bg-[var(--accent)] text-white border-transparent' : 'bg-[var(--card)] border-white/10'
            }`}
          >
            {type.icon}
            {type.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="relative">
          <button
            onClick={() => setShowTargetDropdown((prev) => !prev)}
            className="w-full flex items-center justify-between px-6 py-4 bg-[var(--card)] rounded-[1.5rem]"
          >
            <div className="flex items-center gap-3">
              {selectedTarget.id === null ? <Globe size={18} className="text-[var(--accent)]" /> : <Users size={18} className="text-[var(--accent)]" />}
              <span className="text-xs font-black uppercase tracking-widest">{selectedTarget.name}</span>
            </div>
            <ChevronDown size={18} />
          </button>
          {showTargetDropdown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--card)] rounded-2xl z-30 overflow-hidden shadow-2xl">
              {circles.map((c) => (
                <button
                  key={c.id || 'global'}
                  onClick={() => {
                    setSelectedTarget(c);
                    setShowTargetDropdown(false);
                  }}
                  className="w-full px-6 py-3 text-left text-xs font-bold hover:bg-white/5 border-b border-white/5"
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => setIsAnonymous((prev) => !prev)}
          className={`flex items-center justify-center gap-3 px-6 py-4 rounded-[1.5rem] border-2 transition-all ${
            isAnonymous ? 'bg-slate-800 border-slate-800 text-white' : 'bg-[var(--card)] border-transparent'
          }`}
        >
          <Ghost size={18} className={isAnonymous ? 'animate-pulse' : 'opacity-50'} />
          <span className="text-xs font-black uppercase tracking-widest">{isAnonymous ? 'Ghost Mode' : 'Public Name'}</span>
        </button>
      </div>

      {postType === 'vs' ? (
        <div className="bg-[var(--card)] rounded-3xl p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="border-2 border-dashed border-white/15 rounded-2xl p-8 min-h-52 flex flex-col justify-center cursor-pointer">
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                disabled={isSubmitting}
              />
              <p className="font-black">{file ? file.name : 'Tap to upload first media'}</p>
              <p className="text-xs opacity-50 mt-2">VS slot 1</p>
            </label>
            <label className="border-2 border-dashed border-white/15 rounded-2xl p-8 min-h-52 flex flex-col justify-center cursor-pointer">
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => setVsFile(e.target.files?.[0] || null)}
                disabled={isSubmitting}
              />
              <p className="font-black">{vsFile ? vsFile.name : 'Tap to upload second media'}</p>
              <p className="text-xs opacity-50 mt-2">VS slot 2</p>
            </label>
          </div>
          <p className="text-xs opacity-50 mt-4">{mediaHint}</p>
        </div>
      ) : (
        <div className="bg-[var(--card)] rounded-3xl p-4 mb-4">
          <label className="border-2 border-dashed border-white/15 rounded-2xl p-10 min-h-72 flex flex-col justify-center block cursor-pointer">
            <input
              type="file"
              className="hidden"
              accept={postType === 'video' ? 'video/*' : 'image/*'}
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              disabled={isSubmitting}
            />
            <p className="font-black text-lg">{file ? file.name : `Tap to upload ${postType === 'video' ? 'video' : 'media'}`}</p>
            <p className="text-xs opacity-50 mt-2">{mediaHint}</p>
          </label>
        </div>
      )}

      <textarea
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Add a caption..."
        className="w-full mb-6 bg-[var(--card)] rounded-2xl p-4 min-h-24 outline-none border border-white/10 focus:border-[var(--accent)]"
      />

      <button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 py-5 bg-[var(--accent)] rounded-2xl font-black text-white disabled:opacity-50"
      >
        {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} />}
        {isSubmitting ? 'Publishing...' : 'Publish Post'}
      </button>

      {statusText && <p className="mt-3 text-xs uppercase tracking-wider opacity-60">{statusText}</p>}
    </div>
  );
};

export default Post;
