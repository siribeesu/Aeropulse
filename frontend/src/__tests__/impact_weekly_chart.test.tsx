import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { ImpactWeeklyChart } from '../components/impact/ImpactWeeklyChart';

describe('ImpactWeeklyChart Component', () => {
  const mockData = [
    { day: 'Mon', co2_saved: 4.2 },
    { day: 'Tue', co2_saved: 5.1 },
    { day: 'Wed', co2_saved: 3.8 },
    { day: 'Thu', co2_saved: 6.0 },
    { day: 'Fri', co2_saved: 7.5 }
  ];

  it('renders accessible screen-reader table alternative with full data rows', () => {
    render(<ImpactWeeklyChart data={mockData} />);

    // Screen reader accessible header
    expect(
      screen.getByRole('heading', { level: 4, name: /Weekly Carbon Avoidance Summary Table/i })
    ).toBeInTheDocument();

    // Verify accessible table rows
    expect(screen.getByText('Mon')).toBeInTheDocument();
    expect(screen.getByText('4.2 kg')).toBeInTheDocument();
    expect(screen.getByText('Fri')).toBeInTheDocument();
    expect(screen.getByText('7.5 kg')).toBeInTheDocument();
  });
});
