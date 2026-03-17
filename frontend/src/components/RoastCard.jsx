import React, { useState } from 'react';
import { Heart, MessageCircle, Share2 } from 'lucide-react';
import Comment from './Comment';

const RoastCard = ({ post }) => {
  const [likes, setLikes] = useState(post.likes || 0);
  const [showComments, setShowComments] = useState(false);

  return (
    <div className="bg-gray-950 border border-gray-900 rounded-xl overflow-hidden mb-8 max-w-md mx-auto">
      {/* Header */}
      <div className="p-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-red-600 to-orange-400" />
        <span className="font-bold text-sm tracking-tight">{post.username}</span>
      </div>

      {/* Image */}
      <img src={post.imageUrl} alt="Target" className="w-full aspect-square object-cover border-y border-gray-900" />

      {/* Actions */}
      <div className="p-4">
        <div className="flex gap-4 mb-3">
          <Heart className="cursor-pointer hover:text-red-500 transition" onClick={() => setLikes(l => l + 1)} />
          <MessageCircle className="cursor-pointer hover:text-blue-400" onClick={() => setShowComments(!showComments)} />
          <Share2 className="ml-auto cursor-pointer" />
        </div>
        <p className="text-sm font-bold mb-1">{likes} spicy likes</p>
        
        {/* The Roast Text */}
        <p className="text-sm leading-relaxed">
          <span className="font-bold text-red-500 mr-2">ROASTBOT:</span>
          {post.roastText}
        </p>

        {/* Comment Section Toggle */}
        {showComments && (
          <div className="mt-4 pt-4 border-t border-gray-900">
            {post.comments?.map((c, i) => <Comment key={i} user={c.user} text={c.text} />)}
            <input 
              type="text" 
              placeholder="Add a comment..." 
              className="w-full bg-transparent text-xs mt-2 outline-none text-gray-400"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default RoastCard;