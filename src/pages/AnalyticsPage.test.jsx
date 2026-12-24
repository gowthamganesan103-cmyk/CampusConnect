import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DemoProvider } from '../context/DemoContext';
import { ToastProvider } from '../context/ToastContext';
import { AnalyticsPage } from './AdminPages';

function renderAnalytics() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <DemoProvider>
          <AnalyticsPage />
        </DemoProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe('admin analytics page', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders analytics metrics from demo data', () => {
    renderAnalytics();

    expect(screen.getByText('Students')).toBeInTheDocument();
    expect(screen.getByText('Recruiters')).toBeInTheDocument();
    expect(screen.getByText('Opportunities')).toBeInTheDocument();
    expect(screen.getByText('Applications')).toBeInTheDocument();
  });

  it('explains that charts use illustrative demo data', () => {
    renderAnalytics();

    expect(screen.getByText(/illustrative demo data/i)).toBeInTheDocument();
    expect(screen.getByText(/local demo state/i)).toBeInTheDocument();
  });

  it('exports analytics CSV and displays a success notification', () => {
    const createObjectURL = vi.fn(() => 'blob:test-csv');
    const revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURL,
    });

    renderAnalytics();
    fireEvent.click(screen.getByRole('button', { name: /export csv/i }));

    expect(createObjectURL).toHaveBeenCalledOnce();
    const blob = createObjectURL.mock.calls[0][0];
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('text/csv');

    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test-csv');
    expect(screen.getByRole('status')).toHaveTextContent('Analytics CSV downloaded.');
  });
});
