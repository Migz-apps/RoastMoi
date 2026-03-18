import React, { useState } from 'react';
import { Heart, MessageCircle, Send } from 'lucide-react';
import Comment from './Comment';

const RoastCard = ({ post }) => {
  const [liked, setLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);

  return (
    <div className="bg-[var(--card)] rounded-[2.5rem] border border-gray-800/50 overflow-hidden shadow-2xl transition-transform hover:scale-[1.01]">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500" />
        <span className="font-bold text-sm tracking-tight">{post.username}</span>
      </div>

      <img src={post.imageUrl} alt="Roast" className="w-full aspect-square object-cover" />

      <div className="p-8">
        <div className="flex gap-6 mb-6">
          <Heart 
            className={`cursor-pointer transition-all ${liked ? 'fill-red-500 text-red-500 scale-125' : 'hover:text-red-400'}`} 
            onClick={() => setLiked(!liked)} 
          />
          <MessageCircle className="cursor-pointer hover:text-[var(--accent)]" onClick={() => setShowComments(!showComments)} />
          <Send className="ml-auto cursor-pointer hover:text-[var(--accent)]" />
        </div>
        
        <div className="mb-6">
          <span className="text-[var(--accent)] font-black text-xs uppercase mr-2">RoastBot 1.0 —</span>
          <span className="text-sm font-medium leading-relaxed">{post.roastText}</span>
        </div>

        {showComments && (
          <div className="mt-6 space-y-2 border-t border-gray-800 pt-6">
            {post.comments?.map((c, i) => <Comment key={i} {...c} />)}
            <input 
              type="text" 
              placeholder="Add your sting..." 
              className="w-full bg-black/20 p-4 rounded-2xl text-xs outline-none focus:ring-1 ring-[var(--accent)]"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default RoastCard;