import { useState } from "react";
import { Mail, Sparkles, Copy, Wand2, Moon, Sun, Check } from "lucide-react";
import { useEffect } from "react";
import { X } from "lucide-react";
const BASE_URL = import.meta.env.VITE_API_URL;

function App() {
  const [email, setEmail] = useState("");
  const [tone, setTone] = useState("professional");
  const [reply, setReply] = useState("");
  const [loadingGenerate, setLoadingGenerate] = useState(false);
  const [loadingRewrite, setLoadingRewrite] = useState(false);
  const [dark, setDark] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  const maxChars = 3000;

  const handleGenerate = async () => {
    if (!email) return;
    setLoadingGenerate(true);
    setReply("");
    try {
      const response = await fetch(`${BASE_URL}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emailContent: email,
          tone: tone,
        }),
      });

      const data = await response.json();

      setReply(data.reply);
    } catch (error) {
      console.error("Error:", error);
      setReply("Something went wrong");
    }

    setLoadingGenerate(false);
  };

  const handleRewrite = async () => {
    if (!reply) return;
    setLoadingRewrite(true);
    try {
      const response = await fetch("http://localhost:8080/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emailContent: reply, // 🔥 IMPORTANT
          tone: "rewrite", // 🔥 special flag
        }),
      });

      const data = await response.json();

      setReply(data.reply);
    } catch (error) {
      console.error(error);
      setReply("Error rewriting reply");
    }

    setLoadingRewrite(false);
  };

  const handleClear = () => {
    setEmail("");
    setReply("");
    setLoadingGenerate(false);
  };

  const handleCopy = async () => {
    if (!reply) return;
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 5000);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 flex justify-center p-6 transition-all duration-300">
        <div className="w-full max-w-3xl space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-lg">
                <Sparkles className="text-blue-600 dark:text-blue-300" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                AI Email Reply Generator
              </h1>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDark(!dark)}
              className="flex items-center gap-2 border px-3 py-1 rounded-lg text-sm bg-white dark:bg-gray-700 dark:text-white"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
              {dark ? "Light" : "Dark"}
            </button>
          </div>

          <p className="text-gray-500 dark:text-gray-300 text-center">
            Write better emails instantly with AI
          </p>

          {/* Input Card */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 space-y-4 transition-all">
            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200 font-semibold">
              <div className="bg-indigo-100 dark:bg-indigo-900 p-2 rounded-lg">
                <Mail
                  className="text-indigo-600 dark:text-indigo-300"
                  size={16}
                />
              </div>
              Original Email Content
            </div>

            {/* Character Counter */}
            <div className="text-right text-xs text-gray-400">
              {email.length} / {maxChars}
            </div>

            <textarea
              rows="6"
              maxLength={maxChars}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Paste your email here..."
              className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-900 dark:text-white"
            />
            {email && (
              <button
                onClick={handleClear}
                className="absolute top-2 right-3 text-gray-400 hover:text-red-500 transition"
              >
                <X size={18} />
              </button>
            )}

            {/* Tone + Button */}
            <div className="flex justify-between items-center gap-4">
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="border p-2 rounded-lg bg-white dark:bg-gray-900 dark:text-white"
              >
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="casual">Casual</option>
                <option value="short">Short</option>
              </select>

              <button
                onClick={handleGenerate}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-2 rounded-lg shadow hover:opacity-90 transition-all"
              >
                <Wand2 size={16} />
                {loadingGenerate ? "Generating..." : "Generate Reply"}
              </button>
            </div>
          </div>

          {/* Output Card */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 space-y-4 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-200">
                <div className="bg-green-100 dark:bg-green-900 p-2 rounded-lg">
                  <Sparkles
                    className="text-green-600 dark:text-green-300"
                    size={16}
                  />
                </div>
              </div>

              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  loadingGenerate || loadingRewrite
                    ? "bg-yellow-100 text-yellow-600"
                    : "bg-green-100 text-green-600"
                }`}
              >
                {loadingGenerate || loadingRewrite ? "Generating..." : "Ready"}
              </span>
            </div>

            <div className="whitespace-pre-line p-3 dark:bg-gray-700 dark:text-white">
              {reply || "Your generated reply will appear here..."}
            </div>

            <button
              onClick={handleCopy}
              disabled={!reply}
              className="flex items-center justify-center gap-2 w-full border border-blue-300 text-blue-600 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 transition-all disabled:opacity-50"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied!" : "Copy"}
            </button>

            <button
              onClick={handleRewrite}
              disabled={!reply || loadingRewrite}
              className="flex items-center justify-center gap-2 w-full border border-purple-300 text-purple-600 py-2 rounded-lg hover:bg-purple-50 dark:hover:bg-gray-700 transition-all disabled:opacity-50"
            >
              {loadingRewrite ? "Rewriting..." : "Rewrite"}
            </button>
          </div>

          {/* Footer */}
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            Made with ❤️ Sai
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
