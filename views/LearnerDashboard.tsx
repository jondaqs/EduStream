
import React, { useState, useMemo, useRef } from 'react';
import { Search, Flame, Trophy, Play, CheckCircle2, Star, Sparkles, ChevronRight, BookOpen, Video, Target, Award, Rocket, Brain, ShoppingCart, MessageSquare, CornerDownRight, Upload, Link as LinkIcon, FileType, Image as ImageIcon } from 'lucide-react';
import { User, Content, Goal, Review, AssignmentType } from '../types';
import { GRADES, SUBJECTS } from '../constants';

interface LearnerDashboardProps {
  user: User;
  contents: Content[];
  userProgress: Record<string, number>;
  onComplete: (contentId: string, score: number, review?: Partial<Review>, submission?: string) => void;
  onAccess: (contentId: string) => boolean | undefined | void;
  onViewProgress?: () => void;
}

const LearnerDashboard: React.FC<LearnerDashboardProps> = ({ user, contents, userProgress, onComplete, onAccess, onViewProgress }) => {
  const [selectedGrade, setSelectedGrade] = useState('Grade 1');
  const [selectedContent, setSelectedContent] = useState<Content | null>(null);
  const [showGoals, setShowGoals] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  // Submission state
  const [submissionData, setSubmissionData] = useState<string>('');
  const [submissionFileName, setSubmissionFileName] = useState<string>('');
  const assignmentInputRef = useRef<HTMLInputElement>(null);

  // Feedback state
  const [showReviewStep, setShowReviewStep] = useState(false);
  const [tempRating, setTempRating] = useState(5);
  const [tempComment, setTempComment] = useState('');

  const completedCount = Object.keys(userProgress).length;

  const filteredContents = contents.filter(c => {
    const matchesGrade = c.grade === selectedGrade;
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGrade && matchesSearch;
  });

  const handleOpenContent = (content: Content) => {
    const success = onAccess(content.id);
    if (success !== false) {
      setSelectedContent(content);
      setAnswers({});
      setSubmissionData('');
      setSubmissionFileName('');
      setShowReviewStep(false);
    }
  };

  const handleFinish = () => {
    if (selectedContent) {
      if (selectedContent.assignmentType !== 'NONE' && !submissionData) {
        return alert(`This lesson requires a ${selectedContent.assignmentType} submission.`);
      }
      setShowReviewStep(true);
    }
  };

  const handleAssignmentFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedContent) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSubmissionData(reader.result as string);
        setSubmissionFileName(file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const submitFinalAndClose = () => {
    if (selectedContent) {
      let correctCount = 0;
      selectedContent.quizzes.forEach(q => {
        if (q.type === 'MULTIPLE_CHOICE' && answers[q.id] === q.correctAnswer) correctCount++;
        else if (q.type === 'OPEN' && answers[q.id]?.trim()) correctCount += 0.9;
      });
      const score = selectedContent.quizzes.length > 0 
        ? Math.round((correctCount / selectedContent.quizzes.length) * 100) 
        : 100;

      onComplete(selectedContent.id, score, { rating: tempRating, comment: tempComment }, submissionData);
      setSelectedContent(null);
      setShowReviewStep(false);
      setTempComment('');
      setTempRating(5);
      setSubmissionData('');
      setSubmissionFileName('');
    }
  };

  const getTeacherRating = (authorId: string) => {
    const teacherContents = contents.filter(c => c.authorId === authorId);
    let totalScore = 0;
    let totalReviews = 0;
    teacherContents.forEach(c => {
      c.reviews.forEach(r => {
        totalScore += r.rating;
        totalReviews++;
      });
    });
    const avg = totalReviews > 0 ? (totalScore / totalReviews).toFixed(1) : "5.0";
    return avg;
  };

  const getAssignmentIcon = (type: AssignmentType) => {
    switch(type) {
      case 'PDF': return <FileType size={20} />;
      case 'VIDEO': return <Video size={20} />;
      case 'IMAGE': return <ImageIcon size={20} />;
      case 'URL': return <LinkIcon size={20} />;
      default: return <Upload size={20} />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-900 rounded-[2.5rem] p-8 md:p-12 text-white relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <span className="bg-white/20 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">Active Learner</span>
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6">Learn & Grow.</h2>
          <p className="text-indigo-100 text-lg mb-8 opacity-80">Join verified classrooms and earn badges for your progress.</p>
          <div className="flex gap-4">
             <button onClick={onViewProgress} className="bg-white text-indigo-600 px-6 py-3 rounded-2xl font-bold hover:bg-indigo-50 transition-all shadow-xl shadow-indigo-900/40">My Progress</button>
             <button onClick={() => setShowGoals(true)} className="border border-white/30 px-6 py-3 rounded-2xl font-bold hover:bg-white/10 transition-all flex items-center gap-2">
               <Target size={18} /> View Goals
             </button>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -mr-40 -mt-20"></div>
        <Rocket className="absolute right-12 bottom-12 w-32 h-32 text-white/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-center">
             <div className="relative flex-1 w-full">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
               <input 
                  className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-4 outline-none focus:ring-2 ring-indigo-500/10 focus:border-indigo-500 shadow-sm"
                  placeholder="What do you want to learn today?"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
               />
             </div>
             <select value={selectedGrade} onChange={e => setSelectedGrade(e.target.value)} className="bg-white border px-6 py-4 rounded-2xl font-bold text-slate-700 shadow-sm outline-none">
               {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
             </select>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredContents.map(item => {
              const rating = getTeacherRating(item.authorId);
              const isOwned = user.ownedContentIds?.includes(item.id);
              return (
                <div 
                  key={item.id} 
                  onClick={() => handleOpenContent(item)}
                  className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all cursor-pointer group flex flex-col h-full"
                >
                  <div className="aspect-video relative">
                    <img src={item.thumbnail} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt="" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-indigo-600 shadow-xl">
                         {isOwned ? <Play size={20} /> : <ShoppingCart size={20} />}
                       </div>
                    </div>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-lg">{item.subject}</span>
                      <div className="flex items-center gap-1 text-[10px] font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-lg">
                        <Star size={10} fill="currentColor" /> {rating}
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-2">{item.title}</h3>
                    <p className="text-xs text-slate-400 mb-4 line-clamp-2">By {item.authorName}</p>
                    <div className="mt-auto flex justify-between items-center pt-4 border-t border-slate-50">
                       <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold">
                          <CheckCircle2 size={12} className="text-emerald-500" /> {item.quizzes.length || 'Article'}
                       </div>
                       <span className={`font-black ${isOwned ? 'text-emerald-500 text-[10px]' : 'text-indigo-600'}`}>
                         {isOwned ? 'OWNED' : (item.creditsCost === 0 ? 'FREE' : `${item.creditsCost} Credits`)}
                       </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
             <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Trophy size={18} className="text-yellow-500" /> Stats</h3>
             <div className="space-y-4 text-center">
                <p className="text-3xl font-black text-slate-900">{completedCount}</p>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Completed Lessons</p>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                   <div className="bg-indigo-600 h-full transition-all" style={{width: `${(completedCount % 5) * 20}%`}}></div>
                </div>
             </div>
           </div>
           
           <div className="bg-indigo-600 p-8 rounded-[2rem] text-white shadow-xl">
             <h4 className="font-black mb-2 flex items-center gap-2"><Wallet size={16} /> My Balance</h4>
             <p className="text-3xl font-black mb-4">{user.credits}</p>
             <p className="text-xs opacity-60 mb-6">Use credits to unlock premium expert-led courses.</p>
             <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="w-full bg-white/10 py-3 rounded-xl font-bold text-sm hover:bg-white/20">Buy More Credits</button>
           </div>
        </div>
      </div>

      {/* Lesson View Modal */}
      {selectedContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-12 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-5xl h-full rounded-[3rem] overflow-hidden shadow-2xl flex flex-col relative">
            <button onClick={() => setSelectedContent(null)} className="absolute top-8 right-8 z-10 w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200 transition-all font-light text-2xl">&times;</button>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar">
               <div className="aspect-video relative bg-slate-900">
                  {selectedContent.videoUrl ? (
                    <video controls className="w-full h-full"><source src={selectedContent.videoUrl} /></video>
                  ) : (
                    <img src={selectedContent.thumbnail} className="w-full h-full object-cover opacity-60" alt="" />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                     <h1 className="text-4xl md:text-6xl font-extrabold text-white text-center px-12">{selectedContent.title}</h1>
                  </div>
               </div>

               <div className="p-8 md:p-12 max-w-4xl mx-auto space-y-12">
                  <div className="prose prose-slate max-w-none text-xl leading-relaxed text-slate-600 whitespace-pre-wrap">
                     {selectedContent.body}
                  </div>

                  {/* Assignment Submission Section */}
                  {selectedContent.assignmentType !== 'NONE' && (
                    <div className="bg-amber-50 p-8 rounded-[2.5rem] border border-amber-100 space-y-6">
                       <div className="flex items-center gap-3">
                          <div className="p-3 bg-amber-500 text-white rounded-2xl">
                             {getAssignmentIcon(selectedContent.assignmentType)}
                          </div>
                          <div>
                             <h4 className="text-xl font-black text-slate-800">Assignment Submission Required</h4>
                             <p className="text-xs text-amber-700 font-bold uppercase tracking-widest">Type: {selectedContent.assignmentType}</p>
                          </div>
                       </div>
                       
                       <div className="space-y-4">
                          {selectedContent.assignmentType === 'URL' ? (
                            <input 
                              className="w-full bg-white border-2 border-amber-100 rounded-2xl px-5 py-4 font-bold outline-amber-500"
                              placeholder="Paste your assignment link here..."
                              value={submissionData}
                              onChange={e => setSubmissionData(e.target.value)}
                            />
                          ) : (
                            <div className="space-y-4">
                               <button 
                                 onClick={() => assignmentInputRef.current?.click()}
                                 className="w-full bg-white border-2 border-amber-200 border-dashed rounded-[2rem] p-10 flex flex-col items-center justify-center gap-3 hover:border-amber-500 transition-all text-amber-600 font-bold"
                               >
                                  <Upload size={32} />
                                  <span>{submissionFileName || `Click to upload ${selectedContent.assignmentType} file`}</span>
                               </button>
                               <input 
                                  type="file" 
                                  ref={assignmentInputRef}
                                  className="hidden"
                                  accept={selectedContent.assignmentType === 'PDF' ? '.pdf' : selectedContent.assignmentType === 'IMAGE' ? 'image/*' : selectedContent.assignmentType === 'VIDEO' ? 'video/*' : '*'}
                                  onChange={handleAssignmentFileChange}
                               />
                               {submissionData && selectedContent.assignmentType === 'IMAGE' && (
                                 <img src={submissionData} className="w-32 h-32 object-cover rounded-xl border border-amber-200" alt="Preview" />
                               )}
                            </div>
                          )}
                       </div>
                    </div>
                  )}

                  {selectedContent.quizzes.length > 0 && (
                    <div className="space-y-8">
                       <h3 className="text-2xl font-black text-slate-800">Knowledge Check</h3>
                       {selectedContent.quizzes.map((q, idx) => (
                          <div key={q.id} className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                             <p className="text-xl font-bold text-slate-800 mb-6">{idx + 1}. {q.question}</p>
                             {q.type === 'MULTIPLE_CHOICE' ? (
                               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                 {q.options?.map(opt => (
                                   <button 
                                    key={opt}
                                    onClick={() => setAnswers({...answers, [q.id]: opt})}
                                    className={`p-6 rounded-3xl border-2 transition-all text-left font-bold ${answers[q.id] === opt ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl' : 'bg-white border-slate-100 hover:border-indigo-200 text-slate-600'}`}
                                   >
                                     {opt}
                                   </button>
                                 ))}
                               </div>
                             ) : (
                               <textarea rows={4} className="w-full bg-white border-2 border-slate-100 rounded-3xl p-6" placeholder="Type answer..." value={answers[q.id] || ''} onChange={e => setAnswers({...answers, [q.id]: e.target.value})} />
                             )}
                          </div>
                       ))}
                    </div>
                  )}

                  <button onClick={handleFinish} className="w-full bg-slate-900 text-white py-6 rounded-3xl font-black text-xl shadow-2xl hover:bg-slate-800">
                    Finish Lesson
                  </button>

                  {/* Reviews Section */}
                  <div className="pt-12 border-t">
                    <h4 className="text-xl font-black mb-6 flex items-center gap-2"><MessageSquare size={20} /> Learner Feedback</h4>
                    <div className="space-y-6">
                      {selectedContent.reviews.length === 0 ? (
                        <p className="text-slate-400 text-sm font-medium">No reviews yet. Be the first to leave feedback!</p>
                      ) : (
                        selectedContent.reviews.map(rev => (
                          <div key={rev.id} className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                            <div className="flex justify-between items-center mb-2">
                              <p className="font-bold text-slate-800 text-sm">{rev.userName}</p>
                              <div className="flex text-amber-500 gap-0.5">
                                {[1,2,3,4,5].map(s => <Star key={s} size={12} fill={s <= rev.rating ? "currentColor" : "none"} />)}
                              </div>
                            </div>
                            <p className="text-slate-600 text-sm leading-relaxed">"{rev.comment}"</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal after Finish */}
      {showReviewStep && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg p-10 rounded-[3rem] shadow-2xl text-center space-y-8 animate-in zoom-in-95">
             <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
               <Award size={40} />
             </div>
             <div className="space-y-2">
                <h2 className="text-2xl font-black text-slate-900">Great Job, {user.name}!</h2>
                <p className="text-slate-500 font-medium">How would you rate this lesson?</p>
             </div>
             <div className="flex justify-center gap-2">
                {[1,2,3,4,5].map(s => (
                  <button key={s} onClick={() => setTempRating(s)} className={`p-2 transition-all ${tempRating >= s ? 'text-amber-500' : 'text-slate-200'}`}>
                    <Star size={32} fill={tempRating >= s ? "currentColor" : "none"} />
                  </button>
                ))}
             </div>
             <textarea 
               className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-medium outline-indigo-600"
               placeholder="Write a short feedback..."
               rows={3}
               value={tempComment}
               onChange={e => setTempComment(e.target.value)}
             />
             <button onClick={submitFinalAndClose} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-xl">Submit & Exit</button>
          </div>
        </div>
      )}
    </div>
  );
};

const Wallet = (props: any) => (
  <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>
);

export default LearnerDashboard;
