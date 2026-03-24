import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, PlusSquare, Trophy, User, Users, LogOut, Search, Bell, MessagesSquare, Sparkles } from 'lucide-react';
import api from '../api/axiosConfig'; 
import LogoutPopup from './LogoutPopup';

const Sidebar = () => {
  const [hover, setHover] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const location = useLocation();

  const handleLogout = async () => {
    try {
      // 1. Tell backend to revoke tokens and clear cookies
      await api.post('/auth/logout');
    } catch (err) {
      console.error("Logout cleanup failed", err);
    } finally {
      // 2. Clear frontend state regardless of backend success
      localStorage.removeItem('isAuthenticated');
      setShowConfirm(false);
      window.location.href = "/login";
    }
  };

  const items = [
    { icon: <Home size={22} />, label: "Home", to: "/" },
    { icon: <Trophy size={22} />, label: "Standings", to: "/leaderboard" },
    { icon: <Search size={22} />, label: "Search", to: "/search" },
    { icon: <PlusSquare size={22} />, label: "Post", to: "/post" },
    { icon: <Sparkles size={22} />, label: "Create", to: "/create" },
    { icon: <Bell size={22} />, label: "Notifications", to: "/notifications" },
    { icon: <Users size={22} />, label: "Groups", to: "/groups"},
    { icon: <MessagesSquare size={22} />, label: "Chat", to: "/chat" },
    { icon: <User size={22} />, label: "Profile", to: "/profile" },
  ];

  return (
    <>
      {showConfirm && (
        <div className="fixed inset-0 z-[90] bg-black/20 backdrop-blur-sm" onClick={() => setShowConfirm(false)} />
      )}

      <aside 
        onMouseEnter={() => setHover(true)} 
        onMouseLeave={() => setHover(false)}
        className={`fixed left-4 top-4 bottom-4 transition-all duration-500 z-[95] flex flex-col py-8 rounded-[2.5rem] shadow-2xl shadow-indigo-500/5
        ${hover ? 'w-64 bg-[var(--card)] border border-white/5' : 'w-20 bg-transparent'}`}
      >
        <div className={`mb-12 px-8 font-black text-2xl text-[var(--accent)] italic transition-all ${hover ? 'opacity-100' : 'opacity-0'}`}>
          RoastMoi
        </div>

        <nav className="flex-1 flex flex-col gap-2 px-4">
          {items.map((item, i) => {
            const isActive = location.pathname === item.to;
            return (
              <Link 
                key={i} 
                to={item.to} 
                className={`flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300 group
                ${isActive ? 'bg-[var(--accent)] text-white shadow-lg shadow-indigo-500/20' : 'hover:bg-indigo-50 dark:hover:bg-white/5'}`}
              >
                <div className={`${isActive ? 'scale-110' : 'group-hover:scale-110'} transition-transform`}>
                  {item.icon}
                </div>
                {hover && <span className="font-bold tracking-tight">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="px-4 relative">
          {showConfirm && (
            <LogoutPopup onConfirm={handleLogout} onCancel={() => setShowConfirm(false)} />
          )}
          <button 
            onClick={() => setShowConfirm(!showConfirm)}
            className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300
            ${showConfirm ? 'bg-red-50 dark:bg-red-500/10 text-red-500' : 'text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10'}`}
          >
            <LogOut size={22} />
            {hover && <span className="font-bold">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;