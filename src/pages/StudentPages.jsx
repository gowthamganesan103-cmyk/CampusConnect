import { useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext, useParams, Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowDownWideNarrow, ArrowLeft, ArrowRight, Bookmark, BriefcaseBusiness, CalendarDays, Check,
  ChevronDown, Clock3, FileText, Filter, MapPin, Search, Sparkles, TrendingUp, Upload, Users,
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useDemo } from '../context/DemoContext';
import { useToast } from '../context/ToastContext';
import { Avatar, Button, EmptyState, Modal, PageHeader, SectionTitle, StatusBadge } from '../components/UI';
import { formatDate, initials, parseDate } from '../utils/storage';

const chartData = [
  { week: 'Jan 6', applications: 1 }, { week: 'Jan 13', applications: 3 },
  { week: 'Jan 20', applications: 2 }, { week: 'Jan 27', applications: 5 },
  { week: 'Feb 3', applications: 4 }, { week: 'Feb 10', applications: 7 },
];

function completionFor(profile) {
  const checks = [profile.name, profile.email, profile.school, profile.major, profile.bio, profile.skills?.length, profile.projects, profile.resumeName];
  return Math.round(checks.filter(Boolean).length / checks.length * 100);
}

function StatCard({ icon: Icon, label, value, change }) {
  return <article className="card stat-card"><div className="stat-top"><span className="stat-icon"><Icon size={17} /></span>{change && <span className="stat-change">{change}</span>}</div><strong className="stat-value">{value}</strong><span className="stat-label">{label}</span></article>;
}

function MiniOpportunity({ item, type }) {
  return <Link className="mini-opportunity" to={`/app/${type === 'Job' ? 'jobs' : 'internships'}/${item.id}`}><span className={`company-logo ${item.color}`}>{item.logo}</span><span className="mini-opportunity-copy"><strong>{item.title}</strong><small>{item.company} · {item.location}</small></span><ArrowRight size={14} /></Link>;
}

