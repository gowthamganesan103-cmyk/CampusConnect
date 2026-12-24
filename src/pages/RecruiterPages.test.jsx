
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DemoProvider } from '../context/DemoContext';
import { ToastProvider } from '../context/ToastContext';
import { ApplicantsPage, PostingsPage } from './RecruiterPages';

function renderApplicantsPage() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <DemoProvider>
          <ApplicantsPage />
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

function renderPostingsPage() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <DemoProvider>
          <PostingsPage />
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('recruiter applicant management', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('displays all applicants', () => {
    renderApplicantsPage();

    expect(screen.getByText('Jordan Lee')).toBeInTheDocument();
    expect(screen.getByText('Avery Chen')).toBeInTheDocument();
    expect(screen.getByText('Sam Rivera')).toBeInTheDocument();
    expect(screen.getByText('Taylor Morgan')).toBeInTheDocument();
  });

  describe('recruiter posting navigation', () => {
    beforeEach(() => window.localStorage.clear());
    afterEach(cleanup);

    it('switches posting tabs with arrow keys', () => {
      renderPostingsPage();
      const jobsTab = screen.getByRole('tab', { name: /Jobs/ });
      fireEvent.keyDown(jobsTab, { key: 'ArrowRight' });

      const internshipsTab = screen.getByRole('tab', { name: /Internships/ });
      expect(internshipsTab).toHaveFocus();
      expect(internshipsTab).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText('Visual Design Intern')).toBeInTheDocument();
    });
  });

  it('searches applicants by name', () => {
    renderApplicantsPage();

    fireEvent.change(screen.getByLabelText('Search applicants'), {
      target: { value: 'Jordan' },
    });

    expect(screen.getByText('Jordan Lee')).toBeInTheDocument();
    expect(screen.queryByText('Avery Chen')).not.toBeInTheDocument();
  });

  it('searches applicants by email and role', () => {
    renderApplicantsPage();

    const search = screen.getByLabelText('Search applicants');

    fireEvent.change(search, {
      target: { value: 'taylor.morgan@campus.edu' },
    });

    expect(screen.getByText('Taylor Morgan')).toBeInTheDocument();

    fireEvent.change(search, {
      target: { value: 'Data Analyst' },
    });

    expect(screen.getByText('Sam Rivera')).toBeInTheDocument();
  });

  it('searches applicants by skill', () => {
    renderApplicantsPage();

    fireEvent.change(screen.getByLabelText('Search applicants'), {
      target: { value: 'typescript' },
    });

    expect(screen.getByText('Jordan Lee')).toBeInTheDocument();
    expect(screen.queryByText('Avery Chen')).not.toBeInTheDocument();
  });

  it('filters applicants by status', () => {
    renderApplicantsPage();

    fireEvent.change(screen.getByLabelText('Filter by applicant status'), {
      target: { value: 'Shortlisted' },
    });

    expect(screen.getByText('Avery Chen')).toBeInTheDocument();
    expect(screen.queryByText('Jordan Lee')).not.toBeInTheDocument();
    expect(screen.queryByText('Taylor Morgan')).not.toBeInTheDocument();
  });

  it('sorts applicants alphabetically by name', () => {
    renderApplicantsPage();

    fireEvent.change(screen.getByLabelText('Sort applicants'), {
      target: { value: 'Name A–Z' },
    });

    const rows = screen.getAllByRole('row').slice(1);
    const names = rows.map((row) =>
      within(row).getByText(/Jordan Lee|Avery Chen|Sam Rivera|Taylor Morgan/).textContent,
    );

    expect(names).toEqual([
      'Avery Chen',
      'Jordan Lee',
      'Sam Rivera',
      'Taylor Morgan',
    ]);
  });

  it('sorts applicants newest first by application date', () => {
    renderApplicantsPage();

    const rows = screen.getAllByRole('row').slice(1);
    const names = rows.map((row) =>
      within(row).getByText(/Jordan Lee|Avery Chen|Sam Rivera|Taylor Morgan/).textContent,
    );

    expect(names).toEqual([
      'Avery Chen',
      'Jordan Lee',
      'Taylor Morgan',
      'Sam Rivera',
    ]);
  });

  it('displays an applicant profile', () => {
    renderApplicantsPage();

    const row = screen.getByText('Jordan Lee').closest('tr');

    fireEvent.click(
      within(row).getByRole('button', { name: 'View profile' }),
    );

    expect(screen.getAllByText('jordan.lee@campus.edu')).toHaveLength(2);
    expect(screen.getAllByText('Frontend Engineer')).toHaveLength(2);
    expect(screen.getByText('Recruiter actions')).toBeInTheDocument();
  });

  it('shortlists an applicant and persists the status', () => {
    renderApplicantsPage();

    const row = screen.getByText('Jordan Lee').closest('tr');

    fireEvent.click(
      within(row).getByRole('button', { name: 'View profile' }),
    );

    fireEvent.click(screen.getByRole('button', { name: /shortlist/i }));

    const stored = JSON.parse(
      window.localStorage.getItem('cc-applicants'),
    );

    expect(
      stored.find((person) => person.id === 'student-1').status,
    ).toBe('Shortlisted');
  });

  it('moves an applicant to interview and persists the status', () => {
    renderApplicantsPage();

    const row = screen.getByText('Jordan Lee').closest('tr');
    fireEvent.click(within(row).getByRole('button', { name: 'View profile' }));
    fireEvent.click(screen.getByRole('button', { name: 'Move to interview' }));

    const stored = JSON.parse(window.localStorage.getItem('cc-applicants'));
    expect(stored.find((person) => person.id === 'student-1').status).toBe('Interview');
  });

  it('rejects an applicant and persists the status', () => {
    renderApplicantsPage();

    const row = screen.getByText('Jordan Lee').closest('tr');

    fireEvent.click(
      within(row).getByRole('button', { name: 'View profile' }),
    );

    fireEvent.click(screen.getByRole('button', { name: /reject/i }));

    const stored = JSON.parse(
      window.localStorage.getItem('cc-applicants'),
    );

    expect(
      stored.find((person) => person.id === 'student-1').status,
    ).toBe('Rejected');
  });

  it('displays an empty state when no applicants match', () => {
    renderApplicantsPage();

    fireEvent.change(screen.getByLabelText('Search applicants'), {
      target: { value: 'NonExistingCandidate123' },
    });

    expect(screen.getByText('No applicants found')).toBeInTheDocument();
  });
});

