import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Create = () => {
  const navigate = useNavigate();
  const [sourceFile, setSourceFile] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [showCopied, setShowCopied] = useState(false);

  const previewUrl = useMemo(() => {
    if (generatedUrl) return generatedUrl;
    if (sourceFile) return URL.createObjectURL(sourceFile);
    return '';
  }, [sourceFile, generatedUrl]);

  const generate = () => {
    if (sourceFile) {
      setGeneratedUrl(URL.createObjectURL(sourceFile));
      return;
    }
    const seed = encodeURIComponent(prompt || 'roastmoi');
    setGeneratedUrl(`https://picsum.photos/seed/${seed}/1024/1024`);
  };

  const handlePost = () => {
    navigate('/post', { state: { generatedAsset: { previewUrl, prompt } } });
  };

  const handleShare = async () => {
    const link = `${window.location.origin}/create?asset=${encodeURIComponent(prompt || 'generated')}`;
    await navigator.clipboard.writeText(link);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 3000);
  };

  const download = () => {
    if (!previewUrl) return;
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = 'roastmoi-created-media';
    a.click();
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-6">
      <h1 className="text-4xl font-black italic tracking-tighter text-[var(--accent)] mb-3">Create</h1>
      <p className="text-sm opacity-60 mb-6">Upload a photo or prompt AI to create one.</p>

      <div className="bg-[var(--card)] rounded-2xl p-4 mb-4">
        <label className="block mb-3 font-bold">Upload source image</label>
        <input type="file" accept="image/*" onChange={(e) => setSourceFile(e.target.files?.[0] || null)} />
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Message RoastMoi AI to edit/create an image..."
          className="w-full mt-4 p-4 rounded-xl bg-black/20 border border-white/10 min-h-28 outline-none"
        />
        <button onClick={generate} className="mt-3 w-full py-3 rounded-xl bg-[var(--accent)] text-white font-black">
          Send
        </button>
      </div>

      <div className="bg-[var(--card)] rounded-2xl p-4">
        <p className="text-xs uppercase tracking-wider opacity-50 mb-3">RoastMoi AI response</p>
        <div className="aspect-square rounded-xl overflow-hidden bg-black/20 relative">
          {previewUrl ? (
            <>
              <img src={previewUrl} alt="generated" className="w-full h-full object-cover" />
              <span className="absolute bottom-3 right-3 text-[10px] font-black bg-black/60 text-white px-2 py-1 rounded">
                Created by RoastMoi
              </span>
            </>
          ) : (
            <div className="w-full h-full grid place-items-center opacity-40 text-sm">No response yet</div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <button onClick={handleShare} className="py-2 rounded-xl bg-white/10 font-bold">Share</button>
          <button onClick={handlePost} className="py-2 rounded-xl bg-white/10 font-bold">Post</button>
          <button onClick={download} className="py-2 rounded-xl bg-white/10 font-bold">Download</button>
        </div>
      </div>

      {showCopied && (
        <div className="fixed bottom-6 right-6 px-4 py-3 rounded-xl bg-black text-white text-sm shadow-2xl">
          Copied to clipboard
        </div>
      )}
    </div>
  );
};

export default Create;
