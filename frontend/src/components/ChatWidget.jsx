import React, { useState, useRef, useEffect } from "react";
import { sendChat } from "../services/aiApi.js";

export default function ChatWidget({ currentUser, onOpenAuth }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  // Auto-scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleButtonClick = () => {
    if (!currentUser) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    setIsOpen((prev) => !prev);
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: "user", text: input.trim() };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const res = await sendChat(history);
      setMessages((prev) => [...prev, { role: "model", text: res.data.reply }]);
    } catch (err) {
      console.error("Chat failed:", err);
      setError(err.message || "Failed to get a reply");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={handleButtonClick}
        className="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-purple-600 text-3xl text-white shadow-lg hover:bg-purple-700"
        aria-label="Open AI tutor chat"
      >
        🤖
      </button>

      {/* Chat panel */}
      {isOpen && currentUser && (
        <div className="fixed bottom-24 right-6 z-50 flex h-[34rem] max-h-[80vh] w-[26rem] max-w-[calc(100vw-3rem)] flex-col rounded-2xl bg-white shadow-2xl">
          <div className="flex items-center justify-between rounded-t-2xl bg-purple-600 px-4 py-3 text-white">
            <span className="text-lg font-semibold">🤖 AI Tutor</span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-xl text-white/80 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 && (
              <p className="text-base text-slate-400">
                Ask me anything about IT interviews, programming, or CS topics!
              </p>
            )}

            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] whitespace-pre-line rounded-2xl px-3 py-2 text-base ${
                    m.role === "user"
                      ? "bg-purple-600 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-slate-100 px-3 py-2 text-base text-slate-400">
                  Thinking... 🤔
                </div>
              </div>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div ref={bottomRef} />
          </div>

          <div className="flex gap-2 border-t border-slate-100 p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="flex-1 rounded-xl border px-3 py-2 text-base"
            />
            <button
              onClick={handleSend}
              disabled={loading}
              className="rounded-xl bg-purple-600 px-5 py-2 text-base font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}