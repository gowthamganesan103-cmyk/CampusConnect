import { useMemo, useState } from 'react';
import { Activity, ArrowRight, BriefcaseBusiness, Building2, CircleCheck, Download, Search, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useDemo } from '../context/DemoContext';
import { useToast } from '../context/ToastContext';
import { Avatar, Button, ConfirmDialog, EmptyState, PageHeader, SectionTitle, StatusBadge } from '../components/UI';
import { formatDate } from '../utils/storage';

const adminTrend = [
  { month: 'Sep', students: 80, recruiters: 17 }, { month: 'Oct', students: 108, recruiters: 22 },
  { month: 'Nov', students: 94, recruiters: 26 }, { month: 'Dec', students: 125, recruiters: 31 },
  { month: 'Jan', students: 158, recruiters: 39 }, { month: 'Feb', students: 183, recruiters: 45 },
];
const applicationMix = [{ name: 'In review', value: 42, color: '#7268ed' }, { name: 'Shortlisted', value: 28, color: '#20a47a' }, { name: 'Applied', value: 22, color: '#f0b541' }, { name: 'Closed', value: 8, color: '#e77b88' }];

export function AdminDashboard() {
  const { directory, jobs, internships, applications } = useDemo();
  return <div className="page-content">
    <section className="card welcome-banner admin-welcome"><span className="eyebrow" style={{ color: '#e5e2ff' }}>CampusConnect administration</span><h2>A healthier hiring community starts here.</h2><p>Keep an eye on the people, opportunities, and connections across your campus.</p><Link className="button" to="/app/management"><Users size={14} /> Manage directory</Link></section>
    <div className="stats-grid">
      <AdminMetric icon={Users} label="Community members" value={directory.length} />
      <AdminMetric icon={Building2} label="Recruiting partners" value={directory.filter((person) => person.role === 'Recruiter').length} />
      <AdminMetric icon={BriefcaseBusiness} label="Live opportunities" value={jobs.length + internships.length} />
      <AdminMetric icon={Activity} label="Applications" value={applications.length} />
    </div>
    <div className="dashboard-grid">
      <section className="card card-pad"><SectionTitle title="Community growth" subtitle="New student and recruiter accounts" /><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={adminTrend} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}><CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 9 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 9 }} /><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--text)', fontSize: 10 }} /><Bar dataKey="students" name="Students" fill="#6b60e9" radius={[4, 4, 0, 0]} /><Bar dataKey="recruiters" name="Recruiters" fill="#39b991" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
      <section className="card card-pad"><SectionTitle title="Application outcomes" subtitle="Across all opportunities" /><div className="chart-wrap compact"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={applicationMix} dataKey="value" nameKey="name" innerRadius={56} outerRadius={80} paddingAngle={4}>{applicationMix.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--text)', fontSize: 10 }} /></PieChart></ResponsiveContainer></div><div className="chart-legend">{applicationMix.map((item) => <span key={item.name}><i style={{ background: item.color }} />{item.name}<strong>{item.value}%</strong></span>)}</div></section>
    </div>
    <section className="card card-pad" style={{ marginTop: 18 }}><SectionTitle title="Needs your attention" subtitle="A few things to review in your community" action={<Link className="text-link" to="/app/management">Open management <ArrowRight size={13} /></Link>} /><div className="attention-grid"><div className="attention-item"><span className="attention-icon amber"><CircleCheck size={16} /></span><span><strong>{directory.filter((person) => person.status === 'Pending').length} accounts need review</strong><small>Check new account registrations.</small></span></div><div className="attention-item"><span className="attention-icon violet"><BriefcaseBusiness size={16} /></span><span><strong>{jobs.length + internships.length} opportunities listed</strong><small>Keep listings relevant and current.</small></span></div></div></section>
  </div>;
}

