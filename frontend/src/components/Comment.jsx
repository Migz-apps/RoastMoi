import React from 'react';

const Comment = ({ user, text }) => (
  <div className="text-sm py-1">
    <span className="font-bold text-red-500 mr-2">{user}</span>
    <span className="text-gray-300">{text}</span>
  </div>
);

export default Comment;