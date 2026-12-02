import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { API, useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function AuthPage({ mode }) {
  const register = mode === 'register';
  const { user, syncUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', targetRole: 'Software Engineer', degree: 'Other / not listed' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const googleButton = useRef(null);
  const finishAuth = (data) => { localStorage.setItem('safalpath_token', data.token); localStorage.setItem('safalpath_demo_user', JSON.stringify(data.user)); syncUser(data.user, data.levelInfo); navigate('/dashboard'); };
  const formRef = useRef(form); formRef.current = form;
  const finishAuthRef = useRef(finishAuth); finishAuthRef.current = finishAuth;
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (register || !clientId || !googleButton.current) return undefined;
    let cancelled = false;
    const initialize = () => {
      if (cancelled || !window.google?.accounts?.id || !googleButton.current) return;
      window.google.accounts.id.initialize({ client_id: clientId, callback: async ({ credential }) => {
        setLoading(true); setError('');
        try { const { data } = await API.post('/auth/google', { credential }, { timeout: 12000 }); finishAuthRef.current(data); }
        catch (err) { setError(err.response?.data?.error || 'Google sign-in could not be completed. Try again.'); }
        finally { setLoading(false); }
      } });
      window.google.accounts.id.renderButton(googleButton.current, { theme: 'outline', size: 'large', shape: 'rectangular', text: 'continue_with', width: 360 });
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
    if (register && !/^[a-zA-Z0-9][a-zA-Z0-9_.]{1,18}[a-zA-Z0-9]$/.test(form.username.trim())) { setLoading(false); setError('Username must be 3-20 characters, start and end with a letter or number, and use only letters, numbers, dots, or underscores.'); return; }
    if (register && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,128}$/.test(form.password)) { setLoading(false); setError('Password must be 8-128 characters and include an uppercase letter, lowercase letter, number, and symbol.'); return; }
    try { const { data } = await API.post(`/auth/${register ? 'register' : 'login'}`, { ...form, name: form.username, username: form.username, email: form.email.trim().toLowerCase() }); finishAuth(data); }
    catch (err) { setError(err.response?.data?.error || 'Could not connect. Check your details and try again.'); }
    finally { setLoading(false); }
  };
  return <main className="auth-page"><Link to="/" className="auth-back"><ArrowLeft size={16}/> Back to SafalPath</Link><div className="auth-card"><div className="auth-brand"><BrandLogo/></div><div className="auth-kicker"><Sparkles size={14}/> YOUR NEXT CHAPTER STARTS HERE</div><h1>{register ? 'Build your way forward.' : 'Welcome back.'}</h1><p>{register ? 'A little progress each day adds up to big results.' : 'Pick up where your preparation left off.'}</p>
    <form onSubmit={submit} className="auth-form">{register && <label>Username<input required autoComplete="username" minLength={3} maxLength={20} pattern="[A-Za-z0-9][A-Za-z0-9_.]{1,18}[A-Za-z0-9]" title="Use 3-20 letters, numbers, dots, or underscores. Start and end with a letter or number." value={form.username} onChange={e=>setForm({...form,username:e.target.value})} placeholder="e.g. alex_morgan"/><small>3-20 characters · letters, numbers, dots, and underscores</small></label>}<label>{register ? 'Email address' : 'Email or username'}<input required type={register ? 'email' : 'text'} autoComplete={register ? 'email' : 'username'} value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder={register ? 'you@gmail.com' : 'you@gmail.com or alex_morgan'}/></label><label>Password<input required type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : undefined} maxLength={128} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder={register ? 'Use 8+ characters with upper, lower, number, symbol' : 'Your password'}/>{register && <small>Must include uppercase, lowercase, number, and symbol.</small>}</label>{register && <><label>Target role<select value={form.targetRole} onChange={e=>setForm({...form,targetRole:e.target.value})}>{['Software Engineer','Frontend Developer','Backend Developer','Full Stack Developer','Data Analyst','Data Scientist','UI/UX Designer','Product Manager','Business Analyst','Digital Marketer','Mechanical Engineer','Civil Engineer','Electrical Engineer','Teacher / Educator','Researcher','Entrepreneur / Freelancer','Other'].map((role) => <option key={role}>{role}</option>)}</select></label><label>Degree / education<select value={form.degree} onChange={e=>setForm({...form,degree:e.target.value})}>{['Other / not listed','B.Tech / B.E.','B.Sc.','B.Com.','B.A.','BBA','BCA','M.Tech / M.E.','M.Sc.','M.Com.','M.A.','MBA','MCA','Diploma','Ph.D. / Doctorate','Bootcamp / Certificate','High school','Working professional'].map((degree) => <option key={degree}>{degree}</option>)}</select></label></>}{error && <div className="form-error" role="alert">{error}</div>}<button className="primary-button auth-submit" disabled={loading}>{loading ? 'One moment…' : register ? 'Create your free account' : 'Log in'}<ArrowRight size={17}/></button></form>
    {!register && <><div className="auth-divider"><span>OR CONTINUE WITH</span></div>{import.meta.env.VITE_GOOGLE_CLIENT_ID ? <div className="google-signin" ref={googleButton}/> : <><button type="button" className="google-placeholder-button" onClick={() => setError('Google sign-in needs VITE_GOOGLE_CLIENT_ID in frontend/.env and the matching GOOGLE_CLIENT_ID in backend/.env.')}><b>G</b> Continue with Google</button><small className="google-config-note">Add the Google OAuth client ID to activate this option.</small></>}</>}
    {!register && <div className="auth-switch"><Link to="/forgot-password">Forgot password?</Link></div>}<div className="auth-switch">{register ? 'Already have an account?' : 'New to SafalPath?'} <Link to={register ? '/login' : '/register'}>{register ? 'Log in' : 'Create an account'}</Link></div><div className="auth-note">Your preparation space, ready when you are.</div></div></main>;
}
