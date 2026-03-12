import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useToast } from '../App';
import { api } from '../api';

export default function Detail() {
  const { pk } = useParams();
  const addToast = useToast();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = () => {
    api.getResult(pk)
      .then(setResult)
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [pk]);

  const handleFeedback = async (e) => {
    e.preventDefault();
    if (!comment.trim()) { addToast('Please add a comment', 'error'); return; }
    setSubmitting(true);
    try {
      await api.submitFeedback(pk, comment, rating);
      addToast('Thank you for your feedback!', 'success');
      setComment('');
      setRating(5);
      fetchData(); // refresh to show new feedback
    } catch (err) {
      addToast(err.message || 'Could not submit feedback', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--space-20)' }}>
        <div className="spinner" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--primary)', width: 32, height: 32 }} />
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="container animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-4)', marginBottom: 'var(--space-10)' }}>
        <div>
          <p className="stat-label" style={{ color: 'var(--primary)', marginBottom: 'var(--space-2)' }}>✨ Redesign Complete</p>
          <h1 style={{ marginBottom: 'var(--space-2)' }}>{result.style_display} Redesign</h1>
          <p className="text-muted">Your AI-powered room has been transformed. Review the comparison below.</p>
        </div>
        <Link to="/upload" className="btn btn--dark">
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Create New
        </Link>
      </div>

      {/* Image Comparison */}
      <div style={{ marginBottom: 'var(--space-10)' }}>
        <div className="section-header">
          <h2 className="section-header__title">Room Comparison</h2>
          <p className="section-header__subtitle">Side-by-side view of your original and AI-redesigned space</p>
        </div>

        <div className="bento-grid bento-grid--2">
          {/* Original */}
          <div className="image-card">
            <img src={result.original_image} alt="Original room" loading="lazy" />
            <span className="image-card__label">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4V5h12v10z" />
              </svg>
              Original
            </span>
          </div>

          {/* AI Redesign */}
          <div className="image-card">
            <img src={result.redesigned_image} alt="AI Redesigned room" loading="lazy" />
            <span className="image-card__label image-card__label--primary">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 17v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.381z" clipRule="evenodd" />
              </svg>
              AI Redesign
            </span>
            <div className="image-card__download">
              <a href={result.redesigned_image} download className="btn btn--dark" style={{ fontSize: '0.75rem' }}>
                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* AI Prompt */}
      <div className="bento-card" style={{ marginBottom: 'var(--space-10)' }}>
        <h3 style={{ marginBottom: 'var(--space-4)' }}>AI Prompt Used</h3>
        <div style={{
          background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)',
          padding: 'var(--space-5)', border: '1px solid var(--border)',
          fontSize: '0.875rem', lineHeight: 1.8, color: 'var(--text-primary)',
          whiteSpace: 'pre-wrap', wordWrap: 'break-word'
        }}>
          {result.prompt_text}
        </div>
      </div>

      {/* Feedback Section */}
      <div className="bento-grid bento-grid--2">
        {/* Feedback Form */}
        <div className="bento-card">
          <h3 style={{ marginBottom: 'var(--space-6)' }}>Share Feedback</h3>
          <form onSubmit={handleFeedback} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            <div className="form-group">
              <label className="form-label">Your Thoughts</label>
              <textarea
                className="textarea"
                rows={3}
                placeholder="Share your feedback or improvement ideas..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <span className="form-hint">Be specific about what you like or want to improve</span>
            </div>

            <div className="form-group">
              <label className="form-label">Rate This Design</label>
              <select className="input" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                <option value={1}>⭐ 1 — Not what I wanted</option>
                <option value={2}>⭐⭐ 2 — Needs improvement</option>
                <option value={3}>⭐⭐⭐ 3 — It's okay</option>
                <option value={4}>⭐⭐⭐⭐ 4 — Pretty good</option>
                <option value={5}>⭐⭐⭐⭐⭐ 5 — Exactly what I wanted</option>
              </select>
            </div>

            <button type="submit" className="btn btn--dark btn--full btn--lg" disabled={submitting}>
              {submitting ? <span className="spinner" /> : 'Submit Feedback'}
            </button>
          </form>
        </div>

        {/* Feedback History */}
        <div>
          <h3 style={{ marginBottom: 'var(--space-6)' }}>Feedback History</h3>
          {result.feedback_list && result.feedback_list.length > 0 ? (
            <div className="flex flex-col gap-2" style={{ maxHeight: 400, overflowY: 'auto' }}>
              {result.feedback_list.map(fb => (
                <div key={fb.id} className="bento-card" style={{ padding: 'var(--space-4)' }}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Review</span>
                    <span className="badge badge--primary">⭐ {fb.rating}/5</span>
                  </div>
                  <p className="text-sm" style={{ marginBottom: 'var(--space-2)', lineHeight: 1.6 }}>{fb.comment}</p>
                  <p className="text-xs text-muted">{fb.created_at}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bento-card empty-state" style={{ padding: 'var(--space-10)' }}>
              <div className="empty-state__icon">
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm font-semibold" style={{ marginBottom: 'var(--space-1)' }}>No feedback yet</p>
              <p className="text-xs text-muted">Submit your thoughts above</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
