import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, CircleDot, Layers3, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth(); const navigate = useNavigate(); const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace/>;
  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (isRegister && form.name.trim().length < 2) return setError('Name must be at least 2 characters.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    setBusy(true);
    try { await (isRegister ? register(form) : login({ email: form.email, password: form.password })); toast(isRegister ? 'Account created. Welcome aboard!' : 'Welcome back!'); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.message || 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  };
  return <main className="auth-layout"><section className="auth-visual"><div className="visual-brand"><CircleDot/> issue<span>flow</span></div>
    <div className="visual-copy"><p className="eyebrow">YOUR WORK, IN FLOW</p><h1>Make room for<br/><em>meaningful work.</em></h1><p>One clear place to capture issues, keep priorities visible, and move work forward.</p>
      <div className="feature-list"><div><Layers3/><span><b>Everything in one place</b><small>Keep tasks and context together.</small></span></div><div><ShieldCheck/><span><b>Private by design</b><small>Your issues belong to you.</small></span></div><div><Zap/><span><b>Less friction, more flow</b><small>Find what matters and take action.</small></span></div></div>
    </div><div className="visual-bottom">A calmer way to keep work moving.</div></section>
    <section className="auth-panel"><div className="auth-form-wrap"><p className="eyebrow">{isRegister ? 'GET STARTED' : 'WELCOME BACK'}</p><h2>{isRegister ? 'Create your account' : 'Sign in to IssueFlow'}</h2><p className="muted">{isRegister ? 'A little clarity goes a long way.' : 'Pick up right where you left off.'}</p>
      <form onSubmit={submit}>{isRegister && <label>Your name<input name="name" value={form.name} onChange={change} placeholder="Alex Morgan" autoComplete="name" required/></label>}
        <label>Email address<input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" autoComplete="email" required/></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={change} placeholder="At least 8 characters" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength="8"/></label>
        {error && <p className="form-error">{error}</p>}<button className="btn btn-primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={17}/></button>
      </form><p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to IssueFlow?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
    </div><p className="auth-legal">By continuing, you agree to use IssueFlow responsibly.</p></section></main>;
}
