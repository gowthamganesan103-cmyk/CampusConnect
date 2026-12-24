import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DemoProvider } from '../context/DemoContext';
import { ToastProvider } from '../context/ToastContext';
import { ApplicationsPage, OpportunityListPage, SavedOpportunitiesPage } from './StudentPages';

function renderStudentRoute(path = '/app/jobs') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <DemoProvider>
          <Routes>
            <Route path="/app/jobs" element={<OpportunityListPage type="Job" />} />
            <Route path="/app/saved" element={<SavedOpportunitiesPage />} />
            <Route path="/app/applications" element={<ApplicationsPage />} />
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

  it('lists bookmarks and persists removals', () => {
    window.localStorage.setItem('cc-saved', JSON.stringify(['job-1', 'intern-2']));
    renderStudentRoute('/app/saved');
    expect(screen.getByText('Product Designer')).toBeInTheDocument();
    expect(screen.getByText('Visual Design Intern')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove Product Designer from saved' }));
    expect(screen.queryByText('Product Designer')).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('cc-saved'))).toEqual(['intern-2']);
  });
});
