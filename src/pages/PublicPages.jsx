import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2, Check, Compass, GraduationCap, HeartHandshake, Layers3, Mail, Sparkles, Target, UsersRound, Zap } from 'lucide-react';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Logo } from '../components/UI';
import { useToast } from '../context/ToastContext';

const features = [
  { icon: Compass, title: 'Find your direction', text: 'Discover internships and early-career roles that fit your skills, interests, and ambitions.' },
  { icon: Layers3, title: 'Keep it all together', text: 'Track every application, interview, and next step in one calm, clear workspace.' },
  { icon: HeartHandshake, title: 'Meet your people', text: 'Build real connections with recruiters and teams who are excited to meet emerging talent.' },
  { icon: Zap, title: 'Make your next move', text: 'Get personalized recommendations and practical nudges to keep your momentum going.' },
  { icon: UsersRound, title: 'A better hiring loop', text: 'Give thoughtful teams a simpler way to find, evaluate, and support great candidates.' },
  { icon: Target, title: 'Progress you can see', text: 'Turn small, consistent steps into a clear path from campus to your first big opportunity.' },
];

export function PublicLayout({ children }) {
  return <div className="public-layout"><PublicNav />{children}<PublicFooter /></div>;
}

export function PublicNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="public-nav">
      <Logo />
      <nav className="public-links" aria-label="Public navigation">
        <a href="/#features">Why CampusConnect</a><a href="/#about">Our story</a><a href="/#testimonials">Stories</a><Link to="/contact">Contact</Link>
      </nav>
      <div className="public-actions"><Link className="button button-ghost" to="/login">Log in</Link><Link className="button button-primary" to="/register/student">Get started <ArrowRight size={14} /></Link><button className="icon-button public-menu-button" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={18} /> : <Menu size={18} />}</button></div>
      {menuOpen && <nav className="public-mobile-menu" aria-label="Mobile public navigation"><a href="/#features" onClick={() => setMenuOpen(false)}>Why CampusConnect</a><a href="/#about" onClick={() => setMenuOpen(false)}>Our story</a><a href="/#testimonials" onClick={() => setMenuOpen(false)}>Stories</a><Link to="/contact" onClick={() => setMenuOpen(false)}>Contact</Link></nav>}
    </header>
  );
}

function PublicFooter() {
  return <footer className="public-footer"><span>© {new Date().getFullYear()} CampusConnect. Made for what’s next.</span><span><a href="/#about">About</a> · <a href="/#features">Features</a> · <Link to="/contact">Contact</Link></span><span>Built for the next generation.</span></footer>;
}

export function LandingPage() {
  const navigate = useNavigate();
  return (
    <PublicLayout>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles size={12} /> Your next chapter starts here</span>
            <h1>Make your next move <span>matter.</span></h1>
            <p>The easier way to find internships, launch your career, and connect with people who believe in your potential.</p>
            <div className="hero-actions"><Button onClick={() => navigate('/register/student')}>Explore opportunities <ArrowRight size={15} /></Button><Button variant="secondary" onClick={() => navigate('/register/recruiter')}>I’m hiring <ArrowUpRight size={14} /></Button></div>
            <div className="hero-proof"><div className="avatar-stack"><span className="avatar">JL</span><span className="avatar">AC</span><span className="avatar">SM</span><span className="avatar">+</span></div><span><strong>12k+</strong> students finding their way</span></div>
          </div>
          <div className="hero-art" aria-label="Opportunity matching illustration">
            <div className="hero-orbit" /><div className="hero-circle"><GraduationCap size={78} strokeWidth={1.15} /></div>
            <div className="float-card top"><strong>It’s a match!</strong><small>Your skills are in demand</small><div className="float-line"><span className="avatar">L</span><span><strong>Product Designer</strong><small>Linear · Remote</small></span></div></div>
            <div className="float-card bottom"><div className="float-line"><span className="avatar">✓</span><span><strong>Application update</strong><small>You’re moving forward</small></span></div></div>
          </div>
        </section>
        <section className="public-section" id="features">
          <div className="public-section-heading"><span className="eyebrow">A better way forward</span><h2>Your career, with a little more clarity.</h2><p>Starting a career can feel like a lot. We bring the right opportunities, people, and progress into one place.</p></div>
          <div className="feature-grid">{features.map(({ icon: Icon, title, text }) => <article className="feature-card" key={title}><span className="feature-icon"><Icon size={19} /></span><h3>{title}</h3><p>{text}</p></article>)}</div>
        </section>
        <section className="public-stats" id="about">
          <div className="public-stats-row"><div><strong>12k+</strong><span>students supported</span></div><div><strong>850+</strong><span>hiring partners</span></div><div><strong>4.8/5</strong><span>student satisfaction</span></div><div><strong>32k+</strong><span>career connections</span></div></div>
        </section>
        <section className="public-section" id="testimonials">
          <div className="public-section-heading"><span className="eyebrow">Good things happen together</span><h2>Small steps. Big firsts.</h2><p>Real people, finding their own path to what comes next.</p></div>
          <article className="quote-card card"><span className="eyebrow">★★★★★</span><blockquote>“I went from feeling totally overwhelmed to knowing exactly what to do next. CampusConnect made the whole process feel human.”</blockquote><p><strong>Maya R.</strong> · Recent graduate, Product Designer</p></article>
        </section>
        <section className="cta-band"><h2>Ready to see what’s possible?</h2><p>Start exploring opportunities that feel like you.</p><Button onClick={() => navigate('/register/student')}>Create your free account <ArrowRight size={14} /></Button></section>
      </main>
    </PublicLayout>
  );
}

