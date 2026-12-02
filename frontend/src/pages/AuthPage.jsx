import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { API, useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function AuthPage({ mode }) {
  const register = mode === 'register';
  const { user, syncUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', targetRole: 'Software Engineer', degree: 'Other / not listed' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const googleButton = useRef(null);
  const finishAuth = (data) => { localStorage.setItem('safalpath_token', data.token); localStorage.setItem('safalpath_demo_user', JSON.stringify(data.user)); syncUser(data.user, data.levelInfo); navigate('/dashboard'); };
  const formRef = useRef(form); formRef.current = form;
  const finishAuthRef = useRef(finishAuth); finishAuthRef.current = finishAuth;
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !googleButton.current) return undefined;
    let cancelled = false;
    const initialize = () => {
      if (cancelled || !window.google?.accounts?.id || !googleButton.current) return;
      window.google.accounts.id.initialize({ client_id: clientId, callback: async ({ credential }) => {
        setLoading(true); setError('');
        try { const { data } = await API.post('/auth/google', { credential, ...(register ? { targetRole: formRef.current.targetRole, degree: formRef.current.degree } : {}) }, { timeout: 12000 }); finishAuthRef.current(data); }
        catch (err) { setError(err.response?.data?.error || 'Google sign-in could not be completed. Try again.'); }
        finally { setLoading(false); }
      } });
      window.google.accounts.id.renderButton(googleButton.current, { theme: 'outline', size: 'large', shape: 'rectangular', text: register ? 'signup_with' : 'continue_with', width: 360 });
    };
    if (window.google?.accounts?.id) initialize();
    else {
      let script = document.querySelector('script[data-google-identity]');
      if (!script) { script = document.createElement('script'); script.src = 'https://accounts.google.com/gsi/client'; script.async = true; script.defer = true; script.dataset.googleIdentity = 'true'; document.head.appendChild(script); }
      script.addEventListener('load', initialize);
    }
    return () => { cancelled = true; };
  }, [register]);
  if (user) return <Navigate to="/dashboard" replace />;
  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try { const { data } = await API.post(`/auth/${register ? 'register' : 'login'}`, { ...form, email: form.email.trim().toLowerCase() }); finishAuth(data); }
    catch (err) { setError(err.response?.data?.error || 'Could not connect. Check your details and try again.'); }
    finally { setLoading(false); }
  };
  return <main className="auth-page"><Link to="/" className="auth-back"><ArrowLeft size={16}/> Back to SafalPath</Link><div className="auth-card"><div className="auth-brand"><BrandLogo/></div><div className="auth-kicker"><Sparkles size={14}/> YOUR NEXT CHAPTER STARTS HERE</div><h1>{register ? 'Build your way forward.' : 'Welcome back.'}</h1><p>{register ? 'A little progress each day adds up to big results.' : 'Pick up where your preparation left off.'}</p>
    <form onSubmit={submit} className="auth-form">{register && <label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Alex Morgan"/></label>}<label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@gmail.com"/></label><label>Password<input required type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={6} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 6 characters"/></label>{register && <><label>Target role<select value={form.targetRole} onChange={e=>setForm({...form,targetRole:e.target.value})}>{['Software Engineer','Frontend Developer','Backend Developer','Full Stack Developer','Data Analyst','Data Scientist','UI/UX Designer','Product Manager','Business Analyst','Digital Marketer','Mechanical Engineer','Civil Engineer','Electrical Engineer','Teacher / Educator','Researcher','Entrepreneur / Freelancer','Other'].map((role) => <option key={role}>{role}</option>)}</select></label><label>Degree / education<select value={form.degree} onChange={e=>setForm({...form,degree:e.target.value})}>{['Other / not listed','B.Tech / B.E.','B.Sc.','B.Com.','B.A.','BBA','BCA','M.Tech / M.E.','M.Sc.','M.Com.','M.A.','MBA','MCA','Diploma','Ph.D. / Doctorate','Bootcamp / Certificate','High school','Working professional'].map((degree) => <option key={degree}>{degree}</option>)}</select></label></>}{error && <div className="form-error">{error}</div>}<button className="primary-button auth-submit" disabled={loading}>{loading ? 'One moment…' : register ? 'Create your free account' : 'Log in'}<ArrowRight size={17}/></button></form>
    <div className="auth-divider"><span>OR CONTINUE WITH</span></div>{import.meta.env.VITE_GOOGLE_CLIENT_ID ? <div className="google-signin" ref={googleButton}/> : <><button type="button" className="google-placeholder-button" onClick={() => setError('Google sign-in needs VITE_GOOGLE_CLIENT_ID in frontend/.env and the matching GOOGLE_CLIENT_ID in backend/.env.')}><b>G</b> Continue with Google</button><small className="google-config-note">Add the Google OAuth client ID to activate this option.</small></>}
    {!register && <div className="auth-switch"><Link to="/forgot-password">Forgot password?</Link></div>}<div className="auth-switch">{register ? 'Already have an account?' : 'New to SafalPath?'} <Link to={register ? '/login' : '/register'}>{register ? 'Log in' : 'Create an account'}</Link></div><div className="auth-note">Your preparation space, ready when you are.</div></div></main>;
}
