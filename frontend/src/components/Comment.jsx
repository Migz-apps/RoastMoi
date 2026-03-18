import React, { useState } from 'react';
import { Heart, CornerDownRight, ChevronRight, ChevronDown } from 'lucide-react';

const Comment = ({ user, text, replies = [] }) => {
  const [showReplies, setShowReplies] = useState(false);
  const [rating, setRating] = useState(50);

  return (
    <div className="border-l-2 border-gray-800/50 ml-2 pl-4 py-3">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-bold text-xs text-[var(--accent)] uppercase tracking-widest">{user}</span>
      </div>
      
      <p className="text-sm opacity-90 mb-3">{text}</p>

      {/* Heart Slider Rating */}
      <div className="flex items-center gap-3 mb-3 w-40 bg-black/20 p-2 rounded-full">
        <Heart size={14} className={rating > 60 ? "fill-red-500 text-red-500" : "text-gray-500"} />
        <input 
          type="range" min="0" max="100" value={rating} 
          onChange={(e) => setRating(e.target.value)}
          className="heart-range w-full"
        />
      </div>

      <div className="flex gap-4 text-[10px] font-bold text-gray-500">
        <button className="hover:text-[var(--accent)] uppercase">Reply</button>
        {replies.length > 0 && (
          <button 
            onClick={() => setShowReplies(!showReplies)} 
            className="flex items-center gap-1 hover:text-white uppercase"
          >
            {showReplies ? <ChevronDown size={12}/> : <ChevronRight size={12}/>}
            {replies.length} REPLIES
          </button>
        )}
      </div>

      {showReplies && (
        <div className="mt-3 space-y-1">
          {replies.map((reply, index) => (
            <div key={index} className="flex items-start gap-2">
              <CornerDownRight size={14} className="text-gray-700 mt-2" />
              <Comment user={reply.user} text={reply.text} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Comment;