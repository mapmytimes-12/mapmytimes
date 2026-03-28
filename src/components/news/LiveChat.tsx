"use client";

import { useState, useEffect, useRef } from "react";
import { Send, User } from "lucide-react";

interface Message {
  id: string;
  user: string;
  text: string;
  timestamp: Date;
}

export default function LiveChat() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', user: 'Rahul Sharma', text: 'Great coverage of the budget!', timestamp: new Date() },
    { id: '2', user: 'Priya Singh', text: 'When is the MP industrial policy update?', timestamp: new Date() },
    { id: '3', user: 'Amit Kumar', text: 'MapMyTimes always first with the news.', timestamp: new Date() },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      user: 'You',
      text: input,
      timestamp: new Date(),
    };

    setMessages([...messages, newMessage]);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full bg-paper border border-gray-lt/10 rounded-2xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-gray-lt/10 bg-paper-warm flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-widest text-ink">Live Chat</h3>
        <span className="text-[10px] font-bold text-red animate-pulse">● 1.2k Online</span>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"
      >
        {messages.map((msg) => (
          <div key={msg.id} className="flex gap-2 items-start">
            <div className="w-6 h-6 rounded-full bg-paper-warm flex items-center justify-center shrink-0 border border-gray-lt/10">
              <User size={12} className="text-gray" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="block text-[10px] font-black text-ink uppercase tracking-tight">{msg.user}</span>
              <p className="text-[12.5px] text-gray leading-tight break-words">{msg.text}</p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-gray-lt/10 bg-paper">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Join the conversation..."
            className="w-full bg-paper-warm border border-gray-lt/20 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-red transition-all pr-10 text-ink"
          />
          <button 
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray hover:text-red transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}
