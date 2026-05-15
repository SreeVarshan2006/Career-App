/**
 * pages/MentorPage.js
 * AI Mentor chat page.
 * - Sends messages to backend /api/mentor/chat
 * - Includes student context for personalized responses
 * - Full conversation history maintained
 * - Suggested questions for quick start
 * - Renders markdown-style formatting in responses
 */

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Suggested quick questions
const QUICK_QUESTIONS = [
  'I am a beginner in programming. How do I improve logical thinking?',
  'What LeetCode problems should I start with?',
  'How do I become a Software Engineer in 6 months?',
  'What are the best free courses for web development?',
  'How do I prepare for technical interviews?',
  'What skills should a Data Analyst have?',
  'How do I choose between AI/ML and Full Stack development?',
  'Create a 3-month study plan for me',
];

// Simple markdown renderer for AI responses
function RenderMessage({ text }) {
  const lines = text.split('\n');
  const elements = [];
  let key = 0;

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) { elements.push(<br key={key++} />); return; }

    // Bold headers with **
    if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
      elements.push(
        <div key={key++} style={{ fontWeight:700, color:'#00d4ff', marginTop:8, marginBottom:4 }}>
          {trimmed.replace(/\*\*/g, '')}
        </div>
      );
      return;
    }

    // Bullet points
    if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
      const content = trimmed.replace(/^[•\-\*]\s*/, '');
      // Replace inline **bold**
      const formatted = content.replace(/\*\*(.*?)\*\*/g, '<strong style="color:#00d4ff">$1</strong>');
      elements.push(
        <div key={key++} style={{ display:'flex', gap:8, marginBottom:3, paddingLeft:4 }}>
          <span style={{ color:'#00d4ff', flexShrink:0 }}>→</span>
          <span dangerouslySetInnerHTML={{ __html: formatted }} />
        </div>
      );
      return;
    }

    // Numbered list
    if (/^\d+\./.test(trimmed)) {
      const content = trimmed.replace(/^\d+\.\s*/, '');
      const formatted = content.replace(/\*\*(.*?)\*\*/g, '<strong style="color:#00d4ff">$1</strong>');
      elements.push(
        <div key={key++} style={{ display:'flex', gap:8, marginBottom:3, paddingLeft:4 }}>
          <span style={{ color:'#7b3fe4', flexShrink:0, fontFamily:"'Space Mono',monospace", fontSize:11 }}>
            {trimmed.match(/^\d+/)[0]}.
          </span>
          <span dangerouslySetInnerHTML={{ __html: formatted }} />
        </div>
      );
      return;
    }

    // Regular text — replace **bold**
    const formatted = trimmed.replace(/\*\*(.*?)\*\*/g, '<strong style="color:#00d4ff">$1</strong>');
    elements.push(
      <div key={key++} style={{ marginBottom:3 }} dangerouslySetInnerHTML={{ __html: formatted }} />
    );
  });

  return <div style={{ fontSize:13, lineHeight:1.7 }}>{elements}</div>;
}

