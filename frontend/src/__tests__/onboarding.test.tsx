import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { OnboardingModal } from '../components/OnboardingModal';

describe('OnboardingModal Component', () => {
  const mockProfile = {
    name: 'Jane Doe',
    city: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.2090,
    age_group: '26-40',
    occupation: 'Working Professional',
    transport_mode: 'Petrol/Diesel Car',
    typical_outdoor_activity: 'Daily Commute',
    household_type: 'Apartment close to main road',
    budget_preference: 'Moderate',
    vulnerable_members: 'children,elderly',
    main_concerns: 'Winter smog'
  };

  it('renders step 1 inputs and labels correctly when open', () => {
    const handleClose = vi.fn();
    const handleSave = vi.fn();

    render(
      <OnboardingModal
        isOpen={true}
        onClose={handleClose}
        currentProfile={mockProfile}
        onSaveProfile={handleSave}
      />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(/Your Name \/ Household Handle/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Primary City/i)).toBeInTheDocument();
  });

  it('advances through the wizard steps when clicking Continue', () => {
    const handleClose = vi.fn();
    const handleSave = vi.fn();

    render(
      <OnboardingModal
        isOpen={true}
        onClose={handleClose}
        currentProfile={mockProfile}
        onSaveProfile={handleSave}
      />
    );

    const continueBtn = screen.getByRole('button', { name: /continue/i });
    fireEvent.click(continueBtn);

    // Step 2: Occupation & Commute
    expect(screen.getByText(/Daily Routine & Commuting/i)).toBeInTheDocument();
  });

  it('closes when Escape key is pressed', () => {
    const handleClose = vi.fn();
    const handleSave = vi.fn();

    render(
      <OnboardingModal
        isOpen={true}
        onClose={handleClose}
        currentProfile={mockProfile}
        onSaveProfile={handleSave}
      />
    );

    fireEvent.keyDown(window, { key: 'Escape', code: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
