import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, Upload, Trophy, Layers, User, Users, LogOut } from 'lucide-react';
import LogoutPopup from './LogoutPopup';

const Sidebar = () => {
  const [hover, setHover] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    setShowConfirm(false);
    window.location.href = "/login"; // Force reload to clear all states
  };

  const items = [
    { icon: <Home size={22} />, label: "Feed", to: "/" },
    { icon: <Upload size={22} />, label: "Roast", to: "/upload" },
    { icon: <Layers size={22} />, label: "VS", to: "/compare" },
    { icon: <Trophy size={22} />, label: "Shame", to: "/leaderboard" },
    { icon: <User size={22} />, label: "Me", to: "/profile" },
    { icon: <Users size={22} />, label: "Groups", to: "/groups"},
  ];

  return (
    <>
      {/* Overlay to close popup when clicking outside */}
      {showConfirm && (
        <div className="fixed inset-0 z-[90]" onClick={() => setShowConfirm(false)} />
      )}

      <aside 
        onMouseEnter={() => setHover(true)} 
        onMouseLeave={() => setHover(false)}
        className={`fixed left-4 top-4 bottom-4 transition-all duration-500 z-[95] hidden md:flex flex-col py-8 rounded-[2.5rem] shadow-2xl shadow-indigo-500/5
        ${hover ? 'w-64 bg-[var(--card)]' : 'w-20 bg-transparent'}`}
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