export default function MentorPage() {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([
    {
      role:'assistant',
      content:`Hey ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your AI Career Mentor.\n\nI'm here to help you with:\n• **Career guidance** and roadmaps\n• **LeetCode** study plans (Easy → Medium → Hard)\n• **Course recommendations** and learning resources\n• **Skill development** strategies\n• **Interview preparation** tips\n\nWhat would you like to work on today?`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior:'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');
    setError('');

    // Add user message
    const userMsg = { role:'user', content:msg, timestamp:new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      // Build conversation history for API (exclude first system message)
      const history = messages.slice(1).map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      }));

      const res = await fetch(`${API_URL}/mentor/chat`, {
        method:'POST',
        headers: {
          'Content-Type':'application/json',
          ...(token ? { Authorization:`Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message: msg,
          conversationHistory: history,
          studentContext: {
            name: user?.name,
            grade: user?.profile?.grade,
            domain: user?.profile?.domain,
            skills: user?.profile?.skills,
            targetCareer: user?.profile?.targetCareer,
          }
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to get response');

      setMessages(prev => [...prev, {
        role:'assistant',
        content: data.reply,
        timestamp: new Date(),
      }]);
    } catch (err) {
      setError('Connection failed. Is the backend running? Check BACKEND SETUP in README.');
      // Still add a fallback response
      setMessages(prev => [...prev, {
        role:'assistant',
        content:`I'm having trouble connecting to the backend. Please make sure:\n• The backend server is running on port 5000\n• You've set up your .env file\n• Run: cd backend && npm run dev`,
        timestamp: new Date(),
        isError:true,
      }]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', hour12:true });
  };

  return (
    <div className="page-container page-enter" style={{ maxWidth:900, display:'flex', flexDirection:'column', height:'calc(100vh - 62px)', padding:'20px' }}>

      {/* Header */}
      <div style={{ marginBottom:16, display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
        <div>
          <div className="page-title" style={{ fontSize:26 }}>AI Career <span className="accent">Mentor</span></div>
          <p className="page-subtitle" style={{ marginBottom:0 }}>// Personalized guidance powered by Claude AI</p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 14px', background:'rgba(38,222,129,0.08)', border:'1px solid rgba(38,222,129,0.2)', borderRadius:10 }}>
          <div style={{ width:8, height:8, borderRadius:'50%', background:'#26de81', boxShadow:'0 0 8px #26de81' }} />
          <span style={{ fontSize:12, color:'#26de81', fontFamily:"'Space Mono',monospace" }}>Online</span>
        </div>
      </div>

      {/* Student context banner */}
      {user?.profile?.targetCareer && (
        <div style={{ padding:'10px 14px', background:'rgba(0,212,255,0.05)', border:'1px solid rgba(0,212,255,0.15)', borderRadius:10, marginBottom:14, fontSize:12, color:'rgba(224,232,255,0.6)', flexShrink:0 }}>
          🎯 Mentoring for: <strong style={{ color:'#00d4ff' }}>{user.profile.targetCareer}</strong>
          {user.profile.grade && <> · <span>{user.profile.grade}</span></>}
          {user.profile.skills?.length > 0 && <> · Skills: <span style={{ color:'#7b3fe4' }}>{user.profile.skills.slice(0,3).join(', ')}{user.profile.skills.length > 3 ? ` +${user.profile.skills.length-3}` : ''}</span></>}
        </div>
      )}

      {/* Quick Questions */}
      <div style={{ marginBottom:14, flexShrink:0 }}>
        <div style={{ fontSize:11, color:'rgba(224,232,255,0.3)', fontFamily:"'Space Mono',monospace", marginBottom:8 }}>QUICK QUESTIONS</div>
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {QUICK_QUESTIONS.slice(0,4).map((q,i) => (
            <button key={i} onClick={() => sendMessage(q)} style={{
              padding:'6px 12px', borderRadius:16, fontSize:12, cursor:'pointer',
              background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)',
              color:'rgba(224,232,255,0.6)', transition:'all 0.2s',
            }}
              onMouseEnter={e=>{e.target.style.borderColor='rgba(0,212,255,0.4)';e.target.style.color='#00d4ff';}}
              onMouseLeave={e=>{e.target.style.borderColor='rgba(255,255,255,0.1)';e.target.style.color='rgba(224,232,255,0.6)';}}
            >
              {q.length > 40 ? q.slice(0,40)+'…' : q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages */}
      <div style={{
        flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:14,
        padding:'14px', background:'rgba(255,255,255,0.02)', borderRadius:14,
        border:'1px solid rgba(255,255,255,0.07)', marginBottom:14, minHeight:0,
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            display:'flex', flexDirection:'column',
            alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
          }}>
            {/* Role label */}
            <div style={{ fontSize:10, color:'rgba(224,232,255,0.25)', fontFamily:"'Space Mono',monospace", marginBottom:4, paddingLeft:2, paddingRight:2 }}>
              {msg.role === 'user' ? `You · ${formatTime(msg.timestamp)}` : `🤖 AI Mentor · ${formatTime(msg.timestamp)}`}
            </div>
            <div className={`chat-bubble ${msg.role === 'user' ? 'user' : 'ai'}`}
              style={{ maxWidth:'85%', ...(msg.isError ? { borderColor:'rgba(255,107,157,0.3)', background:'rgba(255,107,157,0.05)' } : {}) }}>
              <RenderMessage text={msg.content} />
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {loading && (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-start' }}>
            <div style={{ fontSize:10, color:'rgba(224,232,255,0.25)', fontFamily:"'Space Mono',monospace", marginBottom:4 }}>🤖 AI Mentor</div>
            <div className="chat-bubble ai" style={{ display:'flex', alignItems:'center', gap:10 }}>
              <div className="loading-dots"><span>•</span><span>•</span><span>•</span></div>
              <span style={{ fontSize:12, color:'rgba(224,232,255,0.4)', fontFamily:"'Space Mono',monospace" }}>Thinking...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Error banner */}
      {error && (
        <div style={{ padding:'10px 14px', background:'rgba(255,107,157,0.08)', border:'1px solid rgba(255,107,157,0.2)', borderRadius:8, marginBottom:10, fontSize:12, color:'#ff6b9d', flexShrink:0 }}>
          ⚠️ {error}
        </div>
      )}

      {/* Input Area */}
      <div style={{ display:'flex', gap:10, flexShrink:0 }}>
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder="Ask your AI mentor anything... (Enter to send)"
          style={{
            flex:1, padding:'13px 16px',
            background:'rgba(255,255,255,0.04)',
            border:'1px solid rgba(0,212,255,0.2)',
            borderRadius:11, color:'#e0e8ff',
            fontFamily:"'Syne',sans-serif", fontSize:14, outline:'none',
          }}
          onFocus={e=>e.target.style.borderColor='rgba(0,212,255,0.5)'}
          onBlur={e=>e.target.style.borderColor='rgba(0,212,255,0.2)'}
          disabled={loading}
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          className="btn btn-primary"
          style={{ padding:'13px 24px', flexShrink:0 }}
        >
          {loading ? <div className="spinner" /> : 'Send →'}
        </button>
      </div>

      {/* More quick questions */}
      <div style={{ marginTop:10, display:'flex', gap:6, flexWrap:'wrap', flexShrink:0 }}>
        {QUICK_QUESTIONS.slice(4).map((q,i) => (
          <button key={i} onClick={() => sendMessage(q)} style={{
            padding:'5px 10px', borderRadius:14, fontSize:11, cursor:'pointer',
            background:'rgba(123,63,228,0.08)', border:'1px solid rgba(123,63,228,0.2)',
            color:'rgba(167,139,250,0.7)', transition:'all 0.2s',
          }}
            onMouseEnter={e=>{e.target.style.background='rgba(123,63,228,0.15)';e.target.style.color='#a78bfa';}}
            onMouseLeave={e=>{e.target.style.background='rgba(123,63,228,0.08)';e.target.style.color='rgba(167,139,250,0.7)';}}
          >
            {q.length > 35 ? q.slice(0,35)+'…' : q}
          </button>
        ))}
      </div>
    </div>
  );
}
