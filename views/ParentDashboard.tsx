
import React, { useMemo, useState } from 'react';
import { User, UserRole } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Heart, Calendar, CreditCard, Award, ChevronRight, Plus, UserPlus, Mail } from 'lucide-react';

interface ParentDashboardProps {
  user: User;
  progress: Record<string, number>;
  allUsers: User[];
  onAddChild: (data: { name: string, email: string }) => void;
}

const ParentDashboard: React.FC<ParentDashboardProps> = ({ user, progress, allUsers, onAddChild }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [childName, setChildName] = useState('');
  const [childEmail, setChildEmail] = useState('');

  const children = useMemo(() => {
    return allUsers.filter(u => u.parentId === user.id);
  }, [allUsers, user.id]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    onAddChild({ name: childName, email: childEmail });
    setShowAddModal(false);
    setChildName('');
    setChildEmail('');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Family Dashboard</h2>
          <p className="text-slate-500 font-medium text-sm">Manage accounts and track educational growth.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all"
        >
          <UserPlus size={18} /> Add Child
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {children.length === 0 ? (
               <div className="md:col-span-2 bg-white p-12 rounded-[3rem] border-2 border-dashed border-slate-100 text-center">
                 <p className="text-slate-400 font-medium mb-4">You haven't added any children yet.</p>
                 <button onClick={() => setShowAddModal(true)} className="text-indigo-600 font-black flex items-center gap-2 mx-auto">Start linking your family <Plus size={18} /></button>
               </div>
             ) : (
               children.map(child => (
                 <div key={child.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative group overflow-hidden">
                    <div className="flex items-center gap-4 mb-6">
                       <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black text-xl">
                         {child.name.charAt(0)}
                       </div>
                       <div>
                         <h4 className="font-black text-slate-800">{child.name}</h4>
                         <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Learner Account</p>
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="bg-slate-50 p-4 rounded-2xl text-center">
                          <p className="text-xl font-black text-indigo-600">{child.credits}</p>
                          <p className="text-[10px] font-black uppercase text-slate-400">Credits</p>
                       </div>
                       <div className="bg-slate-50 p-4 rounded-2xl text-center">
                          <p className="text-xl font-black text-emerald-600">{child.ownedContentIds?.length || 0}</p>
                          <p className="text-[10px] font-black uppercase text-slate-400">Unlocked</p>
                       </div>
                    </div>
                    <button className="w-full mt-6 py-3 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                       View Reports <ChevronRight size={14} />
                    </button>
                 </div>
               ))
             )}
           </div>
        </div>

        <div className="space-y-6">
           <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
             <div className="relative z-10">
               <h3 className="text-xl font-black mb-4 flex items-center gap-2"><CreditCard className="text-indigo-400" /> Parent Wallet</h3>
               <p className="text-4xl font-black mb-8">{user.credits} <span className="text-xs font-normal opacity-40">Family Credits</span></p>
               <button className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black text-sm">Transfer to Child</button>
             </div>
             <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-[60px] -mr-16 -mt-16"></div>
           </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
           <div className="bg-white w-full max-w-md p-10 rounded-[3rem] shadow-2xl animate-in zoom-in-95">
              <h3 className="text-2xl font-black text-slate-800 mb-2 text-center">New Learner</h3>
              <p className="text-center text-slate-500 text-sm mb-8">Add a child to your educational circle.</p>
              <form onSubmit={handleAdd} className="space-y-4">
                 <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Child's Name</label>
                    <input required className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold" placeholder="e.g. Leo Davinci" value={childName} onChange={e => setChildName(e.target.value)} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Email Address</label>
                    <input required type="email" className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold" placeholder="child@edustream.io" value={childEmail} onChange={e => setChildEmail(e.target.value)} />
                 </div>
                 <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all mt-4">Create Account</button>
                 <button type="button" onClick={() => setShowAddModal(false)} className="w-full text-slate-400 font-bold py-2 text-sm">Cancel</button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default ParentDashboard;
