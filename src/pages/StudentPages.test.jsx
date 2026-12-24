import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DemoProvider } from '../context/DemoContext';
import { ToastProvider } from '../context/ToastContext';
import { OpportunityListPage, SavedOpportunitiesPage } from './StudentPages';

function renderStudentRoute(path = '/app/jobs') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <DemoProvider>
          <Routes>
            <Route path="/app/jobs" element={<OpportunityListPage type="Job" />} />
            <Route path="/app/saved" element={<SavedOpportunitiesPage />} />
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
});
