import React, { useState } from 'react';
import { Home, Flower2 } from 'lucide-react';
import { AirQualityData } from '../types';
import { useIndoorAir } from '../hooks/useIndoorAir';
import { CADRCalculatorCard } from '../components/indoor/CADRCalculatorCard';
import { IndoorPlantsGuide } from '../components/indoor/IndoorPlantsGuide';
import { IndoorSolutionsGrid } from '../components/indoor/IndoorSolutionsGrid';

interface IndoorAirViewProps {
  airData: AirQualityData;
}

export const IndoorAirView: React.FC<IndoorAirViewProps> = ({ airData }) => {
  const [showPlantsTab, setShowPlantsTab] = useState(false);

  const {
    solutions,
    selectedCategory,
    setSelectedCategory,
    roomLength,
    setRoomLength,
    roomWidth,
    setRoomWidth,
    ceilingHeight,
    setCeilingHeight,
    ach,
    setAch,
    cadrResult,
    plantsData,
  } = useIndoorAir();

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5" />
              Indoor Air Safety
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
            Indoor Air Quality & Clean-Air Solutions
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            When ambient air is hazardous ({airData.city} is currently {airData.pollutants.aqi_us} AQI), indoor sealing, CADR sizing, and mechanical filtration prevent long-term lung injury.
          </p>
        </div>

        {/* Plant vs Solutions Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
          <button
            onClick={() => setShowPlantsTab(false)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              !showPlantsTab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tiered Solutions
          </button>
          <button
            onClick={() => setShowPlantsTab(true)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${
              showPlantsTab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Flower2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Plants Guide</span>
          </button>
        </div>
      </div>

      {/* Interactive HEPA CADR Sizing Calculator Card */}
      <CADRCalculatorCard
        airData={airData}
        roomLength={roomLength}
        setRoomLength={setRoomLength}
        roomWidth={roomWidth}
        setRoomWidth={setRoomWidth}
        ceilingHeight={ceilingHeight}
        setCeilingHeight={setCeilingHeight}
        ach={ach}
        setAch={setAch}
        cadrResult={cadrResult}
      />

      {/* Main Content: Plants Guide or Tiered Solutions */}
      {showPlantsTab ? (
        <IndoorPlantsGuide plantsData={plantsData} />
      ) : (
        <IndoorSolutionsGrid
          solutions={solutions}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />
      )}
    </div>
  );
};
