import { useMemo, useState } from 'react';
import { ArrowDownUp, ArrowRight, BriefcaseBusiness, Check, ChevronDown, CirclePlus, Download, Eye, Filter, MapPin, Pencil, Search, Trash2, Users, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useDemo } from '../context/DemoContext';
import { useToast } from '../context/ToastContext';
import { Avatar, Button, ConfirmDialog, EmptyState, Modal, PageHeader, SectionTitle, StatusBadge } from '../components/UI';

const recruiterTrend = [
  { month: 'Sep', applications: 18 }, { month: 'Oct', applications: 27 },
  { month: 'Nov', applications: 34 }, { month: 'Dec', applications: 29 },
  { month: 'Jan', applications: 48 }, { month: 'Feb', applications: 57 },
];

export function RecruiterDashboard() {
  const { jobs, internships, applicants } = useDemo();
  const total = jobs.length + internships.length;
  const shortlisted = applicants.filter((candidate) => candidate.status === 'Shortlisted').length;
  return <div className="page-content">
    <section className="card welcome-banner recruiter-welcome"><span className="eyebrow" style={{ color: '#e5e2ff' }}>Recruiter workspace</span><h2>Find your next great teammate.</h2><p>Your hiring journey is moving. Here’s the latest from your workspace.</p><Link className="button" to="/app/postings"><BriefcaseBusiness size={14} /> Manage postings</Link></section>
    <div className="stats-grid">
      <Metric icon={BriefcaseBusiness} label="Active postings" value={total} change="+2 this month" />
      <Metric icon={Users} label="New applicants" value={applicants.length} change="Across all roles" />
      <Metric icon={Check} label="Shortlisted" value={shortlisted} change="Ready for review" />
      <Metric icon={Eye} label="Profile views" value="248" change="+18% this week" />
    </div>
    <div className="dashboard-grid">
      <section className="card card-pad"><SectionTitle title="Applicant interest" subtitle="Applications received across active roles" /><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={recruiterTrend} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}><defs><linearGradient id="recruiterFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#776cf0" stopOpacity={.23} /><stop offset="100%" stopColor="#776cf0" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 9 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 9 }} /><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--text)', fontSize: 10 }} /><Area type="monotone" dataKey="applications" stroke="#6b60e9" strokeWidth={2.5} fill="url(#recruiterFill)" /></AreaChart></ResponsiveContainer></div></section>
      <section className="card card-pad"><SectionTitle title="Recent applicants" subtitle="People ready to meet your team" action={<Link className="text-link" to="/app/applicants">View all <ArrowRight size={13} /></Link>} /><div className="candidate-list">{applicants.slice(0, 4).map((person) => <div className="candidate-row" key={person.id}><Avatar name={person.name} /><span className="candidate-copy"><strong>{person.name}</strong><small>{person.appliedTo} · {person.major}</small></span><StatusBadge status={person.status} /></div>)}</div></section>
    </div>
    <section className="card card-pad" style={{ marginTop: 18 }}><SectionTitle title="Your active postings" subtitle="Keep your opportunities up to date" action={<Link className="text-link" to="/app/postings">View all postings <ArrowRight size={13} /></Link>} /><div className="mini-opportunity-list">{[...jobs.slice(0, 2), ...internships.slice(0, 1)].map((item) => <div className="mini-opportunity recruiter-posting-row" key={item.id}><span className={`company-logo ${item.color}`}>{item.logo}</span><span className="mini-opportunity-copy"><strong>{item.title}</strong><small>{item.company} · {item.location}</small></span><span className="role-badge">Active</span></div>)}</div></section>
  </div>;
}

function Metric({ icon: Icon, label, value, change }) {
  return <article className="card stat-card"><div className="stat-top"><span className="stat-icon"><Icon size={17} /></span><span className="stat-change">{change}</span></div><strong className="stat-value">{value}</strong><span className="stat-label">{label}</span></article>;
}

