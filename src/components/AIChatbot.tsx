import { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Sparkles, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ChatMessage } from "../types";

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial",
      role: "model",
      text: "Hello! Vanakkam! I am the Smart Assistant for New Digital Photos. Serving our community since 2011, I can help you find services, check required documents, and guide your booking in English and Tamil. How may I assist you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: "user",
      text: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);
    setErrorMsg("");

    try {
      // Map history for API
      const history = messages.map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.text,
          history: history
        })
      });

      if (!res.ok) {
        throw new Error("Chat request failed. Ensure GEMINI_API_KEY is configured.");
      }

      const data = await res.json();
      const modelMessage: ChatMessage = {
        id: `msg-${Date.now()}-model`,
        role: "model",
        text: data.text || "I apologize, I didn't catch that. Could you please rephrase?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, modelMessage]);
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || "Failed to connect to AI server. Please verify setup.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans" id="ai-assistant-widget">
      {/* Floating launcher button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-[#0071E3] text-white flex items-center justify-center shadow-xl hover:bg-[#0077ED] transition-colors focus:outline-none relative group"
        aria-label="AI Service Assistant"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <X className="w-6 h-6" key="close" />
          ) : (
            <MessageSquare className="w-6 h-6" key="open" />
          )}
        </AnimatePresence>
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full animate-ping pointer-events-none" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
          !
        </span>
        {/* Subtle tooltip */}
        <div className="absolute right-16 top-1/2 -translate-y-1/2 bg-white dark:bg-[#161617] text-black dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 rounded-lg text-xs font-medium shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Ask Studio AI Helper
        </div>
      </motion.button>

      {/* Chat window panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-16 right-0 w-[380px] sm:w-[420px] h-[550px] bg-white dark:bg-[#161617] rounded-2xl shadow-2xl border border-neutral-100 dark:border-neutral-800 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#0071E3] dark:bg-[#1483EC] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <div>
                  <h3 className="font-semibold text-sm">Studio Smart Assistant</h3>
                  <p className="text-[10px] text-neutral-200 dark:text-neutral-300">Bilingual Support since 2011</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-neutral-400/80 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Warning banner if error matches API key requirements */}
            {errorMsg && (
              <div className="bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 px-4 py-2 border-b border-red-100 dark:border-red-900/40 flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="flex-1">{errorMsg}</span>
              </div>
            )}

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-50/50 dark:bg-[#0c0c0e]/30">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      m.role === "user"
                        ? "bg-[#0071E3] dark:bg-[#1483EC] text-white rounded-br-sm"
                        : "bg-white dark:bg-[#1c1c1e] text-neutral-800 dark:text-neutral-200 border border-neutral-100 dark:border-neutral-800/85 rounded-bl-sm shadow-sm"
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.text}</p>
                    <span className={`block text-[9px] mt-1 text-right ${
                      m.role === "user" ? "text-neutral-300" : "text-neutral-400 dark:text-neutral-550"
                    }`}>
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-[#1c1c1e] border border-neutral-100 dark:border-neutral-800/85 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-neutral-400 dark:bg-neutral-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-neutral-400 dark:bg-neutral-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-neutral-400 dark:bg-neutral-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input bar */}
            <div className="p-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center gap-2 bg-white dark:bg-[#161617]">
              <input
                type="text"
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
                placeholder="Ask list of documents, price, or timing..."
                className="flex-1 text-xs border border-neutral-200 dark:border-neutral-700/80 rounded-full px-4 py-2.5 outline-none focus:border-[#0071E3] dark:focus:border-[#2997FF] transition-all bg-neutral-50/20 dark:bg-[#1e1e20] text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !inputValue.trim()}
                className="w-9 h-9 rounded-full bg-[#0071E3] dark:bg-[#1483EC] text-white flex items-center justify-center hover:bg-[#0077ED] dark:hover:bg-[#208DF5] disabled:opacity-50 disabled:cursor-not-allowed transition-all focus:outline-none shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
