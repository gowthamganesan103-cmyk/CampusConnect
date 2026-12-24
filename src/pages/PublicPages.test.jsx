import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { ToastProvider } from '../context/ToastContext';
import {
  AboutPage,
  ContactPage,
  LandingPage,
  PublicNav,
} from './PublicPages';

function renderPublic(ui, path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <Routes>
          <Route path="/" element={ui} />
          <Route path="/register/student" element={<p>Student registration</p>} />
          <Route path="/register/recruiter" element={<p>Recruiter registration</p>} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<p>Login page</p>} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('public pages', () => {
  afterEach(cleanup);

  it('renders the landing page and its main sections', () => {
    renderPublic(<LandingPage />);

    expect(screen.getByRole('heading', { level: 1, name: /make your next move/i })).toBeInTheDocument();
    expect(screen.getByText('Your career, with a little more clarity.')).toBeInTheDocument();
    expect(screen.getByText('Find your direction')).toBeInTheDocument();
    expect(screen.getByText('Keep it all together')).toBeInTheDocument();
    expect(screen.getByText('Meet your people')).toBeInTheDocument();
    expect(screen.getAllByText('12k+')).toHaveLength(2);
  });

  it('navigates students to registration from the landing page', () => {
    renderPublic(<LandingPage />);

    fireEvent.click(screen.getByRole('button', { name: /explore opportunities/i }));

    expect(screen.getByText('Student registration')).toBeInTheDocument();
  });

  it('navigates recruiters to recruiter registration', () => {
    renderPublic(<LandingPage />);

    fireEvent.click(screen.getByRole('button', { name: /i.m hiring/i }));

    expect(screen.getByText('Recruiter registration')).toBeInTheDocument();
  });

  it('renders public navigation links', () => {
    renderPublic(<PublicNav />);

    expect(screen.getByRole('link', { name: /why campusconnect/i })).toHaveAttribute('href', '/#features');
    expect(screen.getByRole('link', { name: /our story/i })).toHaveAttribute('href', '/#about');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: /log in/i })).toHaveAttribute('href', '/login');
  });

  it('opens and closes the mobile public navigation menu', () => {
    renderPublic(<PublicNav />);

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));

    expect(screen.getByRole('navigation', { name: 'Mobile public navigation' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Close navigation menu' }));
    expect(screen.queryByRole('navigation', { name: 'Mobile public navigation' })).not.toBeInTheDocument();
  });

  it('renders the about page values', () => {
    renderPublic(<AboutPage />);

    expect(screen.getByRole('heading', { name: /good work starts with a good connection/i })).toBeInTheDocument();
    expect(screen.getByText('Student-first')).toBeInTheDocument();
    expect(screen.getByText('Thoughtful hiring')).toBeInTheDocument();
    expect(screen.getByText('Progress over pressure')).toBeInTheDocument();
  });

  it('shows an error when the contact form is submitted with empty fields', () => {
    renderPublic(<ContactPage />);

    fireEvent.submit(document.querySelector('.contact-form'));

    expect(screen.getByText('Please fill in each field before sending.')).toBeInTheDocument();
  });

  it('rejects contact submissions containing only whitespace', () => {
    renderPublic(<ContactPage />);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: '   ' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'jamie@example.com' } });
    fireEvent.change(screen.getByLabelText('Your message'), { target: { value: ' \n  ' } });

    fireEvent.submit(document.querySelector('.contact-form'));

    expect(screen.getByText('Please fill in each field before sending.')).toBeInTheDocument();
    expect(screen.getByLabelText('Your name')).toHaveValue('   ');
    expect(screen.queryByText(/thanks for reaching out/i)).not.toBeInTheDocument();
  });

  it('submits the contact form and displays a success message', () => {
    renderPublic(<ContactPage />);

    fireEvent.change(screen.getByLabelText('Your name'), {
      target: { value: 'Jamie Parker' },
    });
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'jamie@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Your message'), {
      target: { value: 'I need some support.' },
    });

    fireEvent.submit(document.querySelector('.contact-form'));

    expect(screen.getByText(/thanks for reaching out/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Your name')).toHaveValue('');
  });
});