import React, { useState } from 'react';
import { Plus, Search, Sparkles } from 'lucide-react';
import GroupCard from '../components/GroupCard';
import CreateGroupModal from '../components/CreateGroupModal';
import InviteModal from '../components/InviteModal';

const Groups = () => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState("");

  const myGroups = [
    { id: 1, name: "Dev Squad 💻", members: 12, isPrivate: true },
    { id: 2, name: "Family Roasts 🍗", members: 5, isPrivate: true },
    { id: 3, name: "Basketball Team 🏀", members: 15, isPrivate: false }
  ];

  const handleInvite = (groupName) => {
    setSelectedGroup(groupName);
    setIsInviteOpen(true);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-black italic text-[var(--accent)] tracking-tighter">YOUR CIRCLES</h1>
          <p className="text-xs font-bold opacity-40 uppercase tracking-[0.3em] mt-2">Private roasting grounds</p>
        </div>
        
        <button 
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-3 bg-[var(--accent)] text-white dark:text-black px-8 py-4 rounded-3xl font-black text-sm shadow-xl shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus size={20} strokeWidth={3} />
          CREATE CIRCLE
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative mb-10">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 opacity-20" size={20} />
        <input 
          type="text" 
          placeholder="Search for a group..." 
          className="w-full bg-[var(--card)] border-none rounded-[2rem] py-5 pl-16 pr-8 text-sm font-bold shadow-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {myGroups.map(group => (
          <GroupCard 
            key={group.id} 
            {...group} 
            onInviteClick={() => handleInvite(group.name)}
          />
        ))}
        
        {/* Suggestion Card */}
        <div className="bg-indigo-50/30 dark:bg-white/5 border-4 border-dashed border-indigo-100 dark:border-white/5 rounded-[3rem] p-8 flex flex-col items-center justify-center text-center opacity-60 hover:opacity-100 transition-all cursor-pointer">
          <Sparkles className="text-[var(--accent)] mb-4" size={32} />
          <p className="font-bold text-sm tracking-tight">Looking for more action?</p>
          <p className="text-[10px] uppercase font-black mt-1 opacity-40">Find public circles</p>
        </div>
      </div>

      <CreateGroupModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      <InviteModal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} groupName={selectedGroup} />
    </div>
  );
};

export default Groups;