export function StudentDashboard() {
  const { user, profile, jobs, internships, applications } = useDemo();
  const completion = completionFor(profile);
  const upcoming = applications.filter((item) => item.status === 'Interview');
  const recent = [...applications].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 4);
  return (
    <div className="page-content">
      <section className="card welcome-banner">
        <span className="eyebrow" style={{ color: '#e5e2ff' }}>Your career journey</span>
        <h2>Good morning, {user?.name?.split(' ')[0] || 'Alex'} <span aria-hidden="true">✦</span></h2>
        <p>You’re making great progress. Here’s what’s happening with your next move.</p>
        <div className="completion"><span>Profile completion</span><div className="progress-track"><div className="progress-fill" style={{ width: `${completion}%` }} /></div><strong>{completion}%</strong><Link to="/app/profile" style={{ color: 'white', textDecoration: 'underline' }}>Complete profile</Link></div>
      </section>
      <section className="stats-grid">
        <StatCard icon={FileText} label="Applications sent" value={applications.length} change="+2 this week" />
        <StatCard icon={Clock3} label="In review" value={applications.filter((item) => ['In review', 'Applied'].includes(item.status)).length} />
        <StatCard icon={CalendarDays} label="Interviews" value={upcoming.length} change={upcoming.length ? 'Coming up' : undefined} />
        <StatCard icon={TrendingUp} label="Shortlisted" value={applications.filter((item) => item.status === 'Shortlisted').length} />
      </section>
      <div className="dashboard-grid">
        <section className="card card-pad">
          <SectionTitle title="Application activity" subtitle="Your applications over the last six weeks" action={<span className="role-badge">This season</span>} />
          <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}><defs><linearGradient id="appFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#776cf0" stopOpacity={.23} /><stop offset="100%" stopColor="#776cf0" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 9 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 9 }} /><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--text)', fontSize: 10 }} /><Area type="monotone" dataKey="applications" stroke="#6b60e9" strokeWidth={2.5} fill="url(#appFill)" /></AreaChart></ResponsiveContainer></div>
        </section>
        <section className="card card-pad">
          <SectionTitle title="Coming up" subtitle="Stay ready for your next conversation" />
          {upcoming.length ? upcoming.map((item) => {
            const interviewDate = parseDate(item.interviewAt || item.appliedAt);
            return <div className="upcoming-row" key={item.id}><span className="upcoming-date"><strong>{interviewDate.getDate()}</strong><small>{interviewDate.toLocaleString('en-US', { month: 'short' })}</small></span><span><strong>{item.title}</strong><small>{item.company} · Interview</small></span><CalendarDays size={15} /></div>;
          }) : <div className="empty-compact"><CalendarDays size={22} /><span>No interviews on your calendar yet.</span></div>}
          <div className="upcoming-tip"><Sparkles size={14} /><span>New opportunities are added every week. Keep exploring!</span></div>
        </section>
      </div>
      <div className="dashboard-grid" style={{ marginTop: 18 }}>
        <section className="card card-pad">
          <SectionTitle title="Picked for you" subtitle="A few opportunities that match your profile" action={<Link className="text-link" to="/app/jobs">Explore all <ArrowRight size={13} /></Link>} />
          <div className="mini-opportunity-list">{jobs.filter((job) => job.featured).slice(0, 3).map((item) => <MiniOpportunity item={item} type="Job" key={item.id} />)}</div>
        </section>
        <section className="card card-pad">
          <SectionTitle title="Recent activity" subtitle="A quick look at your application journey" action={<Link className="text-link" to="/app/applications">View all <ArrowRight size={13} /></Link>} />
          <div className="activity-list">{recent.slice(0, 3).map((item) => <div className="activity-row" key={item.id}><span className="activity-icon"><BriefcaseBusiness size={14} /></span><div className="activity-copy"><strong>{item.company}</strong> · {item.title}<small>{item.status} · Updated {formatDate(item.updatedAt, { month: 'short', day: 'numeric' })}</small></div><StatusBadge status={item.status} /></div>)}</div>
        </section>
      </div>
      {internships.length > 0 && <section className="card card-pad recommended-internships"><SectionTitle title="Internships to explore" subtitle="Get experience that takes you further" action={<Link className="text-link" to="/app/internships">See all internships <ArrowRight size={13} /></Link>} /><div className="mini-opportunity-list">{internships.slice(0, 2).map((item) => <MiniOpportunity item={item} type="Internship" key={item.id} />)}</div></section>}
    </div>
  );
}

