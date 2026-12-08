
import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  X,
  Send,
  Sparkles,
  LoaderCircle,
  MessageCircle
} from "lucide-react";
import "./ChatAssistant.css";

function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm your SplitSmart AI Assistant. 👋\n\nI can help you understand expense splitting, group budgets, settlements and more.\n\nWhat would you like to know?"
    }
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading, isOpen]);

  const sendMessage = async (e) => {
    e.preventDefault();

    const userMessage = message.trim();

    if (!userMessage || loading) return;

    const token = localStorage.getItem("splitSmartToken");

    if (!token) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: "Your login session is missing. Please log in again."
        }
      ]);
      return;
    }

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        text: userMessage
      }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userMessage
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to get an AI response."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: data.reply
        }
      ]);
    } catch (error) {
      console.error("AI Chat Error:", error);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: error.message || "Something went wrong. Please try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          className="ai-floating-button"
          onClick={() => setIsOpen(true)}
          aria-label="Open AI Assistant"
          title="Ask SplitSmart AI"
        >
          <Sparkles size={23} />
          <span>AI Assistant</span>
        </button>
      )}

      {isOpen && (
        <div className="ai-chat-window">
          <div className="ai-chat-header">
            <div className="ai-header-info">
              <div className="ai-avatar">
                <Bot size={23} />
              </div>

              <div>
                <h3>SplitSmart AI</h3>
                <span>
                  <span className="ai-online-dot"></span>
                  Your expense assistant
                </span>
              </div>
            </div>

            <button
              className="ai-close-button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Assistant"
            >
              <X size={21} />
            </button>
          </div>

          <div className="ai-chat-messages">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`ai-message-row ${
                  item.role === "user" ? "user-message-row" : ""
                }`}
              >
                {item.role === "assistant" && (
                  <div className="ai-small-avatar">
                    <Bot size={16} />
                  </div>
                )}

                <div
                  className={`ai-message-bubble ${
                    item.role === "user"
                      ? "user-message"
                      : "assistant-message"
                  }`}
                >
                  {item.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="ai-message-row">
                <div className="ai-small-avatar">
                  <Bot size={16} />
                </div>

                <div className="ai-message-bubble assistant-message ai-typing">
                  <LoaderCircle size={16} className="ai-spinner" />
                  Gemini is thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form className="ai-chat-input-area" onSubmit={sendMessage}>
            <input
              type="text"
              placeholder="Ask anything..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
              maxLength={2000}
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
              aria-label="Send message"
            >
              {loading ? (
                <LoaderCircle size={19} className="ai-spinner" />
              ) : (
                <Send size={19} />
              )}
            </button>
          </form>

          <div className="ai-chat-footer">
            Powered by Google Gemini
          </div>
        </div>
      )}

      {isOpen && (
        <button
          className="ai-mobile-backdrop"
          onClick={() => setIsOpen(false)}
          aria-label="Close chat backdrop"
        />
      )}
    </>
  );
}

export default ChatAssistant;
