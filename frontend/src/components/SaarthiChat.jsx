import { useRef, useState } from 'react';
import { BookOpen, Brain, Compass, GraduationCap, HeartHandshake, Send, Sparkles, X } from 'lucide-react';
import { API, useAuth } from '../context/AuthContext';

export default function SaarthiChat() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false); const [input, setInput] = useState(''); const [loading, setLoading] = useState(false);
  const roleLabel = user?.targetRole || 'career prep';
  const degreeLabel = user?.degree || 'your studies';
  const rolePrompts = [
    { label: `Prep for ${roleLabel}`, icon: Compass, prompt: `Give me a focused practice plan for ${roleLabel} alongside ${degreeLabel}.` },
    { label: 'Explain a course topic', icon: BookOpen, prompt: `Help me understand a core concept from ${degreeLabel}. Ask which subject I want to review.` },
    { label: 'Plan my semester', icon: GraduationCap, prompt: `Help me balance ${degreeLabel} exams with ${roleLabel} preparation.` },
    { label: 'I feel stressed', icon: HeartHandshake, prompt: 'I feel stressed and overwhelmed. Help me slow down and choose one manageable next step.' },
  ];
  const [messages, setMessages] = useState([{ sender: 'bot', text: `Hi${user?.name ? ` ${user.name.split(' ')[0]}` : ''}, I’m Saarthi. I’m calibrated for your ${roleLabel} & ${degreeLabel} path—ask any study doubt, career question, or talk through what’s on your mind.` }]);
  const listRef = useRef(null);
  if (!user) return null;
  const sendMessage = async (preset) => {
    const text = String(preset || input).trim(); if (!text || loading) return;
    setMessages((previous) => [...previous, { sender: 'user', text }]); setInput(''); setLoading(true);
    try { const { data } = await API.post('/ai/chat', { message: text }, { timeout: 25000 }); setMessages((previous) => [...previous, { sender: 'bot', text: data.reply }]); }
    catch { setMessages((previous) => [...previous, { sender: 'bot', text: 'I lost connection for a moment. Try again, or take a short break and come back when you’re ready.' }]); }
    finally { setLoading(false); setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }), 40); }
  };
  return <div className="saarthi-widget">
    {open && <section className="saarthi-panel" aria-label="Saarthi AI assistant"><header className="saarthi-header"><div className="saarthi-mark"><GraduationCap size={21}/><Sparkles size={12}/></div><div><h2>Saarthi</h2><p>Study · Career · Wellbeing</p></div><button aria-label="Close Saarthi" onClick={() => setOpen(false)}><X size={18}/></button></header>
      <div className="saarthi-welcome"><Brain size={15}/><span>Ask a doubt, sort a plan, or talk through what’s on your mind.</span></div>
      <div ref={listRef} className="saarthi-messages" aria-live="polite">{messages.map((message, index) => <article key={`${index}-${message.sender}`} className={`saarthi-message ${message.sender}`}><span>{message.sender === 'bot' ? 'SAARTHI' : 'YOU'}</span><p>{message.text}</p></article>)}{loading && <div className="saarthi-thinking"><i/><i/><i/> Saarthi is thinking</div>}</div>
      {messages.length < 2 && <div className="saarthi-prompts">{rolePrompts.map(({ label, icon: Icon, prompt }) => <button key={label} onClick={() => sendMessage(prompt)}><Icon size={14}/>{label}</button>)}</div>}
      <p className="saarthi-note">For ongoing or urgent distress, contact a trusted person or qualified local support.</p>
      <form className="saarthi-compose" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}><input value={input} onChange={(event) => setInput(event.target.value)} aria-label="Ask Saarthi" placeholder="Ask anything you’re working through…"/><button aria-label="Send message" disabled={loading || !input.trim()}><Send size={17}/></button></form>
    </section>}
    <button className={`saarthi-launcher ${open ? 'open' : ''}`} aria-label={open ? 'Close Saarthi assistant' : 'Open Saarthi assistant'} onClick={() => setOpen((value) => !value)}>{open ? <X size={23}/> : <><GraduationCap size={23}/><span>Ask Saarthi</span><i><Sparkles size={12}/></i></>}</button>
  </div>;
}
