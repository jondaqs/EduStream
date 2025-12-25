
import React, { useMemo } from 'react';
import { User, Content } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Target, Trophy, Clock, Zap, BookOpen, CheckCircle2, Star, Award } from 'lucide-react';

interface ProgressHubProps {
  user: User;
  progress: Record<string, number>;
  contents: Content[];
}

const ProgressHub: React.FC<ProgressHubProps> = ({ user, progress, contents }) => {
  const completedContentIds = Object.keys(progress);
  const totalCompleted = completedContentIds.length;
  
  const completedDetails = useMemo(() => {
    return completedContentIds.map(id => {
      const lesson = contents.find(c => c.id === id);
      return {
        id,
        title: lesson?.title || 'Unknown Lesson',
        subject: lesson?.subject || 'General',
        score: progress[id]
      };
    }).reverse();
  }, [progress, contents]);

  const subjectBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    completedDetails.forEach(d => {
      counts[d.subject] = (counts[d.subject] || 0) + 1;
    });
    return Object.keys(counts).map(name => ({
      name,
      value: counts[name]
    }));
  }, [completedDetails]);

  const averageScore = useMemo(() => {
    if (totalCompleted === 0) return 0;
    // Explicitly casting Object.values results to number array to fix type inference issue where curr was seen as unknown
    const sum = (Object.values(progress) as number[]).reduce((acc: number, curr: number) => acc + curr, 0);
    return Math.round(sum / totalCompleted);
  }, [progress, totalCompleted]);

  const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Completed', val: totalCompleted, icon: <BookOpen className="text-indigo-600" />, bg: 'bg-indigo-50' },
          { label: 'Avg Score', val: `${averageScore}%`, icon: <Trophy className="text-amber-500" />, bg: 'bg-amber-50' },
          { label: 'Time Spent', val: `${totalCompleted * 20}m`, icon: <Clock className="text-emerald-500" />, bg: 'bg-emerald-50' },
          { label: 'Skill Points', val: totalCompleted * 100, icon: <Zap className="text-rose-500" />, bg: 'bg-rose-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
             <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center`}>{stat.icon}</div>
             <div>
                <p className="text-2xl font-black text-slate-800 tracking-tight">{stat.val}</p>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{stat.label}</p>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
           <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-10">
                 <div>
                    <h3 className="text-xl font-black text-slate-800">Learning Intensity</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Completed Lessons by Subject</p>
                 </div>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                    <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={40}>
                       {subjectBreakdown.map((_, index) => (
                         <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                       ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
           </div>

           <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
              <h3 className="text-xl font-black text-slate-800 mb-8">Activity History</h3>
              <div className="space-y-4">
                {completedDetails.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-slate-100 rounded-3xl">
                     <p className="text-slate-400 font-bold">No history yet. Start learning!</p>
                  </div>
                ) : (
                  completedDetails.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:shadow-md transition-shadow">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                             <CheckCircle2 size={20} />
                          </div>
                          <div>
                             <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                             <p className="text-[10px] text-slate-400 font-bold uppercase">{item.subject}</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className={`font-black text-lg ${item.score >= 80 ? 'text-emerald-500' : 'text-indigo-600'}`}>{item.score}%</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Score</p>
                       </div>
                    </div>
                  ))
                )}
              </div>
           </div>
        </div>

        <div className="space-y-8">
           <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-xl relative overflow-hidden">
              <div className="relative z-10">
                 <h3 className="text-xl font-black flex items-center gap-2 mb-2"><Award className="text-amber-400" /> Current Rank</h3>
                 <p className="text-indigo-400 font-black text-[10px] uppercase tracking-[0.2em] mb-8">Legendary Learner</p>
                 <div className="flex justify-center py-6">
                    <div className="w-40 h-40 bg-white/10 rounded-full border-4 border-white/20 flex items-center justify-center relative">
                       <Star className="text-amber-400" size={80} fill="#fbbf24" />
                       <div className="absolute -bottom-4 bg-white text-slate-900 px-6 py-1 rounded-full text-xs font-black shadow-xl">LVL {Math.floor(totalCompleted / 5) + 1}</div>
                    </div>
                 </div>
                 <p className="text-center text-sm text-slate-400 mt-8 font-medium italic">"Education is the most powerful weapon which you can use to change the world."</p>
              </div>
              <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full blur-[60px] -mr-20 -mt-20"></div>
           </div>

           <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
              <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2"><Target className="text-rose-500" /> Milestone Pulse</h3>
              <div className="space-y-6">
                 <div>
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                       <span>Mastery Progress</span>
                       <span className="text-indigo-600">{Math.round((totalCompleted/50)*100)}%</span>
                    </div>
                    <div className="h-3 w-full bg-slate-50 border border-slate-100 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-600 rounded-full" style={{width: `${(totalCompleted/50)*100}%`}}></div>
                    </div>
                 </div>
                 <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                    <p className="text-xs font-bold text-indigo-900 leading-relaxed">You're doing better than 84% of learners in your grade! Keep up the daily streak.</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressHub;
