import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DemoProvider } from '../context/DemoContext';
import { ToastProvider } from '../context/ToastContext';
import { ApplicationsPage, OpportunityDetailPage, OpportunityListPage, SavedOpportunitiesPage } from './StudentPages';

function SearchContextLayout() {
  const [search, setSearch] = useState('No matching opportunity');
  const location = useLocation();
  return (
    <>
      <input aria-label="Topbar search" value={search} onChange={(event) => setSearch(event.target.value)} />
      <span data-testid="url-search">{location.search}</span>
      <Outlet context={{ search, setSearch }} />
    </>
  );
}

function renderStudentRoute(path = '/app/jobs') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <DemoProvider>
          <Routes>
            <Route path="/app/jobs" element={<OpportunityListPage type="Job" />} />
            <Route path="/app/jobs/:id" element={<OpportunityDetailPage type="Job" />} />
            <Route path="/app/saved" element={<SavedOpportunitiesPage />} />
            <Route path="/app/applications" element={<ApplicationsPage />} />
          </Routes>
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

function renderStudentRouteWithSearchSources() {
  return render(
    <MemoryRouter initialEntries={['/app/jobs?q=No%20matching%20opportunity']}>
      <ToastProvider>
        <DemoProvider>
          <Routes>
            <Route path="/app" element={<SearchContextLayout />}>
              <Route path="jobs" element={<OpportunityListPage type="Job" />} />
            </Route>
          </Routes>
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('student opportunity listings', () => {
  afterEach(cleanup);
  beforeEach(() => window.localStorage.clear());

  it('filters by category and persists an application', () => {
    renderStudentRoute();
    fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: 'Marketing' } });
    expect(screen.getByText('Growth Marketing Associate')).toBeInTheDocument();
    expect(screen.queryByText('Product Designer')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Apply now' }));
    expect(screen.getByRole('button', { name: /applied/i })).toBeDisabled();
    const stored = JSON.parse(window.localStorage.getItem('cc-applications'));
    expect(stored.some((application) => application.jobId === 'job-3' && application.status === 'Applied')).toBe(true);
  });

  it('only shows application history for the signed-in student', () => {
    window.localStorage.setItem('cc-user', JSON.stringify({
      name: 'Jamie Student',
      email: 'jamie@school.edu',
      role: 'student',
    }));

    renderStudentRoute('/app/applications');

    expect(screen.getByText('Nothing in this view yet')).toBeInTheDocument();
    expect(screen.queryByText('Frontend Engineer')).not.toBeInTheDocument();
  });

  it('allows another student to apply to a role already applied to by the demo student', () => {
    window.localStorage.setItem('cc-user', JSON.stringify({
      name: 'Jamie Student',
      email: 'jamie@school.edu',
      role: 'student',
    }));

    renderStudentRoute();

    const frontendRole = screen.getByRole('heading', { name: 'Frontend Engineer' }).closest('article');
    const applyButton = within(frontendRole).getByRole('button', { name: 'Apply now' });
    expect(applyButton).toBeEnabled();
    fireEvent.click(applyButton);

    const applications = JSON.parse(window.localStorage.getItem('cc-applications'));
    const frontendApplications = applications.filter((application) => application.jobId === 'job-2');
    expect(frontendApplications).toHaveLength(2);
    expect(frontendApplications.find((application) => application.studentEmail === 'jamie@school.edu')).toBeDefined();
  });

  it('searches and paginates results', () => {
    renderStudentRoute();
    fireEvent.change(screen.getByLabelText('Search opportunities'), { target: { value: 'Vercel' } });
    expect(screen.getByText('Frontend Engineer')).toBeInTheDocument();
    expect(screen.queryByText('Product Designer')).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Search opportunities'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(screen.getByText('UX Researcher')).toBeInTheDocument();
  });

  it('clears local, topbar, and URL search when clearing filters', () => {
    renderStudentRouteWithSearchSources();
    expect(screen.getByText('No opportunities found')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(screen.getByText('Product Designer')).toBeInTheDocument();
    expect(screen.getByLabelText('Topbar search')).toHaveValue('');
    expect(screen.getByTestId('url-search')).toBeEmptyDOMElement();
  });

  it('returns to the first page when filters narrow the results', () => {
    renderStudentRoute();
    fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(screen.getByText('UX Researcher')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: 'Marketing' } });

    expect(screen.getByText('Growth Marketing Associate')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Page 2' })).not.toBeInTheDocument();
  });

  it('lists bookmarks and persists removals', () => {
    window.localStorage.setItem('cc-saved', JSON.stringify(['job-1', 'intern-2']));
    renderStudentRoute('/app/saved');
    expect(screen.getByText('Product Designer')).toBeInTheDocument();
    expect(screen.getByText('Visual Design Intern')).toBeInTheDocument();
    const removeButton = screen.getByRole('button', { name: 'Remove Product Designer from saved' });
    expect(removeButton).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(removeButton);
    expect(screen.queryByText('Product Designer')).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('cc-saved-by-user'))['alex.morgan@campus.edu']).toEqual(['intern-2']);
  });

  it('keeps saved opportunities private to each student account', () => {
    window.localStorage.setItem('cc-user', JSON.stringify({ email: 'jamie@school.edu', role: 'student' }));
    window.localStorage.setItem('cc-saved', JSON.stringify(['job-1']));
    renderStudentRoute('/app/saved');
    expect(screen.queryByText('Product Designer')).not.toBeInTheDocument();
    expect(screen.getByText('Your saved list is ready')).toBeInTheDocument();
  });

  it('persists new bookmarks under the signed-in student account', () => {
    window.localStorage.setItem('cc-user', JSON.stringify({ email: 'jamie@school.edu', role: 'student' }));
    renderStudentRoute('/app/jobs');
    fireEvent.click(screen.getByRole('button', { name: 'Save Product Designer' }));
    const savedByUser = JSON.parse(window.localStorage.getItem('cc-saved-by-user'));
    expect(savedByUser['jamie@school.edu']).toEqual(['job-1']);
    expect(savedByUser['alex.morgan@campus.edu']).toEqual(['job-1', 'intern-2']);
  });

  it('exposes bookmark toggle state on opportunity details', () => {
    window.localStorage.setItem('cc-saved', JSON.stringify([]));
    renderStudentRoute('/app/jobs/job-1');
    const saveButton = screen.getByRole('button', { name: 'Save opportunity' });
    expect(saveButton).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(saveButton);
    const savedButtons = screen.getAllByRole('button', { name: 'Remove from saved' });
    expect(savedButtons).toHaveLength(2);
    savedButtons.forEach((button) => expect(button).toHaveAttribute('aria-pressed', 'true'));
  });
});
