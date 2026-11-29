import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  AlertTriangle,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { AirQualityData, UserProfile, ChatMessage } from '../types';
import { api } from '../api';
import { ChatMessageBubble } from '../components/chat/ChatMessageBubble';
import { ChatPromptPills } from '../components/chat/ChatPromptPills';

interface AIAssistantViewProps {
  airData: AirQualityData | null;
  userProfile: UserProfile | null;
  initialPrompt?: string;
}

const CATEGORIZED_PROMPTS = [
  { label: '🏃 Jogging Safety', prompt: 'Is it safe to go jogging outside today?' },
  { label: '🪟 Window Ventilation', prompt: 'Can I open my windows right now given current pollution?' },
  { label: '👶 Children & Seniors', prompt: 'What precautions should children and seniors take today?' },
  { label: '😷 N95 vs Surgical', prompt: 'When should I wear an N95 respirator versus a surgical mask?' },
  { label: '🚗 Clean Commuting', prompt: 'How can I reduce pollution and personal exposure while commuting?' },
  { label: '💨 Indoor Purifier', prompt: 'What fan speed and settings should I run my HEPA purifier at today?' }
];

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
        'Is it safe to go jogging outside today?',
        'Can I open my windows right now?',
        'What precautions should children and seniors take today?',
        'What should I do if my indoor air quality is poor?'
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
    utterance.pitch = 1.0;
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
          'Is it safe to go jogging outside today?',
          'Can I open my windows right now?',
          'When should I wear an N95 mask?'
        ]
      }
    ]);
  };

  const handleSend = useCallback(
    async (messageText?: string) => {
      const textToSend = messageText || input;
      if (!textToSend.trim() || loading) return;

      const userMsg: ChatMessage = {
        role: 'user',
        content: textToSend,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setLoading(true);

      try {
        const response = await api.sendChatMessage(textToSend, messages, airData, userProfile);

        const assistantMsg: ChatMessage = {
          role: 'assistant',
          content: response.reply,
          structured_explanation: response.structured_explanation,
          suggested_followups: response.suggested_followups,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        console.error('Failed to send chat message:', err);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              'I encountered a momentary connection issue. However, given current ambient conditions, remember to keep windows sealed if AQI > 150 and wear an N95 respirator if commuting.',
            suggested_followups: ['When will air quality improve?', 'Can I open windows?']
          }
        ]);
      } finally {
        setLoading(false);
      }
    },
    [input, loading, messages, airData, userProfile]
  );

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      const timer = setTimeout(() => {
        handleSend(initialPrompt);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [initialPrompt, handleSend]);

  return (
    <div className="space-y-4 pb-12 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 shadow-md flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              GenAI Environmental Consultant
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight mt-1">Aura Clean-Air Assistant</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            Grounded in local telemetry ({airData?.city || 'Local'}, AQI {airData?.pollutants.aqi_us || 140}) and health vulnerabilities.
          </p>
        </div>

        <div className="flex items-center gap-2">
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
      <ChatPromptPills prompts={CATEGORIZED_PROMPTS} onSelectPrompt={handleSend} />

      {/* Chat Messages Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-4 sm:p-6 min-h-[460px] max-h-[620px] overflow-y-auto space-y-4">
        {messages.map((msg, idx) => (
          <ChatMessageBubble
            key={idx}
            msg={msg}
            idx={idx}
            speakingIndex={speakingIndex}
            copiedIndex={copiedIndex}
            onToggleSpeech={handleToggleSpeech}
            onCopy={handleCopy}
            onSelectPrompt={handleSend}
          />
        ))}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-3xl rounded-tl-xs bg-slate-50 border border-slate-200 text-xs flex items-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" />
              <span>Analyzing atmospheric chemistry & formulating scientific guidance...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask Aura about ${airData?.city || 'local'} smog, masks, purifiers, or safe exercise...`}
          className="flex-1 bg-white border border-slate-200 rounded-2xl px-4 py-3.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="px-5 py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 text-white font-bold rounded-2xl shadow-md shadow-emerald-600/20 transition flex items-center gap-2 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Ask Aura</span>
        </button>
      </form>
    </div>
  );
};
