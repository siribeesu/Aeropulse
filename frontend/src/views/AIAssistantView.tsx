import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  ShieldAlert, 
  CheckCircle, 
  RefreshCw, 
  AlertTriangle,
  Lightbulb,
  HeartPulse,
  Leaf,
  Layers,
  ArrowRight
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
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      handleSend(initialPrompt);
    }
  }, [initialPrompt]);

  const handleSend = async (messageText?: string) => {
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
  };

  const samplePrompts = [
    "Is it safe to go jogging outside today?",
    "Can I open my windows right now?",
    "How can I protect my family from winter smog?",
    "What precautions should children take today?",
    "How can I reduce pollution while commuting?",
    "What should I do if my indoor air quality is poor?"
  ];

  return (
    <div className="w-full space-y-4 pb-12 animate-in fade-in duration-300">
      
      {/* Header Context Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-5 rounded-3xl shadow-sm border border-emerald-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shadow-inner">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-base tracking-tight text-white flex items-center gap-2">
              Aura Environmental AI Advisor
              <span className="text-[10px] bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 px-2 py-0.5 rounded-full font-bold">
                Context-Grounded
              </span>
            </h2>
            <p className="text-xs text-emerald-100/80">
              Linked to {airData?.city || 'Local Area'} (AQI: {airData?.pollutants.aqi_us}, PM2.5: {airData?.pollutants.pm2_5} µg/m³)
            </p>
          </div>
        </div>

        {/* User Context Chips */}
        <div className="flex flex-wrap gap-1.5 self-start sm:self-center text-[11px]">
          <span className="bg-white/10 px-2.5 py-1 rounded-xl text-emerald-200">
            {userProfile?.occupation || 'Working Professional'}
          </span>
          <span className="bg-white/10 px-2.5 py-1 rounded-xl text-emerald-200">
            {userProfile?.budget_preference || 'Moderate'} Budget
          </span>
        </div>
      </div>

      {/* Medical & Safety Disclaimer Notice */}
      <div className="px-4 py-2 bg-amber-50 border border-amber-200 rounded-2xl text-[11px] text-amber-900 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Medical Notice:</strong> Recommendations are environmental safety precautions, not clinical diagnoses. For acute respiratory distress or chest pain, seek immediate emergency medical care.
        </span>
      </div>

      {/* Suggested Questions Pills */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block px-1">
          Quick Inquiries
        </span>
        <div className="flex flex-wrap gap-2">
          {samplePrompts.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSend(q)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 shadow-2xs transition flex items-center gap-1.5"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{q}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-4 sm:p-6 min-h-[450px] max-h-[600px] overflow-y-auto space-y-4">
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
                : 'bg-slate-50 border border-slate-200/80 text-slate-800 rounded-tl-xs'
            }`}>
              {/* If Structured Explanation is present, highlight the 5 sections elegantly */}
              {msg.structured_explanation && (msg.structured_explanation.current_situation || msg.structured_explanation.identified_risk) ? (
                <div className="space-y-3">
                  {msg.structured_explanation.current_situation && (
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5 mb-0.5">
                        <Layers className="w-3.5 h-3.5 text-teal-600" />
                        1. Current Situation
                      </div>
                      <p className="text-xs text-slate-700">{msg.structured_explanation.current_situation}</p>
                    </div>
                  )}

                  {msg.structured_explanation.identified_risk && (
                    <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-200">
                      <div className="font-bold text-xs text-rose-950 flex items-center gap-1.5 mb-0.5">
                        <HeartPulse className="w-3.5 h-3.5 text-rose-600" />
                        2. Identified Risk
                      </div>
                      <p className="text-xs text-rose-900">{msg.structured_explanation.identified_risk}</p>
                    </div>
                  )}

                  {msg.structured_explanation.recommended_action && (
                    <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                      <div className="font-bold text-xs text-emerald-950 flex items-center gap-1.5 mb-0.5">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        3. Recommended Action
                      </div>
                      <p className="text-xs text-emerald-900 whitespace-pre-line">{msg.structured_explanation.recommended_action}</p>
                    </div>
                  )}

                  {msg.structured_explanation.expected_benefit && (
                    <div className="p-2.5 rounded-xl bg-teal-50/70 border border-teal-200">
                      <div className="font-bold text-xs text-teal-950 flex items-center gap-1.5 mb-0.5">
                        <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                        4. Expected Benefit
                      </div>
                      <p className="text-xs text-teal-900">{msg.structured_explanation.expected_benefit}</p>
                    </div>
                  )}

                  {msg.structured_explanation.environmental_impact && (
                    <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5 mb-0.5">
                        <Leaf className="w-3.5 h-3.5 text-emerald-700" />
                        5. Environmental & Climate Impact
                      </div>
                      <p className="text-xs text-slate-700">{msg.structured_explanation.environmental_impact}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="whitespace-pre-wrap">{msg.content}</div>
              )}

              {/* Follow-up question pills */}
              {msg.suggested_followups && msg.suggested_followups.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-200/60 space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                    Suggested Next Questions:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggested_followups.map((f, fi) => (
                      <button
                        key={fi}
                        onClick={() => handleSend(f)}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 transition"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {msg.timestamp && (
                <span className={`text-[10px] block mt-1.5 ${msg.role === 'user' ? 'text-slate-400 text-right' : 'text-slate-600'}`}>
                  {msg.timestamp}
                </span>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-500 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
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
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Aura anything about smog, masks, windows, exercise, purifiers, or commuting..."
          className="flex-1 px-4 py-3 text-xs sm:text-sm bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs text-slate-800 placeholder-slate-400"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold text-xs sm:text-sm rounded-2xl shadow-md shadow-emerald-600/20 transition flex items-center gap-2 shrink-0"
        >
          <span>Ask</span>
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};
