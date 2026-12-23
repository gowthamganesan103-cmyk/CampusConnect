import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button, Logo } from '../components/UI';
import { useDemo } from '../context/DemoContext';
import { useToast } from '../context/ToastContext';

function AuthShell({ children }) {
  return (
    <main className="auth-page">
      <section className="auth-side"><Logo light /><div className="auth-message"><span className="eyebrow" style={{ color: '#e5e2ff' }}>CampusConnect community</span><h1>Your next chapter is closer than you think.</h1><p>Find opportunities that fit, keep your progress in view, and meet the people who can help you get there.</p></div><div className="auth-quote">“The right opportunity can change everything.”</div></section>
      <section className="auth-panel">{children}<div className="auth-footer">© {new Date().getFullYear()} CampusConnect · Frontend demo, not production authentication</div></section>
    </main>
  );
}

export function AuthPage() {
  const { role: routeRole } = useParams();
  const isRegister = routeRole === 'student' || routeRole === 'recruiter';
  const [role, setRole] = useState(routeRole === 'recruiter' ? 'recruiter' : 'student');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [remember, setRemember] = useState(true);
  const { login, register } = useDemo();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const submit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') || '').trim();
    const email = String(form.get('email') || '').trim();
    const password = String(form.get('password') || '');
    const company = String(form.get('company') || '').trim();
    const nextErrors = {};
    if (isRegister && form.get('consent') !== 'on') nextErrors.consent = 'Please accept the demo terms to continue.';
    if (isRegister && name.length < 2) nextErrors.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Enter a valid email address.';
    if (password.length < 8) nextErrors.password = 'Use at least 8 characters.';
    if (isRegister && role === 'recruiter' && company.length < 2) nextErrors.company = 'Please enter your company name.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    if (remember) window.localStorage.setItem('cc-remembered-email', email);
    else window.localStorage.removeItem('cc-remembered-email');

    if (isRegister) {
      register({ name, email, role, company });
      toast('Your demo account is ready. Welcome to CampusConnect!');
    } else {
      login({ email, role });
      toast('You’re signed in to the demo workspace.');
    }
    navigate(from || '/app', { replace: true });
  };

  return (
    <AuthShell>
      <form className="auth-form" onSubmit={submit} noValidate>
        <span className="eyebrow">{isRegister ? 'Join the community' : 'Welcome back'}</span>
        <h2>{isRegister ? 'Create your account' : 'Sign in to your space'}</h2>
        <p>{isRegister ? 'A few details and you’re on your way.' : 'Pick up right where your next move begins.'}</p>
        <div className={`role-switch${!isRegister ? ' role-switch-three' : ''}`} role="group" aria-label="Choose account role">
          <button type="button" className={role === 'student' ? 'active' : ''} onClick={() => setRole('student')}>I’m a student</button>
          <button type="button" className={role === 'recruiter' ? 'active' : ''} onClick={() => setRole('recruiter')}>I’m a recruiter</button>
            {!isRegister && <button type="button" className={role === 'admin' ? 'active' : ''} onClick={() => setRole('admin')}>I’m an admin</button>}
        </div>
        {isRegister && <div className="form-group"><label className="form-label" htmlFor="name">Full name</label><div className="input-wrap"><UserRound size={15} className="field-icon" /><input className={`field${errors.name ? ' invalid' : ''}`} id="name" name="name" placeholder="Jamie Parker" autoComplete="name" aria-invalid={Boolean(errors.name)} /></div>{errors.name && <div className="field-error">{errors.name}</div>}</div>}
        <div className="form-group"><label className="form-label" htmlFor="email">Email address</label><div className="input-wrap"><Mail size={15} className="field-icon" /><input className="field with-leading-icon" id="email" name="email" type="email" placeholder={role === 'student' ? 'you@school.edu' : 'you@company.com'} defaultValue={window.localStorage.getItem('cc-remembered-email') || ''} autoComplete="email" aria-invalid={Boolean(errors.email)} /></div>{errors.email && <div className="field-error">{errors.email}</div>}</div>
        {isRegister && role === 'recruiter' && <div className="form-group"><label className="form-label" htmlFor="company">Company name</label><div className="input-wrap"><input className="field" id="company" name="company" placeholder="Acme Studio" aria-invalid={Boolean(errors.company)} /></div>{errors.company && <div className="field-error">{errors.company}</div>}</div>}
        <div className="form-group"><label className="form-label" htmlFor="password">Password</label><div className="input-wrap"><LockKeyhole size={15} className="field-icon" /><input className="field with-leading-icon" id="password" name="password" type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters" autoComplete={isRegister ? 'new-password' : 'current-password'} aria-invalid={Boolean(errors.password)} /><button type="button" className="icon-button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></div>{errors.password && <div className="field-error">{errors.password}</div>}</div>
        {!isRegister && <div className="auth-form-options"><label className="checkbox-row"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /> Remember me</label><Link className="auth-link" to="/forgot-password">Forgot password?</Link></div>}
        {isRegister && <><label className="checkbox-row consent"><input type="checkbox" name="consent" required aria-invalid={Boolean(errors.consent)} /> I agree to the demo terms and privacy notice.</label>{errors.consent && <div className="field-error">{errors.consent}</div>}</>}
        <Button type="submit" className="button-full">{isRegister ? 'Create account' : 'Sign in'} <span>→</span></Button>
        <div className="auth-switch">{isRegister ? 'Already have an account?' : 'New to CampusConnect?'} <Link className="auth-link" to={isRegister ? '/login' : `/register/${role}`}>{isRegister ? 'Sign in' : 'Create account'}</Link></div>
        <div className="demo-note"><strong>Demo only:</strong> any valid email and an 8+ character password work. Sign in as an admin here to preview admin tools. This frontend demo does not securely authenticate or store passwords.</div>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState('');
  const { toast } = useToast();
  const submit = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast('Enter a valid email address.', 'error');
      return;
    }
    setSubmitted(true);
    toast('Password reset demo request received.');
  };
  return <AuthShell><div className="password-reset">
    <Link to="/login" className="text-link"><ArrowLeft size={14} /> Back to sign in</Link>
    <div style={{ height: 24 }} />
    <span className="eyebrow">Account help</span><h2>Forgot your password?</h2>
    <p>{submitted ? 'If this were a connected account, we’d send a reset link. This demo does not send email.' : 'Enter your email and we’ll show you what a reset flow looks like.'}</p>
    {!submitted ? <form onSubmit={submit}><div className="form-group"><label className="form-label" htmlFor="reset-email">Email address</label><input className="field" id="reset-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@school.edu" /></div><Button type="submit" className="button-full">Continue</Button></form> : <div className="success-panel">Demo reset request complete. No email was sent.</div>}
  </div></AuthShell>;
}
