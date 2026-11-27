import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SettingsModal } from '../components/SettingsModal';

describe('SettingsModal Component', () => {
  const mockProfile = {
    name: 'Dev Tester',
    city: 'London',
    latitude: 51.5074,
    longitude: -0.1278,
    age_group: '26-40',
    occupation: 'Engineer',
    transport_mode: 'Bicycle',
    typical_outdoor_activity: 'Cycling',
    household_type: 'Apartment',
    budget_preference: 'Low-Budget',
    vulnerable_members: 'none',
    main_concerns: 'Air quality'
  };

  it('renders settings details with server-side AI architecture status', () => {
    const handleClose = vi.fn();
    const handleSave = vi.fn();
    const handleOpenOnboarding = vi.fn();

    render(
      <SettingsModal
        isOpen={true}
        onClose={handleClose}
        profile={mockProfile}
        onSaveProfile={handleSave}
        onOpenOnboarding={handleOpenOnboarding}
      />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Settings & System Security/i)).toBeInTheDocument();
    expect(screen.getByText(/Aura GenAI Advisory Architecture/i)).toBeInTheDocument();
    expect(screen.getByText(/Secure Server-Side/i)).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const handleClose = vi.fn();
    const handleSave = vi.fn();
    const handleOpenOnboarding = vi.fn();

    render(
      <SettingsModal
        isOpen={true}
        onClose={handleClose}
        profile={mockProfile}
        onSaveProfile={handleSave}
        onOpenOnboarding={handleOpenOnboarding}
      />
    );

    const closeBtn = screen.getByRole('button', { name: /Close Settings Modal/i });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