export function PostingsPage() {
  const { jobs, internships, savePosting, deletePosting } = useDemo();
  const { toast } = useToast();
  const [type, setType] = useState('Job');
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [validationError, setValidationError] = useState('');
  const current = type === 'Job' ? jobs : internships;
  const filtered = current.filter((item) => `${item.title} ${item.company} ${item.category}`.toLowerCase().includes(query.toLowerCase()));
  const edit = (item) => {
    setValidationError('');
    setEditor(item ? { ...item, skills: item.skills.join(', ') } : { title: '', company: '', category: '', type: type === 'Job' ? 'Full-time' : 'Internship', location: '', salary: '', description: '', skills: '', color: 'violet', logo: '' });
  };
  const save = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const posting = Object.fromEntries(data.entries());
    posting.skills = String(posting.skills).split(',').map((skill) => skill.trim()).filter(Boolean);
    const requiredFields = ['title', 'company', 'location', 'salary', 'description'];
    const missingField = requiredFields.find((field) => !String(posting[field] || '').trim()) || (!posting.skills.length ? 'skills' : null);
    if (missingField) {
      setValidationError('Enter non-blank values for all required fields and at least one skill.');
      event.currentTarget.elements.namedItem(missingField).focus();
      return;
    }
    requiredFields.forEach((field) => { posting[field] = String(posting[field]).trim(); });
    setValidationError('');
    if (editor.id) posting.id = editor.id;
    if (!posting.logo) posting.logo = posting.company.charAt(0).toUpperCase();
    savePosting(posting, type);
    setEditor(null);
    toast(editor.id ? 'Posting updated.' : 'Your new posting is live in this demo.');
  };
  const confirmDelete = () => {
    deletePosting(deleteTarget.id, type);
    setDeleteTarget(null);
    toast('Posting deleted from this demo workspace.');
  };
  return <div className="page-content">
    <PageHeader eyebrow="Your opportunities" title="Manage postings." description="Create, update, and keep track of the roles you’re sharing." action={<Button onClick={() => edit(null)}><CirclePlus size={15} /> Create posting</Button>} />
    <div className="toolbar">
      <div className="tabs" role="tablist" aria-label="Posting type"><button className={`tab-button${type === 'Job' ? ' active' : ''}`} role="tab" aria-selected={type === 'Job'} onClick={() => setType('Job')}>Jobs ({jobs.length})</button><button className={`tab-button${type === 'Internship' ? ' active' : ''}`} role="tab" aria-selected={type === 'Internship'} onClick={() => setType('Internship')}>Internships ({internships.length})</button></div>
      <div className="search-field"><Search size={15} /><input className="field" placeholder="Search postings..." value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search postings" /></div>
    </div>
    <section className="card"><div className="table-wrap">{filtered.length ? <table className="data-table"><thead><tr><th>Position</th><th>Location</th><th>Applicants</th><th>Posted</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map((item, index) => <tr key={item.id}><td><div className="table-person"><span className={`company-logo mini-logo ${item.color}`}>{item.logo}</span><span><strong>{item.title}</strong><small>{item.company} · {item.category}</small></span></div></td><td>{item.location}</td><td>{[18, 12, 9, 7, 5][index % 5]}</td><td>{item.posted}</td><td><span className="status-pill status-shortlisted">Active</span></td><td><div className="table-actions"><button className="icon-button" aria-label={`Edit ${item.title}`} onClick={() => edit(item)}><Pencil size={14} /></button><button className="icon-button delete-action" aria-label={`Delete ${item.title}`} onClick={() => setDeleteTarget(item)}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table> : <EmptyState title="No postings match" description="Try a different search, or create a new opportunity." action={<Button onClick={() => edit(null)}>Create posting</Button>} />}</div></section>
    {editor && <Modal title={editor.id ? 'Edit posting' : 'Create a posting'} description="Share the details candidates need to picture themselves here." onClose={() => setEditor(null)} width="650px"><form id="posting-form" onSubmit={save}>
      <div className="form-grid"><div className="form-group"><label className="form-label" htmlFor="posting-title">Role title</label><input id="posting-title" className="field" name="title" defaultValue={editor.title} required placeholder="e.g. Product Designer" /></div><div className="form-group"><label className="form-label" htmlFor="posting-company">Company</label><input id="posting-company" className="field" name="company" defaultValue={editor.company} required placeholder="Your company" /></div></div>
      <div className="form-grid"><div className="form-group"><label className="form-label" htmlFor="posting-category">Category</label><select className="field" id="posting-category" name="category" defaultValue={editor.category || 'Engineering'}>{['Engineering', 'Design', 'Product', 'Marketing', 'Data', 'Business', 'Other'].map((value) => <option key={value}>{value}</option>)}</select></div><div className="form-group"><label className="form-label" htmlFor="posting-type">Employment type</label><select className="field" id="posting-type" name="type" defaultValue={editor.type}>{['Full-time', 'Part-time', 'Contract', 'Internship'].map((value) => <option key={value}>{value}</option>)}</select></div></div>
      <div className="form-grid"><div className="form-group"><label className="form-label" htmlFor="posting-location">Location</label><input className="field" id="posting-location" name="location" defaultValue={editor.location} required placeholder="Remote or city" /></div><div className="form-group"><label className="form-label" htmlFor="posting-salary">Salary / stipend</label><input className="field" id="posting-salary" name="salary" defaultValue={editor.salary} required placeholder="$80k – $100k" /></div></div>
      <div className="form-group"><label className="form-label" htmlFor="posting-description">Description</label><textarea className="field" id="posting-description" name="description" defaultValue={editor.description} required maxLength={700} placeholder="What makes this opportunity exciting?" /></div>
      <div className="form-group"><label className="form-label" htmlFor="posting-skills">Skills (separate with commas)</label><input className="field" id="posting-skills" name="skills" defaultValue={editor.skills} required placeholder="React, Communication, Research" /></div>
      {validationError && <p className="field-error" role="alert">{validationError}</p>}
      <input type="hidden" name="color" value={editor.color} /><input type="hidden" name="logo" value={editor.logo} />
    </form><div className="modal-actions"><Button variant="secondary" onClick={() => setEditor(null)}>Cancel</Button><Button type="submit" form="posting-form">{editor.id ? 'Save changes' : 'Publish posting'}</Button></div></Modal>}
    {deleteTarget && <ConfirmDialog title="Delete this posting?" description={`“${deleteTarget.title}” will be removed from this demo workspace.`} confirmLabel="Delete posting" danger onCancel={() => setDeleteTarget(null)} onConfirm={confirmDelete} />}
  </div>;
}

