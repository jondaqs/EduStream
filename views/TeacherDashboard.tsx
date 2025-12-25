
import React, { useState, useMemo, useRef } from 'react';
import { Plus, BookOpen, Wallet, ShieldAlert, ShieldCheck, Star, Upload, Image as ImageIcon, CreditCard, ChevronRight, X, AlertCircle, Clock, FileText, PlusCircle, Trash2, FileUp, FileType, Video as VideoIcon, Link as LinkIcon } from 'lucide-react';
import { User, Content, Quiz, VerificationStatus, VerificationDocument, UserRole, AssignmentType } from '../types';
import { GRADES, SUBJECTS } from '../constants';

interface TeacherDashboardProps {
  user: User;
  contents: Content[];
  allContents: Content[];
  onPublish: (content: Content) => void;
  onUpdateUser: (user: User) => void;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ user, contents, allContents, onPublish, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState<'CONTENT' | 'VERIFICATION' | 'EARNINGS'>('CONTENT');
  const [showCreator, setShowCreator] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  
  // Verification Form State
  const [pendingDocs, setPendingDocs] = useState<Partial<VerificationDocument>[]>([]);
  
  const [newContent, setNewContent] = useState({
    title: '',
    description: '',
    grade: 'Nursery',
    subject: 'Math',
    body: '',
    price: 10,
    creditsCost: 10,
    videoUrl: '',
    thumbnail: '',
    assignmentType: 'NONE' as AssignmentType,
    imageUrls: [] as string[],
    quizzes: [] as Quiz[]
  });

  const teacherStats = useMemo(() => {
    let totalScore = 0;
    let totalReviews = 0;
    let totalAccess = 0;
    let totalCompletion = 0;

    contents.forEach(c => {
      totalAccess += c.accessCount || 0;
      totalCompletion += c.completionCount || 0;
      c.reviews?.forEach(r => {
        totalScore += r.rating;
        totalReviews++;
      });
    });

    const avgRating = totalReviews > 0 ? (totalScore / totalReviews).toFixed(1) : "5.0";
    return { avgRating, totalAccess, totalCompletion };
  }, [contents]);

  const handleCreateContent = () => {
    if (!user.isVerified) return;
    if (!newContent.title || !newContent.body) return alert("Please fill in the title and lesson body.");
    
    const content: Content = {
      id: editingId || Math.random().toString(36).substr(2, 9),
      title: newContent.title,
      description: newContent.description || newContent.body.substring(0, 100) + '...',
      grade: newContent.grade,
      subject: newContent.subject,
      authorId: user.id,
      authorName: user.name,
      price: newContent.price,
      creditsCost: newContent.creditsCost,
      currency: user.currency,
      thumbnail: newContent.thumbnail || `https://picsum.photos/seed/${newContent.title}/400/300`,
      body: newContent.body,
      videoUrl: newContent.videoUrl,
      imageUrls: newContent.imageUrls,
      quizzes: newContent.quizzes,
      assignmentType: newContent.assignmentType,
      reviews: [],
      accessCount: 0,
      completionCount: 0
    };

    onPublish(content);
    setShowCreator(false);
    setEditingId(null);
    setNewContent({ title: '', description: '', grade: 'Nursery', subject: 'Math', body: '', price: 10, creditsCost: 10, videoUrl: '', thumbnail: '', imageUrls: [], quizzes: [], assignmentType: 'NONE' });
  };

  const addDocField = () => {
    setPendingDocs([...pendingDocs, { id: Math.random().toString(36).substr(2, 9), type: 'ID', description: '', url: '', name: '' }]);
  };

  const removeDocField = (id: string) => {
    setPendingDocs(pendingDocs.filter(d => d.id !== id));
    if (fileInputRefs.current[id]) {
        delete fileInputRefs.current[id];
    }
  };

  const updateDocField = (id: string, updates: Partial<VerificationDocument>) => {
    setPendingDocs(pendingDocs.map(d => d.id === id ? { ...d, ...updates } : d));
  };

