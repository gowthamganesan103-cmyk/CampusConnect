
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DemoProvider } from '../context/DemoContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { OpportunityListPage } from '../pages/StudentPages';
import DashboardLayout, { RequireRole } from './DashboardLayout';

function renderProtectedRoute(role, allowed, path = '/protected') {
  if (role) {
    window.localStorage.setItem(
      'cc-user',
      JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        role,
      }),
    );
  }

  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <DemoProvider>
          <Routes>
            <Route path="/login" element={<p>Login page reached</p>} />
            <Route path="/app" element={<p>Dashboard reached</p>} />
            <Route element={<RequireRole allowed={allowed} />}>
              <Route path="/protected" element={<p>Protected page reached</p>} />
            </Route>
          </Routes>
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

function renderStudentOpportunityRoute(path) {
  window.localStorage.setItem('cc-user', JSON.stringify({
    name: 'Test Student',
    email: 'test@example.com',
    role: 'student',
  }));
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <ThemeProvider>
          <DemoProvider>
            <Routes>
              <Route path="/app" element={<DashboardLayout />}>
                <Route path="jobs" element={<OpportunityListPage type="Job" />} />
                <Route path="internships" element={<OpportunityListPage type="Internship" />} />
              </Route>
            </Routes>
          </DemoProvider>
        </ThemeProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('role-based route protection', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('redirects unauthenticated users to login', () => {
    renderProtectedRoute(null, ['student']);

    expect(screen.getByText('Login page reached')).toBeInTheDocument();
  });

  it('allows students to access student routes', () => {
    renderProtectedRoute('student', ['student']);

    expect(screen.getByText('Protected page reached')).toBeInTheDocument();
  });

  it('prevents students from accessing recruiter routes', () => {
    renderProtectedRoute('student', ['recruiter']);

    expect(screen.getByText('Dashboard reached')).toBeInTheDocument();
  });

  it('prevents recruiters from accessing admin routes', () => {
    renderProtectedRoute('recruiter', ['admin']);

    expect(screen.getByText('Dashboard reached')).toBeInTheDocument();
  });

  it('prevents admins from accessing student routes', () => {
    renderProtectedRoute('admin', ['student']);

    expect(screen.getByText('Dashboard reached')).toBeInTheDocument();
  });

  it('allows recruiters to access recruiter routes', () => {
    renderProtectedRoute('recruiter', ['recruiter']);

    expect(screen.getByText('Protected page reached')).toBeInTheDocument();
  });

  it('allows admins to access admin routes', () => {
    renderProtectedRoute('admin', ['admin']);

    expect(screen.getByText('Protected page reached')).toBeInTheDocument();
  });

  it('allows multiple authorized roles', () => {
    renderProtectedRoute('recruiter', ['admin', 'recruiter']);

    expect(screen.getByText('Protected page reached')).toBeInTheDocument();
  });

  it('does not show student opportunity search to recruiters', () => {
    window.localStorage.setItem('cc-user', JSON.stringify({
      name: 'Recruiter User',
      email: 'recruiter@example.com',
      role: 'recruiter',
    }));

    render(
      <MemoryRouter initialEntries={['/app']}>
        <ThemeProvider>
          <ToastProvider>
            <DemoProvider>
              <Routes>
                <Route path="/app" element={<DashboardLayout />}>
                  <Route index element={<Outlet />} />
                </Route>
              </Routes>
            </DemoProvider>
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.queryByLabelText('Search opportunities')).not.toBeInTheDocument();
  });
});

describe('dashboard opportunity search', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('keeps top-bar searches on internship listings when browsing internships', () => {
    renderStudentOpportunityRoute('/app/internships');
    const topbarSearch = screen.getByPlaceholderText('Search opportunities...');
    fireEvent.change(topbarSearch, {
      target: { value: 'Visual Design' },
    });
    fireEvent.keyDown(topbarSearch, { key: 'Enter' });

    expect(screen.getByRole('heading', { name: 'Internships that open doors.' })).toBeInTheDocument();
    expect(screen.getByText('Visual Design Intern')).toBeInTheDocument();
    expect(screen.queryByText('Product Designer')).not.toBeInTheDocument();
  });
});
