import React from 'react';

interface PromptOption {
  label: string;
  prompt: string;
}

interface ChatPromptPillsProps {
  prompts: PromptOption[];
  onSelectPrompt: (prompt: string) => void;
}

export const ChatPromptPills: React.FC<ChatPromptPillsProps> = ({ prompts, onSelectPrompt }) => {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Suggested Inquiries
        </span>
        <span className="text-[10px] text-slate-400 font-medium">Click to ask Aura instantly</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {prompts.map((item, i) => (
          <button
            key={i}
            onClick={() => onSelectPrompt(item.prompt)}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 shadow-2xs hover:shadow-xs hover:border-emerald-300 transition flex items-center gap-1.5 active:scale-98"
          >
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
