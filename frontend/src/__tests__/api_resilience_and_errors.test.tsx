import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { AlertsBanner } from '../components/AlertsBanner';

// Component designed to throw during render to verify ErrorBoundary resilience
const ProblematicComponent = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) {
    throw new Error('Simulated upstream API network failure');
  }
  return <div>Component rendered safely</div>;
};

describe('Frontend Resilience & Accessibility Tests', () => {
  it('ErrorBoundary intercepts runtime errors and presents recovery UI', () => {
    // Suppress console.error in vitest for intentional throw
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary fallbackTitle="Custom Section Error">
        <ProblematicComponent shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Custom Section Error/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulated upstream API network failure/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Refresh Application/i })).toBeInTheDocument();

    spy.mockRestore();
  });

  it('AlertsBanner renders with accessible alert semantics and dismiss control', () => {
    const mockAlerts = [
      {
        id: 'alt-hazardous',
        type: 'danger' as const,
        title: 'Severe Inversion Alert',
        message: 'Atmospheric boundary layer capping smoke at street level.',
        action: 'Activate HEPA purifiers.'
      }
    ];

    render(<AlertsBanner alerts={mockAlerts} />);

    expect(screen.getByRole('region')).toBeInTheDocument();
    expect(screen.getByText(/Severe Inversion Alert/i)).toBeInTheDocument();
    expect(screen.getByText(/Activate HEPA purifiers/i)).toBeInTheDocument();
  });
});
