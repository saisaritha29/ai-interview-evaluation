import React, { useState } from 'react';
import type { User, View } from './App';
import { api } from '../services/api';

interface Props {
  token: string | null;
  user: User | null;
  setToken: (t: string | null) => void;
  setUser: (u: User | null) => void;
  setView: (v: View) => void;
}

interface AtsResult {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  sectionFeedback: Array<{
    section: string;
    status: 'present' | 'missing';
    recommendation: string;
  }>;
  suggestions: string[];
  summary: string;
}

export const AtsChecker: React.FC<Props> = ({ token, setView }) => {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AtsResult | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Please login to use ATS checker.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.post<AtsResult>('/ats-checker', { resumeText, jobDescription }, token);
      setResult(res);
    } catch (err: any) {
      setError(err?.message || 'Unable to analyze resume right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#060812', fontFamily: "'DM Sans', sans-serif" }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 50, borderBottom: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', background: 'rgba(6,8,18,0.85)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 14, color: 'white' }}>AI</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15, color: 'white' }}>ATS Resume Checker</div>
          </div>
          <button className="btn-ghost" onClick={() => setView('dashboard')}>Back to Dashboard</button>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px 40px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <form onSubmit={handleAnalyze} style={{ background: '#0d1120', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 24, marginBottom: 8 }}>Check Resume ATS Match</h1>
            <p style={{ fontSize: 13, color: '#94A3B8', lineHeight: 1.6 }}>Paste your resume and target JD. You will get an ATS score, missing keywords, section gaps, and actionable fixes.</p>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94A3B8', marginBottom: 6 }}>Resume Text</label>
            <textarea
              className="inp"
              rows={12}
              required
              value={resumeText}
              onChange={e => setResumeText(e.target.value)}
              placeholder="Paste full resume content here..."
              style={{ resize: 'vertical', lineHeight: 1.5 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94A3B8', marginBottom: 6 }}>Job Description</label>
            <textarea
              className="inp"
              rows={10}
              required
              value={jobDescription}
              onChange={e => setJobDescription(e.target.value)}
              placeholder="Paste job description and requirements here..."
              style={{ resize: 'vertical', lineHeight: 1.5 }}
            />
          </div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '10px 12px', fontSize: 12, color: '#FCA5A5' }}>
              {error}
            </div>
          )}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Analyzing...' : 'Run ATS Check'}
          </button>
        </form>

        <section style={{ background: '#0d1120', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: 20 }}>
          {!result ? (
            <div style={{ color: '#64748B', fontSize: 14, lineHeight: 1.7 }}>
              Results will appear here after analysis.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 72, height: 72, borderRadius: '50%', border: '4px solid rgba(59,130,246,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 700, color: result.score >= 70 ? '#10B981' : result.score >= 50 ? '#F59E0B' : '#EF4444' }}>
                  {result.score}
                </div>
                <div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700 }}>ATS Match Score</div>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>{result.summary}</div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 6 }}>Matched Keywords</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {result.matchedKeywords.length === 0 ? <span style={{ color: '#64748B', fontSize: 12 }}>No strong matches detected yet.</span> : result.matchedKeywords.map(k => (
                    <span key={k} className="badge" style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.22)', color: '#6EE7B7' }}>{k}</span>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 6 }}>Missing Keywords</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {result.missingKeywords.length === 0 ? <span style={{ color: '#64748B', fontSize: 12 }}>Great coverage.</span> : result.missingKeywords.map(k => (
                    <span key={k} className="badge" style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.24)', color: '#FCA5A5' }}>{k}</span>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 8 }}>Section Checklist</div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {result.sectionFeedback.map(item => (
                    <div key={item.section} style={{ border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8, padding: '8px 10px' }}>
                      <div style={{ fontSize: 12, color: 'white', marginBottom: 4 }}>
                        {item.status === 'present' ? 'PASS' : 'MISSING'} - {item.section}
                      </div>
                      <div style={{ fontSize: 12, color: '#94A3B8' }}>{item.recommendation}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 8 }}>Top Fixes</div>
                <ul style={{ margin: 0, paddingLeft: 18, color: '#CBD5E1', fontSize: 13, lineHeight: 1.7 }}>
                  {result.suggestions.map((s, i) => <li key={`${s}-${i}`}>{s}</li>)}
                </ul>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
