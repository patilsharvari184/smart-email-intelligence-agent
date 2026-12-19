
import { useState } from "react";
import { analyzeEmail } from "../services/api";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";

function AIAnalyzer() {
  const [emailContent, setEmailContent] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!emailContent.trim()) {
      setError("Please enter email content first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const data = await analyzeEmail(emailContent);
      setResult(data);

    } catch (err) {
      console.error("AI Analysis Error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to analyze email. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 mb-8">

      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="text-blue-600" size={22} />
        <h3 className="font-bold text-lg">AI Email Analyzer</h3>
      </div>

      <p className="text-sm text-slate-400 mb-5">
        Analyze email content using Gemini AI.
      </p>

      <textarea
        value={emailContent}
        onChange={(e) => setEmailContent(e.target.value)}
        placeholder="Paste your email content here..."
        rows={6}
        className="w-full border border-slate-200 rounded-xl p-4 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-y"
      />

      {error && (
        <p className="text-sm text-red-600 mt-3 flex items-center gap-2">
          <AlertCircle size={16} />
          {error}
        </p>
      )}

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="mt-4 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-5 py-3 rounded-xl text-sm font-semibold"
      >
        {loading ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles size={17} />
            Analyze Email
          </>
        )}
      </button>

      {result && (
        <div className="mt-6 border-t border-slate-100 pt-6">

          <h4 className="font-bold text-base mb-4">
            AI Analysis Results
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">

            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-xs text-slate-500 mb-1">Category</p>
              <p className="font-semibold text-blue-700">
                {result.category}
              </p>
            </div>

            <div className="bg-amber-50 rounded-xl p-4">
              <p className="text-xs text-slate-500 mb-1">Priority</p>
              <p className="font-semibold text-amber-700">
                {result.priority}
              </p>
            </div>

          </div>

          <div className="mb-5">
            <h5 className="font-semibold text-sm mb-2">Summary</h5>
            <p className="text-sm text-slate-600 leading-6">
              {result.summary}
            </p>
          </div>

          <div className="mb-5">
            <h5 className="font-semibold text-sm mb-2">Action Items</h5>

            {result.action_items?.length > 0 ? (
              <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600">
                {result.action_items.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">
                No action items identified.
              </p>
            )}
          </div>

          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm font-semibold">
              Reply Required:{" "}
              <span className={
                result.reply_required
                  ? "text-red-600"
                  : "text-green-600"
              }>
                {result.reply_required ? "Yes" : "No"}
              </span>
            </p>
          </div>

        </div>
      )}

    </section>
  );
}

export default AIAnalyzer;