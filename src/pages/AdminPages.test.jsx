import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DemoProvider } from '../context/DemoContext';
import { ToastProvider } from '../context/ToastContext';
import { AdminDashboard, AdminManagementPage } from './AdminPages';

function renderAdmin(component = <AdminManagementPage />) {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <DemoProvider>
          {component}
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('admin management workflows', () => {
  afterEach(cleanup);
  beforeEach(() => window.localStorage.clear());

  it('renders dashboard metrics and management links', () => {
    renderAdmin(<AdminDashboard />);
    expect(screen.getByText('Community members')).toBeInTheDocument();
    expect(screen.getByText('Recruiting partners')).toBeInTheDocument();
    expect(screen.getByText('Live opportunities')).toBeInTheDocument();
    expect(screen.getByText('Applications')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /manage directory/i })).toBeInTheDocument();
  });

  it('shows student records by default', () => {
    renderAdmin();
    expect(screen.getByText('Jordan Lee')).toBeInTheDocument();
    expect(screen.getByText('Avery Chen')).toBeInTheDocument();
    expect(screen.queryByText('Morgan Patel')).not.toBeInTheDocument();
  });

  it('switches to recruiter records and searches by company', () => {
    renderAdmin();
    fireEvent.click(screen.getByRole('tab', { name: 'Recruiters' }));
    expect(screen.getByText('Morgan Patel')).toBeInTheDocument();
    expect(screen.getByText('Casey Brooks')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Search Recruiters'), {
      target: { value: 'vercel' },
    });
    expect(screen.getByText('Casey Brooks')).toBeInTheDocument();
    expect(screen.queryByText('Morgan Patel')).not.toBeInTheDocument();
  });

  it('moves through management tabs with arrow and Home/End keys', () => {
    renderAdmin();
    const studentsTab = screen.getByRole('tab', { name: 'Students' });

    fireEvent.keyDown(studentsTab, { key: 'ArrowRight' });
    const recruitersTab = screen.getByRole('tab', { name: 'Recruiters' });
    expect(recruitersTab).toHaveFocus();
    expect(recruitersTab).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(recruitersTab, { key: 'Home' });
    expect(studentsTab).toHaveFocus();
    expect(studentsTab).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(studentsTab, { key: 'End' });
    expect(screen.getByRole('tab', { name: 'Applications' })).toHaveFocus();
    expect(screen.getByLabelText('Update status for Frontend Engineer')).toBeInTheDocument();
  });

  it('approves a pending student and persists the status', () => {
    renderAdmin();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));

    const directory = JSON.parse(window.localStorage.getItem('cc-directory'));
    expect(directory.find((person) => person.id === 'directory-4').status).toBe('Active');
  });

  it('changes an active student to pending', () => {
    renderAdmin();
    fireEvent.click(screen.getAllByRole('button', { name: 'Set pending' })[0]);

    const directory = JSON.parse(window.localStorage.getItem('cc-directory'));
    expect(directory.find((person) => person.id === 'directory-1').status).toBe('Pending');
  });

  it('searches job listings and displays the empty state', () => {
    renderAdmin();
    fireEvent.click(screen.getByRole('tab', { name: 'Jobs' }));

    fireEvent.change(screen.getByLabelText('Search Jobs'), {
      target: { value: 'Vercel' },
    });
    expect(screen.getByText('Frontend Engineer')).toBeInTheDocument();
    expect(screen.queryByText('Product Designer')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Search Jobs'), {
      target: { value: 'no matching company' },
    });
    expect(screen.getByText('No listings found')).toBeInTheDocument();
  });

  it('updates an application status and persists the change', () => {
    renderAdmin();
    fireEvent.click(screen.getByRole('tab', { name: 'Applications' }));

    fireEvent.change(screen.getByLabelText('Update status for Frontend Engineer'), {
      target: { value: 'Shortlisted' },
    });

    const applications = JSON.parse(window.localStorage.getItem('cc-applications'));
    expect(applications.find((application) => application.id === 'app-1')).toMatchObject({
      status: 'Shortlisted',
      note: 'The team would like to learn more about your application.',
    });
  });
});
