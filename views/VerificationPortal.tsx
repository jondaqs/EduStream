
import React, { useState, useMemo } from 'react';
import { User, UserRole, CommunityPost, Content, VerificationStatus, VerificationDocument, Review } from '../types';
import { ShieldCheck, XCircle, FileText, UserCheck, Search, Filter, AlertTriangle, MessageSquare, Trash2, CheckCircle, ExternalLink, Eye, Edit3, ShieldX, Clock, Ban, Save, Star, FileX, FileType } from 'lucide-react';
import { SUBJECTS, GRADES } from '../constants';

interface VerificationPortalProps {
  user: User;
  allUsers: User[];
  posts?: CommunityPost[];
  contents?: Content[];
  onUpdatePosts?: (posts: CommunityPost[]) => void;
  onUpdateContents?: (contents: Content[]) => void;
  onUpdateUser?: (user: User) => void;
}

const VerificationPortal: React.FC<VerificationPortalProps> = ({ 
  user, 
  allUsers,
  posts = [], 
  contents = [], 
  onUpdatePosts, 
  onUpdateContents, 
  onUpdateUser 
}) => {
  const [activeTab, setActiveTab] = useState<'TEACHERS' | 'CONTENT' | 'REVIEWS' | 'COMMUNITY'>('TEACHERS');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState<Content | null>(null);
  const [editingPost, setEditingPost] = useState<CommunityPost | null>(null);

  // Derive teacher list from global users
  const teachers = useMemo(() => {
    return allUsers.filter(u => u.role === UserRole.TEACHER && u.verificationStatus !== VerificationStatus.UNSUBMITTED);
  }, [allUsers]);

  const selectedTeacher = useMemo(() => {
    return teachers.find(t => t.id === selectedTeacherId) || null;
  }, [teachers, selectedTeacherId]);

  const flaggedPosts = posts.filter(p => p.flags.length > 0 || p.isSuspended);

  const handleVerifyTeacherAction = (teacherId: string, status: VerificationStatus) => {
    const teacher = teachers.find(t => t.id === teacherId);
    if (teacher && onUpdateUser) {
      onUpdateUser({
        ...teacher,
        verificationStatus: status,
        isVerified: status === VerificationStatus.APPROVED
      });
    }
  };

  const handleToggleSuspendContent = (id: string) => {
    if (!onUpdateContents) return;
    const updated = contents.map(c => c.id === id ? { ...c, isSuspended: !c.isSuspended } : c);
    onUpdateContents(updated);
  };

  const handleDeleteContent = (id: string) => {
    if (!onUpdateContents) return;
    if (confirm("Are you sure you want to permanently remove this content?")) {
      onUpdateContents(contents.filter(c => c.id !== id));
    }
  };

  const isPdf = (url: string) => url.startsWith('data:application/pdf') || url.toLowerCase().endsWith('.pdf');

  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-500 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">System Governance</h2>
          <p className="text-slate-500 font-medium">Verify credentials and moderate educational content.</p>
        </div>
      </div>

      <div className="flex gap-4 border-b overflow-x-auto whitespace-nowrap scrollbar-hide">
        <button onClick={() => setActiveTab('TEACHERS')} className={`pb-4 px-6 text-sm font-bold transition-all relative ${activeTab === 'TEACHERS' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}>
          Teachers
          {teachers.some(t => t.verificationStatus === VerificationStatus.PENDING) && (
            <span className="ml-2 bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full">New</span>
          )}
        </button>
        <button onClick={() => setActiveTab('CONTENT')} className={`pb-4 px-6 text-sm font-bold transition-all ${activeTab === 'CONTENT' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}>Lessons</button>
        <button onClick={() => setActiveTab('COMMUNITY')} className={`pb-4 px-6 text-sm font-bold transition-all relative ${activeTab === 'COMMUNITY' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}>
          Community
          {flaggedPosts.length > 0 && <span className="absolute -top-1 -right-2 w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center animate-pulse">{flaggedPosts.length}</span>}
        </button>
      </div>

      {activeTab === 'TEACHERS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {teachers.length === 0 ? (
               <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100">
                 <UserCheck size={48} className="mx-auto text-slate-200 mb-4" />
                 <p className="text-slate-400 font-bold">No verification dossier requests found.</p>
              </div>
            ) : (
              teachers.map(teacher => (
                <div key={teacher.id} className={`bg-white p-8 rounded-[3rem] border transition-all duration-300 shadow-sm flex flex-col md:flex-row gap-6 items-center ${teacher.verificationStatus === VerificationStatus.APPROVED ? 'border-emerald-100 bg-emerald-50/10' : teacher.verificationStatus === VerificationStatus.REJECTED ? 'border-red-100 bg-red-50/10' : 'border-slate-100'}`}>
                  <div className="flex items-center gap-6 flex-1">
                    <div className={`w-20 h-20 rounded-[1.5rem] flex items-center justify-center font-black text-2xl transition-colors ${teacher.verificationStatus === VerificationStatus.APPROVED ? 'bg-emerald-100 text-emerald-600' : teacher.verificationStatus === VerificationStatus.REJECTED ? 'bg-red-100 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>{teacher.name.charAt(0)}</div>
                    <div>
                      <h4 className="text-xl font-black text-slate-800 tracking-tight">{teacher.name}</h4>
                      <p className="text-sm text-slate-500 font-medium mb-3">{teacher.email}</p>
                      <div className="flex gap-2">
                         <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1.5 border border-indigo-100"><FileText size={12} /> {teacher.verificationDocuments?.length || 0} Files</span>
                         <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1.5 border ${teacher.verificationStatus === VerificationStatus.APPROVED ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : teacher.verificationStatus === VerificationStatus.REJECTED ? 'bg-red-50 text-red-700 border-red-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>{teacher.verificationStatus}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setSelectedTeacherId(teacher.id)} className="bg-white border-2 border-slate-100 text-slate-600 px-8 py-3 rounded-2xl text-xs font-black hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"><Eye size={18} /> Inspect Dossier</button>
                    {teacher.verificationStatus === VerificationStatus.PENDING && (
                      <button onClick={() => handleVerifyTeacherAction(teacher.id, VerificationStatus.APPROVED)} className="bg-emerald-600 text-white px-8 py-3 rounded-2xl text-xs font-black shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center gap-2"><UserCheck size={18} /> Approve</button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Teacher Dossier Modal */}
      {selectedTeacher && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-5xl h-[90vh] rounded-[3.5rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95">
              <div className="p-8 md:p-10 border-b flex justify-between items-center bg-indigo-50/30 sticky top-0 z-10 backdrop-blur-md">
                 <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-2xl font-black text-slate-800">Verification Dossier</h3>
                      <span className="text-[10px] font-black bg-white px-3 py-1 rounded-full text-indigo-600 border border-indigo-100">{selectedTeacher.name}</span>
                    </div>
                    <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">{selectedTeacher.email}</p>
                 </div>
                 <button onClick={() => setSelectedTeacherId(null)} className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all border shadow-sm text-2xl font-light">&times;</button>
              </div>
              
              <div className="p-10 flex-1 overflow-y-auto space-y-12 bg-white custom-scrollbar">
                 <div className="grid grid-cols-1 gap-12">
                    {selectedTeacher.verificationDocuments?.map(doc => {
                       const isDocPdf = isPdf(doc.url);
                       return (
                        <div key={doc.id} className="space-y-6 group p-8 bg-slate-50 rounded-[3rem] border border-slate-100">
                           <div className="flex justify-between items-start">
                              <div className="space-y-2">
                                 <div className="flex items-center gap-3">
                                   <span className="text-[10px] font-black uppercase text-indigo-600 tracking-widest bg-white px-3 py-1 rounded-full shadow-sm flex items-center gap-2">
                                     {isDocPdf ? <FileType size={14} /> : <FileText size={14} />} {doc.type}
                                   </span>
                                 </div>
                                 <h4 className="text-xl font-black text-slate-800">{doc.description}</h4>
                              </div>
                              <a href={doc.url} target="_blank" download={doc.name} className="p-3 bg-white text-indigo-600 rounded-2xl hover:shadow-lg transition-all border border-slate-100 flex items-center gap-2 text-xs font-black">
                                <ExternalLink size={18} /> View Full Size
                              </a>
                           </div>

                           <div className="w-full bg-white rounded-[2rem] overflow-hidden border-2 border-slate-100 shadow-inner min-h-[400px] flex items-center justify-center">
                              {isDocPdf ? (
                                <embed 
                                  src={doc.url} 
                                  type="application/pdf" 
                                  width="100%" 
                                  height="600px" 
                                  className="rounded-[2rem]"
                                />
                              ) : (
                                <img 
                                  src={doc.url} 
                                  className="max-w-full h-auto object-contain p-4 group-hover:scale-[1.01] transition-transform duration-700" 
                                  alt={doc.description} 
                                />
                              )}
                           </div>
                        </div>
                       );
                    })}
                    
                    {(!selectedTeacher.verificationDocuments || selectedTeacher.verificationDocuments.length === 0) && (
                      <div className="py-32 text-center bg-slate-50 rounded-[4rem] border-2 border-dashed border-slate-100">
                        <FileX size={64} className="mx-auto text-slate-200 mb-6" />
                        <h4 className="text-xl font-black text-slate-400">Empty Dossier</h4>
                        <p className="text-slate-400 font-medium">This teacher hasn't uploaded any verification documents yet.</p>
                      </div>
                    )}
                 </div>
              </div>
              
              <div className="p-10 border-t bg-slate-50/80 sticky bottom-0 flex flex-col sm:flex-row gap-4">
                 {selectedTeacher.verificationStatus === VerificationStatus.PENDING ? (
                   <>
                    <button onClick={() => { handleVerifyTeacherAction(selectedTeacher.id, VerificationStatus.REJECTED); setSelectedTeacherId(null); }} className="flex-1 bg-white border-2 border-red-100 text-red-600 py-6 rounded-[2.5rem] font-black hover:bg-red-50 transition-all flex items-center justify-center gap-3 shadow-sm transform hover:-translate-y-1"><XCircle /> Reject Dossier</button>
                    <button onClick={() => { handleVerifyTeacherAction(selectedTeacher.id, VerificationStatus.APPROVED); setSelectedTeacherId(null); }} className="flex-1 bg-indigo-600 text-white py-6 rounded-[2.5rem] font-black text-xl shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 transform hover:-translate-y-1"><ShieldCheck /> Approve Teacher</button>
                   </>
                 ) : (
                   <div className={`w-full py-6 rounded-[2.5rem] text-center font-black text-lg flex items-center justify-center gap-4 ${selectedTeacher.verificationStatus === VerificationStatus.APPROVED ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
                      {selectedTeacher.verificationStatus === VerificationStatus.APPROVED ? <ShieldCheck size={24} /> : <ShieldX size={24} />} 
                      <span className="uppercase tracking-widest">Final Decision: {selectedTeacher.verificationStatus}</span>
                      <button onClick={() => handleVerifyTeacherAction(selectedTeacher.id, VerificationStatus.PENDING)} className="ml-8 text-[10px] bg-white px-5 py-2.5 rounded-2xl uppercase tracking-[0.2em] shadow-sm hover:shadow-md transition-all text-slate-500 border border-slate-200 font-black">Re-evaluate</button>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {activeTab === 'CONTENT' && (
        <div className="space-y-6">
           <div className="grid grid-cols-1 gap-4">
              {contents.map(lesson => (
                <div key={lesson.id} className={`bg-white p-6 rounded-[2rem] border transition-all shadow-sm flex items-center gap-6 ${lesson.isSuspended ? 'border-red-200 bg-red-50/20' : 'border-slate-100'}`}>
                   <img src={lesson.thumbnail} className="w-24 h-24 rounded-2xl object-cover" />
                   <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                         <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">{lesson.subject}</span>
                         {lesson.isSuspended && <span className="text-[10px] font-black uppercase tracking-widest text-red-600 bg-red-100 px-2 py-0.5 rounded-full">Suspended</span>}
                         <span className="text-slate-300">•</span>
                         <span className="text-[10px] font-bold text-slate-400">By {lesson.authorName}</span>
                      </div>
                      <h4 className="font-black text-slate-800">{lesson.title}</h4>
                      <p className="text-xs text-slate-500 line-clamp-1">{lesson.description}</p>
                   </div>
                   <div className="flex gap-2">
                      <button onClick={() => handleToggleSuspendContent(lesson.id)} className={`p-3 rounded-xl transition-all ${lesson.isSuspended ? 'bg-red-500 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:text-amber-600 hover:bg-amber-50'}`} title={lesson.isSuspended ? "Unsuspend" : "Suspend"}><Ban size={18} /></button>
                      <button onClick={() => handleDeleteContent(lesson.id)} className="p-3 bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={18} /></button>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f8fafc; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
};

export default VerificationPortal;
