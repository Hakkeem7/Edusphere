import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, X, Loader2, Play, Square } from 'lucide-react';
import { api } from '../services/api.ts';
import { Student } from '../types/index.ts';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  student,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [responseMessage, setResponseMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check Speech Recognition support in browser
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let currentText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentText += event.results[i][0].transcript;
        }
        setTranscript(currentText);
      };

      recognition.onerror = (e: any) => {
        console.warn('Speech recognition error:', e);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  if (!isOpen) return null;

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setResponseMessage('');
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Failed to start speech recognition:', err);
        setIsListening(false);
      }
    }
  };

  const handleSendPrompt = async (textToSend: string) => {
    if (!textToSend.trim() || !student) return;
    setIsLoading(true);
    setResponseMessage('');

    try {
      // Send query to AI backend
      const res = await api.chatWithAI(student.id, textToSend);
      const answer = res.text || 'I could not synthesize a response.';
      setResponseMessage(answer);

      // Trigger TTS with gemini-3.8-flash-tts
      const ttsRes = await api.textToSpeech(answer.slice(0, 400));
      if (ttsRes?.audioBase64) {
        const url = `data:audio/wav;base64,${ttsRes.audioBase64}`;
        setAudioUrl(url);
        if (audioRef.current) {
          audioRef.current.src = url;
          audioRef.current.play();
          setIsPlayingAudio(true);
        }
      }
    } catch (err: any) {
      setResponseMessage(`Notice: ${err?.message || 'Failed to process voice query.'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#BAE6FD] overflow-hidden flex flex-col">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#0C1B33] to-[#0284C7] text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-xs">
              <Sparkles className="w-5 h-5 text-[#38BDF8]" />
            </div>
            <div>
              <h3 className="font-semibold text-base leading-tight">EduSphere Voice Intelligence</h3>
              <p className="text-xs text-[#BAE6FD]">Powered by Gemini 3.8 Voice &amp; TTS</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 flex flex-col items-center text-center space-y-6">
          {/* Animated Wave / Mic Orb */}
          <div className="relative flex items-center justify-center mt-2">
            {isListening && (
              <span className="absolute w-28 h-28 rounded-full bg-[#38BDF8]/30 animate-ping" />
            )}
            {isPlayingAudio && (
              <span className="absolute w-32 h-32 rounded-full bg-[#0284C7]/20 animate-pulse" />
            )}
            <button
              onClick={toggleListening}
              className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 ${
                isListening
                  ? 'bg-rose-500 text-white ring-4 ring-rose-200'
                  : 'bg-gradient-to-tr from-[#0284C7] to-[#38BDF8] text-white hover:shadow-[#0284C7]/40 ring-4 ring-[#E0F2FE]'
              }`}
            >
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>
          </div>

          <div>
            <p className="text-sm font-medium text-[#0F172A]">
              {isListening
                ? 'Listening to your voice... Speak now'
                : isLoading
                ? 'Synthesizing verified educational insights...'
                : 'Tap microphone to speak or pick a quick question'}
            </p>
            <p className="text-xs text-[#475569] mt-1">
              Active student: <span className="font-semibold text-[#0284C7]">{student?.firstName} {student?.lastName}</span>
            </p>
          </div>

          {/* Transcript / Input text */}
          <div className="w-full bg-[#F0F9FF] border border-[#BAE6FD] rounded-2xl p-4 text-left">
            <span className="text-[11px] font-bold text-[#0284C7] uppercase tracking-wider block mb-1">
              Speech Input
            </span>
            <p className="text-sm text-[#0F172A] min-h-[3rem]">
              {transcript || <span className="text-[#94A3B8] italic">"What are my strongest subjects this semester?"</span>}
            </p>
            {transcript && !isLoading && (
              <button
                onClick={() => handleSendPrompt(transcript)}
                className="mt-2 text-xs bg-[#0284C7] hover:bg-[#0369A1] text-white font-medium px-3 py-1.5 rounded-lg transition-colors"
              >
                Send Question
              </button>
            )}
          </div>

          {/* Suggested Quick Speech Queries */}
          <div className="flex flex-wrap gap-2 justify-center">
            {[
              'Summarize my academic progress',
              'What are my strongest subjects?',
              'What activities should I explore next?',
              'Show my verified portfolio skills',
            ].map((q) => (
              <button
                key={q}
                onClick={() => {
                  setTranscript(q);
                  handleSendPrompt(q);
                }}
                className="text-xs px-3 py-1.5 bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0284C7] font-medium rounded-full transition-colors border border-[#BAE6FD]"
              >
                "{q}"
              </button>
            ))}
          </div>

          {/* AI Response Box */}
          {(responseMessage || isLoading) && (
            <div className="w-full bg-white border border-[#BAE6FD] rounded-2xl p-4 text-left shadow-xs">
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-[#E0F2FE]">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#0284C7]" />
                  <span className="text-xs font-semibold text-[#0C1B33]">EduSphere Spoken Response</span>
                </div>
                {audioUrl && (
                  <button
                    onClick={() => {
                      if (audioRef.current) {
                        if (isPlayingAudio) {
                          audioRef.current.pause();
                          setIsPlayingAudio(false);
                        } else {
                          audioRef.current.play();
                          setIsPlayingAudio(true);
                        }
                      }
                    }}
                    className="flex items-center gap-1 text-xs text-[#0284C7] hover:text-[#0369A1] font-medium"
                  >
                    {isPlayingAudio ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" /> Stop Audio
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" /> Play Voice (Gemini TTS)
                      </>
                    )}
                  </button>
                )}
              </div>

              {isLoading ? (
                <div className="flex items-center gap-2 text-sm text-[#475569] py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
                  Grounding response in verified school records &amp; generating speech...
                </div>
              ) : (
                <p className="text-sm text-[#0F172A] whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
                  {responseMessage}
                </p>
              )}
            </div>
          )}
        </div>

        <audio
          ref={audioRef}
          onEnded={() => setIsPlayingAudio(false)}
          className="hidden"
        />
      </div>
    </div>
  );
};
