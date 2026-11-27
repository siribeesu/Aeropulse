import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Briefcase, 
  Car, 
  Activity, 
  Home, 
  Wallet, 
  ShieldAlert, 
  Check, 
  Sparkles,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { UserProfile } from '../types';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: UserProfile | null;
  onSaveProfile: (profile: Partial<UserProfile>) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onSaveProfile
}) => {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [formData, setFormData] = useState<Partial<UserProfile>>({
    name: currentProfile?.name || 'Resident',
    city: currentProfile?.city || 'New Delhi',
    age_group: currentProfile?.age_group || '26-40',
    occupation: currentProfile?.occupation || 'Working Professional',
    transport_mode: currentProfile?.transport_mode || 'Petrol/Diesel Car',
    typical_outdoor_activity: currentProfile?.typical_outdoor_activity || 'Daily Commute',
    household_type: currentProfile?.household_type || 'Apartment close to main road',
    budget_preference: currentProfile?.budget_preference || 'Moderate',
    vulnerable_members: currentProfile?.vulnerable_members || 'children,elderly',
    main_concerns: currentProfile?.main_concerns || 'Winter smog, child respiratory safety, indoor air'
  });

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFinish = () => {
    onSaveProfile(formData);
    onClose();
  };

  const occupations = [
    'Working Professional',
    'Student / Scholar',
    'Homemaker / Caregiver',
    'Senior Citizen / Retired',
    'Outdoor Worker / Field Operations',
    'Remote / Work-From-Home'
  ];

  const transportModes = [
    'Petrol/Diesel Car',
    'Two-wheeler / Motorbike',
    'Public Transit (Metro / Bus)',
    'Electric Vehicle (EV)',
    'Walking & Bicycle',
    'Carpool / Rideshare'
  ];

  const outdoorHabits = [
    'Morning Jogging / Cardio',
    'Daily Rush-Hour Commute',
    'Evening Park Walk',
    'School Run with Children',
    'Mostly Indoors'
  ];

  const householdTypes = [
    'Apartment close to main road',
    'High-rise apartment (5th+ floor)',
    'Detached single-family house',
    'Suburban residential colony'
  ];

  const budgetTiers = [
    { id: 'Free', label: 'Zero-Budget Solutions', desc: 'Ventilation timing, wet mopping, kitchen habits' },
    { id: 'Low-budget', label: 'Low-Budget ($20 - $60)', desc: 'DIY Corsi-Rosenthal boxes, weather sealing, draft stoppers' },
    { id: 'Moderate', label: 'Moderate ($60 - $200)', desc: 'True HEPA purifiers, high-grade N95 masks, plants' },
    { id: 'Premium', label: 'Advanced ($200+)', desc: 'Smart laser PM2.5 monitors, central filtration, ERV' }
  ];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
    >
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-200">Personalization Wizard</span>
            </div>
            <h3 id="onboarding-modal-title" className="text-lg font-bold text-white mt-0.5">Tailor Your Clean-Air Companion</h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-full hover:bg-white/10 text-white/80 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Close personalization wizard"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-1.5">
          <div 
            className="bg-emerald-600 h-1.5 transition-all duration-300 ease-out"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5">
          
          {/* STEP 1: Location & Demographics */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  Your Location & Identity
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">Helps localize real-time meteorological calculations and winter smog alerts.</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="onboarding-name" className="text-xs font-semibold text-slate-700 block mb-1">Your Name / Household Handle</label>
                  <input
                    id="onboarding-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. Maya or The Sharma Family"
                  />
                </div>

                <div>
                  <label htmlFor="onboarding-city" className="text-xs font-semibold text-slate-700 block mb-1">Primary City</label>
                  <input
                    id="onboarding-city"
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. New Delhi, London, Beijing..."
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Age Bracket</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['Under 18', '18-25', '26-45', '46+'].map((age) => (
                      <button
                        key={age}
                        type="button"
                        onClick={() => setFormData({ ...formData, age_group: age })}
                        className={`py-2 text-xs font-semibold rounded-xl border text-center transition ${
                          formData.age_group === age
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {age}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Occupation & Daily Mobility */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-emerald-600" />
                  Daily Routine & Commuting
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">Customizes peak smog travel protection and transit alternatives.</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Occupation</label>
                <div className="grid grid-cols-2 gap-2">
                  {occupations.map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setFormData({ ...formData, occupation: occ })}
                      className={`p-2.5 text-left text-xs font-semibold rounded-xl border transition ${
                        formData.occupation === occ
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {occ}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Primary Commute Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  {transportModes.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormData({ ...formData, transport_mode: t })}
                      className={`p-2.5 text-left text-xs font-semibold rounded-xl border transition ${
                        formData.transport_mode === t
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Household & Outdoor Habits */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Home className="w-4 h-4 text-emerald-600" />
                  Household Environment & Outdoors
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">Enables accurate window ventilation & indoor particulate advice.</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Typical Outdoor Activity</label>
                <div className="space-y-1.5">
                  {outdoorHabits.map((habit) => (
                    <button
                      key={habit}
                      type="button"
                      onClick={() => setFormData({ ...formData, typical_outdoor_activity: habit })}
                      className={`w-full p-2.5 text-left text-xs font-semibold rounded-xl border transition flex items-center justify-between ${
                        formData.typical_outdoor_activity === habit
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{habit}</span>
                      {formData.typical_outdoor_activity === habit && <Check className="w-4 h-4 text-emerald-600" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Household Type</label>
                <div className="space-y-1.5">
                  {householdTypes.map((ht) => (
                    <button
                      key={ht}
                      type="button"
                      onClick={() => setFormData({ ...formData, household_type: ht })}
                      className={`w-full p-2.5 text-left text-xs font-semibold rounded-xl border transition flex items-center justify-between ${
                        formData.household_type === ht
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{ht}</span>
                      {formData.household_type === ht && <Check className="w-4 h-4 text-emerald-600" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Budget & Vulnerability Flags */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-emerald-600" />
                  Vulnerability & Budget Priorities
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">Ensure advice prioritizes affordable and realistic steps for your loved ones.</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Budget Preference for Air Solutions</label>
                <div className="grid grid-cols-1 gap-2">
                  {budgetTiers.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, budget_preference: tier.id })}
                      className={`p-3 text-left rounded-xl border transition ${
                        formData.budget_preference === tier.id
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">{tier.label}</span>
                        {formData.budget_preference === tier.id && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{tier.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="onboarding-vulnerable" className="text-xs font-semibold text-slate-700 block mb-1">Vulnerable Family Members in Home</label>
                <input
                  id="onboarding-vulnerable"
                  type="text"
                  value={formData.vulnerable_members}
                  onChange={(e) => setFormData({ ...formData, vulnerable_members: e.target.value })}
                  placeholder="e.g. toddlers, elderly parents, asthma sufferer, newborn"
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-[10px] text-slate-400 mt-1">AI will increase caution levels when AQI breaches sensitive thresholds.</p>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          ) : (
            <span className="text-[11px] text-slate-600 font-medium">Step 1 of 4</span>
          )}

          {step < totalSteps ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl flex items-center gap-1.5 shadow-xs transition"
            >
              Continue
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition"
            >
              Save & Activate AI Assistant
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
