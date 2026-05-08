"use client";

/**
 * ChatAssistant — AI travel assistant chat panel.
 * Provides conversational interface for travel tips, recommendations,
 * and itinerary questions powered by Google Gemini AI.
 */
import { useState, useRef, useEffect } from "react";
import type { Itinerary } from "@/types";
import { useChat } from "@/hooks/useChat";
import styles from "./ChatAssistant.module.css";

interface ChatAssistantProps {
  itinerary: Itinerary | null;
}

const QUICK_PROMPTS = [
  "Best local restaurants nearby?",
  "Any hidden gems I shouldn't miss?",
  "What should I pack?",
  "Safety tips for my trip?",
  "Cheapest transport options?",
];

export function ChatAssistant({ itinerary }: ChatAssistantProps) {
  const { messages, isTyping, error, sendMessage, clearChat } = useChat(itinerary);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const message = input.trim();
    setInput("");
    await sendMessage(message);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (isTyping) return;
    setInput("");
    await sendMessage(prompt);
  };

  const formatTime = (timestamp: string) => {
    try {
      return new Date(timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  return (
    <div className={styles.panel} role="region" aria-label="AI Travel Assistant">
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerInfo}>
          <span className={styles.aiDot} aria-hidden="true" />
          <h3 className={styles.title}>NomadIQ AI Assistant</h3>
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={clearChat}
          aria-label="Clear chat history"
          disabled={isTyping}
        >
          🗑 Clear
        </button>
      </div>

      {/* Messages */}
      <div className={styles.messages} role="log" aria-live="polite" aria-label="Chat messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`${styles.message} ${
              msg.role === "user" ? styles.userMessage : styles.aiMessage
            }`}
          >
            <div className={styles.messageBubble}>
              <p className={styles.messageText}>{msg.content}</p>
              <time className={styles.messageTime} dateTime={msg.timestamp}>
                {formatTime(msg.timestamp)}
              </time>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className={`${styles.message} ${styles.aiMessage}`}>
            <div className={styles.messageBubble}>
              <div className={styles.typingIndicator} aria-label="AI is typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}

        {/* Error display */}
        {error && (
          <div
            className={`${styles.message} ${styles.aiMessage}`}
            role="alert"
          >
            <div className={styles.messageBubble} style={{ borderColor: "rgba(239,68,68,0.4)" }}>
              <p className={styles.messageText} style={{ color: "#fca5a5" }}>
                ⚠️ {error}
              </p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className={styles.quickPrompts} aria-label="Quick prompts">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            className={styles.quickBtn}
            onClick={() => handleQuickPrompt(prompt)}
            disabled={isTyping}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className={styles.inputRow}>
        <label htmlFor="chat-input" className={styles["sr-only"]}>
          Type your message
        </label>
        <input
          id="chat-input"
          ref={inputRef}
          type="text"
          className={`form-input ${styles.chatInput}`}
          placeholder="Ask me anything about your trip..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isTyping}
          maxLength={2000}
          autoComplete="off"
        />
        <button
          className="btn btn-primary btn-sm"
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          aria-label="Send message"
        >
          {isTyping ? (
            <span className="spinner" aria-hidden="true" />
          ) : (
            "Send ✈"
          )}
        </button>
      </div>
    </div>
  );
}
