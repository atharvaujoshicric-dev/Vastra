'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, Bot, User, RefreshCw, MessageSquare, Trash2 } from 'lucide-react';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { useAuth } from '@/lib/auth/authContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  'What should I wear for a dinner date tonight?',
  'How do I style my Olive Overshirt?',
  'Which shoes pair best with Beige Chinos?',
  'Build me a minimal Smart-Casual office look',
  'What should I pack for a 5-day trip?',
];

let globalMsgCounter = 0;
function generateMsgId(prefix: string): string {
  globalMsgCounter += 1;
  return `${prefix}-${globalMsgCounter}`;
}

function renderFormattedMessage(content: string) {
  const lines = content.split('\n');

  return lines.map((line, idx) => {
    if (!line.trim()) {
      return <div key={idx} className="h-2" />;
    }

    // Split by **bold** regex
    const parts = line.split(/(\*\*[^*]+\*\*)/g);

    return (
      <div key={idx} className="leading-relaxed">
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-semibold text-neutral-950">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={pIdx}>{part}</span>;
        })}
      </div>
    );
  });
}

export function StylistChatModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { items, profile, styleProfile } = useWardrobe();
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const userName = (user?.user_metadata?.full_name || profile?.full_name || 'there').split(' ')[0];

  const [messages, setMessages] = useState<Message[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  const displayedMessages: Message[] =
    messages.length > 0
      ? messages
      : [
          {
            id: 'welcome',
            role: 'assistant',
            content: `Hello ${userName} 👋 I am your VASTYLE AI Stylist. I have scanned your ${items.length} wardrobe items. Ask me for outfit formulas, occasion styling, color pairing rules, or how to maximize pieces you already own!`,
            timestamp: 'Just now',
          },
        ];

  const handleClearChat = () => {
    setMessages([]);
  };

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: generateMsgId('user'),
      role: 'user',
      content: textToSend.trim(),
      timestamp: 'Sent',
    };

    const nextHistory = [...displayedMessages, userMsg];
    setMessages(nextHistory);
    if (!messageText) setInput('');
    setIsLoading(true);

    try {
      const wardrobeContext = {
        userName,
        totalItems: items.length,
        categories: {
          tops: items.filter((i) => i.category === 'tops').map((i) => i.name),
          bottoms: items.filter((i) => i.category === 'bottoms').map((i) => i.name),
          shoes: items.filter((i) => i.category === 'shoes').map((i) => i.name),
          outerwear: items.filter((i) => i.category === 'outerwear').map((i) => i.name),
          accessories: items.filter((i) => i.category === 'accessories').map((i) => i.name),
        },
        styleProfile: {
          preferredStyles: styleProfile.preferred_styles,
          preferredColors: styleProfile.preferred_colors,
          styleGoal: styleProfile.style_goal,
          styleScore: styleProfile.style_score,
        },
      };

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          wardrobeContext,
        }),
      });

      if (!res.ok) throw new Error('API request failed');

      const data = await res.json();
      const botMsg: Message = {
        id: generateMsgId('bot'),
        role: 'assistant',
        content: data.reply || 'Here is my styling recommendation for your wardrobe.',
        timestamp: 'Just now',
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const top = items.find((i) => i.category === 'tops')?.name || 'a crisp neutral top';
      const bottom = items.find((i) => i.category === 'bottoms')?.name || 'tailored trousers';
      const shoe = items.find((i) => i.category === 'shoes')?.name || 'clean sneakers';
      setMessages((prev) => [
        ...prev,
        {
          id: generateMsgId('bot-err'),
          role: 'assistant',
          content: `I hit a brief connection snag. In the meantime, try pairing **${top}** with **${bottom}** and **${shoe}** for a clean, effortless baseline.`,
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Stylist Trigger Button */}
      <div className="fixed bottom-24 lg:bottom-6 right-4 sm:right-6 z-30">
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 bg-stone-900 hover:bg-black text-white px-4 py-3 sm:px-5 sm:py-3.5 rounded-full shadow-2xl hover:shadow-stone-900/40 transition-all duration-300 hover:scale-105 active:scale-95 border border-stone-800"
          aria-label="Open AI Stylist Chat"
        >
          <div className="relative">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
          </div>
          <span className="text-xs sm:text-sm font-medium tracking-tight">Ask AI Stylist</span>
        </button>
      </div>

      {/* Slide-over / Modal Chat Window */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end sm:justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full sm:max-w-lg h-[85vh] sm:h-[650px] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-5 py-4 bg-stone-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-stone-800 border border-stone-700 flex items-center justify-center text-amber-300">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold tracking-tight flex items-center gap-2">
                    VASTYLE AI Stylist
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-full border border-emerald-500/30">
                      Live
                    </span>
                  </h3>
                  <p className="text-[11px] text-stone-400">Trained on your {items.length} digitized items</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClearChat}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
                  title="Clear conversation"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-300 hover:text-white transition-colors"
                  aria-label="Close Chat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Prompts Bar */}
            <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-100 overflow-x-auto no-scrollbar flex items-center gap-2">
              <span className="text-[11px] text-stone-400 font-medium whitespace-nowrap flex items-center gap-1">
                <MessageSquare className="w-3 h-3" /> Quick:
              </span>
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  disabled={isLoading}
                  className="text-[11px] bg-white hover:bg-stone-100 text-stone-700 px-2.5 py-1 rounded-full border border-stone-200 whitespace-nowrap transition-colors flex-shrink-0"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50/50">
              {displayedMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-full bg-stone-900 text-white flex items-center justify-center flex-shrink-0 text-xs">
                      <Bot className="w-3.5 h-3.5 text-amber-300" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-stone-900 text-white rounded-br-none shadow-md'
                        : 'bg-white text-stone-800 border border-stone-200 rounded-bl-none shadow-sm'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div>{renderFormattedMessage(msg.content)}</div>
                    ) : (
                      <div className="whitespace-pre-line">{msg.content}</div>
                    )}
                    <div
                      className={`text-[10px] mt-1.5 ${
                        msg.role === 'user' ? 'text-stone-400 text-right' : 'text-stone-400 text-left'
                      }`}
                    >
                      {msg.timestamp}
                    </div>
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-7 h-7 rounded-full bg-stone-200 text-stone-700 flex items-center justify-center flex-shrink-0 text-xs">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3 justify-start items-center">
                  <div className="w-7 h-7 rounded-full bg-stone-900 text-white flex items-center justify-center flex-shrink-0 text-xs">
                    <Bot className="w-3.5 h-3.5 text-amber-300" />
                  </div>
                  <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 text-stone-400 animate-spin" />
                    <span className="text-xs text-stone-500">Consulting style rules & wardrobe...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-white border-t border-stone-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about outfits, occasions, or pairing rules..."
                disabled={isLoading}
                className="flex-1 bg-stone-100 border border-stone-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:bg-white transition-all"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="w-10 h-10 rounded-xl bg-stone-900 hover:bg-black disabled:opacity-40 text-white flex items-center justify-center transition-all flex-shrink-0 shadow-sm"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
