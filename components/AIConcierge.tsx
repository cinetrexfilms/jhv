
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, X, Bot, Sparkles, User, Minimize2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const AIConcierge: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: "Greetings. I am the DEUZ Digital Curator. How may I assist your cinematic journey today?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...messages, { role: 'user', content: userMessage }].map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }]
        })),
        config: {
          systemInstruction: "You are the DEUZ & CO Digital Curator. You represent an ultra-premium, cinematic film production company. Your tone is sophisticated, mysterious, and highly professional. You help users with inquiries about film production, luxury cards (Aether), and high-end fashion. Keep responses concise and atmospheric. Never mention that you are an AI directly unless asked; maintain the persona of a high-end concierge.",
          temperature: 0.7,
          topP: 0.95,
        },
      });

      const aiResponse = response.text || "Connection to the digital aether was interrupted. Please try again.";
      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
    } catch (error) {
      console.error("AI Concierge Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I apologize, my signal is momentarily obstructed. How else can I serve you?" }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-[80] w-14 h-14 bg-gold-500 text-black rounded-full shadow-[0_0_30px_rgba(212,175,55,0.4)] flex items-center justify-center group overflow-hidden"
      >
        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
        <MessageSquare size={24} />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 50, scale: 0.9, filter: 'blur(10px)' }}
            className="fixed bottom-24 right-8 z-[80] w-[350px] h-[500px] bg-[#0A0A0A]/95 backdrop-blur-2xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] flex flex-col rounded-sm overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-gold-500/30 flex items-center justify-center bg-gold-900/10">
                  <Sparkles size={14} className="text-gold-500" />
                </div>
                <div>
                  <h3 className="text-xs font-serif tracking-widest text-white uppercase">Digital Curator</h3>
                  <p className="text-[8px] text-green-500 uppercase tracking-widest flex items-center gap-1">
                    <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse" /> Encrypted Feed
                  </p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white transition-colors">
                <Minimize2 size={16} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${msg.role === 'user' ? 'border-white/10 bg-white/5' : 'border-gold-500/20 bg-gold-900/10'}`}>
                      {msg.role === 'user' ? <User size={12} className="text-white/40" /> : <Bot size={12} className="text-gold-500" />}
                    </div>
                    <div className={`p-3 text-[11px] leading-relaxed tracking-wide ${msg.role === 'user' ? 'bg-white/5 text-white/80 rounded-l-lg rounded-br-lg' : 'bg-gold-500/5 text-gold-200/90 rounded-r-lg rounded-bl-lg border-l border-gold-500/10'}`}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full border border-gold-500/20 bg-gold-900/10 flex items-center justify-center">
                      <Bot size={12} className="text-gold-500" />
                    </div>
                    <div className="bg-gold-500/5 p-3 rounded-r-lg rounded-bl-lg border-l border-gold-500/10">
                      <div className="flex gap-1">
                        {[0,1,2].map(i => (
                          <motion.div
                            key={i}
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                            className="w-1 h-1 bg-gold-500 rounded-full"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/10 bg-black/50">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Inquire..."
                  className="w-full bg-white/5 border border-white/10 p-3 pr-12 text-xs text-white placeholder:text-white/20 outline-none focus:border-gold-500/50 transition-colors"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="absolute right-2 p-2 text-gold-500 hover:text-white transition-colors disabled:opacity-30"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIConcierge;
