import React, { useState } from 'react';
import type { User, View } from './App';

interface Props {
  token: string | null;
  user: User | null;
  setToken: (t: string | null) => void;
  setUser: (u: User | null) => void;
  setView: (v: View) => void;
}

const domains = [
  {
    name: 'DSA (Data Structures & Algorithms)',
    icon: '🧠',
    links: [
      { name: 'LeetCode', url: 'https://leetcode.com/', description: 'Practice coding problems with a large community' },
      { name: 'HackerRank', url: 'https://www.hackerrank.com/', description: 'Coding challenges and skill assessments' },
      { name: 'CodeChef', url: 'https://www.codechef.com/', description: 'Competitive programming contests' },
      { name: 'GeeksforGeeks', url: 'https://practice.geeksforgeeks.org/', description: 'DSA practice problems' },
      { name: 'CodeSignal', url: 'https://codesignal.com/', description: 'Interview-style coding challenges' },
    ],
  },
  {
    name: 'Full Stack Development',
    icon: '⚛️',
    links: [
      { name: 'freeCodeCamp', url: 'https://www.freecodecamp.org/', description: 'Full curriculum for web development' },
      { name: 'The Odin Project', url: 'https://www.theodinproject.com/', description: 'Open-source full-stack curriculum' },
      { name: 'MDN Web Docs', url: 'https://developer.mozilla.org/', description: 'Comprehensive web development documentation' },
      { name: 'Codecademy', url: 'https://www.codecademy.com/', description: 'Interactive coding lessons' },
      { name: 'Frontend Mentor', url: 'https://www.frontendmentor.io/', description: 'Real-world frontend challenges' },
    ],
  },
  {
    name: 'Web Development',
    icon: '🌐',
    links: [
      { name: 'W3Schools', url: 'https://www.w3schools.com/', description: 'Web development tutorials and references' },
      { name: 'CSS-Tricks', url: 'https://css-tricks.com/', description: 'CSS and web design articles' },
      { name: 'JavaScript.info', url: 'https://javascript.info/', description: 'Modern JavaScript tutorial' },
      { name: 'React Docs', url: 'https://react.dev/', description: 'Official React documentation' },
      { name: 'Node.js Docs', url: 'https://nodejs.org/en/docs/', description: 'Node.js official documentation' },
    ],
  },
  {
    name: 'System Design',
    icon: '🏗️',
    links: [
      { name: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', description: 'Learn how to design large-scale systems' },
      { name: 'Grokking the System Design Interview', url: 'https://www.educative.io/courses/grokking-the-system-design-interview', description: 'Comprehensive system design course' },
      { name: 'High Scalability', url: 'http://highscalability.com/', description: 'Real-world system architecture case studies' },
      { name: 'AWS Architecture Center', url: 'https://aws.amazon.com/architecture/', description: 'Cloud architecture patterns and best practices' },
      { name: 'Martin Fowler - Microservices', url: 'https://martinfowler.com/microservices/', description: 'Microservices architecture patterns' },
    ],
  },
  {
    name: 'DevOps & Cloud',
    icon: '☁️',
    links: [
      { name: 'Docker Docs', url: 'https://docs.docker.com/', description: 'Containerization platform documentation' },
      { name: 'Kubernetes Docs', url: 'https://kubernetes.io/docs/', description: 'Container orchestration platform' },
      { name: 'AWS Free Tier', url: 'https://aws.amazon.com/free/', description: 'Learn AWS services with free resources' },
      { name: 'Google Cloud Skills Boost', url: 'https://cloud.google.com/training', description: 'Free cloud training and certifications' },
      { name: 'Terraform Docs', url: 'https://www.terraform.io/docs', description: 'Infrastructure as code tool' },
    ],
  },
  {
    name: 'Machine Learning & AI',
    icon: '🤖',
    links: [
      { name: 'Coursera - Andrew Ng', url: 'https://www.coursera.org/learn/machine-learning', description: 'Machine Learning course by Andrew Ng' },
      { name: 'Kaggle', url: 'https://www.kaggle.com/', description: 'Data science competitions and datasets' },
      { name: 'fast.ai', url: 'https://www.fast.ai/', description: 'Practical deep learning for coders' },
      { name: 'TensorFlow Tutorials', url: 'https://www.tensorflow.org/tutorials', description: 'Deep learning framework tutorials' },
      { name: 'Hugging Face', url: 'https://huggingface.co/', description: 'Open-source ML models and datasets' },
    ],
  },
];

export const Practice: React.FC<Props> = ({ setView }) => {
  const [selectedDomain, setSelectedDomain] = useState<typeof domains[0] | null>(null);

  return (
    <div style={{ minHeight: '100vh', background: '#060812', fontFamily: "'DM Sans', sans-serif" }}>
      {/* Header */}
      <header style={{ position: 'sticky', top: 0, zIndex: 50, borderBottom: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', background: 'rgba(6,8,18,0.8)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 15, color: 'white' }}>AI</div>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15, color: 'white', letterSpacing: '-0.02em' }}>AI Interview Evaluator</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="btn-ghost" onClick={() => setView('dashboard')}>← Back to Dashboard</button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>
        {!selectedDomain ? (
          <>
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
              <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.03em', color: 'white', marginBottom: 16 }}>
                🚀 Practice Coding Resources
              </h1>
              <p style={{ fontSize: 16, color: '#94A3B8', maxWidth: 600, margin: '0 auto' }}>
                Choose your domain and get instant access to the best coding practice platforms and resources to sharpen your skills.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              {domains.map((domain) => (
                <div
                  key={domain.name}
                  onClick={() => setSelectedDomain(domain)}
                  style={{
                    background: '#0d1120',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 16,
                    padding: '24px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.3)';
                    e.currentTarget.style.borderColor = 'rgba(59,130,246,0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                  }}
                >
                  <div style={{ fontSize: 48, marginBottom: 16 }}>{domain.icon}</div>
                  <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: 'white', marginBottom: 8 }}>
                    {domain.name}
                  </h3>
                  <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.5 }}>
                    {domain.links.length} curated resources
                  </p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div style={{ marginBottom: 32 }}>
              <button
                onClick={() => setSelectedDomain(null)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: '#94A3B8',
                  fontSize: 14,
                  padding: '8px 16px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  marginBottom: 24,
                }}
              >
                ← Back to Domains
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                <div style={{ fontSize: 48 }}>{selectedDomain.icon}</div>
                <div>
                  <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 32, fontWeight: 800, color: 'white', marginBottom: 8 }}>
                    {selectedDomain.name}
                  </h1>
                  <p style={{ fontSize: 16, color: '#94A3B8' }}>
                    Practice resources to master {selectedDomain.name.toLowerCase()}
                  </p>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 20 }}>
              {selectedDomain.links.map((link, index) => (
                <div
                  key={index}
                  style={{
                    background: '#0d1120',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 12,
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <h4 style={{ fontSize: 16, fontWeight: 600, color: 'white', marginBottom: 8 }}>
                    {link.name}
                  </h4>
                  <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.5, marginBottom: 16, flex: 1 }}>
                    {link.description}
                  </p>
                  <button
                    onClick={() => window.open(link.url, '_blank')}
                    className="btn-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    Visit Platform →
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        .btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: linear-gradient(135deg, #3B82F6, #8B5CF6);
          color: white;
          font-weight: 600;
          font-size: 13px;
          padding: 10px 20px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          transition: opacity 0.15s, transform 0.1s;
          font-family: 'DM Sans', sans-serif;
        }
        .btn-primary:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }
        .btn-ghost {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          color: #94A3B8;
          font-size: 12px;
          padding: 7px 14px;
          border-radius: 8px;
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
          font-family: 'DM Sans', sans-serif;
        }
        .btn-ghost:hover {
          background: rgba(255,255,255,0.1);
          color: white;
        }
      `}</style>
    </div>
  );
};