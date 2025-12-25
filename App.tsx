
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import LearnerDashboard from './views/LearnerDashboard';
import TeacherDashboard from './views/TeacherDashboard';
import ParentDashboard from './views/ParentDashboard';
import VerificationPortal from './views/VerificationPortal';
import LandingPage from './views/LandingPage';
import CommunityView from './views/CommunityView';
import ProgressHub from './views/ProgressHub';
import { UserRole, User, SubscriptionTier, Content, CommunityPost, VerificationStatus, Review } from './types';
import { MOCK_CONTENT } from './constants';
import { Book, GraduationCap, Wallet as WalletIcon, BarChart3, CreditCard } from 'lucide-react';

const CenterIcon = ({ children }: { children?: React.ReactNode }) => (
  <div className="flex items-center justify-center">{children}</div>
);

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('edustream_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeNav, setActiveNav] = useState('dashboard');
  
  const [allUsers, setAllUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('edustream_all_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [contents, setContents] = useState<Content[]>(() => {
    const saved = localStorage.getItem('edustream_contents');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((c: any) => ({
        ...c,
        creditsCost: c.creditsCost ?? (c.price * 10),
        reviews: c.reviews ?? [],
        accessCount: c.accessCount ?? 0,
        completionCount: c.completionCount ?? 0,
        assignmentType: c.assignmentType ?? 'NONE'
      }));
    }
    return MOCK_CONTENT.map(c => ({
      ...c,
      creditsCost: c.price * 10,
      reviews: [],
      accessCount: 0,
      completionCount: 0,
      assignmentType: 'NONE'
    }));
  });

  const [posts, setPosts] = useState<CommunityPost[]>(() => {
    const saved = localStorage.getItem('edustream_posts');
    return saved ? JSON.parse(saved) : [];
  });

  const [userProgress, setUserProgress] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('edustream_progress');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('edustream_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('edustream_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('edustream_all_users', JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem('edustream_contents', JSON.stringify(contents));
  }, [contents]);

  useEffect(() => {
    localStorage.setItem('edustream_posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('edustream_progress', JSON.stringify(userProgress));
  }, [userProgress]);

  const handleAuth = (userData: Partial<User>) => {
    const fullUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: userData.name || 'User',
      email: userData.email || '',
      role: userData.role || UserRole.LEARNER,
      currency: userData.currency || 'USD',
      isVerified: userData.role === UserRole.ADMIN,
      verificationStatus: userData.role === UserRole.ADMIN ? VerificationStatus.APPROVED : VerificationStatus.UNSUBMITTED,
      verificationDocuments: [],
      credits: userData.role === UserRole.TEACHER ? 0 : 50, // Starter credits for learners
      subscription: SubscriptionTier.NONE,
      ownedContentIds: [],
      submissions: {}
    };
    
    setAllUsers(prev => [...prev, fullUser]);
    setCurrentUser(fullUser);
  };

  const logout = () => {
    setCurrentUser(null);
    setActiveNav('dashboard');
  };

  const handleUpdateUserGlobally = (updatedUser: User) => {
    setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (currentUser?.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
  };

  const handleAccessContent = (contentId: string) => {
    if (!currentUser) return;
    const content = contents.find(c => c.id === contentId);
    if (!content) return;

    // Free content or already owned
    const isOwned = currentUser.ownedContentIds?.includes(contentId);
    if (content.creditsCost === 0 || isOwned) {
      setContents(prev => prev.map(c => c.id === contentId ? { ...c, accessCount: c.accessCount + 1 } : c));
      return;
    }

    // Check credits
    if (currentUser.credits < content.creditsCost) {
      alert(`Insufficient credits! This lesson costs ${content.creditsCost} credits.`);
      return false;
    }

    // Process transaction
    const updatedLearner = {
      ...currentUser,
      credits: currentUser.credits - content.creditsCost,
      ownedContentIds: [...(currentUser.ownedContentIds || []), contentId]
    };

    const teacher = allUsers.find(u => u.id === content.authorId);
    if (teacher) {
      const updatedTeacher = { ...teacher, credits: (teacher.credits || 0) + content.creditsCost };
      setAllUsers(prev => prev.map(u => u.id === updatedTeacher.id ? updatedTeacher : (u.id === updatedLearner.id ? updatedLearner : u)));
    } else {
      setAllUsers(prev => prev.map(u => u.id === updatedLearner.id ? updatedLearner : u));
    }

    setCurrentUser(updatedLearner);
    setContents(prev => prev.map(c => c.id === contentId ? { ...c, accessCount: c.accessCount + 1 } : c));
    return true;
  };

  const handleCompleteLesson = (contentId: string, score: number, review?: Partial<Review>, submission?: string) => {
    setUserProgress(prev => ({ ...prev, [contentId]: score }));
    
    // Store submission if exists
    if (submission && currentUser) {
      const updatedSubmissions = { ...(currentUser.submissions || {}), [contentId]: submission };
      handleUpdateUserGlobally({ ...currentUser, submissions: updatedSubmissions });
    }

    setContents(prev => prev.map(c => {
      if (c.id === contentId) {
        const newReviews = review ? [...c.reviews, {
          id: Math.random().toString(36).substr(2, 9),
          userId: currentUser?.id || '',
          userName: currentUser?.name || 'Learner',
          rating: review.rating || 5,
          comment: review.comment || '',
          createdAt: Date.now()
        } as Review] : c.reviews;
        
        return { 
          ...c, 
          completionCount: c.completionCount + 1,
          reviews: newReviews
        };
      }
      return c;
    }));
  };

  const handleAddChild = (childData: { name: string, email: string }) => {
    if (!currentUser) return;
    const newChild: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: childData.name,
      email: childData.email,
      role: UserRole.LEARNER,
      currency: currentUser.currency,
      credits: 10,
      parentId: currentUser.id,
      ownedContentIds: [],
      submissions: {},
      verificationStatus: VerificationStatus.UNSUBMITTED
    };
    setAllUsers(prev => [...prev, newChild]);
    const updatedParent = {
      ...currentUser,
      childrenIds: [...(currentUser.childrenIds || []), newChild.id]
    };
    handleUpdateUserGlobally(updatedParent);
  };

  const buyCredits = (amount: number) => {
    if (!currentUser) return;
    handleUpdateUserGlobally({ ...currentUser, credits: (currentUser.credits || 0) + amount });
  };

  const renderActiveView = () => {
    if (!currentUser) return null;

    if (activeNav === 'wallet') {
      return (
        <div className="space-y-8 animate-in fade-in duration-500">
          <div className="bg-white p-8 rounded-[2.5rem] border shadow-sm">
             <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-2">My Credits</p>
             <h3 className="text-5xl font-black text-slate-900 mb-8">{currentUser.credits} <span className="text-sm font-normal text-slate-400">EduCredits</span></h3>
             
             {currentUser.role === UserRole.LEARNER && (
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {[
                   { amount: 100, price: 10, label: 'Starter Pack', disc: 'Basic' },
                   { amount: 550, price: 50, label: 'Standard Pack', disc: '10% Bonus' },
                   { amount: 1200, price: 100, label: 'Pro Pack', disc: '20% Bonus' }
                 ].map(pack => (
                   <div key={pack.amount} className="p-8 bg-slate-50 border border-slate-100 rounded-[2rem] text-center hover:border-indigo-500 transition-all cursor-pointer group" onClick={() => buyCredits(pack.amount)}>
                      <p className="text-[10px] font-black uppercase text-indigo-600 mb-2">{pack.label}</p>
                      <h4 className="text-3xl font-black mb-1">{pack.amount}</h4>
                      <p className="text-xs text-slate-400 font-bold mb-6">{pack.disc}</p>
                      <div className="bg-white group-hover:bg-indigo-600 group-hover:text-white py-3 rounded-2xl border border-slate-200 group-hover:border-indigo-600 transition-all font-bold text-slate-600">
                        Buy for ${pack.price}
                      </div>
                   </div>
                 ))}
               </div>
             )}
             {currentUser.role === UserRole.TEACHER && (
               <button className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3">
                 <WalletIcon size={20} /> Request Payout
               </button>
             )}
          </div>
        </div>
      );
    }

    if (activeNav === 'library' || (activeNav === 'dashboard' && currentUser.role === UserRole.LEARNER)) {
      return (
        <LearnerDashboard 
          user={currentUser} 
          contents={contents.filter(c => !c.isSuspended)} 
          userProgress={userProgress}
          onComplete={handleCompleteLesson}
          onAccess={handleAccessContent}
          onViewProgress={() => setActiveNav('progress')}
        />
      );
    }

    if (activeNav === 'progress') {
      return <ProgressHub user={currentUser} progress={userProgress} contents={contents} />;
    }

    if (activeNav === 'classroom') {
      const enrolled = contents.filter(c => userProgress[c.id] !== undefined || currentUser.ownedContentIds?.includes(c.id));
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3 mb-6">
            <CenterIcon><GraduationCap className="text-indigo-600" /></CenterIcon>
            <h2 className="text-2xl font-bold">My Classroom</h2>
          </div>
          {enrolled.length > 0 ? (
            <LearnerDashboard 
              user={currentUser} 
              contents={enrolled} 
              userProgress={userProgress}
              onComplete={handleCompleteLesson}
              onAccess={handleAccessContent}
              onViewProgress={() => setActiveNav('progress')}
            />
          ) : (
            <div className="bg-white p-12 rounded-[2rem] text-center border-2 border-dashed border-slate-200">
               <p className="text-slate-400 font-medium">You haven't unlocked any lessons yet.</p>
               <button onClick={() => setActiveNav('library')} className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold">Visit Library</button>
            </div>
          )}
        </div>
      );
    }

    if (activeNav === 'community') {
      return <CommunityView user={currentUser} posts={posts} onUpdatePosts={setPosts} />;
    }

    switch (currentUser.role) {
      case UserRole.TEACHER:
        return (
          <TeacherDashboard 
            user={currentUser} 
            contents={contents.filter(c => c.authorId === currentUser.id)}
            allContents={contents}
            onPublish={handlePublish}
            onUpdateUser={handleUpdateUserGlobally}
          />
        );
      case UserRole.PARENT:
        return (
          <ParentDashboard 
            user={currentUser} 
            progress={userProgress} 
            allUsers={allUsers}
            onAddChild={handleAddChild}
          />
        );
      case UserRole.ADMIN:
        return (
          <VerificationPortal 
            user={currentUser} 
            allUsers={allUsers}
            posts={posts} 
            contents={contents}
            onUpdatePosts={setPosts} 
            onUpdateContents={setContents}
            onUpdateUser={handleUpdateUserGlobally}
          />
        );
      default:
        return null;
    }
  };

  const handlePublish = (lesson: Content) => {
    setContents(prev => {
      const exists = prev.find(c => c.id === lesson.id);
      if (exists) return prev.map(c => c.id === lesson.id ? lesson : c);
      return [lesson, ...prev];
    });
  };

  if (!currentUser) {
    return <LandingPage onAuth={handleAuth} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        user={currentUser} 
        isOpen={isSidebarOpen} 
        activeNav={activeNav}
        onNavChange={setActiveNav}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
        onLogout={logout}
      />
      
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {activeNav === 'dashboard' ? `Welcome, ${currentUser.name}!` : activeNav === 'progress' ? 'My Progress' : activeNav.charAt(0).toUpperCase() + activeNav.slice(1)}
            </h1>
            <p className="text-slate-500 text-sm">
              {currentUser.role} • {currentUser.currency} • 
              <span className={`ml-2 font-bold ${currentUser.isVerified ? 'text-emerald-500' : 'text-amber-500'}`}>
                {currentUser.isVerified ? 'Verified Account' : 'Standard Account'}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-4">
             <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm font-black flex items-center gap-2" onClick={() => setActiveNav('wallet')}>
               <WalletIcon size={16} /> {currentUser.credits} Credits
             </div>
             <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold">
               {currentUser.name.charAt(0)}
             </div>
          </div>
        </header>

        {renderActiveView()}
      </main>
    </div>
  );
};

export default App;
