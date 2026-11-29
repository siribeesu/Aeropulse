import React from 'react';
import { Flower2, AlertTriangle } from 'lucide-react';
import { IndoorPlant } from '../../types';

interface IndoorPlantsGuideProps {
  plantsData: { plants: IndoorPlant[]; scientific_summary: string } | null;
}

export const IndoorPlantsGuide: React.FC<IndoorPlantsGuideProps> = ({ plantsData }) => {
  return (
    <div className="space-y-6">
      {/* Scientific Disclaimer on Plants */}
      <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 text-amber-950 space-y-2">
        <h4 className="font-bold text-sm flex items-center gap-2 text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          Scientific Consensus: Plants vs Urban Smog
        </h4>
        <p className="text-xs text-amber-900/90 leading-relaxed">
          {plantsData?.scientific_summary}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plantsData?.plants.map((plant, idx) => (
          <div key={idx} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Flower2 className="w-4 h-4 text-emerald-600" />
                  {plant.name}
                </h3>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {plant.care_level}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="font-bold text-[11px] text-slate-800 block mb-0.5">Scientific Benefit:</span>
                  <p className="text-xs text-slate-600">{plant.scientific_fact}</p>
                </div>

                <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-100">
                  <span className="font-bold text-[11px] text-rose-950 block mb-0.5">Realistic Limitation:</span>
                  <p className="text-xs text-rose-900">{plant.realistic_limitation}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Best Placement:</span> {plant.best_placement}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
