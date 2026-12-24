import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DemoProvider, useDemo } from '../context/DemoContext';
import { ToastProvider } from '../context/ToastContext';
import {
  ApplicationsPage,
  NotificationsPage,
  ProfilePage,
  StudentDashboard,
} from './StudentPages';

function ProfileAccountHarness() {
  const { profile, login, updateProfile } = useDemo();
  return (
    <div>
      <p>{profile.bio}</p>
      <button onClick={() => login({ email: 'jamie@school.edu', role: 'student' })}>Switch to Jamie</button>
      <button onClick={() => login({ email: 'alex.morgan@campus.edu', role: 'student' })}>Switch to Alex</button>
      <button onClick={() => updateProfile({ bio: 'Jamie private profile' })}>Update profile</button>
    </div>
  );
}

function renderStudentPage(Page) {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <DemoProvider>
          <Page />
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('student workflow pages', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('renders dashboard metrics and interview activity', () => {
    renderStudentPage(StudentDashboard);
    expect(screen.getByText('Applications sent')).toBeInTheDocument();
    expect(screen.getAllByText('In review').length).toBeGreaterThan(0);
    expect(screen.getByText('Interviews')).toBeInTheDocument();
    expect(screen.getAllByText('Shortlisted').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Coming up').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Frontend Engineer').length).toBeGreaterThan(0);
  });

  it('filters applications by status', () => {
    renderStudentPage(ApplicationsPage);
    fireEvent.click(screen.getByRole('tab', { name: 'Interview' }));
    expect(screen.getByText('Frontend Engineer')).toBeInTheDocument();
    expect(screen.queryByText('Product Designer')).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Interview' })).toHaveAttribute('aria-selected', 'true');
  });

  it('filters application statuses with keyboard tab navigation', () => {
    renderStudentPage(ApplicationsPage);
    const allTab = screen.getByRole('tab', { name: 'All (5)' });
    fireEvent.keyDown(allTab, { key: 'ArrowRight' });

    const appliedTab = screen.getByRole('tab', { name: 'Applied' });
    expect(appliedTab).toHaveFocus();
    expect(appliedTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByText('Frontend Engineer')).not.toBeInTheDocument();
    expect(screen.getByText('Product Designer')).toBeInTheDocument();
  });

  it('opens application details', () => {
    renderStudentPage(ApplicationsPage);
    fireEvent.click(screen.getAllByRole('button', { name: 'View details' })[0]);
    expect(screen.getByText('Application status')).toBeInTheDocument();
    expect(screen.getByText('Technical conversation scheduled for next week.')).toBeInTheDocument();
    expect(screen.getByText('Application journey')).toBeInTheDocument();
  });

  it('updates profile and persists skills', () => {
    renderStudentPage(ProfilePage);
    fireEvent.click(screen.getByRole('button', { name: 'Edit profile' }));
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: ' Alex Updated ' } });
    fireEvent.change(screen.getByLabelText('Skills'), { target: { value: 'Java, SQL, React' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByRole('heading', { name: 'Alex Updated' })).toBeInTheDocument();
    const profile = JSON.parse(window.localStorage.getItem('cc-profiles-by-user'))['alex.morgan@campus.edu'];
    expect(profile.skills).toEqual(['Java', 'SQL', 'React']);
    expect(profile.name).toBe('Alex Updated');
  });

  it('preserves profile edits when switching between student accounts', () => {
    window.localStorage.setItem('cc-user', JSON.stringify({ name: 'Alex Morgan', email: 'alex.morgan@campus.edu', role: 'student' }));
    window.localStorage.setItem('cc-profile', JSON.stringify({
      name: 'Alex Morgan',
      email: 'alex.morgan@campus.edu',
      bio: 'Alex private profile',
    }));
    renderStudentPage(ProfileAccountHarness);
    expect(screen.getByText('Alex private profile')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Jamie' }));
    expect(screen.getByText(/Curious computer science student/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Update profile' }));
    fireEvent.click(screen.getByRole('button', { name: 'Switch to Alex' }));
    expect(screen.getByText('Alex private profile')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Jamie' }));
    expect(screen.getByText('Jamie private profile')).toBeInTheDocument();
  });

  it('rejects whitespace-only profile names and focuses the invalid field', () => {
    renderStudentPage(ProfilePage);
    fireEvent.click(screen.getByRole('button', { name: 'Edit profile' }));
    const nameField = screen.getByLabelText('Full name');
    fireEvent.change(nameField, { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter your full name.');
    expect(nameField).toHaveFocus();
    expect(window.localStorage.getItem('cc-profile')).toBeNull();

    fireEvent.change(nameField, { target: { value: ' Jamie Parker ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByRole('heading', { name: 'Jamie Parker' })).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('cc-profiles-by-user'))['alex.morgan@campus.edu'].name).toBe('Jamie Parker');
  });

  it('rejects unsupported resume file types', () => {
    renderStudentPage(ProfilePage);
    const file = new File(['invalid'], 'resume.exe', { type: 'application/octet-stream' });
    fireEvent.change(screen.getByLabelText('Upload resume'), { target: { files: [file] } });
    expect(screen.getByText('Add your resume')).toBeInTheDocument();
  });

  it('marks all notifications as read', () => {
    renderStudentPage(NotificationsPage);
    expect(screen.getAllByLabelText('Unread')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Mark all as read' }));
    expect(screen.queryAllByLabelText('Unread')).toHaveLength(0);
    const notifications = JSON.parse(window.localStorage.getItem('cc-notifications-by-user'))['alex.morgan@campus.edu'];
    expect(notifications.every((notification) => notification.unread === false)).toBe(true);
  });

  it('does not show another student account the legacy notifications', () => {
    window.localStorage.setItem('cc-user', JSON.stringify({ email: 'jamie@school.edu', role: 'student' }));
    window.localStorage.setItem('cc-notifications', JSON.stringify([
      { id: 'private-note', title: 'Private interview update', body: 'Your interview is confirmed.', time: 'Just now', unread: true },
    ]));
    renderStudentPage(NotificationsPage);
    expect(screen.queryByText('Private interview update')).not.toBeInTheDocument();
    expect(screen.getByText('You’re all caught up')).toBeInTheDocument();
  });
});