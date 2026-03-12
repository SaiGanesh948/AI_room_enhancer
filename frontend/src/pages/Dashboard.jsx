import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useToast } from '../App';
import { api } from '../api';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const { user } = useAuth();
  const addToast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboard()
      .then(setData)
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [addToast]);

  if (loading) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--space-20)' }}>
        <div className="spinner" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--primary)', width: 32, height: 32 }} />
      </div>
    );
  }

  if (!data) return null;

  const { total_redesigns, completed_redesigns, avg_rating, feedback_count, recent_uploads, recent_feedback } = data;

  return (
    <div className="min-h-screen bg-zinc-50/50 pb-20">
      {/* SaaS Dashboard Header */}
      <div className="bg-white border-b border-zinc-200/80 sticky top-0 z-40 backdrop-blur-xl bg-white/80">
        <div className="container py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg ring-4 ring-black/5">R</div>
                <h1 className="text-2xl font-black tracking-tighter text-black">RoomAI Dashboard</h1>
              </div>
              <p className="text-zinc-500 text-sm font-medium">Welcome back, <span className="text-black font-bold">{user?.username}</span>. Your workspace is ready.</p>
            </div>
            <div className="flex items-center gap-3 animate-in fade-in slide-in-from-right-4 duration-700">
              <Link to="/" className="btn btn--subtle text-xs font-bold uppercase tracking-wider px-4">Landing Page</Link>
              <Link to="/upload" className="btn btn--dark btn--lg shadow-xl shadow-black/10 flex items-center gap-2 group">
                <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="group-hover:rotate-90 transition-transform">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                </svg>
                New Transformation
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mt-10 space-y-12">
        {/* Core Stats Section */}
        <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: 'Total Transformations', value: total_redesigns, sub: 'All time', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /> },
              { label: 'Cloud Generated', value: completed_redesigns, sub: 'Ready now', color: 'text-green-600', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /> },
              { label: 'Community Rating', value: feedback_count > 0 ? avg_rating.toFixed(1) : '—', sub: `${feedback_count} reviews`, color: 'text-yellow-500', icon: <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /> },
              { label: 'Styles Explored', value: '30+', sub: 'Available', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 4a2 2 0 114 0v1a2 2 0 01-2 2H3a2 2 0 01-2-2V4a2 2 0 114 0v1a2 2 0 01-2 2h8a2 2 0 01-2-2V4z" /> }
            ].map((stat, i) => (
              <div key={i} className="bg-white p-7 rounded-[2rem] border border-zinc-200/60 shadow-sm hover:shadow-xl hover:shadow-black/5 transition-all duration-500 group">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-2xl bg-zinc-50 group-hover:scale-110 transition-transform ${stat.color || 'text-black'}`}>
                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">{stat.icon}</svg>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{stat.sub}</span>
                </div>
                <div className="text-3xl font-black tracking-tighter mb-1">{stat.value}</div>
                <div className="text-xs font-bold text-zinc-500 uppercase tracking-tight">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Feed */}
          <div className="lg:col-span-2 space-y-8 animate-in fade-in slide-in-from-left-4 duration-700 delay-200">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <h2 className="text-xl font-black tracking-tight">Recent Transformations</h2>
              <Link to="/upload" className="text-sm font-bold text-black border-b-2 border-black">View All</Link>
            </div>

            {recent_uploads && recent_uploads.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recent_uploads.map(upload => (
                  <Link
                    key={upload.id}
                    to={upload.result_pk ? `/result/${upload.result_pk}` : '#'}
                    className="group bg-white rounded-[2.5rem] border border-zinc-200/60 overflow-hidden hover:shadow-2xl hover:shadow-black/10 transition-all duration-500"
                  >
                    <div className="relative aspect-video overflow-hidden bg-zinc-100">
                      {upload.original_image ? (
                        <img
                          src={upload.original_image}
                          alt="Room Preview"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-zinc-400 font-bold uppercase text-xs tracking-widest">No Image</div>
                      )}
                      <div className="absolute top-5 right-5">
                        <span className={cn(
                          "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-md border",
                          upload.status === 'completed' ? "bg-white/90 border-white text-green-600" : "bg-white/90 border-white text-yellow-600"
                        )}>
                          {upload.status}
                        </span>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="px-3 py-1 rounded-lg bg-zinc-50 border border-zinc-100 text-[10px] font-black uppercase tracking-widest text-zinc-600">{upload.style_display}</span>
                        <span className="text-[10px] font-bold text-zinc-400">{upload.created_at}</span>
                      </div>
                      <h3 className="font-bold text-zinc-900 group-hover:text-black transition-colors italic">Refinement #{upload.id.toString().slice(-4)}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-20 rounded-[3rem] border-2 border-dashed border-zinc-200 flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-400">
                  <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                </div>
                <div>
                  <h3 className="font-bold text-lg">No designs found</h3>
                  <p className="text-zinc-500 text-sm">Start your transformation journey now.</p>
                </div>
                <Link to="/upload" className="btn btn--dark">Create First Design</Link>
              </div>
            )}
          </div>

          {/* Sidebar / Feedback */}
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700 delay-400">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <h2 className="text-xl font-black tracking-tight text-yellow-600 italic">User Feedback</h2>
              <div className="w-3 h-3 rounded-full bg-yellow-500 animate-pulse"></div>
            </div>

            <div className="space-y-4">
              {recent_feedback && recent_feedback.length > 0 ? (
                recent_feedback.map(fb => (
                  <Link
                    key={fb.id}
                    to={`/result/${fb.redesign_pk}`}
                    className="block bg-white p-6 rounded-[2rem] border border-zinc-200/60 hover:border-black transition-all duration-300"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">{fb.style_display}</span>
                      <div className="flex items-center gap-1 text-yellow-500">
                        <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        <span className="text-xs font-black">{fb.rating}</span>
                      </div>
                    </div>
                    <p className="text-sm text-zinc-600 font-medium italic mb-2 line-clamp-2">"{fb.comment}"</p>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">{fb.created_at}</p>
                  </Link>
                ))
              ) : (
                <div className="bg-zinc-100/50 p-10 rounded-[2rem] text-center border border-zinc-200">
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">No Feedback Yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