function AdminMetric({ icon: Icon, label, value }) {
  return <article className="card stat-card"><div className="stat-top"><span className="stat-icon"><Icon size={17} /></span><span className="stat-change">Updated now</span></div><strong className="stat-value">{value}</strong><span className="stat-label">{label}</span></article>;
}

export function AnalyticsPage() {
  const { directory, jobs, internships, applications } = useDemo();
  const { toast } = useToast();
  const download = () => {
    const rows = [['Metric', 'Value'], ['Students', directory.filter((person) => person.role === 'Student').length], ['Recruiters', directory.filter((person) => person.role === 'Recruiter').length], ['Jobs', jobs.length], ['Internships', internships.length], ['Applications', applications.length]];
    const csv = rows.map((row) => row.join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campusconnect-demo-analytics.csv';
    link.click();
    URL.revokeObjectURL(url);
    toast('Analytics CSV downloaded.');
  };
  return <div className="page-content">
    <PageHeader eyebrow="The bigger picture" title="Community analytics." description="A snapshot of activity across your CampusConnect demo." action={<Button variant="secondary" onClick={download}><Download size={14} /> Export CSV</Button>} />
    <div className="stats-grid"><AdminMetric icon={Users} label="Students" value={directory.filter((person) => person.role === 'Student').length} /><AdminMetric icon={Building2} label="Recruiters" value={directory.filter((person) => person.role === 'Recruiter').length} /><AdminMetric icon={BriefcaseBusiness} label="Opportunities" value={jobs.length + internships.length} /><AdminMetric icon={Activity} label="Applications" value={applications.length} /></div>
    <div className="dashboard-grid"><section className="card card-pad"><SectionTitle title="Community growth" subtitle="Illustrative six-month activity trend" /><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={adminTrend} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}><CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 9 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 9 }} /><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--text)', fontSize: 10 }} /><Bar dataKey="students" name="Students" fill="#6b60e9" radius={[4, 4, 0, 0]} /><Bar dataKey="recruiters" name="Recruiters" fill="#39b991" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></section><section className="card card-pad"><SectionTitle title="Application outcomes" subtitle="Demo distribution" /><div className="chart-wrap compact"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={applicationMix} dataKey="value" nameKey="name" innerRadius={56} outerRadius={80} paddingAngle={4}>{applicationMix.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--text)', fontSize: 10 }} /></PieChart></ResponsiveContainer></div><div className="chart-legend">{applicationMix.map((item) => <span key={item.name}><i style={{ background: item.color }} />{item.name}<strong>{item.value}%</strong></span>)}</div></section></div>
    <p className="analytics-disclaimer">Growth trend and outcome distributions are illustrative demo data. The summary metrics above reflect your local demo state.</p>
  </div>;
}