export function ApplicantsPage() {
  const { applicants, updateApplicantStatus, jobs, internships } = useDemo();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All statuses');
  const [selected, setSelected] = useState(null);
  const [sort, setSort] = useState('Newest first');
  const filtered = useMemo(() => {
    let rows = applicants.filter((person) => `${person.name} ${person.email} ${person.major} ${person.appliedTo} ${person.skills.join(' ')}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All statuses' || person.status === filter));
    if (sort === 'Name A–Z') rows = [...rows].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'Newest first') {
      const appliedTimestamp = (person) => {
        const timestamp = Date.parse(person.appliedAt || '');
        return Number.isFinite(timestamp) ? timestamp : Number.POSITIVE_INFINITY;
      };
      rows = [...rows].sort((a, b) => appliedTimestamp(b) - appliedTimestamp(a));
    }
    return rows;
  }, [applicants, filter, query, sort]);
  const setStatus = (person, status) => {
    updateApplicantStatus(person.id, status);
    toast(`${person.name} marked ${status.toLowerCase()}.`);
    setSelected((current) => current?.id === person.id ? { ...current, status } : current);
  };
  return <div className="page-content">
    <PageHeader eyebrow="People behind the applications" title="Meet your applicants." description="Find the right people and make your next connection." action={<span className="role-badge">{applicants.length} candidates</span>} />
    <div className="toolbar"><div className="search-field"><Search size={15} /><input className="field" placeholder="Search name, skill, or role..." value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search applicants" /></div><select className="field" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter by applicant status">{['All statuses', 'Applied', 'In review', 'Interview', 'Shortlisted', 'Rejected'].map((value) => <option key={value}>{value}</option>)}</select><select className="field" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort applicants"><option>Newest first</option><option>Name A–Z</option></select></div>
    <section className="card"><div className="table-wrap">{filtered.length ? <table className="data-table"><thead><tr><th>Applicant</th><th>Education</th><th>Applied for</th><th>Skills</th><th>Status</th><th /></tr></thead><tbody>{filtered.map((person) => <tr key={person.id}><td><div className="table-person"><Avatar name={person.name} /><span><strong>{person.name}</strong><small>{person.email}</small></span></div></td><td>{person.school}<small>{person.major} · Class of {person.year}</small></td><td>{person.appliedTo}</td><td>{person.skills.slice(0, 2).join(', ')}</td><td><StatusBadge status={person.status} /></td><td><Button variant="secondary" size="small" onClick={() => setSelected(person)}>View profile</Button></td></tr>)}</tbody></table> : <EmptyState title="No applicants found" description="Try changing your search or status filter." />}</div></section>
    {selected && <Modal title={selected.name} description={`${selected.major} · Class of ${selected.year}`} onClose={() => setSelected(null)} width="510px"><div className="applicant-profile"><div className="applicant-profile-head"><Avatar name={selected.name} size="lg" /><div><strong>{selected.name}</strong><small>{selected.school}</small><small>{selected.email}</small></div><StatusBadge status={selected.status} /></div><div className="detail-fact"><span>Applied for</span><strong>{selected.appliedTo}</strong></div><h3>Skills</h3><div className="skill-list">{selected.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div><h3>About</h3><p className="muted small">A thoughtful and motivated {selected.major.toLowerCase()} student interested in making a meaningful contribution and learning from a collaborative team.</p><h3>Recruiter actions</h3><div className="applicant-actions"><Button variant="secondary" onClick={() => setStatus(selected, 'Shortlisted')}><Check size={14} /> Shortlist</Button><Button variant="primary" onClick={() => setStatus(selected, 'Interview')}>Move to interview</Button><Button variant="danger" onClick={() => setStatus(selected, 'Rejected')}><X size={14} /> Reject</Button></div></div></Modal>}
  </div>;
}
