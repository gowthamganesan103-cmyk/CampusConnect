import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, Bookmark, BriefcaseBusiness, ChartNoAxesCombined, ChevronDown, CircleHelp, FileCheck2, FileText,
  GraduationCap, LayoutDashboard, LogOut, Menu, Moon, Search, Settings, Shield, Sun, Users, X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import { useTheme } from '../context/ThemeContext';
import { Avatar, Button, Logo } from '../components/UI';

const studentLinks = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/jobs', label: 'Find jobs', icon: BriefcaseBusiness },
  { to: '/app/internships', label: 'Internships', icon: GraduationCap },
  { to: '/app/saved', label: 'Saved opportunities', icon: Bookmark },
  { to: '/app/applications', label: 'My applications', icon: FileCheck2, count: true },
  { to: '/app/profile', label: 'My profile', icon: Users },
];
const recruiterLinks = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/postings', label: 'Manage postings', icon: BriefcaseBusiness },
  { to: '/app/applicants', label: 'Applicants', icon: Users },
  { to: '/app/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
];
const adminLinks = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/management', label: 'People & listings', icon: Shield },
  { to: '/app/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
];

export function RequireRole({ allowed }) {
  const { user } = useDemo();
  const location = useLocation();
  const navigate = useNavigate();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (allowed && !allowed.includes(user.role)) return <Navigate to="/app" replace />;
  return <Outlet />;
}

export default function DashboardLayout() {
  const { user, profile, logout, applications, notifications } = useDemo();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const links = user.role === 'admin' ? adminLinks : user.role === 'recruiter' ? recruiterLinks : studentLinks;
  const pageName = location.pathname.endsWith('/jobs') ? 'Find jobs'
    : location.pathname.endsWith('/internships') ? 'Internships'
      : location.pathname.endsWith('/applications') ? 'My applications'
        : location.pathname.endsWith('/saved') ? 'Saved opportunities'
        : location.pathname.endsWith('/profile') ? 'My profile'
          : location.pathname.endsWith('/postings') ? 'Manage postings'
            : location.pathname.endsWith('/applicants') ? 'Applicants'
              : location.pathname.endsWith('/management') ? 'People & listings'
                : location.pathname.endsWith('/analytics') ? 'Analytics'
                  : location.pathname.endsWith('/notifications') ? 'Notifications'
                    : location.pathname.includes('/jobs/') || location.pathname.includes('/internships/') ? 'Opportunity details'
                      : 'Overview';

  return (
    <div className="app-shell app-layout">
      {sidebarOpen && <button className="menu-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <Logo />
        <div className="sidebar-label">Workspace</div>
        <nav className="nav-list" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon, count, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
              {count && applications.length > 0 && <span className="nav-count">{applications.length}</span>}
            </NavLink>
          ))}
          <NavLink to="/app/notifications" onClick={() => setSidebarOpen(false)} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Bell size={17} strokeWidth={1.8} /><span>Notifications</span>
            {notifications.some((note) => note.unread) && <span className="nav-count">{notifications.filter((note) => note.unread).length}</span>}
          </NavLink>
        </nav>
        <div className="sidebar-label">Preferences</div>
        <nav className="nav-list">
          <button className="nav-link" onClick={toggleTheme}><Settings size={17} /><span>Appearance</span><span className="nav-count">{theme === 'dark' ? 'Dark' : 'Light'}</span></button>
          <button className="nav-link" onClick={() => window.location.assign('mailto:hello@campusconnect.demo')}><CircleHelp size={17} /><span>Help & support</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="eyebrow">Need a hand?</span><strong>We’re here to help</strong><p>Questions about your workspace? Reach our friendly team.</p><a className="text-link" href="mailto:hello@campusconnect.demo">Contact support <span>→</span></a></div>
          <div className="sidebar-user">
            <Avatar name={user.name} />
            <div className="sidebar-user-copy"><strong>{user.name}</strong><small>{user.role === 'recruiter' ? user.company || 'Recruiter' : user.role}</small></div>
            <button className="icon-button" aria-label="Sign out" title="Sign out" onClick={logout}><LogOut size={15} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
            <div><h1>{pageName}</h1><div className="topbar-subtitle">A little progress adds up to a lot.</div></div>
          </div>
          <div className="topbar-actions">
            {user.role === 'student' && <div className="topbar-search"><Search size={15} /><input className="field" placeholder="Search opportunities..." value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => {
              if (event.key === 'Enter' && search) {
                const path = location.pathname.startsWith('/app/internships') ? '/app/internships' : '/app/jobs';
                navigate(`${path}?q=${encodeURIComponent(search)}`);
              }
            }} aria-label="Search opportunities" /></div>}
            <button className="icon-button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>{theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}</button>
            <div className="dropdown-wrap">
              <button className="icon-button notification-button" aria-label="Open notifications" onClick={() => { setNotificationsOpen((open) => !open); setProfileOpen(false); }}><Bell size={17} />{notifications.some((note) => note.unread) && <span className="notification-dot" />}</button>
              {notificationsOpen && <NotificationPopover onClose={() => setNotificationsOpen(false)} />}
            </div>
            <div className="dropdown-wrap">
              <button className="profile-trigger" onClick={() => { setProfileOpen((open) => !open); setNotificationsOpen(false); }} aria-expanded={profileOpen}>
                <Avatar name={user.name} /><span className="profile-trigger-name">{user.role === 'student' ? profile.name : user.name}</span><ChevronDown size={14} />
              </button>
              {profileOpen && <div className="dropdown-menu">
                <div className="dropdown-heading"><strong>{user.name}</strong><small>{user.email}</small></div>
                {user.role === 'student' && <Link className="dropdown-item" to="/app/profile"><Users size={15} /> Edit profile</Link>}
                <button className="dropdown-item" onClick={toggleTheme}>{theme === 'light' ? <Moon size={15} /> : <Sun size={15} />} {theme === 'light' ? 'Dark' : 'Light'} appearance</button>
                <div className="dropdown-separator" />
                <button className="dropdown-item" onClick={logout}><LogOut size={15} /> Sign out</button>
              </div>}
            </div>
          </div>
        </header>
        <div className="demo-banner">Demo workspace · Data is saved only in this browser and is not connected to a live hiring system.</div>
        <Outlet context={{ search, setSearch }} />
      </main>
    </div>
  );
}

function NotificationPopover({ onClose }) {
  const { notifications, markNotificationsRead } = useDemo();
  const items = notifications.slice(0, 3);
  return (
    <div className="notification-panel">
      <div className="section-title"><div><h3>Notifications</h3><p>Your latest updates</p></div><button className="icon-button" onClick={onClose} aria-label="Close notifications"><X size={15} /></button></div>
      <div className="notification-list">{items.map((note) => <div key={note.id} className={`notification-row${note.unread ? ' unread' : ''}`}><div><p>{note.title}</p><small>{note.body}</small><time>{note.time}</time></div></div>)}</div>
      <NavLink className="text-link" to="/app/notifications" onClick={onClose}>View all notifications <span>→</span></NavLink>
      {notifications.some((note) => note.unread) && <Button className="notification-read" variant="ghost" size="small" onClick={markNotificationsRead}>Mark all as read</Button>}
    </div>
  );
}
