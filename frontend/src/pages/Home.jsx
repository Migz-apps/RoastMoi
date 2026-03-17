import React, { useEffect, useState } from 'react';
import RoastCard from '../components/RoastCard';
import { fetchFeed } from '../services/api';

const Home = () => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    // When backend is ready, use: fetchFeed().then(data => setPosts(data));
    // For now, here is placeholder "dummy" data:
    setPosts([
      {
        id: 1,
        username: "Chad_User",
        imageUrl: "https://via.placeholder.com/400",
        roastText: "You look like a low-budget extra in a movie that went straight to the trash bin.",
        likes: 42,
        comments: [{user: "Hater101", text: "Facts lol"}]
      }
    ]);
  }, []);

  return (
    <div className="pt-6 px-2">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-black italic tracking-tighter">ROAST MOI FEED</h1>
      </div>
      {posts.map(post => <RoastCard key={post.id} post={post} />)}
    </div>
  );
};

export default Home;