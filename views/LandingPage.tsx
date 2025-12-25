
import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { 
  CheckCircle, Sparkles, Mail, Lock, User as UserIcon, 
  ChevronRight, ShieldCheck, Loader2, Globe, 
  Play, BookOpen, GraduationCap, Users, 
  Heart, Zap, Star, Layout, Palette, Code,
  Binary, Microscope, Languages
} from 'lucide-react';

interface LandingPageProps {
  onAuth: (userData: any) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onAuth }) => {
  const [view, setView] = useState<'LANDING' | 'LOGIN' | 'SIGNUP' | 'VERIFY_EMAIL' | 'GOOGLE_ROLE_SELECT'>('LANDING');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'LEARNER' | 'TEACHER' | 'PARENT'>('LEARNER');
  const [scrolled, setScrolled] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: UserRole.LEARNER,
    currency: 'USD'
  });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const currencies = ['USD', 'EUR', 'GBP', 'KES', 'NGN', 'ZAR', 'INR'];

  const handleManualSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setView('VERIFY_EMAIL');
    }, 1500);
  };

  const startGoogleSignIn = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setFormData(prev => ({
        ...prev,
        name: 'Google User',
        email: 'google.user@gmail.com'
      }));
      setView('GOOGLE_ROLE_SELECT');
    }, 1200);
  };

  const handleAdminBypass = () => {
    onAuth({
      name: 'System Admin',
      email: 'admin@edustream.io',
      role: UserRole.ADMIN,
      currency: 'USD'
    });
  };

  const finalizeAuth = () => {
    onAuth(formData);
  };

  if (view === 'LANDING') {
    return (
      <div className="min-h-screen bg-[#FDFDFF] text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
        {/* Navigation */}
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md border-b border-slate-100 py-4 shadow-sm' : 'bg-transparent py-6'}`}>
          <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
            <div className="flex items-center gap-2 font-black text-indigo-600 text-2xl tracking-tighter">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white rotate-3 shadow-lg shadow-indigo-200">
                <GraduationCap size={24} />
              </div>
              <span>EduStream</span>
            </div>
            
            <div className="hidden md:flex items-center gap-8 font-semibold text-sm text-slate-500">
              <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
              <a href="#grades" className="hover:text-indigo-600 transition-colors">Grades</a>
              <a href="#roles" className="hover:text-indigo-600 transition-colors">Solutions</a>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={() => setView('LOGIN')} className="px-5 py-2.5 font-bold text-slate-600 hover:text-indigo-600 transition-colors text-sm">Log In</button>
              <button onClick={() => setView('SIGNUP')} className="bg-slate-900 text-white px-6 py-2.5 rounded-full font-bold hover:bg-slate-800 transition-all text-sm shadow-xl shadow-slate-200">
                Join Now
              </button>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative pt-40 pb-20 px-6 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-b from-indigo-50/50 to-transparent rounded-full blur-3xl -z-10 -mt-40"></div>
          
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase animate-bounce">
                <Sparkles size={14} /> New: AI Personalized Paths
              </div>
              <h1 className="text-6xl md:text-8xl font-black text-slate-900 tracking-tight leading-[0.95] md:leading-[0.9]">
                Learning that <br />
                <span className="text-indigo-600">Adapts to You.</span>
              </h1>
              <p className="text-xl text-slate-500 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                From Nursery to Grade 12. A global classroom where curiosity meets excellence through high-fidelity interactive content.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <button onClick={() => setView('SIGNUP')} className="bg-indigo-600 text-white px-8 py-5 rounded-[2rem] font-black text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-indigo-200">
                  Start Learning Free <ChevronRight size={20} />
                </button>
                <div className="flex items-center gap-3 px-6 py-4 rounded-[2rem] bg-white border border-slate-100 shadow-sm justify-center">
                  <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <img key={i} className="w-8 h-8 rounded-full border-2 border-white" src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} alt="" />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-slate-500">20k+ Students</span>
                </div>
              </div>
            </div>

            <div className="relative group">
              <div className="absolute inset-0 bg-indigo-200 rounded-[3rem] rotate-3 -z-10 group-hover:rotate-1 transition-transform"></div>
              <div className="bg-white p-4 rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden transform group-hover:-translate-y-2 transition-transform duration-500">
                 <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=1000" className="rounded-[2.5rem] w-full aspect-square object-cover" alt="Interactive Learning" />
                 <div className="absolute bottom-8 left-8 right-8 bg-white/90 backdrop-blur p-6 rounded-3xl border border-white shadow-xl flex items-center justify-between">
                    <div>
                      <p className="text-xs font-black text-indigo-600 uppercase mb-1">Live Lesson</p>
                      <p className="font-bold text-slate-800">Adventures in Space</p>
                    </div>
                    <button className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg">
                      <Play fill="white" size={20} />
                    </button>
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* Grade Section */}
        <section id="grades" className="py-24 bg-white border-y border-slate-50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-4">Foundation to Future.</h2>
              <p className="text-slate-500 font-medium">Content designed specifically for every developmental stage.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: 'Nursery', icon: <Palette className="text-rose-500" />, desc: 'Play-based learning with colors, shapes, and songs.', color: 'bg-rose-50' },
                { title: 'Grade 1', icon: <BookOpen className="text-amber-500" />, desc: 'Foundational literacy and basic math through stories.', color: 'bg-amber-50' },
                { title: 'Grade 2', icon: <Layout className="text-emerald-500" />, desc: 'Expanding logic, nature science, and creative writing.', color: 'bg-emerald-50' }
              ].map((g, i) => (
                <div key={i} className={`${g.color} p-10 rounded-[3rem] group hover:scale-[1.02] transition-all cursor-pointer border border-transparent hover:border-white hover:shadow-xl`}>
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:rotate-12 transition-transform">
                    {g.icon}
                  </div>
                  <h3 className="text-2xl font-black mb-4 text-slate-800">{g.title}</h3>
                  <p className="text-slate-600 mb-8 leading-relaxed font-medium">{g.desc}</p>
                  <button className="flex items-center gap-2 font-bold text-indigo-600 group-hover:translate-x-2 transition-transform">
                    View Curriculum <ChevronRight size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Role Previews */}
        <section id="roles" className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row gap-4 mb-16 justify-center">
              {[
                { id: 'LEARNER', label: 'For Learners', icon: <GraduationCap size={18} /> },
                { id: 'TEACHER', label: 'For Teachers', icon: <Users size={18} /> },
                { id: 'PARENT', label: 'For Parents', icon: <Heart size={18} /> }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-8 py-4 rounded-full font-bold transition-all ${
                    activeTab === tab.id 
                    ? 'bg-slate-900 text-white shadow-xl' 
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            <div className="bg-white p-12 rounded-[4rem] border border-slate-100 shadow-2xl min-h-[500px] flex flex-col md:flex-row items-center gap-16 overflow-hidden">
               <div className="flex-1 space-y-6 animate-in slide-in-from-left-8 duration-500">
                 <h3 className="text-4xl font-black text-slate-900">
                   {activeTab === 'LEARNER' && "Interactive quests, not just lessons."}
                   {activeTab === 'TEACHER' && "Empower your teaching with AI."}
                   {activeTab === 'PARENT' && "Peace of mind with real-time tracking."}
                 </h3>
                 <p className="text-lg text-slate-500 leading-relaxed">
                   {activeTab === 'LEARNER' && "Gamified experiences, earned badges, and interactive quizzes make learning feel like playing. Master subjects at your own pace."}
                   {activeTab === 'TEACHER' && "Create high-quality lessons in minutes using Gemini AI. Verify your credentials, publish content, and earn royalty credits for your expertise."}
                   {activeTab === 'PARENT' && "Watch your child thrive. Get detailed analytics on progress, time spent, and mastery of specific subjects through our dashboard."}
                 </p>
                 <div className="space-y-4">
                    {[
                      activeTab === 'LEARNER' ? 'Personalized Study Maps' : activeTab === 'TEACHER' ? 'Instant AI Quiz Builder' : 'Activity Reports',
                      activeTab === 'LEARNER' ? 'Global Community Chat' : activeTab === 'TEACHER' ? 'Revenue & Royalty Wallet' : 'Safety & Integrity Control'
                    ].map((feat, i) => (
                      <div key={i} className="flex items-center gap-3 font-bold text-slate-700">
                        <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10px]"><CheckCircle size={14} /></div>
                        {feat}
                      </div>
                    ))}
                 </div>
                 <button onClick={() => setView('SIGNUP')} className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
                    Get Started as {activeTab.charAt(0) + activeTab.slice(1).toLowerCase()}
                 </button>
               </div>
               <div className="flex-1 w-full animate-in zoom-in-95 duration-700">
                  <div className="relative group perspective-1000">
                    <img 
                      src={
                        activeTab === 'LEARNER' ? "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1000" :
                        activeTab === 'TEACHER' ? "https://images.unsplash.com/photo-1524178232363-1fb28f74b671?auto=format&fit=crop&q=80&w=1000" :
                        "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&q=80&w=1000"
                      } 
                      className="rounded-[3rem] shadow-2xl border-8 border-slate-50 transform rotate-1 group-hover:rotate-0 transition-transform duration-500"
                      alt="Interface Preview"
                    />
                    <div className="absolute -top-6 -right-6 bg-emerald-500 text-white p-6 rounded-3xl shadow-xl animate-bounce">
                      <Star fill="white" size={24} />
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </section>

        {/* Subject Grid */}
        <section id="features" className="py-24 bg-slate-900 text-white relative overflow-hidden">
           <div className="absolute inset-0 bg-indigo-600 opacity-10 pointer-events-none"></div>
           <div className="max-w-7xl mx-auto px-6 relative z-10">
              <div className="text-center mb-16">
                 <h2 className="text-4xl md:text-6xl font-black mb-4">Subjects that Spark Joy.</h2>
                 <p className="text-indigo-200/60 max-w-xl mx-auto">Explore our diverse library of subjects taught by verified experts around the world.</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 {[
                   { name: 'Coding', icon: <Code />, color: 'bg-blue-500/20 text-blue-400' },
                   { name: 'Science', icon: <Microscope />, color: 'bg-emerald-500/20 text-emerald-400' },
                   { name: 'Math', icon: <Binary />, color: 'bg-purple-500/20 text-purple-400' },
                   { name: 'Art', icon: <Palette />, color: 'bg-rose-500/20 text-rose-400' },
                   { name: 'English', icon: <Languages />, color: 'bg-amber-500/20 text-amber-400' },
                   { name: 'Physics', icon: <Zap />, color: 'bg-indigo-500/20 text-indigo-400' },
                   { name: 'History', icon: <Users />, color: 'bg-slate-500/20 text-slate-400' },
                   { name: 'Logic', icon: <Brain />, color: 'bg-cyan-500/20 text-cyan-400' },
                 ].map((s, i) => (
                   <div key={i} className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 hover:bg-white/10 transition-all group cursor-pointer text-center">
                      <div className={`w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center ${s.color} group-hover:scale-110 transition-transform`}>
                        {s.icon}
                      </div>
                      <span className="font-black tracking-tight">{s.name}</span>
                   </div>
                 ))}
              </div>

              <div className="mt-20 text-center">
                 <div className="inline-block p-1 bg-white/5 rounded-3xl border border-white/10">
                    <button onClick={() => setView('SIGNUP')} className="px-12 py-5 bg-white text-slate-900 rounded-[1.5rem] font-black hover:scale-105 transition-transform flex items-center gap-2">
                       Join the Movement <ChevronRight />
                    </button>
                 </div>
              </div>
           </div>
        </section>

        {/* Footer */}
        <footer className="py-20 bg-white border-t border-slate-100">
           <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
              <div className="space-y-6">
                <div className="flex items-center gap-2 font-black text-indigo-600 text-2xl tracking-tighter">
                  <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                    <GraduationCap size={18} />
                  </div>
                  <span>EduStream</span>
                </div>
                <p className="text-slate-500 text-sm leading-relaxed">
                  The future of global education starts here. Interactive, verified, and rewarding for everyone.
                </p>
              </div>
              <div>
                <h4 className="font-black mb-6 text-slate-900 uppercase text-xs tracking-widest">Platform</h4>
                <ul className="space-y-4 text-sm font-semibold text-slate-500">
                  <li><a href="#" className="hover:text-indigo-600">Curriculum</a></li>
                  <li><a href="#" className="hover:text-indigo-600">Teacher Program</a></li>
                  <li><a href="#" className="hover:text-indigo-600">Parent Portal</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-black mb-6 text-slate-900 uppercase text-xs tracking-widest">Resources</h4>
                <ul className="space-y-4 text-sm font-semibold text-slate-500">
                  <li><a href="#" className="hover:text-indigo-600">Community</a></li>
                  <li><a href="#" className="hover:text-indigo-600">Help Center</a></li>
                  <li><a href="#" className="hover:text-indigo-600">Pricing</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-black mb-6 text-slate-900 uppercase text-xs tracking-widest">Stay Updated</h4>
                <div className="flex gap-2">
                   <input type="text" className="bg-slate-50 border rounded-xl px-4 py-2 text-sm flex-1" placeholder="Enter email" />
                   <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl"><Send size={16}/></button>
                </div>
              </div>
           </div>
           <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-slate-50 text-center text-xs text-slate-400 font-bold uppercase tracking-widest">
              © 2024 EduStream PWA • Built for the Future of Learning
           </div>
        </footer>
      </div>
    );
  }

  // Verification & Role Select Views
  if (view === 'VERIFY_EMAIL') {
    return (
      <div className="min-h-screen bg-indigo-600 flex items-center justify-center p-6">
        <div className="bg-white w-full max-w-md p-12 rounded-[3rem] shadow-2xl text-center space-y-8 animate-in zoom-in-95 duration-300">
          <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
            <Mail size={48} className="animate-bounce" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-slate-900">Verify Your Identity</h2>
            <p className="text-slate-500 font-medium leading-relaxed">We've sent a magic link to <span className="font-bold text-slate-800">{formData.email}</span>. One click to begin.</p>
          </div>
          <div className="pt-4 space-y-3">
            <button onClick={finalizeAuth} className="w-full bg-indigo-600 text-white py-5 rounded-[2rem] font-black shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
              Continue to Dashboard <ChevronRight size={20} />
            </button>
            <button onClick={() => setView('SIGNUP')} className="w-full py-3 text-slate-400 font-bold hover:text-slate-600 text-sm">
              Use a different email
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'GOOGLE_ROLE_SELECT') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white w-full max-w-lg p-12 rounded-[3rem] shadow-2xl space-y-10 animate-in zoom-in-95 duration-300">
          <div className="text-center">
            <div className="w-20 h-20 bg-white border border-slate-100 rounded-3xl flex items-center justify-center mx-auto shadow-sm mb-6">
              <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-10 h-10" alt="Google" />
            </div>
            <h2 className="text-3xl font-black text-slate-900">One Last Step</h2>
            <p className="text-slate-500 mt-2 font-medium leading-relaxed">Welcome, <span className="font-bold text-indigo-600">{formData.email}</span>. How would you like to use EduStream?</p>
          </div>

          <div className="space-y-8">
            <div className="space-y-4">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest block text-center">Select Your Path</label>
              <div className="grid gap-3">
                {[UserRole.LEARNER, UserRole.TEACHER, UserRole.PARENT].map((role) => (
                  <button
                    key={role}
                    onClick={() => setFormData({...formData, role})}
                    className={`p-6 rounded-3xl border-2 text-left transition-all group flex items-center justify-between ${
                      formData.role === role ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                       <div className={`p-3 rounded-2xl ${formData.role === role ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                         {role === UserRole.LEARNER ? <GraduationCap size={24}/> : role === UserRole.TEACHER ? <Users size={24}/> : <Heart size={24}/>}
                       </div>
                       <div>
                         <p className={`font-black tracking-tight ${formData.role === role ? 'text-indigo-900' : 'text-slate-700'}`}>{role}</p>
                         <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{role === UserRole.LEARNER ? 'Discover & Play' : role === UserRole.TEACHER ? 'Teach & Earn' : 'Track & Protect'}</p>
                       </div>
                    </div>
                    {formData.role === role && <CheckCircle className="text-indigo-600" size={24} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
               <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 justify-center"><Globe size={12}/> Region & Currency</label>
               <div className="flex gap-2 flex-wrap justify-center">
                 {currencies.map(c => (
                   <button 
                    key={c} 
                    onClick={() => setFormData({...formData, currency: c})}
                    className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${formData.currency === c ? 'bg-slate-900 border-slate-900 text-white' : 'border-slate-100 text-slate-400 hover:border-slate-200'}`}
                   >
                     {c}
                   </button>
                 ))}
               </div>
            </div>

            <button 
              onClick={finalizeAuth}
              className="w-full bg-indigo-600 text-white py-5 rounded-[2rem] font-black shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 text-lg"
            >
              Start My Journey <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Sign In / Sign Up View
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-[3.5rem] overflow-hidden shadow-2xl border border-slate-100">
        <div className="hidden md:flex bg-slate-900 p-16 flex-col justify-between text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 font-black text-2xl mb-16 tracking-tighter">
               <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                  <GraduationCap size={24} />
               </div>
               <span>EduStream</span>
            </div>
            <h2 className="text-5xl font-black mb-8 leading-[1.1]">Where Curiosity Finds a Home.</h2>
            <div className="space-y-6">
              {[
                { t: 'Expert Verified', d: 'Content created by subject matter experts.' },
                { t: 'Interactive Media', d: 'Videos, Quizzes, and Gamified quests.' },
                { t: 'Secure Payments', d: 'Flexible regional currency support.' }
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="mt-1 bg-indigo-600/20 text-indigo-400 p-1 rounded-lg"><CheckCircle size={20} /></div>
                  <div>
                    <p className="font-black text-sm uppercase tracking-widest">{item.t}</p>
                    <p className="text-slate-400 text-sm font-medium">{item.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[100px] -mr-40 -mt-40"></div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest opacity-40">Certified Education Provider 2024</p>
        </div>

        <div className="p-12 md:p-16 bg-white overflow-y-auto max-h-[90vh]">
          <div className="mb-12">
            <h3 className="text-4xl font-black text-slate-900 tracking-tight">{view === 'SIGNUP' ? 'Join Us' : 'Welcome Back'}</h3>
            <p className="text-slate-500 mt-2 font-semibold">Join the 20,000+ learners growing today.</p>
          </div>

          <form onSubmit={view === 'SIGNUP' ? handleManualSignup : (e) => { e.preventDefault(); finalizeAuth(); }} className="space-y-5">
            {view === 'SIGNUP' && (
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Full Name</label>
                <div className="relative group">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                  <input required className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl pl-12 pr-4 py-4 outline-none focus:border-indigo-600 transition-all font-semibold" placeholder="e.g. Leo Davinci" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                <input required type="email" className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl pl-12 pr-4 py-4 outline-none focus:border-indigo-600 transition-all font-semibold" placeholder="name@domain.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Secret Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                <input required type="password" className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl pl-12 pr-4 py-4 outline-none focus:border-indigo-600 transition-all font-semibold" placeholder="••••••••" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
              </div>
            </div>

            {view === 'SIGNUP' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Role</label>
                  <select className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-4 py-4 outline-none focus:border-indigo-600 font-bold" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as UserRole})}>
                    <option value={UserRole.LEARNER}>Learner</option>
                    <option value={UserRole.TEACHER}>Teacher</option>
                    <option value={UserRole.PARENT}>Parent</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Currency</label>
                  <select className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-4 py-4 outline-none focus:border-indigo-600 font-bold" value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value})}>
                    {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            )}

            <button disabled={isLoading} type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-100/10 mt-6 flex items-center justify-center gap-2">
              {isLoading ? <Loader2 className="animate-spin" size={24} /> : (view === 'SIGNUP' ? 'Create Account' : 'Sign In')}
            </button>
          </form>

          <div className="mt-10 text-center space-y-6">
            <div className="flex items-center gap-4 text-slate-300">
              <div className="h-px flex-1 bg-slate-100"></div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Social Connect</span>
              <div className="h-px flex-1 bg-slate-100"></div>
            </div>
            <button 
              onClick={startGoogleSignIn} 
              disabled={isLoading}
              className="w-full bg-white border-2 border-slate-100 text-slate-600 py-4 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-slate-50 hover:border-slate-200 transition-all disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-6 h-6" alt="Google" />}
              Continue with Google
            </button>

            {view === 'LOGIN' && (
              <button onClick={handleAdminBypass} className="w-full bg-indigo-50 text-indigo-600 py-4 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-indigo-100 transition-all border-2 border-transparent">
                <ShieldCheck size={20} />
                Demo: Log in as Admin
              </button>
            )}

            <p className="text-sm font-bold text-slate-400">
              {view === 'SIGNUP' ? 'Already a member?' : "Don't have an account?"}
              <button onClick={() => setView(view === 'SIGNUP' ? 'LOGIN' : 'SIGNUP')} className="ml-2 text-indigo-600 hover:underline">
                {view === 'SIGNUP' ? 'Log In' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Brain = (props: any) => (
  <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.54Z"/>
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.54Z"/>
  </svg>
);

const Send = (props: any) => (
  <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>
  </svg>
)

export default LandingPage;
