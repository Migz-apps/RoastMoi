import React, { useState, useEffect } from 'react';
import { Plus, Sparkles, Loader2 } from 'lucide-react';
import GroupCard from '../components/GroupCard';
import CreateGroupModal from '../components/CreateGroupModal';
import InviteModal from '../components/InviteModal';
import api from '../api/axiosConfig';

const Groups = () => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [myGroups, setMyGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchGroups = async () => {
    try {
      const res = await api.get('/groups/my-circles');
      setMyGroups(res.data);
    } catch (e) {
      console.error("Circle fetch failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGroups(); }, []);

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
        <h1 className="text-4xl font-black italic text-[var(--accent)] tracking-tighter uppercase">Circles</h1>
        <button onClick={() => setIsCreateOpen(true)} className="flex items-center gap-3 bg-[var(--accent)] text-white dark:text-black px-8 py-4 rounded-3xl font-black shadow-xl">
          <Plus size={20} /> CREATE CIRCLE
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[var(--accent)]" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myGroups.map(group => (
            <GroupCard 
              key={group.id} 
              name={group.name} 
              isPrivate={group.is_private}
              onInviteClick={() => { setSelectedGroup(group.name); setIsInviteOpen(true); }}
            />
          ))}
          <div className="bg-white/5 border-4 border-dashed border-white/5 rounded-[3rem] p-8 flex flex-col items-center justify-center opacity-60">
            <Sparkles className="text-[var(--accent)] mb-4" />
            <p className="font-bold text-sm">Grow the Arena</p>
          </div>
        </div>
      )}

      <CreateGroupModal isOpen={isCreateOpen} onClose={() => { setIsCreateOpen(false); fetchGroups(); }} />
      <InviteModal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} groupName={selectedGroup} />
    </div>
  );
};

export default Groups;