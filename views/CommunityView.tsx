
import React, { useState } from 'react';
import { Users, Send, ThumbsUp, ThumbsDown, Flag, Trash2, Edit3, MessageSquare, AlertTriangle, ShieldAlert, CornerDownRight } from 'lucide-react';
import { CommunityPost, CommunityReply, User, UserRole } from '../types';

interface CommunityViewProps {
  user: User;
  posts: CommunityPost[];
  onUpdatePosts: (posts: CommunityPost[]) => void;
}

const CommunityView: React.FC<CommunityViewProps> = ({ user, posts, onUpdatePosts }) => {
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  const handleCreateOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    if (editingPostId) {
      const updated = posts.map(p => 
        p.id === editingPostId ? { ...p, title: newPostTitle, content: newPostContent } : p
      );
      onUpdatePosts(updated);
      setEditingPostId(null);
    } else {
      const newPost: CommunityPost = {
        id: Math.random().toString(36).substr(2, 9),
        authorId: user.id,
        authorName: user.name,
        title: newPostTitle.trim() || undefined,
        content: newPostContent.trim(),
        createdAt: Date.now(),
        likes: [],
        dislikes: [],
        flags: [],
        isSuspended: false,
        replies: []
      };
      onUpdatePosts([newPost, ...posts]);
    }
    setNewPostTitle('');
    setNewPostContent('');
  };

  const handleDelete = (id: string) => {
    onUpdatePosts(posts.filter(p => p.id !== id));
  };

  const handleEdit = (post: CommunityPost) => {
    setEditingPostId(post.id);
    setNewPostTitle(post.title || '');
    setNewPostContent(post.content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePostReply = (postId: string) => {
    if (!replyContent.trim()) return;
    const newReply: CommunityReply = {
      id: Math.random().toString(36).substr(2, 9),
      authorId: user.id,
      authorName: user.name,
      content: replyContent.trim(),
      createdAt: Date.now(),
      likes: [],
      dislikes: []
    };

    const updated = posts.map(p => 
      p.id === postId ? { ...p, replies: [...p.replies, newReply] } : p
    );
    onUpdatePosts(updated);
    setReplyContent('');
    setReplyingToId(null);
  };

  const handleLike = (id: string, replyId?: string) => {
    const updated = posts.map(p => {
      if (p.id !== id) return p;

      // Handle main post like
      if (!replyId) {
        if (p.authorId === user.id) return p; // Restricted
        const alreadyLiked = p.likes.some(l => l.userId === user.id);
        const alreadyDisliked = p.dislikes.some(d => d.userId === user.id);
        let newLikes = alreadyLiked ? p.likes.filter(l => l.userId !== user.id) : [...p.likes, { userId: user.id, userName: user.name }];
        let newDislikes = alreadyLiked ? p.dislikes : p.dislikes.filter(d => d.userId !== user.id);
        return { ...p, likes: newLikes, dislikes: newDislikes };
      }

      // Handle reply like
      const newReplies = p.replies.map(r => {
        if (r.id !== replyId) return r;
        if (r.authorId === user.id) return r; // Restricted
        const alreadyLiked = r.likes.some(l => l.userId === user.id);
        const alreadyDisliked = r.dislikes.some(d => d.userId === user.id);
        let newLikes = alreadyLiked ? r.likes.filter(l => l.userId !== user.id) : [...r.likes, { userId: user.id, userName: user.name }];
        let newDislikes = alreadyLiked ? r.dislikes : r.dislikes.filter(d => d.userId !== user.id);
        return { ...r, likes: newLikes, dislikes: newDislikes };
      });
      return { ...p, replies: newReplies };
    });
    onUpdatePosts(updated);
  };

  const handleDislike = (id: string, replyId?: string) => {
    const updated = posts.map(p => {
      if (p.id !== id) return p;

      // Handle main post dislike
      if (!replyId) {
        if (p.authorId === user.id) return p; // Restricted
        const alreadyLiked = p.likes.some(l => l.userId === user.id);
        const alreadyDisliked = p.dislikes.some(d => d.userId === user.id);
        let newDislikes = alreadyDisliked ? p.dislikes.filter(d => d.userId !== user.id) : [...p.dislikes, { userId: user.id, userName: user.name }];
        let newLikes = alreadyDisliked ? p.likes : p.likes.filter(l => l.userId !== user.id);
        return { ...p, likes: newLikes, dislikes: newDislikes };
      }

      // Handle reply dislike
      const newReplies = p.replies.map(r => {
        if (r.id !== replyId) return r;
        if (r.authorId === user.id) return r; // Restricted
        const alreadyLiked = r.likes.some(l => l.userId === user.id);
        const alreadyDisliked = r.dislikes.some(d => d.userId === user.id);
        let newDislikes = alreadyDisliked ? r.dislikes.filter(d => d.userId !== user.id) : [...r.dislikes, { userId: user.id, userName: user.name }];
        let newLikes = alreadyDisliked ? r.likes : r.likes.filter(l => l.userId !== user.id);
        return { ...r, likes: newLikes, dislikes: newDislikes };
      });
      return { ...p, replies: newReplies };
    });
    onUpdatePosts(updated);
  };

  const handleFlag = (id: string) => {
    const updated = posts.map(p => {
      if (p.id !== id) return p;
      if (p.authorId === user.id) return p; // Cannot flag own post
      if (p.flags.includes(user.id)) return p;
      
      const newFlags = [...p.flags, user.id];
      const isSuspended = newFlags.length > 10;
      return { ...p, flags: newFlags, isSuspended };
    });
    onUpdatePosts(updated);
  };

  const visiblePosts = posts.filter(p => !p.isSuspended || user.role === UserRole.ADMIN);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center gap-3 mb-2">
        <Users className="text-indigo-600" />
        <h2 className="text-2xl font-bold">Learning Community</h2>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <h3 className="font-bold text-slate-800">{editingPostId ? 'Edit your post' : 'Share something with the community'}</h3>
        <form onSubmit={handleCreateOrUpdate} className="space-y-4">
          <input 
            type="text" 
            placeholder="Title (Optional)" 
            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-indigo-600 font-semibold text-slate-700"
            value={newPostTitle}
            onChange={e => setNewPostTitle(e.target.value)}
          />
          <textarea 
            required
            rows={3} 
            placeholder="What's on your mind? Share a tip or ask a question..." 
            className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 outline-indigo-600 font-medium text-slate-600"
            value={newPostContent}
            onChange={e => setNewPostContent(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            {editingPostId && (
              <button 
                type="button"
                onClick={() => { setEditingPostId(null); setNewPostTitle(''); setNewPostContent(''); }}
                className="px-6 py-2 rounded-xl font-bold text-slate-400 hover:text-slate-600"
              >
                Cancel
              </button>
            )}
            <button 
              type="submit" 
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
            >
              <Send size={18} /> {editingPostId ? 'Update Post' : 'Post Now'}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-8">
        {visiblePosts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
             <MessageSquare size={48} className="mx-auto text-slate-200 mb-4" />
             <p className="text-slate-400 font-medium">No posts yet. Be the first to start a conversation!</p>
          </div>
        ) : (
          visiblePosts.map(post => (
            <div key={post.id} className="space-y-4">
              <div className={`bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5 transition-all relative ${post.isSuspended ? 'opacity-60 bg-red-50/30' : ''}`}>
                {post.isSuspended && (
                  <div className="absolute top-4 right-8 flex items-center gap-2 text-red-500 font-bold text-[10px] uppercase tracking-widest bg-white/80 px-3 py-1 rounded-full shadow-sm">
                    <ShieldAlert size={14} /> Suspended & Under Review
                  </div>
                )}
                
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center font-bold text-indigo-600 text-lg">
                      {post.authorName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{post.authorName} {post.authorId === user.id && <span className="text-[10px] text-indigo-400 font-bold ml-1 px-1.5 py-0.5 bg-indigo-50 rounded">(You)</span>}</p>
                      <p className="text-xs text-slate-400 font-medium">{new Date(post.createdAt).toLocaleDateString()} at {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  
                  {post.authorId === user.id && (
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(post)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                        <Edit3 size={18} />
                      </button>
                      <button onClick={() => handleDelete(post.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {post.title && <h4 className="text-xl font-black text-slate-900 tracking-tight">{post.title}</h4>}
                  <p className="text-slate-600 leading-relaxed text-lg whitespace-pre-wrap">{post.content}</p>
                </div>

                <div className="flex items-center gap-6 pt-4 border-t border-slate-50">
                  <div className="relative group">
                    <button 
                      onClick={() => handleLike(post.id)}
                      disabled={post.authorId === user.id}
                      title={post.authorId === user.id ? "You cannot like your own post" : "Like"}
                      className={`flex items-center gap-2 text-sm font-bold transition-all ${post.likes.some(l => l.userId === user.id) ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-600'} ${post.authorId === user.id ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      <ThumbsUp size={20} className={post.likes.some(l => l.userId === user.id) ? 'fill-current' : ''} />
                      {post.likes.length}
                    </button>
                    {post.likes.length > 0 && (
                      <div className="absolute bottom-full left-0 mb-2 invisible group-hover:visible bg-slate-900 text-white text-[10px] py-2 px-3 rounded-xl whitespace-nowrap z-30 shadow-2xl">
                        <p className="font-bold text-indigo-400 mb-1 border-b border-white/10 pb-1">Liked by:</p>
                        <ul className="space-y-1 max-h-32 overflow-y-auto">
                          {post.likes.map(l => <li key={l.userId}>{l.userName}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="relative group">
                    <button 
                      onClick={() => handleDislike(post.id)}
                      disabled={post.authorId === user.id}
                      title={post.authorId === user.id ? "You cannot dislike your own post" : "Dislike"}
                      className={`flex items-center gap-2 text-sm font-bold transition-all ${post.dislikes.some(d => d.userId === user.id) ? 'text-rose-600' : 'text-slate-400 hover:text-rose-600'} ${post.authorId === user.id ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      <ThumbsDown size={20} className={post.dislikes.some(d => d.userId === user.id) ? 'fill-current' : ''} />
                      {post.dislikes.length}
                    </button>
                    {post.dislikes.length > 0 && (
                      <div className="absolute bottom-full left-0 mb-2 invisible group-hover:visible bg-slate-900 text-white text-[10px] py-2 px-3 rounded-xl whitespace-nowrap z-30 shadow-2xl">
                        <p className="font-bold text-rose-400 mb-1 border-b border-white/10 pb-1">Disliked by:</p>
                        <ul className="space-y-1 max-h-32 overflow-y-auto">
                          {post.dislikes.map(d => <li key={d.userId}>{d.userName}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => setReplyingToId(replyingToId === post.id ? null : post.id)}
                    className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-all"
                  >
                    <MessageSquare size={18} />
                    {post.replies?.length > 0 && <span>{post.replies.length}</span>}
                    Reply
                  </button>

                  <button 
                    onClick={() => handleFlag(post.id)}
                    disabled={post.authorId === user.id}
                    title={post.authorId === user.id ? "You cannot flag your own post" : "Flag as inappropriate"}
                    className={`ml-auto flex items-center gap-2 text-sm font-bold transition-all ${post.flags.includes(user.id) ? 'text-amber-600' : 'text-slate-300 hover:text-amber-600'} ${post.authorId === user.id ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    <Flag size={18} className={post.flags.includes(user.id) ? 'fill-current' : ''} />
                    {post.flags.length > 0 && <span>{post.flags.length}</span>}
                  </button>
                </div>

                {/* Reply Input */}
                {replyingToId === post.id && (
                  <div className="mt-6 pt-6 border-t border-slate-50 flex gap-4 animate-in slide-in-from-top-2">
                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center font-bold text-indigo-400 flex-shrink-0">
                      {user.name.charAt(0)}
                    </div>
                    <div className="flex-1 space-y-3">
                      <textarea 
                        autoFocus
                        rows={2}
                        className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 outline-indigo-600 font-medium text-slate-600 text-sm"
                        placeholder="Write a reply..."
                        value={replyContent}
                        onChange={e => setReplyContent(e.target.value)}
                      />
                      <div className="flex justify-end gap-2">
                        <button onClick={() => { setReplyingToId(null); setReplyContent(''); }} className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-600">Cancel</button>
                        <button 
                          onClick={() => handlePostReply(post.id)}
                          className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-indigo-100"
                        >
                          Post Reply
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Threaded Replies */}
              {post.replies?.length > 0 && (
                <div className="ml-12 space-y-4 relative">
                  <div className="absolute left-[-2rem] top-0 bottom-8 border-l-2 border-slate-100"></div>
                  {post.replies.map(reply => (
                    <div key={reply.id} className="relative bg-white/50 backdrop-blur-sm p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
                      <div className="absolute left-[-2rem] top-8 w-8 border-t-2 border-slate-100"></div>
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center font-bold text-indigo-400 text-xs">
                            {reply.authorName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{reply.authorName} {reply.authorId === user.id && <span className="text-[9px] text-indigo-400 font-bold px-1 py-0.5 bg-indigo-50 rounded">You</span>}</p>
                            <p className="text-[10px] text-slate-400">{new Date(reply.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed">{reply.content}</p>
                      <div className="flex items-center gap-4 pt-2">
                        <div className="relative group">
                          <button 
                            onClick={() => handleLike(post.id, reply.id)}
                            disabled={reply.authorId === user.id}
                            className={`flex items-center gap-1.5 text-xs font-bold transition-all ${reply.likes?.some(l => l.userId === user.id) ? 'text-indigo-600' : 'text-slate-300 hover:text-indigo-600'} ${reply.authorId === user.id ? 'opacity-40 cursor-not-allowed' : ''}`}
                          >
                            <ThumbsUp size={16} className={reply.likes?.some(l => l.userId === user.id) ? 'fill-current' : ''} />
                            {reply.likes?.length || 0}
                          </button>
                          {reply.likes?.length > 0 && (
                            <div className="absolute bottom-full left-0 mb-2 invisible group-hover:visible bg-slate-900 text-white text-[9px] py-1.5 px-2 rounded-lg whitespace-nowrap z-30">
                              {reply.likes.map(l => l.userName).join(', ')}
                            </div>
                          )}
                        </div>

                        <div className="relative group">
                          <button 
                            onClick={() => handleDislike(post.id, reply.id)}
                            disabled={reply.authorId === user.id}
                            className={`flex items-center gap-1.5 text-xs font-bold transition-all ${reply.dislikes?.some(d => d.userId === user.id) ? 'text-rose-600' : 'text-slate-300 hover:text-rose-600'} ${reply.authorId === user.id ? 'opacity-40 cursor-not-allowed' : ''}`}
                          >
                            <ThumbsDown size={16} className={reply.dislikes?.some(d => d.userId === user.id) ? 'fill-current' : ''} />
                            {reply.dislikes?.length || 0}
                          </button>
                          {reply.dislikes?.length > 0 && (
                            <div className="absolute bottom-full left-0 mb-2 invisible group-hover:visible bg-slate-900 text-white text-[9px] py-1.5 px-2 rounded-lg whitespace-nowrap z-30">
                              {reply.dislikes.map(d => d.userName).join(', ')}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommunityView;
