
import { useState } from "react";
import "./AIChat.css";

const API_URL = "https://suhani-digital-universe.onrender.com/api/chat";

const suggestions = [
  "Tell me about your projects",
  "What are your technical skills?",
  "Tell me about your education",
];

export default function AIChat({ onNavigate, onOpenChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm Suhani's Portfolio Assistant. Ask me about her skills, projects, education or experience.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  async function sendMessage(text = message) {
    const question = text.trim();

    if (!question || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: question },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: question }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply,
          planet: data.suggestedPlanet,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Unable to connect to the assistant. Please check whether the backend is running.",
        },
      ]);

      console.error("AI Chat error:", error);
    } finally {
      setLoading(false);
    }
  }

  function toggleChat() {
    const next = !isOpen;

    setIsOpen(next);
    onOpenChange?.(next);
  }

  function closeChat() {
    setIsOpen(false);
    onOpenChange?.(false);
  }

  return (
    <div className="ai-chat-container">

      {/* CHAT WINDOW */}

      {isOpen && (
        <section className="ai-chat-window">

          <header className="ai-chat-header">
            <div>
              <h3>Cosmic Assistant</h3>
              <span>Portfolio Guide</span>
            </div>

            <button
              className="ai-chat-close"
              onClick={closeChat}
              aria-label="Close chat"
            >
              ×
            </button>
          </header>

          {/* MESSAGES */}

          <div className="ai-chat-messages">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`ai-message ${item.role}`}
              >
                <p>{item.text}</p>

                {item.planet && (
                  <button
                    className="ai-explore-button"
                    onClick={() => {
                      onNavigate?.(item.planet);
                      closeChat();
                    }}
                  >
                    Explore {item.planet}
                  </button>
                )}
              </div>
            ))}

            {loading && (
              <div className="ai-message assistant">
                Thinking...
              </div>
            )}
          </div>

          {/* SUGGESTIONS */}

          <div className="ai-suggestions">
            {messages.length === 1 &&
              suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                  disabled={loading}
                >
                  {suggestion}
                </button>
              ))}
          </div>

          {/* INPUT */}

          <form
            className="ai-chat-input"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask about Suhani..."
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
            >
              ↑
            </button>
          </form>

        </section>
      )}

      {/* ROBOT IMAGE TOGGLE BUTTON */}

      <button
        className="ai-chat-toggle"
        onClick={toggleChat}
        aria-label={isOpen ? "Close portfolio assistant" : "Open portfolio assistant"}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <span className="ai-toggle-close-icon">×</span>
        ) : (
          <img
            src="/images/ai-assistant.webp"
            alt="AI Portfolio Assistant"
          />
        )}
      </button>

    </div>
  );
}
