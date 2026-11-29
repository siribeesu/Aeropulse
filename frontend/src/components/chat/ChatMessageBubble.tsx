import React from 'react';
import { 
  Bot, 
  User, 
  CheckCircle, 
  HeartPulse,
  Leaf,
  Layers,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Sparkles
} from 'lucide-react';
import { ChatMessage } from '../../types';

interface ChatMessageBubbleProps {
  msg: ChatMessage;
  idx: number;
  speakingIndex: number | null;
  copiedIndex: number | null;
  onToggleSpeech: (text: string, index: number) => void;
  onCopy: (text: string, index: number) => void;
  onSelectPrompt: (prompt: string) => void;
}

function getFullMessageText(msg: ChatMessage): string {
  if (msg.structured_explanation) {
    const se = msg.structured_explanation;
    return [
      se.current_situation,
      se.identified_risk,
      se.recommended_action,
      se.expected_benefit,
      se.environmental_impact
    ]
      .filter(Boolean)
      .join('\n\n');
  }
  return msg.content;
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  msg,
  idx,
  speakingIndex,
  copiedIndex,
  onToggleSpeech,
  onCopy,
  onSelectPrompt
}) => {
  const fullText = getFullMessageText(msg);

  return (
    <div className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs ${
          msg.role === 'user' ? 'bg-slate-800' : 'bg-gradient-to-tr from-emerald-600 to-teal-500'
        }`}
      >
        {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[85%] rounded-3xl p-4 text-xs sm:text-sm leading-relaxed ${
          msg.role === 'user'
            ? 'bg-slate-900 text-white rounded-tr-xs'
            : 'bg-slate-50/90 border border-slate-200/90 text-slate-800 rounded-tl-xs shadow-2xs'
        }`}
      >
        {/* If Structured Explanation is present, highlight the 5 sections */}
        {msg.structured_explanation &&
        (msg.structured_explanation.current_situation || msg.structured_explanation.identified_risk) ? (
          <div className="space-y-2.5">
            {msg.structured_explanation.current_situation && (
              <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5 mb-1">
                  <Layers className="w-3.5 h-3.5 text-teal-600" />
                  1. Current Situation
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {msg.structured_explanation.current_situation}
                </p>
              </div>
            )}

            {msg.structured_explanation.identified_risk && (
              <div className="p-3 rounded-2xl bg-rose-50/80 border border-rose-200/90">
                <div className="font-bold text-xs text-rose-950 flex items-center gap-1.5 mb-1">
                  <HeartPulse className="w-3.5 h-3.5 text-rose-600" />
                  2. Identified Risk
                </div>
                <p className="text-xs text-rose-900 leading-relaxed">
                  {msg.structured_explanation.identified_risk}
                </p>
              </div>
            )}

            {msg.structured_explanation.recommended_action && (
              <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200/90">
                <div className="font-bold text-xs text-emerald-950 flex items-center gap-1.5 mb-1">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  3. Recommended Action
                </div>
                <p className="text-xs text-emerald-900 whitespace-pre-line leading-relaxed">
                  {msg.structured_explanation.recommended_action}
                </p>
              </div>
            )}

            {msg.structured_explanation.expected_benefit && (
              <div className="p-3 rounded-2xl bg-teal-50/80 border border-teal-200/90">
                <div className="font-bold text-xs text-teal-950 flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  4. Expected Benefit
                </div>
                <p className="text-xs text-teal-900 leading-relaxed">
                  {msg.structured_explanation.expected_benefit}
                </p>
              </div>
            )}

            {msg.structured_explanation.environmental_impact && (
              <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200">
                <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5 mb-1">
                  <Leaf className="w-3.5 h-3.5 text-emerald-700" />
                  5. Environmental & Climate Impact
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {msg.structured_explanation.environmental_impact}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
        )}

        {/* Follow-up question pills */}
        {msg.suggested_followups && msg.suggested_followups.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-200/70 space-y-1.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Suggested Follow-ups:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {msg.suggested_followups.map((f, fi) => (
                <button
                  key={fi}
                  onClick={() => onSelectPrompt(f)}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-2xs transition"
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Action Footer: Copy + Speech Audio Readout */}
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/50 text-[10px]">
          {msg.role === 'assistant' ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleSpeech(fullText, idx)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border transition ${
                  speakingIndex === idx
                    ? 'bg-emerald-100 border-emerald-300 text-emerald-800 font-bold'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-emerald-700'
                }`}
                title={speakingIndex === idx ? 'Stop speaking' : "Listen to Aura's guidance"}
              >
                {speakingIndex === idx ? (
                  <>
                    <VolumeX className="w-3 h-3 text-emerald-700 animate-pulse" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3 h-3 text-slate-500" />
                    <span>Read Aloud</span>
                  </>
                )}
              </button>

              <button
                onClick={() => onCopy(fullText, idx)}
                className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-emerald-700 transition"
                title="Copy message to clipboard"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700 font-bold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-slate-500" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <span className="text-slate-400 font-medium">You</span>
          )}

          <span className={msg.role === 'user' ? 'text-slate-400' : 'text-slate-400'}>
            {msg.timestamp || 'Just now'}
          </span>
        </div>
      </div>
    </div>
  );
};
