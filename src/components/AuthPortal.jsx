import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Eye, EyeOff, Gavel, Landmark, UserRound } from 'lucide-react';
import SpotlightCard from './SpotlightCard.jsx';
import MagneticButton from './MagneticButton.jsx';

const USERS_KEY = 'nyayatriage_users_v1';
const SESSION_KEY = 'nyayatriage_session_v1';

export default function AuthPortal({ navigate, onSuccess }) {
  const [tab, setTab] = useState('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'judge' });

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const readUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); } catch { return []; } };
  const signInSession = (session) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    onSuccess(session);
  };

  const submit = (event) => {
    event.preventEvent?.();
    event.preventDefault();
    setError('');
    if (!form.email || !form.password) return setError('Enter your Court ID / email and password.');
    const users = readUsers();
    if (tab === 'register') {
      if (!form.name) return setError('Enter your full name.');
      if (form.password.length < 6) return setError('Password must contain at least 6 characters.');
      if (users.some((user) => user.email.toLowerCase() === form.email.trim().toLowerCase())) return setError('An account already exists for this email.');
      const user = { name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role };
      localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
      signInSession({ name: user.name, email: user.email, role: user.role, remember });
      return;
    }
    const user = users.find((item) => item.email.toLowerCase() === form.email.trim().toLowerCase() && item.password === form.password);
    if (!user) return setError('No matching account found. Try a demo account or register.');
    signInSession({ name: user.name, email: user.email, role: user.role, remember });
  };

  const demo = (role) => signInSession({
    name: role === 'judge' ? 'Justice S. Raman' : 'Registry Clerk',
    email: role === 'judge' ? 'judge.demo@nyayatriage.in' : 'registry.demo@nyayatriage.in',
    role,
    remember: true,
    demo: true
  });

  return (
    <main className="auth-shell">
      <section className="auth-editorial">
        <button className="auth-back" onClick={() => navigate('home')}><ArrowLeft size={14} /> Back to Home</button>
        <div className="auth-brand"><span>N</span><strong>NyayaTriage<span>.</span></strong></div>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="auth-quote">
          <div className="rotating-badge">COURT INTELLIGENCE · LIVE</div>
          <blockquote>“The queue should reflect urgency—not merely time spent waiting.”</blockquote>
          <p>One considered view for judges, registry teams, and court administrators.</p>
        </motion.div>
        <div className="docket-status"><span /> Bench Simulation <b>e-Courts v4.2</b></div>
      </section>

      <section className="auth-form-side">
        <SpotlightCard className="auth-card">
          <div className="auth-tabs">
            {['signin', 'register'].map((id) => (
              <button key={id} onClick={() => { setTab(id); setError(''); }} className={tab === id ? 'active' : ''}>
                {id === 'signin' ? 'Sign In' : 'Register'}
                {tab === id && <motion.span layoutId="auth-tab" />}
              </button>
            ))}
          </div>

          <form onSubmit={submit} data-lenis-prevent>
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, x: tab === 'signin' ? -8 : 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                {tab === 'register' && <label>Full Name<input value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Your full name" /></label>}
                <label>{tab === 'signin' ? 'Email / Court ID' : 'Institutional Email / Bar & Bench ID'}<input value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="name@courts.gov.in" /></label>
                {tab === 'register' && (
                  <div className="role-picker">
                    {[
                      ['judge', 'Presiding Judge', Gavel],
                      ['clerk', 'Registry Clerk', Landmark],
                      ['observer', 'Observer', UserRound]
                    ].map(([id, label, Icon]) => (
                      <button type="button" key={id} onClick={() => update('role', id)} className={form.role === id ? 'active' : ''}><Icon size={16} /><span>{label}</span></button>
                    ))}
                  </div>
                )}
                <label>Password
                  <div className="password-field"><input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="••••••••" /><button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></div>
                </label>
                {tab === 'signin' && <label className="remember"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember Session</label>}
                {error && <div className="auth-error">{error}</div>}
                <MagneticButton type="submit" className="auth-submit">{tab === 'signin' ? 'Enter Chambers' : 'Create Account'} <span>→</span></MagneticButton>
              </motion.div>
            </AnimatePresence>
          </form>

          <div className="auth-divider"><span /> OR INSTANT DEMO ACCESS <span /></div>
          <div className="demo-grid">
            <MagneticButton onClick={() => demo('judge')} className="demo-button"><Gavel size={16} /><span><strong>Enter as Presiding Judge</strong><small>Judicial command view</small></span></MagneticButton>
            <MagneticButton onClick={() => demo('clerk')} className="demo-button"><Landmark size={16} /><span><strong>Enter as Registry Clerk</strong><small>Intake & publishing view</small></span></MagneticButton>
          </div>
        </SpotlightCard>
      </section>
    </main>
  );
}