  const handleFileUpload = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateDocField(id, { 
          url: reader.result as string, 
          name: file.name,
          description: file.name.split('.')[0]
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const submitVerification = () => {
    if (pendingDocs.length === 0) return alert("Please add at least one document.");
    if (pendingDocs.some(d => !d.url)) return alert("Please upload a file for all document entries.");

    const updatedUser = {
      ...user,
      verificationStatus: VerificationStatus.PENDING,
      verificationDocuments: pendingDocs as VerificationDocument[]
    };
    onUpdateUser(updatedUser);
    setPendingDocs([]);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex gap-4 border-b overflow-x-auto whitespace-nowrap scrollbar-hide">
        {[
          { id: 'CONTENT', label: 'My Lessons', icon: <BookOpen size={16}/> },
          { id: 'VERIFICATION', label: 'Verification Center', icon: <ShieldCheck size={16}/> },
          { id: 'EARNINGS', label: 'Royalties', icon: <Wallet size={16}/> }
        ].map((tab) => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id as any)} 
            className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 relative ${activeTab === tab.id ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'CONTENT' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {!user.isVerified && (
              <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-indigo-200 animate-in slide-in-from-top-4">
                 <div className="relative z-10 space-y-4">
                    <div className="flex items-center gap-3">
                       <ShieldAlert className="text-amber-300" size={32} />
                       <h3 className="text-2xl font-black">Verification Required</h3>
                    </div>
                    <p className="text-indigo-100 font-medium leading-relaxed max-w-md">
                       To maintain our standard of excellence, only verified teachers can publish lessons. Complete your profile to unlock the Content Studio.
                    </p>
                    <button 
                      onClick={() => setActiveTab('VERIFICATION')}
                      className="bg-white text-indigo-600 px-8 py-3 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-indigo-50 transition-all shadow-lg"
                    >
                       Get Verified Now <ChevronRight size={16} />
                    </button>
                 </div>
                 <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
                 <ShieldCheck className="absolute bottom-[-20px] right-8 w-40 h-40 text-white/5 rotate-12" />
              </div>
            )}

            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Content Studio</h2>
                <p className="text-sm text-slate-500 font-medium">Manage your educational presence.</p>
              </div>
              
              <button 
                onClick={() => user.isVerified ? setShowCreator(true) : setActiveTab('VERIFICATION')} 
                className={`px-8 py-3 rounded-2xl flex items-center gap-2 transition-all font-black shadow-xl ${user.isVerified ? 'bg-indigo-600 text-white shadow-indigo-100 hover:bg-indigo-700' : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'}`}
              >
                <Plus size={18} /> New Lesson
              </button>
            </div>

            {showCreator && user.isVerified && (
              <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-indigo-50 space-y-6 animate-in slide-in-from-top-4">
                <div className="flex justify-between items-center">
                   <h3 className="text-xl font-black text-slate-800">Publish Lesson</h3>
                   <button onClick={() => setShowCreator(false)} className="text-slate-400 hover:text-slate-600 p-2"><X size={24}/></button>
                </div>
                <input className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold outline-indigo-500" placeholder="Lesson Title" value={newContent.title} onChange={e => setNewContent({...newContent, title: e.target.value})} />
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   <select className="bg-slate-50 border-none rounded-2xl px-4 py-4 font-bold outline-indigo-500" value={newContent.grade} onChange={e => setNewContent({...newContent, grade: e.target.value})}>
                     {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                   </select>
                   <select className="bg-slate-50 border-none rounded-2xl px-4 py-4 font-bold outline-indigo-500" value={newContent.subject} onChange={e => setNewContent({...newContent, subject: e.target.value})}>
                     {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                   </select>
                   <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Assignment Rule</label>
                      <select className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 font-bold outline-indigo-500" value={newContent.assignmentType} onChange={e => setNewContent({...newContent, assignmentType: e.target.value as AssignmentType})}>
                        <option value="NONE">No Assignment</option>
                        <option value="PDF">Submit PDF</option>
                        <option value="VIDEO">Submit Video</option>
                        <option value="IMAGE">Submit Image</option>
                        <option value="URL">Submit Link/URL</option>
                      </select>
                   </div>
                </div>

                <textarea rows={6} className="w-full bg-slate-50 border-none rounded-[2rem] px-6 py-6 font-medium text-slate-600 leading-relaxed outline-indigo-500" placeholder="Write your curriculum here..." value={newContent.body} onChange={e => setNewContent({...newContent, body: e.target.value})} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2 tracking-widest">Credit Cost</label>
                    <input type="number" className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 font-bold outline-indigo-500" value={newContent.creditsCost} onChange={e => setNewContent({...newContent, creditsCost: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2 tracking-widest">Global Price (USD)</label>
                    <input type="number" className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 font-bold outline-indigo-500" value={newContent.price} onChange={e => setNewContent({...newContent, price: Number(e.target.value)})} />
                  </div>
                </div>

                <button onClick={handleCreateContent} className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all">Go Live with Lesson</button>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {contents.length === 0 ? (
                <div className="md:col-span-2 py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 text-center space-y-4">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                     <BookOpen size={32} className="text-slate-200" />
                  </div>
                  <p className="text-slate-400 font-bold">Your library is currently empty.</p>
                </div>
              ) : (
                contents.map(item => (
                  <div key={item.id} className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm flex flex-col h-full hover:shadow-md transition-shadow group">
                    <div className="relative rounded-3xl overflow-hidden mb-4 aspect-video">
                       <img src={item.thumbnail} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                       <div className="absolute top-3 left-3 bg-white/90 backdrop-blur text-[10px] font-black text-indigo-600 px-3 py-1 rounded-full uppercase tracking-widest">{item.subject}</div>
                       {item.assignmentType !== 'NONE' && (
                         <div className="absolute bottom-3 right-3 bg-amber-500/90 backdrop-blur text-[8px] font-black text-white px-2 py-1 rounded-lg flex items-center gap-1">
                            <Plus size={10} /> {item.assignmentType} REQ
                         </div>
                       )}
                    </div>
                    <h3 className="font-black text-slate-800 mb-4">{item.title}</h3>
                    <div className="mt-auto pt-4 border-t border-slate-50 flex justify-between items-center text-xs font-bold">
                      <span className="text-indigo-600">{item.creditsCost} Credits</span>
                      <span className="text-slate-400">{item.accessCount} Students</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
               <h3 className="font-black text-slate-800 mb-6 flex items-center gap-2">Global Impact</h3>
               <div className="space-y-8">
                  <div className="text-center">
                    <p className="text-5xl font-black text-slate-900 mb-1">{teacherStats.avgRating}</p>
                    <div className="flex justify-center text-amber-500 gap-1 mb-2">
                      <Star size={16} fill="currentColor" />
                    </div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Expert Rating</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-5 rounded-3xl text-center border border-slate-100">
                      <p className="text-2xl font-black text-slate-800">{teacherStats.totalAccess}</p>
                      <p className="text-[8px] font-black uppercase text-slate-400 tracking-tighter">Total Views</p>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-3xl text-center border border-slate-100">
                      <p className="text-2xl font-black text-slate-800">{teacherStats.totalCompletion}</p>
                      <p className="text-[8px] font-black uppercase text-slate-400 tracking-tighter">Graduates</p>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'VERIFICATION' && (
        <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4">
          <div className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm">
             <div className="flex justify-between items-start mb-12">
                <div className="space-y-2">
                   <h2 className="text-3xl font-black text-slate-800 tracking-tight">Trust & Verification</h2>
                   <p className="text-slate-500 font-medium leading-relaxed">Select professional documents (PDF, JPEG, PNG) for review.</p>
                </div>
                <div className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 shadow-sm ${
                   user.verificationStatus === VerificationStatus.APPROVED ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                   user.verificationStatus === VerificationStatus.PENDING ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                   user.verificationStatus === VerificationStatus.REJECTED ? 'bg-red-50 text-red-600 border border-red-100' :
                   'bg-slate-100 text-slate-400'
                }`}>
                   {user.verificationStatus === VerificationStatus.APPROVED ? <ShieldCheck size={14}/> : 
                    user.verificationStatus === VerificationStatus.PENDING ? <Clock size={14}/> : 
                    <ShieldAlert size={14}/>}
                   {user.verificationStatus}
                </div>
             </div>

             {user.verificationStatus === VerificationStatus.UNSUBMITTED || user.verificationStatus === VerificationStatus.REJECTED ? (
                <div className="space-y-10">
                   {user.verificationStatus === VerificationStatus.REJECTED && (
                      <div className="bg-red-50 border border-red-100 p-8 rounded-[2rem] flex items-start gap-5 text-red-800">
                         <AlertCircle className="mt-1 flex-shrink-0" />
                         <div className="space-y-1">
                            <p className="font-black text-lg">Resubmission Required</p>
                            <p className="text-sm opacity-80 font-medium">Your previous submission was declined. Please ensure documents are clear and valid professional certificates are included.</p>
                         </div>
                      </div>
                   )}

                   <div className="space-y-6">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                         <div>
                            <h4 className="text-xl font-black text-slate-800">Professional Dossier</h4>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Select ID, Certificates, and Photos</p>
                         </div>
                         <button onClick={addDocField} className="bg-indigo-50 text-indigo-600 px-6 py-2.5 rounded-xl font-black flex items-center gap-2 text-xs hover:bg-indigo-100 transition-all border border-indigo-100">
                           <PlusCircle size={16}/> Add File Entry
                         </button>
                      </div>

                      {pendingDocs.length === 0 ? (
                        <div className="p-16 border-4 border-dashed border-slate-50 rounded-[3rem] text-center space-y-4">
                           <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
                              <Upload size={32} />
                           </div>
                           <p className="text-slate-400 font-bold text-lg">No documents queued for upload.</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                           {pendingDocs.map((doc) => (
                              <div key={doc.id} className="bg-slate-50/50 p-8 rounded-[2.5rem] border border-slate-100 space-y-6 relative group hover:border-indigo-100 transition-all">
                                 <button onClick={() => removeDocField(doc.id!)} className="absolute top-6 right-6 p-2 text-slate-300 hover:text-red-600 transition-colors bg-white rounded-full shadow-sm">
                                    <Trash2 size={18}/>
                                 </button>
                                 
                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                       <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest flex items-center gap-1.5"><FileText size={12}/> Document Category</label>
                                       <select 
                                          className="w-full bg-white border-2 border-slate-100 rounded-2xl px-5 py-4 font-bold text-sm outline-indigo-500"
                                          value={doc.type}
                                          onChange={e => updateDocField(doc.id!, { type: e.target.value as any })}
                                       >
                                          <option value="ID">National Identity Card / Passport</option>
                                          <option value="CERTIFICATE">Professional Teaching Degree / Cert</option>
                                          <option value="PHOTO">Official Portrait Photo</option>
                                          <option value="OTHER">Supporting Curriculum Vitae / Other</option>
                                       </select>
                                    </div>
                                    <div className="space-y-2">
                                       <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest flex items-center gap-1.5"><ImageIcon size={12}/> File Upload</label>
                                       <div 
                                          onClick={() => fileInputRefs.current[doc.id!]?.click()}
                                          className="w-full bg-white border-2 border-slate-100 border-dashed rounded-2xl px-5 py-3 cursor-pointer hover:border-indigo-500 transition-all flex items-center justify-between"
                                       >
                                          <span className="text-sm font-bold text-slate-500 truncate mr-2">
                                            {doc.name || 'Click to select (PDF, JPG, PNG)'}
                                          </span>
                                          <FileUp size={18} className="text-indigo-600 shrink-0" />
                                       </div>
                                       <input 
                                          type="file"
                                          accept=".pdf,image/jpeg,image/png"
                                          ref={el => fileInputRefs.current[doc.id!] = el}
                                          className="hidden"
                                          onChange={e => handleFileUpload(doc.id!, e)}
                                       />
                                    </div>
                                 </div>
                                 
                                 <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest flex items-center gap-1.5">Document Label / Description</label>
                                    <input 
                                       className="w-full bg-white border-2 border-slate-100 rounded-2xl px-5 py-4 font-bold text-sm outline-indigo-500"
                                       placeholder="e.g. Master's in English Literature from Cambridge"
                                       value={doc.description}
                                       onChange={e => updateDocField(doc.id!, { description: e.target.value })}
                                    />
                                 </div>

                                 {doc.url && (
                                     <div className="mt-4 p-4 bg-white rounded-2xl border border-slate-100 flex items-center gap-4">
                                         <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
                                             {doc.name?.toLowerCase().endsWith('.pdf') ? <FileType size={24} /> : <ImageIcon size={24} />}
                                         </div>
                                         <div className="flex-1 overflow-hidden">
                                             <p className="text-xs font-bold text-slate-800 truncate">{doc.name}</p>
                                             <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Ready to upload</p>
                                         </div>
                                     </div>
                                 )}
                              </div>
                           ))}
                        </div>
                      )}
                   </div>

                   <button 
                     onClick={submitVerification} 
                     disabled={pendingDocs.length === 0 || pendingDocs.some(d => !d.url)}
                     className="w-full bg-indigo-600 text-white py-6 rounded-[2.5rem] font-black text-lg shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1"
                   >
                     Submit for Legal Review
                   </button>
                </div>
             ) : (
                <div className="text-center py-20 bg-slate-50/50 rounded-[3.5rem] border border-slate-100">
                   {user.verificationStatus === VerificationStatus.PENDING ? (
                      <div className="space-y-6">
                         <div className="w-24 h-24 bg-amber-100 text-amber-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-amber-50">
                            <Clock size={48} className="animate-pulse" />
                         </div>
                         <h3 className="text-3xl font-black text-slate-800">Dossier Under Review</h3>
                         <p className="text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">
                            Our team is currently verifying your professional credentials. We typically finish reviews within 24 hours.
                         </p>
                      </div>
                   ) : (
                      <div className="space-y-6">
                         <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-50">
                            <ShieldCheck size={48} />
                         </div>
                         <h3 className="text-3xl font-black text-slate-800">Verified Educator</h3>
                         <p className="text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">
                            Your identity and expertise are confirmed. You have full access to publishing and monetizing your content.
                         </p>
                      </div>
                   )}

                   <div className="mt-16 max-w-lg mx-auto space-y-4">
                      <div className="flex items-center gap-3 justify-center mb-6">
                         <div className="h-px bg-slate-100 flex-1"></div>
                         <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Verified Documentation</p>
                         <div className="h-px bg-slate-100 flex-1"></div>
                      </div>
                      
                      {user.verificationDocuments?.map(doc => (
                        <div key={doc.id} className="flex items-center justify-between p-5 bg-white border border-slate-100 rounded-[1.5rem] shadow-sm hover:shadow-md transition-shadow">
                           <div className="flex items-center gap-4">
                              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">{doc.name?.toLowerCase().endsWith('.pdf') ? <FileType size={20}/> : <FileText size={20}/>}</div>
                              <div className="text-left">
                                 <p className="text-[10px] font-black uppercase text-indigo-600 mb-0.5 tracking-widest">{doc.type}</p>
                                 <p className="text-sm font-bold text-slate-800 truncate max-w-[200px]">{doc.description}</p>
                              </div>
                           </div>
                           <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                              <ShieldCheck size={14} />
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
