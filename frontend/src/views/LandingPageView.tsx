import React from 'react';
import { AirQualityData, UserProfile } from '../types';
import { LandingHero } from '../components/landing/LandingHero';
import { LandingFeatures } from '../components/landing/LandingFeatures';
import { LandingCommuteSimulator } from '../components/landing/LandingCommuteSimulator';
import { LandingFaq } from '../components/landing/LandingFaq';

interface LandingPageViewProps {
  airData: AirQualityData | null;
  userProfile: UserProfile | null;
  onLaunchDashboard: () => void;
  onOpenAssistant: () => void;
  onOpenOnboarding: () => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({
  airData,
  userProfile,
  onLaunchDashboard,
  onOpenAssistant,
  onOpenOnboarding,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* 1 & 2. Navigation Header and Hero Section */}
      <LandingHero
        airData={airData}
        userProfile={userProfile}
        onLaunchDashboard={onLaunchDashboard}
        onOpenAssistant={onOpenAssistant}
        onOpenOnboarding={onOpenOnboarding}
      />

      {/* 3. Six Core Feature Modules */}
      <LandingFeatures />

      {/* 4. Interactive Commute Simulator */}
      <LandingCommuteSimulator />

      {/* 5, 6 & 7. Science Principles, FAQ Accordion, Call-to-Action, and Footer */}
      <LandingFaq onLaunchDashboard={onLaunchDashboard} />
    </div>
  );
};
