import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DemoProvider } from '../context/DemoContext';
import { ToastProvider } from '../context/ToastContext';
import { OpportunityDetailPage, OpportunityListPage } from './StudentPages';

function renderOpportunityRoutes(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <DemoProvider>
          <Routes>
            <Route path="/app/jobs" element={<OpportunityListPage type="Job" />} />
            <Route path="/app/jobs/:id" element={<OpportunityDetailPage type="Job" />} />
            <Route path="/app/internships" element={<OpportunityListPage type="Internship" />} />
            <Route path="/app/internships/:id" element={<OpportunityDetailPage type="Internship" />} />
          </Routes>
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('opportunity detail back navigation', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('returns to the opportunities list when a detail URL is opened directly', () => {
    renderOpportunityRoutes('/app/jobs/job-1');

    fireEvent.click(screen.getByRole('button', { name: 'Back to jobs' }));

    expect(screen.getByRole('heading', { name: 'Opportunities made for you.' })).toBeInTheDocument();
  });

  it('uses browser history when opened from an opportunity listing', () => {
    renderOpportunityRoutes('/app/internships');

    fireEvent.click(screen.getAllByRole('link', { name: 'Details' })[0]);
    expect(screen.getByRole('heading', { name: 'Software Engineering Intern' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Back to internships' }));

    expect(screen.getByRole('heading', { name: 'Internships that open doors.' })).toBeInTheDocument();
  });
});