export function OpportunityListPage({ type = 'Job' }) {
  const { jobs, internships, savedIds, toggleSaved, apply, applications } = useDemo();
  const { toast } = useToast();
  const isInternship = type === 'Internship';
  const items = isInternship ? internships : jobs;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [location, setLocation] = useState('All locations');
  const [sort, setSort] = useState('Recommended');
  const [page, setPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const outletContext = useOutletContext();
  const topSearch = outletContext?.search || '';
  const urlSearch = searchParams.get('q') || '';
  const effectiveSearch = query || topSearch || urlSearch;
  const pageSize = 4;
  const categories = ['All categories', ...new Set(items.map((item) => item.category))];
  const locations = ['All locations', ...new Set(items.map((item) => item.location))];
  const filtered = useMemo(() => {
    let result = items.filter((item) => {
      const haystack = `${item.title} ${item.company} ${item.category} ${item.skills.join(' ')}`.toLowerCase();
      return haystack.includes(effectiveSearch.toLowerCase())
        && (category === 'All categories' || item.category === category)
        && (location === 'All locations' || item.location === location);
    });
    if (sort === 'Company A–Z') result = [...result].sort((a, b) => a.company.localeCompare(b.company));
    if (sort === 'Title A–Z') result = [...result].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'Featured first') result = [...result].sort((a, b) => Number(b.featured) - Number(a.featured));
    return result;
  }, [items, effectiveSearch, category, location, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  const clearFilters = () => {
    setQuery('');
    setCategory('All categories');
    setLocation('All locations');
    setPage(1);
    outletContext?.setSearch?.('');
    if (searchParams.has('q')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('q');
      setSearchParams(nextParams, { replace: true });
    }
  };

  useEffect(() => {
    setPage(1);
  }, [effectiveSearch, category, location, sort]);

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, pageCount));
  }, [pageCount]);

  const doApply = (item) => {
    const result = apply(item, type);
    toast(result.applied ? `Application submitted to ${item.company}.` : `You already applied to ${item.company}.`, result.applied ? 'success' : 'info');
  };

  return (
    <div className="page-content">
      <PageHeader eyebrow={isInternship ? 'Get a head start' : 'Find your next move'} title={isInternship ? 'Internships that open doors.' : 'Opportunities made for you.'} description={isInternship ? 'Build real-world experience and find your place in the working world.' : 'Explore roles where your curiosity and skills can make a difference.'} action={<span className="result-count">{filtered.length} {isInternship ? 'internships' : 'open roles'}</span>} />
      <div className="toolbar">
        <div className="search-field"><Search size={15} /><input className="field" placeholder="Job title, company, or skill" aria-label="Search opportunities" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} /></div>
        <select className="field" aria-label="Filter by category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>{categories.map((value) => <option key={value}>{value}</option>)}</select>
        <select className="field" aria-label="Filter by location" value={location} onChange={(event) => { setLocation(event.target.value); setPage(1); }}>{locations.map((value) => <option key={value}>{value}</option>)}</select>
        <select className="field" aria-label="Sort opportunities" value={sort} onChange={(event) => setSort(event.target.value)}><option>Recommended</option><option>Featured first</option><option>Company A–Z</option><option>Title A–Z</option></select>
      </div>
      {visible.length ? <div className="job-grid">{visible.map((item) => {
        const applied = applications.some((application) => application.jobId === item.id);
        const isSaved = savedIds.includes(item.id);
        return <article className="card job-card" key={item.id}>
          <div className="job-header"><span className={`company-logo ${item.color}`}>{item.logo || initials(item.company)}</span><div className="job-header-main"><Link to={`/app/${isInternship ? 'internships' : 'jobs'}/${item.id}`} state={{ fromOpportunityList: true }}><h3>{item.title}</h3></Link><span className="job-company">{item.company} · {item.category}</span></div><button className={`icon-button${isSaved ? ' saved' : ''}`} aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`} aria-pressed={isSaved} onClick={() => toast(toggleSaved(item.id) ? 'Opportunity saved.' : 'Opportunity removed from saved.', 'success')}><Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} /></button></div>
          <div className="job-meta"><span><MapPin size={13} />{item.location}</span><span><BriefcaseBusiness size={13} />{item.type}</span><span><Clock3 size={13} />{item.posted}</span></div>
          <p className="job-description">{item.description}</p><div className="skill-list">{item.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div>
          <div className="job-footer"><span className="salary">{item.salary}</span><div className="job-buttons"><Link className="button button-secondary button-small" to={`/app/${isInternship ? 'internships' : 'jobs'}/${item.id}`} state={{ fromOpportunityList: true }}>Details</Link><Button size="small" variant={applied ? 'secondary' : 'primary'} disabled={applied} onClick={() => doApply(item)}>{applied ? <><Check size={12} /> Applied</> : 'Apply now'}</Button></div></div>
        </article>;
      })}</div> : <div className="card"><EmptyState title="No opportunities found" description="Try adjusting your search or clearing one of the filters." action={<Button variant="secondary" size="small" onClick={clearFilters}>Clear filters</Button>} /></div>}
      {filtered.length > pageSize && <nav className="pagination" aria-label="Opportunity pages"><button className="page-number" aria-label="Previous page" disabled={page === 1} onClick={() => setPage((value) => value - 1)}>‹</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button key={number} className={`page-number${number === page ? ' active' : ''}`} aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button>)}<button className="page-number" aria-label="Next page" disabled={page === pageCount} onClick={() => setPage((value) => value + 1)}>›</button></nav>}
    </div>
  );
}

export function OpportunityDetailPage({ type = 'Job' }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { jobs, internships, applications, savedIds, toggleSaved, apply } = useDemo();
  const { toast } = useToast();
  const isInternship = type === 'Internship';
  const item = (isInternship ? internships : jobs).find((posting) => posting.id === id);
  const applied = applications.some((application) => application.jobId === id);
  const saved = savedIds.includes(id);
  if (!item) return <div className="page-content"><EmptyState title="Opportunity not found" description="This role may have been removed or is no longer available." action={<Button onClick={() => navigate(`/app/${isInternship ? 'internships' : 'jobs'}`)}>Back to opportunities</Button>} /></div>;

  return <div className="page-content">
    <button className="text-link back-link" onClick={() => location.state?.fromOpportunityList ? navigate(-1) : navigate(`/app/${isInternship ? 'internships' : 'jobs'}`)}><ArrowLeft size={14} /> Back to {isInternship ? 'internships' : 'jobs'}</button>
    <div className="detail-layout" style={{ marginTop: 18 }}>
      <section className="card detail-content">
        <div className="job-header"><span className={`company-logo ${item.color}`}>{item.logo}</span><div className="job-header-main"><span className="eyebrow">{item.category}</span><h2 className="detail-title">{item.title}</h2><span className="job-company">{item.company}</span></div><button className={`icon-button${saved ? ' saved' : ''}`} aria-label={saved ? 'Remove from saved' : 'Save opportunity'} onClick={() => toast(toggleSaved(id) ? 'Opportunity saved.' : 'Opportunity removed from saved.')}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /></button></div>
        <div className="job-meta"><span><MapPin size={14} />{item.location}</span><span><BriefcaseBusiness size={14} />{item.type}</span><span><Clock3 size={14} />Posted {item.posted}</span></div>
        <h2>About the opportunity</h2><p>{item.description} You’ll collaborate with a thoughtful team, learn from people who care about their craft, and make a real contribution from day one.</p>
        <h2>What you’ll bring</h2><p>We’re looking for curious, kind, and motivated people who enjoy learning by doing. You don’t need to check every box—bring your perspective and a willingness to grow.</p>
        <div className="skill-list">{item.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div>
        <h2>About {item.company}</h2><p>{item.company} is a team of people working together to build products that make work better. We value thoughtful collaboration, inclusive teams, and continuous learning.</p>
      </section>
      <aside className="card detail-aside"><span className="eyebrow">Opportunity overview</span><h3 style={{ marginTop: 9 }}>{item.salary}</h3><div className="detail-fact"><span>Work arrangement</span><strong>{item.location}</strong></div><div className="detail-fact"><span>Role type</span><strong>{item.type}</strong></div><div className="detail-fact"><span>Category</span><strong>{item.category}</strong></div><Button className="button-full" disabled={applied} onClick={() => { const result = apply(item, type); toast(result.applied ? `Application sent to ${item.company}.` : 'You already applied to this role.', result.applied ? 'success' : 'info'); }}>{applied ? <><Check size={14} /> Application sent</> : 'Apply for this role'}</Button><Button className="button-full" variant="secondary" onClick={() => toast(toggleSaved(id) ? 'Saved to your opportunities.' : 'Removed from saved opportunities.')}>{saved ? 'Remove from saved' : 'Save for later'}</Button><p className="demo-hint">Your application is stored locally in this demo.</p></aside>
    </div>
  </div>;
}

export function ApplicationsPage() {
  const { applications } = useDemo();
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const statuses = ['All', 'Applied', 'In review', 'Interview', 'Shortlisted', 'Rejected'];
  const filtered = filter === 'All' ? applications : applications.filter((item) => item.status === filter);
  return <div className="page-content">
    <PageHeader eyebrow="Keep your momentum" title="Your applications." description="Every next step, all in one place." action={<span className="role-badge">{applications.length} total</span>} />
    <div className="tabs" role="tablist" aria-label="Filter applications">{statuses.map((status) => <button role="tab" aria-selected={filter === status} className={`tab-button${filter === status ? ' active' : ''}`} key={status} onClick={() => setFilter(status)}>{status}{status === 'All' ? ` (${applications.length})` : ''}</button>)}</div>
    <div className="card table-card"><div className="table-wrap">{filtered.length ? <table className="data-table"><thead><tr><th>Opportunity</th><th>Type</th><th>Date applied</th><th>Last update</th><th>Status</th><th /></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><strong>{item.title}</strong><small>{item.company}</small></td><td>{item.type}</td><td>{formatDate(item.appliedAt)}</td><td>{formatDate(item.updatedAt, { month: 'short', day: 'numeric' })}</td><td><StatusBadge status={item.status} /></td><td><Button variant="ghost" size="small" onClick={() => setSelected(item)}>View details</Button></td></tr>)}</tbody></table> : <EmptyState title="Nothing in this view yet" description={filter === 'All' ? 'Explore opportunities and submit your first application.' : `No applications with the “${filter}” status.`} action={filter === 'All' && <Link className="button button-primary button-small" to="/app/jobs">Explore jobs</Link>} />}</div></div>
    {selected && <Modal title={selected.title} description={`${selected.company} · ${selected.type}`} onClose={() => setSelected(null)} width="480px"><div className="application-detail"><div className="detail-fact"><span>Application status</span><StatusBadge status={selected.status} /></div><div className="detail-fact"><span>Applied on</span><strong>{formatDate(selected.appliedAt)}</strong></div><div className="detail-fact"><span>Last updated</span><strong>{formatDate(selected.updatedAt)}</strong></div><div className="application-note"><strong>Latest update</strong><p>{selected.note}</p></div><h3>Application journey</h3><div className="timeline"><div className="timeline-item"><span className="timeline-dot" /><div><strong>Application submitted</strong><small>{formatDate(selected.appliedAt)}</small></div></div><div className="timeline-item"><span className={`timeline-dot${selected.status === 'Applied' ? ' inactive' : ''}`} /><div><strong>{selected.status === 'Rejected' ? 'Application closed' : selected.status === 'Interview' ? 'Interview invitation' : selected.status === 'Shortlisted' ? 'Shortlisted by the team' : 'In review'}</strong><small>{formatDate(selected.updatedAt)}</small></div></div></div></div></Modal>}
  </div>;
}

export function SavedOpportunitiesPage() {
  const { jobs, internships, savedIds, toggleSaved } = useDemo();
  const { toast } = useToast();
  const saved = [...jobs.map((item) => ({ ...item, opportunityType: 'Job' })), ...internships.map((item) => ({ ...item, opportunityType: 'Internship' }))]
    .filter((item) => savedIds.includes(item.id));
  return <div className="page-content">
    <PageHeader eyebrow="Keep the good ones close" title="Saved opportunities." description="Your bookmarked roles are waiting here whenever you’re ready." action={<span className="role-badge">{saved.length} saved</span>} />
    {saved.length ? <div className="job-grid">{saved.map((item) => <article className="card job-card" key={item.id}>
      <div className="job-header"><span className={`company-logo ${item.color}`}>{item.logo}</span><div className="job-header-main"><Link to={`/app/${item.opportunityType === 'Job' ? 'jobs' : 'internships'}/${item.id}`}><h3>{item.title}</h3></Link><span className="job-company">{item.company} · {item.opportunityType}</span></div><button className="icon-button saved" aria-label={`Remove ${item.title} from saved`} onClick={() => { toggleSaved(item.id); toast('Removed from saved opportunities.'); }}><Bookmark size={16} fill="currentColor" /></button></div>
      <div className="job-meta"><span><MapPin size={13} />{item.location}</span><span><BriefcaseBusiness size={13} />{item.type}</span></div>
      <p className="job-description">{item.description}</p><div className="job-footer"><span className="salary">{item.salary}</span><Link className="button button-secondary button-small" to={`/app/${item.opportunityType === 'Job' ? 'jobs' : 'internships'}/${item.id}`}>View opportunity <ArrowRight size={12} /></Link></div>
    </article>)}</div> : <div className="card"><EmptyState title="Your saved list is ready" description="Bookmark an opportunity and it’ll be waiting for you here." action={<Link className="button button-primary button-small" to="/app/jobs">Explore jobs</Link>} /></div>}
  </div>;
}

export function ProfilePage() {
  const { profile, updateProfile } = useDemo();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [resumeName, setResumeName] = useState(profile.resumeName || '');
  const [validationError, setValidationError] = useState('');
  const fileRef = useRef(null);
  const completion = completionFor(profile);
  const openEditor = () => {
    setValidationError('');
    setEditing(true);
  };
  const save = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = Object.fromEntries([...data.entries()].map(([key, value]) => [key, String(value).trim()]));
    if (next.name.length < 2) {
      setValidationError('Please enter your full name.');
      document.getElementById('profile-name')?.focus();
      return;
    }
    next.skills = String(next.skills || '').split(',').map((skill) => skill.trim()).filter(Boolean);
    next.resumeName = resumeName;
    setValidationError('');
    updateProfile(next);
    setEditing(false);
    toast('Your profile has been updated.');
  };
  const pickResume = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast('Please choose a file smaller than 5 MB.', 'error');
      event.target.value = '';
      return;
    }
    if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
      toast('Upload a PDF or Word document.', 'error');
      event.target.value = '';
      return;
    }
    setResumeName(file.name);
    updateProfile({ resumeName: file.name });
    toast('Resume added to your demo profile.');
  };
  return <div className="page-content">
    <PageHeader eyebrow="Show them what makes you, you" title="Your profile." description="A thoughtful profile helps the right opportunities find you." action={<Button onClick={openEditor}>Edit profile</Button>} />
    <div className="profile-layout">
      <aside className="card profile-summary"><Avatar name={profile.name} /><h3>{profile.name}</h3><p>{profile.major} · Class of {profile.graduation}</p><span className="profile-school"><span><Users size={13} /></span> {profile.school}</span><div className="profile-meter"><div><strong>Profile strength</strong><strong>{completion}%</strong></div><div className="meter-track"><div className="meter-fill" style={{ width: `${completion}%` }} /></div><p className="muted small">A complete profile can help you stand out.</p></div><Button variant="secondary" className="button-full" onClick={openEditor}>Edit details</Button></aside>
      <div>
        <section className="card profile-section"><div className="section-title"><h3>About me</h3><button className="text-link" onClick={openEditor}>Edit</button></div><p className="profile-bio">{profile.bio || 'Add a short introduction to help recruiters get to know you.'}</p><div className="profile-info-grid"><div><span>Email</span><strong>{profile.email}</strong></div><div><span>School</span><strong>{profile.school}</strong></div><div><span>Field of study</span><strong>{profile.major}</strong></div><div><span>Graduation year</span><strong>{profile.graduation}</strong></div></div></section>
        <section className="card profile-section"><div className="section-title"><h3>Skills</h3><button className="text-link" onClick={openEditor}>Edit</button></div><div className="skill-list">{profile.skills?.length ? profile.skills.map((skill) => <span className="skill-chip profile-skill" key={skill}>{skill}</span>) : <span className="muted small">Add skills to show what you bring.</span>}</div></section>
        <section className="card profile-section"><div className="section-title"><h3>Projects & certifications</h3><button className="text-link" onClick={openEditor}>Edit</button></div><div className="profile-info-grid"><div><span>Projects</span><strong>{profile.projects || 'Add a project'}</strong></div><div><span>Certifications</span><strong>{profile.certifications || 'Add a certification'}</strong></div></div></section>
        <section className="card profile-section"><h3>Resume</h3><input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="visually-hidden" onChange={pickResume} aria-label="Upload resume" /><div className="resume-box"><span className="activity-icon"><FileText size={17} /></span><div className="resume-copy"><strong>{resumeName || 'Add your resume'}</strong><small>{resumeName ? 'Saved in this browser demo only.' : 'PDF or Word · up to 5 MB'}</small></div><Button variant="secondary" size="small" onClick={() => fileRef.current?.click()}><Upload size={13} /> {resumeName ? 'Replace' : 'Upload'}</Button></div><p className="demo-hint">Your resume is not uploaded to a server. Only its filename is saved in this browser.</p></section>
      </div>
    </div>
    {editing && <Modal title="Edit your profile" description="A few details can make a big difference." onClose={() => setEditing(false)} width="620px"><form id="profile-form" onSubmit={save}>
      <div className="form-grid"><div className="form-group"><label className="form-label" htmlFor="profile-name">Full name</label><input id="profile-name" className="field" name="name" defaultValue={profile.name} required aria-invalid={Boolean(validationError)} aria-describedby={validationError ? 'profile-name-error' : undefined} /></div><div className="form-group"><label className="form-label" htmlFor="profile-email">Email</label><input className="field" id="profile-email" name="email" type="email" defaultValue={profile.email} required /></div></div>
      {validationError && <p className="field-error" id="profile-name-error" role="alert">{validationError}</p>}
      <div className="form-grid"><div className="form-group"><label className="form-label" htmlFor="profile-school">School</label><input id="profile-school" className="field" name="school" defaultValue={profile.school} /></div><div className="form-group"><label className="form-label" htmlFor="profile-major">Field of study</label><input id="profile-major" className="field" name="major" defaultValue={profile.major} /></div></div>
      <div className="form-grid"><div className="form-group"><label className="form-label" htmlFor="profile-grad">Graduation year</label><input id="profile-grad" className="field" name="graduation" defaultValue={profile.graduation} /></div><div className="form-group"><label className="form-label" htmlFor="profile-skills">Skills</label><input id="profile-skills" className="field" name="skills" defaultValue={profile.skills?.join(', ')} placeholder="React, Research, Figma" /></div></div>
      <div className="form-group"><label className="form-label" htmlFor="profile-bio">Short introduction</label><textarea id="profile-bio" className="field" name="bio" defaultValue={profile.bio} maxLength={400} /></div>
      <div className="form-grid"><div className="form-group"><label className="form-label" htmlFor="profile-projects">Projects</label><textarea id="profile-projects" className="field" name="projects" defaultValue={profile.projects} /></div><div className="form-group"><label className="form-label" htmlFor="profile-certs">Certifications</label><textarea id="profile-certs" className="field" name="certifications" defaultValue={profile.certifications} /></div></div>
    </form><div className="modal-actions"><Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button><Button type="submit" form="profile-form">Save changes</Button></div></Modal>}
  </div>;
}

export function NotificationsPage() {
  const { notifications, markNotificationsRead } = useDemo();
  const { toast } = useToast();
  return <div className="page-content"><PageHeader eyebrow="Stay in the loop" title="Notifications." description="Updates and reminders to help you keep things moving." action={notifications.some((item) => item.unread) && <Button variant="secondary" onClick={() => { markNotificationsRead(); toast('All notifications marked as read.'); }}>Mark all as read</Button>} />
    <section className="card card-pad"><div className="notification-list">{notifications.map((item) => <article className={`notification-row full-notification${item.unread ? ' unread' : ''}`} key={item.id}><span className="activity-icon"><BellIcon /></span><div><p>{item.title}</p><small>{item.body}</small><time>{item.time}</time></div>{item.unread && <span className="unread-dot" aria-label="Unread" />}</article>)}</div>{!notifications.length && <EmptyState title="You’re all caught up" description="New updates will show up here." />}</section>
  </div>;
}

function BellIcon() { return <CalendarDays size={15} />; }
