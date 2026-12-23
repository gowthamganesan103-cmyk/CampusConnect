import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { useDemo } from './context/DemoContext';
import DashboardLayout, { RequireRole } from './layouts/DashboardLayout';
import { AuthPage, ForgotPasswordPage } from './pages/AuthPages';
import { AboutPage, ContactPage, LandingPage } from './pages/PublicPages';

const lazyPage = (load, name) => lazy(() => load().then((module) => ({ default: module[name] })));
const ApplicationsPage = lazyPage(() => import('./pages/StudentPages'), 'ApplicationsPage');
const NotificationsPage = lazyPage(() => import('./pages/StudentPages'), 'NotificationsPage');
const OpportunityDetailPage = lazyPage(() => import('./pages/StudentPages'), 'OpportunityDetailPage');
const OpportunityListPage = lazyPage(() => import('./pages/StudentPages'), 'OpportunityListPage');
const ProfilePage = lazyPage(() => import('./pages/StudentPages'), 'ProfilePage');
const SavedOpportunitiesPage = lazyPage(() => import('./pages/StudentPages'), 'SavedOpportunitiesPage');
const StudentDashboard = lazyPage(() => import('./pages/StudentPages'), 'StudentDashboard');
const AdminDashboard = lazyPage(() => import('./pages/AdminPages'), 'AdminDashboard');
const AdminManagementPage = lazyPage(() => import('./pages/AdminPages'), 'AdminManagementPage');
const AnalyticsPage = lazyPage(() => import('./pages/AdminPages'), 'AnalyticsPage');
const ApplicantsPage = lazyPage(() => import('./pages/RecruiterPages'), 'ApplicantsPage');
const PostingsPage = lazyPage(() => import('./pages/RecruiterPages'), 'PostingsPage');
const RecruiterDashboard = lazyPage(() => import('./pages/RecruiterPages'), 'RecruiterDashboard');

function PageLoading() {
  return <main className="route-loading flex items-center justify-center" role="status"><span className="loading-spinner" /><span>Loading your workspace…</span></main>;
}

function DashboardHome() {
  const { user } = useDemo();
  if (user?.role === 'admin') return <AdminDashboard />;
  if (user?.role === 'recruiter') return <RecruiterDashboard />;
  return <StudentDashboard />;
}

function NotFoundPage() {
  return <main className="not-found"><span className="eyebrow">404 · Wrong turn?</span><h1>This page isn’t here.</h1><p>Let’s get you back to somewhere useful.</p><Link className="button button-primary" to="/">Back to CampusConnect</Link></main>;
}

export default function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register/:role" element={<AuthPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route element={<RequireRole allowed={['student']} />}>
            <Route path="jobs" element={<OpportunityListPage type="Job" />} />
            <Route path="jobs/:id" element={<OpportunityDetailPage type="Job" />} />
            <Route path="internships" element={<OpportunityListPage type="Internship" />} />
            <Route path="internships/:id" element={<OpportunityDetailPage type="Internship" />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="saved" element={<SavedOpportunitiesPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route element={<RequireRole allowed={['recruiter']} />}>
            <Route path="postings" element={<PostingsPage />} />
            <Route path="applicants" element={<ApplicantsPage />} />
          </Route>
          <Route element={<RequireRole allowed={['admin']} />}>
            <Route path="management" element={<AdminManagementPage />} />
          </Route>
          <Route element={<RequireRole allowed={['admin', 'recruiter']} />}>
            <Route path="analytics" element={<AnalyticsPage />} />
          </Route>
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