export function ContactPage() {
  const { toast } = useToast();
  const submit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!String(data.get('name') || '').trim() || !String(data.get('email') || '').trim() || !String(data.get('message') || '').trim()) {
      toast('Please fill in each field before sending.', 'error');
      return;
    }
    event.currentTarget.reset();
    toast('Thanks for reaching out! This demo form is ready for a real support integration.', 'success');
  };
  return (
    <PublicLayout>
      <main className="contact-page public-section">
        <div className="public-section-heading"><span className="eyebrow">We’re all ears</span><h2>Let’s talk about what’s next.</h2><p>Whether you’re a student, recruiter, or just curious, we’d love to hear from you.</p></div>
        <form className="card contact-form" onSubmit={submit}>
          <div className="form-grid"><div className="form-group"><label className="form-label" htmlFor="contact-name">Your name</label><input id="contact-name" name="name" className="field" required placeholder="Jamie Parker" /></div><div className="form-group"><label className="form-label" htmlFor="contact-email">Email address</label><input id="contact-email" name="email" className="field" type="email" required placeholder="you@school.edu" /></div></div>
          <div className="form-group"><label className="form-label" htmlFor="contact-subject">What can we help with?</label><select className="field" id="contact-subject" name="subject"><option>General question</option><option>Student support</option><option>Recruiting partnership</option><option>Feedback</option></select></div>
          <div className="form-group"><label className="form-label" htmlFor="contact-message">Your message</label><textarea className="field" id="contact-message" name="message" required placeholder="Tell us a little more..." /></div>
          <Button type="submit"><Mail size={15} /> Send message</Button>
        </form>
      </main>
    </PublicLayout>
  );
}

export function AboutPage() {
  return (
    <PublicLayout>
      <main className="public-section">
        <div className="about-hero"><span className="eyebrow">A little about us</span><h1>Good work starts with a good connection.</h1><p>CampusConnect is a student-first career platform designed to make the leap from campus to career feel less like a leap.</p><div className="about-values"><article className="feature-card"><span className="feature-icon"><GraduationCap size={19} /></span><h3>Student-first</h3><p>Every detail starts with what students need to feel confident and supported.</p></article><article className="feature-card"><span className="feature-icon"><Building2 size={19} /></span><h3>Thoughtful hiring</h3><p>Better tools help recruiters make meaningful connections, not just fill a pipeline.</p></article><article className="feature-card"><span className="feature-icon"><Check size={19} /></span><h3>Progress over pressure</h3><p>We celebrate steady progress and make the process easier to understand.</p></article></div></div>
      </main>
    </PublicLayout>
  );
}