export function AdminManagementPage() {
  const { directory, updateDirectoryStatus, jobs, internships, deletePosting, applications, updateApplication } = useDemo();
  const { toast } = useToast();
  const [tab, setTab] = useState('Students');
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const people = directory.filter((person) => person.role === (tab === 'Recruiters' ? 'Recruiter' : 'Student'));
  const filteredPeople = people.filter((person) => `${person.name} ${person.email} ${person.school}`.toLowerCase().includes(query.toLowerCase()));
  const filteredPostings = (tab === 'Internships' ? internships : jobs).filter((item) => `${item.title} ${item.company} ${item.category}`.toLowerCase().includes(query.toLowerCase()));
  const filteredApplications = applications.filter((item) => `${item.title} ${item.company} ${item.status}`.toLowerCase().includes(query.toLowerCase()));
  const tabs = ['Students', 'Recruiters', 'Jobs', 'Internships', 'Applications'];
  const togglePersonStatus = (person) => {
    const status = person.status === 'Active' ? 'Pending' : 'Active';
    updateDirectoryStatus(person.id, status);
    toast(`${person.name} marked ${status.toLowerCase()}.`);
  };
  const confirmDelete = () => {
    deletePosting(deleteTarget.id, deleteTarget.type);
    toast(`${deleteTarget.type} removed from the demo.`);
    setDeleteTarget(null);
  };
  return <div className="page-content">
    <PageHeader eyebrow="Keep things in good shape" title="People & listings." description="Review accounts, opportunities, and application activity." />
    <div className="tabs management-tabs" role="tablist" aria-label="Management sections">{tabs.map((value) => <button key={value} role="tab" aria-selected={tab === value} className={`tab-button${tab === value ? ' active' : ''}`} onClick={() => { setTab(value); setQuery(''); }}>{value}</button>)}</div>
    <div className="toolbar"><div className="search-field"><Search size={15} /><input className="field" placeholder={`Search ${tab.toLowerCase()}...`} value={query} onChange={(event) => setQuery(event.target.value)} aria-label={`Search ${tab}`} /></div><span className="role-badge">{tab === 'Students' || tab === 'Recruiters' ? filteredPeople.length : tab === 'Jobs' ? filteredPostings.length : tab === 'Internships' ? filteredPostings.length : filteredApplications.length} records</span></div>
    <section className="card"><div className="table-wrap">
      {['Students', 'Recruiters'].includes(tab) && (filteredPeople.length ? <table className="data-table"><thead><tr><th>Member</th><th>School / company</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filteredPeople.map((person) => <tr key={person.id}><td><div className="table-person"><Avatar name={person.name} /><span><strong>{person.name}</strong><small>{person.email}</small></span></div></td><td>{person.school}</td><td><span className="role-badge">{person.role}</span></td><td><StatusBadge status={person.status} /></td><td><Button variant="secondary" size="small" onClick={() => togglePersonStatus(person)}>{person.status === 'Active' ? 'Set pending' : 'Approve'}</Button></td></tr>)}</tbody></table> : <EmptyState title={`No ${tab.toLowerCase()} found`} description="Try another search." />)}
      {['Jobs', 'Internships'].includes(tab) && (filteredPostings.length ? <table className="data-table"><thead><tr><th>Opportunity</th><th>Company</th><th>Location</th><th>Type</th><th>Actions</th></tr></thead><tbody>{filteredPostings.map((item) => <tr key={item.id}><td><strong>{item.title}</strong><small>{item.category}</small></td><td>{item.company}</td><td>{item.location}</td><td>{item.type}</td><td><Button variant="danger" size="small" onClick={() => setDeleteTarget({ ...item, type: tab === 'Jobs' ? 'Job' : 'Internship' })}>Remove</Button></td></tr>)}</tbody></table> : <EmptyState title="No listings found" description="No records match this search." />)}
      {tab === 'Applications' && (filteredApplications.length ? <table className="data-table"><thead><tr><th>Opportunity</th><th>Applicant</th><th>Applied</th><th>Status</th><th>Update status</th></tr></thead><tbody>{filteredApplications.map((item) => <tr key={item.id}><td><strong>{item.title}</strong><small>{item.company}</small></td><td>Demo candidate</td><td>{formatDate(item.appliedAt, { month: 'numeric', day: 'numeric', year: 'numeric' })}</td><td><StatusBadge status={item.status} /></td><td><select className="field compact-select" value={item.status} onChange={(event) => { updateApplication(item.id, event.target.value); toast('Application status updated.'); }} aria-label={`Update status for ${item.title}`}>{['Applied', 'In review', 'Interview', 'Shortlisted', 'Rejected'].map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table> : <EmptyState title="No applications found" description="Applications will appear here as candidates apply." />)}
    </div></section>
    {deleteTarget && <ConfirmDialog title={`Remove this ${deleteTarget.type.toLowerCase()}?`} description={`“${deleteTarget.title}” will no longer appear in this demo.`} confirmLabel="Remove listing" danger onCancel={() => setDeleteTarget(null)} onConfirm={confirmDelete} />}
  </div>;
}
