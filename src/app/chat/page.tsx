
"use client";

import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();

    const question = input.trim();

    if (!question || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: question },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: question }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unable to connect to AI.";

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: `Error: ${errorMessage}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col">
      <header className="border-b border-slate-800 p-5">
        <h1 className="text-2xl font-bold text-blue-400">
          CampusVault AI
        </h1>
        <p className="text-sm text-slate-400">
          Your personal AI study assistant
        </p>
      </header>

      <section className="flex-1 w-full max-w-4xl mx-auto p-5">
        {messages.length === 0 ? (
          <div className="text-center mt-32">
            <h2 className="text-3xl font-bold mb-4">
              How can I help you today?
            </h2>
            <p className="text-slate-400">
              Ask me anything about programming, AI, mathematics
              or engineering.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-4 whitespace-pre-wrap ${
                    message.role === "user"
                      ? "bg-blue-600"
                      : "bg-slate-800"
                  }`}
                >
                  <p className="text-xs font-semibold mb-2 opacity-70">
                    {message.role === "user" ? "You" : "CampusVault AI"}
                  </p>
                  {message.content}
                </div>
              </div>
            ))}

            {loading && (
              <p className="text-blue-400 animate-pulse">
                CampusVault AI is thinking...
              </p>
            )}
          </div>
        )}
      </section>

      <form
        onSubmit={sendMessage}
        className="sticky bottom-0 w-full max-w-4xl mx-auto p-5 bg-slate-950"
      >
        <div className="flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CampusVault AI anything..."
            className="flex-1 rounded-xl bg-slate-800 border border-slate-700 p-4 outline-none focus:border-blue-500"
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 px-6 rounded-xl font-semibold"
          >
            Send
          </button>
        </div>
      </form>
    </main>
  );
}
