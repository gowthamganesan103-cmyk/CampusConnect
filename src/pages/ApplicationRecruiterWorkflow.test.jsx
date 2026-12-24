import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useNavigate, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DemoProvider } from '../context/DemoContext';
import { ToastProvider } from '../context/ToastContext';
import { OpportunityListPage, ApplicationsPage } from './StudentPages';
import { ApplicantsPage } from './RecruiterPages';
import { AdminManagementPage } from './AdminPages';

function WorkflowNavigation() {
  const navigate = useNavigate();
  return (
    <nav>
      <button onClick={() => navigate('/app/jobs')}>Open jobs</button>
      <button onClick={() => navigate('/app/applicants')}>Open recruiter queue</button>
      <button onClick={() => navigate('/app/applications')}>Open student applications</button>
      <button onClick={() => navigate('/app/management')}>Open admin management</button>
    </nav>
  );
}

function renderWorkflow(path) {
  window.localStorage.setItem('cc-user', JSON.stringify({
    name: 'Jamie Student',
    email: 'jamie@school.edu',
    role: 'student',
  }));
  window.localStorage.setItem('cc-profile', JSON.stringify({
    name: 'Jamie Student',
    email: 'jamie@school.edu',
    school: 'Northstar University',
    major: 'Computer Science',
    graduation: '2027',
    skills: ['React', 'Accessibility'],
  }));

  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <DemoProvider>
          <WorkflowNavigation />
          <Routes>
            <Route path="/app/jobs" element={<OpportunityListPage />} />
            <Route path="/app/applicants" element={<ApplicantsPage />} />
            <Route path="/app/applications" element={<ApplicationsPage />} />
            <Route path="/app/management" element={<AdminManagementPage />} />
          </Routes>
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

function applyToMarketingRole() {
  const posting = screen.getByRole('heading', { name: 'Growth Marketing Associate' }).closest('article');
  fireEvent.click(within(posting).getByRole('button', { name: 'Apply now' }));
}

describe('student-to-recruiter application workflow', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('adds an applicant from the student profile and syncs recruiter shortlisting', () => {
    renderWorkflow('/app/jobs');
    applyToMarketingRole();

    fireEvent.click(screen.getByRole('button', { name: 'Open recruiter queue' }));
    expect(screen.getByText('Jamie Student')).toBeInTheDocument();
    const row = screen.getByText('Jamie Student').closest('tr');
    expect(within(row).getByText('Growth Marketing Associate')).toBeInTheDocument();

    fireEvent.click(within(row).getByRole('button', { name: 'View profile' }));
    expect(screen.getAllByText('Northstar University')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: /shortlist/i }));

    const applications = JSON.parse(window.localStorage.getItem('cc-applications'));
    const applicants = JSON.parse(window.localStorage.getItem('cc-applicants'));
    const application = applications.find((item) => item.jobId === 'job-3');
    const applicant = applicants.find((item) => item.applicationId === application.id);
    expect(application.status).toBe('Shortlisted');
    expect(applicant.status).toBe('Shortlisted');
  });

  it('syncs admin application status changes into recruiter applicants', () => {
    renderWorkflow('/app/jobs');
    applyToMarketingRole();
    fireEvent.click(screen.getByRole('button', { name: 'Open admin management' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Applications' }));

    fireEvent.change(screen.getByLabelText('Update status for Growth Marketing Associate'), {
      target: { value: 'Interview' },
    });

    const applications = JSON.parse(window.localStorage.getItem('cc-applications'));
    const applicants = JSON.parse(window.localStorage.getItem('cc-applicants'));
    const application = applications.find((item) => item.jobId === 'job-3');
    const applicant = applicants.find((item) => item.applicationId === application.id);
    expect(application.status).toBe('Interview');
    expect(applicant.status).toBe('Interview');

    fireEvent.click(screen.getByRole('button', { name: 'Open recruiter queue' }));
    fireEvent.change(screen.getByLabelText('Filter by applicant status'), {
      target: { value: 'Interview' },
    });
    expect(screen.getByText('Jamie Student')).toBeInTheDocument();
  });
});
