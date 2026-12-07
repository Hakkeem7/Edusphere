import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Mic,
  Volume2,
  VolumeX,
  RotateCcw,
  User,
  ShieldCheck,
  Globe,
  ExternalLink,
  ChevronRight,
  Loader2,
  Square,
  Play,
} from 'lucide-react';
import { Student, ChatMessage } from '../types/index.ts';
import { api } from '../services/api.ts';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';

interface ChatPageProps {
  student: Student;
  currentUserRole: string;
  onOpenVoiceModal: () => void;
  onNavigate: (page: string) => void;
}

export const ChatPage: React.FC<ChatPageProps> = ({
  student,
  currentUserRole,
  onOpenVoiceModal,
  onNavigate,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      role: 'assistant',
      content: `Hello! I'm EduSphere AI.\n\nI can help you understand academic progress, explore demonstrated skills, organize achievements, and discover useful learning opportunities grounded in verified educational records.\n\nWhat would you like to explore today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [synthesizingTTSId, setSynthesizingTTSId] = useState<string | null>(null);
  const [enableSearch, setEnableSearch] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const studentQuestions = [
    'What are my strongest subjects?',
    'Show my academic progress over time.',
    'What skills have I demonstrated with verified evidence?',
    'What learning activities match my interests?',
    'What should I focus on next for my development goals?',
  ];

  const teacherQuestions = [
    "Summarize this student's progress and GPA trajectory.",
    "What evidence supports this student's interests?",
    'Suggest activities aligned with AP Computer Science mastery.',
    'Explain recent academic changes and missing data.',
  ];

  const parentQuestions = [
    'Explain the available progress report in plain language.',
    'What learning activities could we explore at home to support robotics?',
    'Which development goals are currently being tracked?',
  ];

  const activeSuggestions =
    currentUserRole === 'teacher'
      ? teacherQuestions
      : currentUserRole === 'parent'
      ? parentQuestions
      : studentQuestions;

  const handleSend = async (messageText: string) => {
    const textToSend = messageText.trim();
    if (!textToSend || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-usr-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.chatWithAI(student.id, textToSend, enableSearch);

      const aiMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: 'assistant',
        content: response.text || 'No response returned.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        groundingSources: response.citations,
        toolCalled: response.toolUsed,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        role: 'assistant',
        content: `Notice: ${err?.message || 'Failed to synthesize response. Ensure authorized student context is valid.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayTTS = async (msg: ChatMessage) => {
    if (playingAudioId === msg.id) {
      audioPlayerRef.current?.pause();
      setPlayingAudioId(null);
      return;
    }

    if (msg.audioBase64) {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.src = `data:audio/wav;base64,${msg.audioBase64}`;
        audioPlayerRef.current.play();
        setPlayingAudioId(msg.id);
      }
      return;
    }

    // Call TTS backend
    setSynthesizingTTSId(msg.id);
    try {
      const res = await api.textToSpeech(msg.content.slice(0, 500));
      if (res?.audioBase64) {
        msg.audioBase64 = res.audioBase64;
        if (audioPlayerRef.current) {
          audioPlayerRef.current.src = `data:audio/wav;base64,${res.audioBase64}`;
          audioPlayerRef.current.play();
          setPlayingAudioId(msg.id);
        }
      }
    } catch (e) {
      console.warn('TTS playback error:', e);
    } finally {
      setSynthesizingTTSId(null);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `msg-reset-${Date.now()}`,
        role: 'assistant',
        content: `Chat session refreshed. What aspect of ${student.firstName}'s development would you like to review?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto h-[calc(100vh-6rem)] flex flex-col space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center font-bold text-sm shadow-sm">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base text-[#0F172A]">EduSphere Assistant</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]">
                Gemini 3.8 Flash
              </span>
            </div>
            <p className="text-xs text-[#475569]">
              Grounded in verified records for <strong>{student.firstName} {student.lastName}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setEnableSearch(!enableSearch)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
              enableSearch
                ? 'bg-sky-50 border-sky-400 text-[#0284C7]'
                : 'bg-white border-slate-200 text-slate-500'
            }`}
            title="Enable Google Search Grounding for current academic opportunities"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Search Grounding: {enableSearch ? 'ON' : 'OFF'}</span>
          </button>

          <button
            onClick={onOpenVoiceModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Voice Mode</span>
          </button>

          <button
            onClick={handleResetChat}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            title="Reset Conversation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Chat Conversation Container */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isSynthesizing = synthesizingTTSId === msg.id;
          const isPlaying = playingAudioId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 shadow-xs ${
                  isUser
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-gradient-to-tr from-[#0C1B33] to-[#0284C7] text-white'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4 text-[#38BDF8]" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-3xl p-4 text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-[#0284C7] text-white rounded-tr-xs shadow-md'
                    : 'bg-[#F0F9FF] text-[#0F172A] border border-[#BAE6FD] rounded-tl-xs shadow-xs'
                }`}
              >
                <div className="whitespace-pre-line font-normal">{msg.content}</div>

                {/* Citations from Google Search Grounding */}
                {msg.groundingSources && msg.groundingSources.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-[#BAE6FD] text-xs">
                    <span className="font-bold text-[#0284C7] flex items-center gap-1 mb-1">
                      <Globe className="w-3.5 h-3.5" />
                      Google Search Grounding Sources:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.groundingSources.map((c, i) => (
                        <a
                          key={i}
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2 py-0.5 rounded-md bg-white border border-[#BAE6FD] text-[11px] text-[#0284C7] hover:underline flex items-center gap-1"
                        >
                          <span>{c.title}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer bar on message with timestamp and TTS button */}
                <div
                  className={`mt-2 flex items-center justify-between text-[10px] ${
                    isUser ? 'text-white/80' : 'text-[#64748B]'
                  }`}
                >
                  <span>{msg.timestamp}</span>

                  {!isUser && (
                    <button
                      onClick={() => handlePlayTTS(msg)}
                      disabled={isSynthesizing}
                      className="flex items-center gap-1 font-semibold text-[#0284C7] hover:text-[#0369A1] transition-colors ml-4 cursor-pointer"
                      title="Speak using Gemini 3.8 Flash TTS"
                    >
                      {isSynthesizing ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" /> Synthesizing Voice...
                        </>
                      ) : isPlaying ? (
                        <>
                          <Square className="w-3 h-3 fill-current text-rose-600" /> Stop Speaking
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" /> Listen (Gemini TTS)
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#0C1B33] to-[#0284C7] text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#38BDF8]" />
            </div>
            <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs text-[#475569] flex items-center gap-2 shadow-xs">
              <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
              <span>Retrieving authorized academic records &amp; synthesizing grounded explanation...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-[#64748B] font-semibold text-[11px] shrink-0 mr-1">Suggested:</span>
        {activeSuggestions.map((q) => (
          <button
            key={q}
            onClick={() => handleSend(q)}
            className="shrink-0 px-3 py-1.5 rounded-full bg-white hover:bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD] font-medium transition-colors shadow-2xs"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="flex items-center gap-2 p-2 rounded-2xl bg-white border border-[#BAE6FD] shadow-xs"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask about ${student.firstName}'s grades, verified portfolio, or next learning steps...`}
          className="flex-1 px-4 py-2 text-xs sm:text-sm bg-transparent text-[#0F172A] focus:outline-hidden"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="p-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-xs transition-colors disabled:opacity-40 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      <audio
        ref={audioPlayerRef}
        onEnded={() => setPlayingAudioId(null)}
        className="hidden"
      />
    </div>
  );
};