describe('recruiter posting management', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('rejects whitespace-only required fields and trims valid posting content', () => {
    renderPostingsPage();
    fireEvent.click(screen.getByRole('button', { name: /create posting/i }));
    fireEvent.change(screen.getByLabelText('Role title'), { target: { value: '   ' } });
    fireEvent.change(screen.getByLabelText('Company'), { target: { value: '   ' } });
    fireEvent.change(screen.getByLabelText('Location'), { target: { value: '   ' } });
    fireEvent.change(screen.getByLabelText('Salary / stipend'), { target: { value: '   ' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: '   ' } });
    fireEvent.change(screen.getByLabelText('Skills (separate with commas)'), { target: { value: ' , , ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Publish posting' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter non-blank values');
    expect(window.localStorage.getItem('cc-jobs')).toBeNull();
    expect(screen.getByLabelText('Role title')).toHaveFocus();

    fireEvent.change(screen.getByLabelText('Role title'), { target: { value: ' Product Designer ' } });
    fireEvent.change(screen.getByLabelText('Company'), { target: { value: ' Acme Studio ' } });
    fireEvent.change(screen.getByLabelText('Location'), { target: { value: ' Remote ' } });
    fireEvent.change(screen.getByLabelText('Salary / stipend'), { target: { value: ' $90k ' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: ' Build useful tools. ' } });
    fireEvent.change(screen.getByLabelText('Skills (separate with commas)'), { target: { value: ' React, , Figma ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Publish posting' }));

    const createdPosting = JSON.parse(window.localStorage.getItem('cc-jobs')).find((posting) => posting.title === 'Product Designer');
    expect(createdPosting).toMatchObject({
      company: 'Acme Studio',
      location: 'Remote',
      salary: '$90k',
      description: 'Build useful tools.',
      skills: ['React', 'Figma'],
      logo: 'A',
    });
  });
});
