import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  CheckCircle, 
  AlertTriangle,
  HeartPulse,
  Leaf,
  Layers,
  Volume2,
  VolumeX,
  Copy,
  Check,
  RotateCcw
} from 'lucide-react';
import { AirQualityData, UserProfile, ChatMessage } from '../types';
import { api } from '../api';

interface AIAssistantViewProps {
  airData: AirQualityData | null;
  userProfile: UserProfile | null;
  initialPrompt?: string;
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  airData,
  userProfile,
  initialPrompt
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `Hello ${userProfile?.name || 'there'}! I'm your environmental advisor Aura. I have loaded real-time atmospheric data for ${airData?.city || 'your area'} (Current AQI: ${airData?.pollutants.aqi_us || 140}, PM2.5: ${airData?.pollutants.pm2_5 || 55} µg/m³). How can I help protect your household and daily routine today?`,
      suggested_followups: [
        "Is it safe to go jogging outside today?",
        "Can I open my windows right now?",
        "What precautions should children and seniors take today?",
        "What should I do if my indoor air quality is poor?"
      ]
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleSpeech = (text: string, index: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingIndex === index) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*_#`[\]()]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);
    setSpeakingIndex(index);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (text: string, index: number) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  const handleResetChat = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingIndex(null);
    setMessages([
      {
        role: 'assistant',
        content: `Conversation refreshed. Currently monitoring ${airData?.city || 'Local Area'} (AQI: ${airData?.pollutants.aqi_us || 140}, PM2.5: ${airData?.pollutants.pm2_5 || 55} µg/m³). Ask me any question about outdoor activities, home filtration, or commute safety!`,
        suggested_followups: [
          "Is it safe to go jogging outside today?",
          "Can I open my windows right now?",
          "When should I wear an N95 mask?"
        ]
      }
    ]);
  };

  const handleSend = useCallback(async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.sendChatMessage(
        textToSend,
        messages,
        airData,
        userProfile
      );

      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: response.reply,
        structured_explanation: response.structured_explanation,
        suggested_followups: response.suggested_followups,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: "I encountered a momentary connection issue. However, given current ambient conditions, remember to keep windows sealed if AQI > 150 and wear an N95 respirator if commuting.",
          suggested_followups: ["When will air quality improve?", "Can I open windows?"]
        }
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, airData, userProfile]);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      const timer = setTimeout(() => {
        handleSend(initialPrompt);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [initialPrompt, handleSend]);

  const categorizedPrompts = [
    { label: "🏃 Jogging Safety", prompt: "Is it safe to go jogging outside today?" },
    { label: "🪟 Window Ventilation", prompt: "Can I open my windows right now given current pollution?" },
    { label: "👶 Children & Seniors", prompt: "What precautions should children and seniors take today?" },
    { label: "😷 N95 vs Surgical", prompt: "When should I wear an N95 respirator versus a surgical mask?" },
    { label: "🚗 Clean Commuting", prompt: "How can I reduce pollution and personal exposure while commuting?" },
    { label: "💨 Indoor Purifier", prompt: "What fan speed and settings should I run my HEPA purifier at today?" }
  ];

  const getFullMessageText = (msg: ChatMessage) => {
    if (msg.structured_explanation) {
      const se = msg.structured_explanation;
      return [
        se.current_situation && `Current Situation: ${se.current_situation}`,
        se.identified_risk && `Identified Risk: ${se.identified_risk}`,
        se.recommended_action && `Recommended Action: ${se.recommended_action}`,
        se.expected_benefit && `Expected Benefit: ${se.expected_benefit}`,
        se.environmental_impact && `Environmental Impact: ${se.environmental_impact}`
      ].filter(Boolean).join('\n\n') || msg.content;
    }
    return msg.content;
  };

  return (
    <div className="w-full space-y-4 pb-12 animate-in fade-in duration-300">
      
      {/* Header Context Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white p-5 rounded-3xl shadow-sm border border-emerald-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shadow-inner">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
              Aura Environmental AI Advisor
              <span className="text-[10px] bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 px-2 py-0.5 rounded-full font-bold">
                Live Sensor Grounded
              </span>
            </h2>
            <p className="text-xs text-emerald-100/80">
              Linked to {airData?.city || 'Local Area'} (AQI: {airData?.pollutants.aqi_us}, PM2.5: {airData?.pollutants.pm2_5} µg/m³)
            </p>
          </div>
        </div>

        {/* User Context Chips & Reset */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <span className="bg-white/10 px-2.5 py-1 rounded-xl text-emerald-200">
              {userProfile?.occupation || 'Working Professional'}
            </span>
            <span className="bg-white/10 px-2.5 py-1 rounded-xl text-emerald-200">
              {userProfile?.budget_preference || 'Moderate'} Budget
            </span>
          </div>

          <button
            onClick={handleResetChat}
            title="Reset conversation"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-200 transition text-xs flex items-center gap-1 border border-white/10"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Medical & Safety Disclaimer Notice */}
      <div className="px-4 py-2.5 bg-amber-50/90 border border-amber-200/80 rounded-2xl text-[11px] text-amber-900 flex items-center gap-2.5 shadow-2xs">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Medical Notice:</strong> Recommendations are environmental safety precautions, not clinical diagnoses. For acute respiratory distress or chest tightness, seek immediate medical care.
        </span>
      </div>

      {/* Interactive Quick Inquiries Pills */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Suggested Inquiries
          </span>
          <span className="text-[10px] text-slate-400 font-medium">Click to ask Aura instantly</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {categorizedPrompts.map((item, i) => (
            <button
              key={i}
              onClick={() => handleSend(item.prompt)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 shadow-2xs hover:shadow-xs hover:border-emerald-300 transition flex items-center gap-1.5 active:scale-98"
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-4 sm:p-6 min-h-[460px] max-h-[620px] overflow-y-auto space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs ${
              msg.role === 'user' ? 'bg-slate-800' : 'bg-gradient-to-tr from-emerald-600 to-teal-500'
            }`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div className={`max-w-[85%] rounded-3xl p-4 text-xs sm:text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-slate-900 text-white rounded-tr-xs'
                : 'bg-slate-50/90 border border-slate-200/90 text-slate-800 rounded-tl-xs shadow-2xs'
            }`}>
              {/* If Structured Explanation is present, highlight the 5 sections */}
              {msg.structured_explanation && (msg.structured_explanation.current_situation || msg.structured_explanation.identified_risk) ? (
                <div className="space-y-2.5">
                  {msg.structured_explanation.current_situation && (
                    <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5 mb-1">
                        <Layers className="w-3.5 h-3.5 text-teal-600" />
                        1. Current Situation
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{msg.structured_explanation.current_situation}</p>
                    </div>
                  )}

                  {msg.structured_explanation.identified_risk && (
                    <div className="p-3 rounded-2xl bg-rose-50/80 border border-rose-200/90">
                      <div className="font-bold text-xs text-rose-950 flex items-center gap-1.5 mb-1">
                        <HeartPulse className="w-3.5 h-3.5 text-rose-600" />
                        2. Identified Risk
                      </div>
                      <p className="text-xs text-rose-900 leading-relaxed">{msg.structured_explanation.identified_risk}</p>
                    </div>
                  )}

                  {msg.structured_explanation.recommended_action && (
                    <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200/90">
                      <div className="font-bold text-xs text-emerald-950 flex items-center gap-1.5 mb-1">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        3. Recommended Action
                      </div>
                      <p className="text-xs text-emerald-900 whitespace-pre-line leading-relaxed">{msg.structured_explanation.recommended_action}</p>
                    </div>
                  )}

                  {msg.structured_explanation.expected_benefit && (
                    <div className="p-3 rounded-2xl bg-teal-50/80 border border-teal-200/90">
                      <div className="font-bold text-xs text-teal-950 flex items-center gap-1.5 mb-1">
                        <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                        4. Expected Benefit
                      </div>
                      <p className="text-xs text-teal-900 leading-relaxed">{msg.structured_explanation.expected_benefit}</p>
                    </div>
                  )}

                  {msg.structured_explanation.environmental_impact && (
                    <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5 mb-1">
                        <Leaf className="w-3.5 h-3.5 text-emerald-700" />
                        5. Environmental & Climate Impact
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{msg.structured_explanation.environmental_impact}</p>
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
                        onClick={() => handleSend(f)}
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
                    {/* Speech synthesis toggle */}
                    <button
                      onClick={() => handleToggleSpeech(getFullMessageText(msg), idx)}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border transition ${
                        speakingIndex === idx 
                          ? 'bg-emerald-100 border-emerald-300 text-emerald-800 font-bold'
                          : 'bg-white border-slate-200 text-slate-600 hover:text-emerald-700'
                      }`}
                      title={speakingIndex === idx ? "Stop speaking" : "Listen to Aura's guidance"}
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

                    {/* Copy to clipboard */}
                    <button
                      onClick={() => handleCopy(getFullMessageText(msg), idx)}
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
                  <div />
                )}

                {msg.timestamp && (
                  <span className={`${msg.role === 'user' ? 'text-slate-400' : 'text-slate-500'}`}>
                    {msg.timestamp}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-600 flex items-center gap-3">
              <div className="flex gap-1 items-center">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span>Analyzing atmospheric readings and synthesizing personalized recommendation...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex gap-2"
        role="search"
        aria-label="Ask Aura advisor"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Aura anything about smog, masks, windows, exercise, purifiers, or commuting..."
          aria-label="Ask Aura about air quality, routines, or indoor protection"
          className="flex-1 px-4 py-3 text-xs sm:text-sm bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs text-slate-800 placeholder-slate-400"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          aria-label="Send question to Aura"
          className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold text-xs sm:text-sm rounded-2xl shadow-md shadow-emerald-600/20 transition flex items-center gap-2 shrink-0 active:scale-98"
        >
          <span>Ask</span>
          <Send className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>

    </div>
  );
};
