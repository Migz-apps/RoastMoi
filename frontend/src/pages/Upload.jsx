import React, { useState } from 'react';
import BurnSlider from '../components/BurnSlider';
import { uploadForRoast } from '../services/api';
import { Flame, Ghost } from 'lucide-react';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [username, setUsername] = useState('');
  const [isAnon, setIsAnon] = useState(false);
  const [burnLevel, setBurnLevel] = useState(5);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.size > 30 * 1024) {
      alert("FILE TOO BIG! Keep it under 30KB, peasant.");
      e.target.value = null;
      return;
    }
    setFile(selected);
  };

  const handleRoast = async () => {
    if (!file) return alert("Upload a pic first!");
    setLoading(true);
    
    const formData = new FormData();
    formData.append('image', file);
    formData.append('username', isAnon ? "Anonymous" : username);
    formData.append('burnLevel', burnLevel);

    try {
      const res = await uploadForRoast(formData);
      alert("Roast Received: " + res.data.roast);
    } catch (err) {
      console.error(err);
      alert("Backend isn't running yet, but the logic is ready!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto pt-10 px-4 space-y-6">
      <h1 className="text-3xl font-black italic text-center text-red-600 uppercase tracking-tighter">Get Roasted</h1>
      
      <div className="border-2 border-dashed border-gray-700 p-8 rounded-2xl text-center bg-gray-950">
        <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="fileInput" />
        <label htmlFor="fileInput" className="cursor-pointer text-gray-400 hover:text-white transition">
          {file ? file.name : "Drop a pic (<30KB)"}
        </label>
      </div>

      <input 
        type="text" placeholder="Your Name" 
        disabled={isAnon}
        className="w-full bg-gray-900 p-3 rounded-lg border border-gray-800 outline-none focus:border-red-500"
        value={username} onChange={(e) => setUsername(e.target.value)}
      />

      <div className="flex items-center gap-2 text-sm text-gray-400">
        <input type="checkbox" onChange={() => setIsAnon(!isAnon)} />
        <label>Post as Anonymous</label>
      </div>

      <BurnSlider level={burnLevel} setLevel={setBurnLevel} />

      <button 
        onClick={handleRoast}
        disabled={loading}
        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition flex items-center justify-center gap-2"
      >
        {loading ? "PREPARING THE BURN..." : <><Flame size={20}/> GENERATE ROAST</>}
      </button>
    </div>
  );
};

export default Upload;