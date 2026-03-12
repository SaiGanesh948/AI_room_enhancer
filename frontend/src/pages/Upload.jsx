import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../App';
import { api } from '../api';

const STYLES = [
  { value: 'modern', label: 'Modern' },
  { value: 'minimalist', label: 'Minimalist' },
  { value: 'luxury', label: 'Luxury' },
  { value: 'scandinavian', label: 'Scandinavian' },
  { value: 'traditional', label: 'Traditional' },
];

export default function Upload() {
  const navigate = useNavigate();
  const addToast = useToast();
  const fileInputRef = useRef(null);

  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [style, setStyle] = useState('modern');
  const [customIdeas, setCustomIdeas] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = useCallback((f) => {
    if (!f) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(f.type)) {
      addToast('Please select a valid image (JPG, PNG, or WebP)', 'error');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      addToast('File too large (max 10MB)', 'error');
      return;
    }
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  }, [addToast]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { addToast('Please upload a room photo', 'error'); return; }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('original_image', file);
      formData.append('style', style);
      formData.append('custom_ideas', customIdeas);

      const result = await api.uploadRoom(formData);
      addToast('Your AI room redesign is ready!', 'success');
      navigate(`/result/${result.id}`);
    } catch (err) {
      addToast(err.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between" style={{ marginBottom: 'var(--space-8)' }}>
        <button 
          onClick={() => navigate('/dashboard')}
          className="btn btn--subtle flex items-center gap-2 text-sm"
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </button>
        <div className="badge badge--primary">
          ✨ AI Powered
        </div>
      </div>

      <div className="text-center" style={{ marginBottom: 'var(--space-10)' }}>
        <h1 style={{ marginBottom: 'var(--space-2)', fontSize: 'clamp(2rem, 5vw, 3rem)' }}>
          Transform Your Room<br />
          <span className="text-primary">with AI Magic</span>
        </h1>
        <p className="text-muted max-w-xl mx-auto">Upload a photo and get stunning redesign suggestions powered by advanced spatial intelligence.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-8)' }}>
        {/* Upload Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Drop Zone */}
          <div className="bento-card">
            <label className="form-label" style={{ display: 'block', marginBottom: 'var(--space-4)', fontSize: '1rem' }}>
              📸 Room Image
            </label>
            <div
              className={`dropzone ${dragActive ? 'dropzone--active' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="dropzone__input"
                onChange={(e) => handleFile(e.target.files[0])}
                style={{ display: 'none' }}
              />
              <div className="dropzone__icon animate-float">
                <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="font-semibold" style={{ marginBottom: 'var(--space-1)' }}>
                Drag & Drop your room photo
              </p>
              <p className="text-sm text-muted">or click to browse your device</p>
              <div className="flex items-center gap-4 mt-4 text-xs text-muted">
                <span>🖼️ JPG or PNG</span>
                <span>•</span>
                <span>📦 Max 10MB</span>
              </div>
            </div>
            <p className="text-xs text-muted" style={{ marginTop: 'var(--space-3)', textAlign: 'center' }}>
              💡 Pro tip: Best results with well-lit, clear photos of your entire room
            </p>
          </div>

          {/* Style Selection */}
          <div className="bento-card">
            <label className="form-label" style={{ display: 'block', marginBottom: 'var(--space-3)', fontSize: '1rem' }}>
              🎨 Design Style
            </label>
            <select
              className="input"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              style={{ cursor: 'pointer' }}
            >
              {STYLES.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {/* Vision Description */}
          <div className="bento-card">
            <label className="form-label" style={{ display: 'block', marginBottom: 'var(--space-3)', fontSize: '1rem' }}>
              💭 Your Vision
            </label>
            <textarea
              className="textarea"
              rows={4}
              placeholder="Describe your ideas, preferences, and design preferences..."
              value={customIdeas}
              onChange={(e) => setCustomIdeas(e.target.value)}
            />
            <p className="text-xs text-muted mt-2">
              💡 Examples: "Warm lighting, minimal Scandinavian vibes" or "Luxury modern with marble accents"
            </p>
          </div>

          {/* Submit */}
          <button type="submit" className="btn btn--dark btn--full btn--lg" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner" />
                Generating...
              </>
            ) : (
              <>
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generate AI Redesign
              </>
            )}
          </button>

          <div className="flex items-center justify-between text-xs text-muted" style={{ justifyContent: 'center', gap: 'var(--space-2)' }}>
            <span className="dot dot--pulse dot--primary" />
            Secure • Privacy Protected • AI Powered
          </div>
        </form>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Live Preview */}
          <div className="bento-card" style={{ position: 'sticky', top: 'calc(64px + var(--space-4))' }}>
            <div className="flex items-center gap-2 mb-4">
              <span className="dot dot--pulse dot--primary" />
              <span className="text-sm font-bold">Live Preview</span>
            </div>
            <div style={{
              borderRadius: 'var(--radius-lg)', overflow: 'hidden',
              background: 'var(--bg-subtle)', border: '1px solid var(--border)',
              aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {preview ? (
                <img src={preview} alt="Room preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <div className="text-center" style={{ padding: 'var(--space-6)' }}>
                  <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: 'var(--text-muted)', margin: '0 auto var(--space-3)' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16" />
                  </svg>
                  <p className="text-xs text-muted">Upload an image to see preview</p>
                </div>
              )}
            </div>
          </div>

          {/* How It Works */}
          <div className="bento-card">
            <div className="flex items-center gap-2 mb-4">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20" style={{ color: 'var(--primary)' }}>
                <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 17v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.381z" clipRule="evenodd" />
              </svg>
              <span className="font-bold">How It Works</span>
            </div>
            <ol style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', listStyle: 'none' }}>
              {['Upload your room photo', 'Choose a design style', 'Share your vision & ideas', 'Get AI redesign instantly'].map((step, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-muted"
                  style={{ padding: 'var(--space-2)', borderRadius: 'var(--radius-sm)' }}>
                  <span className="font-bold text-primary" style={{ minWidth: 28 }}>{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .container > div:nth-child(2) {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
