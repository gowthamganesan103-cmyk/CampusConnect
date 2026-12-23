import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DemoProvider } from '../context/DemoContext';
import { ToastProvider } from '../context/ToastContext';
import { AuthPage } from './AuthPages';

function renderAuth(path = '/login') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <DemoProvider>
          <Routes>
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register/:role" element={<AuthPage />} />
            <Route path="/app" element={<p>Workspace reached</p>} />
          </Routes>
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('demo authentication', () => {
  afterEach(cleanup);
  beforeEach(() => window.localStorage.clear());

  it('shows field-level validation without signing in', () => {
    renderAuth();
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'not-an-email' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'tiny' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(window.localStorage.getItem('cc-user')).toBeNull();
  });

  it('creates a recruiter demo session and persists the chosen role', () => {
    renderAuth();
    fireEvent.click(screen.getByRole('button', { name: 'I’m a recruiter' }));
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'recruiter@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'demo-pass-123' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    expect(screen.getByText('Workspace reached')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('cc-user'))).toMatchObject({ role: 'recruiter', email: 'recruiter@example.com' });
  });

  it('registers a student demo account', () => {
    renderAuth('/register/student');
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Jamie Parker' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'jamie@school.edu' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'demo-pass-123' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByText('Please accept the demo terms to continue.')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/I agree to the demo terms/i));
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByText('Workspace reached')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('cc-user'))).toMatchObject({ role: 'student', name: 'Jamie Parker' });
  });

  it('requires a company name for recruiter registration', () => {
    renderAuth('/register/recruiter');
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Riley Recruiter' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'riley@company.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'demo-pass-123' } });
    fireEvent.click(screen.getByLabelText(/I agree to the demo terms/i));
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByText('Please enter your company name.')).toBeInTheDocument();
    expect(window.localStorage.getItem('cc-user')).toBeNull();
    fireEvent.change(screen.getByLabelText('Company name'), { target: { value: 'Riley Co.' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByText('Workspace reached')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('cc-user'))).toMatchObject({ role: 'recruiter', company: 'Riley Co.' });
  });
});
