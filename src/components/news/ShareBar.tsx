"use client";

import { useState } from "react";
import { Share2, MessageCircle, Twitter, Facebook, Link as LinkIcon, Check } from "lucide-react";
import clsx from "clsx";

interface ShareBarProps {
  url: string;
  title: string;
}

export default function ShareBar({ url, title }: ShareBarProps) {
  const [copied, setCopied] = useState(false);

  const shareLinks = [
    {
      name: "WhatsApp",
      icon: <MessageCircle size={16} fill="currentColor" />,
      href: `https://api.whatsapp.com/send?text=${encodeURIComponent(title + " " + url)}`,
      color: "text-[#25D366] border-[#25D366]/20 hover:bg-[#25D366] hover:text-white",
    },
    {
      name: "X",
      icon: <Twitter size={16} fill="currentColor" />,
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
      color: "text-ink border-ink/20 hover:bg-ink hover:text-white dark:text-white/70 dark:border-white/20 dark:hover:bg-white/10",
    },
    {
      name: "Facebook",
      icon: <Facebook size={16} fill="currentColor" />,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      color: "text-[#1877F2] border-[#1877F2]/20 hover:bg-[#1877F2] hover:text-white",
    },
  ];

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 mt-4 mb-6">
      {shareLinks.map((link) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={clsx(
            "border rounded px-3 py-1.5 text-[12px] font-medium flex items-center gap-1.5 transition-all dark:border-white/20",
            link.color
          )}
        >
          {link.icon}
          {link.name}
        </a>
      ))}
      <button
        onClick={copyToClipboard}
        className={clsx(
          "border rounded px-3 py-1.5 text-[12px] font-medium flex items-center gap-1.5 transition-all dark:border-white/20",
          copied 
            ? "bg-green-500 text-white border-green-500" 
            : "text-gray border-gray-lt/20 hover:bg-gray-lt/10 dark:text-white/70 dark:border-white/20 dark:hover:bg-white/10"
        )}
      >
        {copied ? <Check size={16} /> : <LinkIcon size={16} />}
        {copied ? "Copied!" : "Copy Link"}
      </button>
    </div>
  );
}
