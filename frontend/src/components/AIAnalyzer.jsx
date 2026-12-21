
import { useEffect, useState } from "react";
import { analyzeEmail } from "../services/api";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  X,
  BrainCircuit,
  Mail,
  Tag,
  Flag,
  FileText,
  ListChecks,
  CheckCircle2,
  MessageSquare,
  Check,
} from "lucide-react";

function AIAnalyzer({
  selectedEmail,
  onClearSelection,
  onAnalysisComplete,
}) {
  const [emailContent, setEmailContent] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completedItems, setCompletedItems] = useState([]);

  const [activeTab, setActiveTab] = useState("summary");
  const [showEditor, setShowEditor] = useState(true);

  // Load selected Gmail email
  useEffect(() => {
    if (selectedEmail) {
      const content = `
Sender: ${selectedEmail.sender || "Unknown"}
Subject: ${selectedEmail.subject || "(No subject)"}

Email Content:
${selectedEmail.body || selectedEmail.snippet || ""}
      `.trim();

      setEmailContent(content);
      setResult(null);
      setError("");
      setCompletedItems([]);
      setActiveTab("summary");
      setShowEditor(true);
    }
  }, [selectedEmail]);

  // Analyze email using Gemini
  const handleAnalyze = async () => {
    if (!emailContent.trim()) {
      setError("Please enter email content first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);
      setCompletedItems([]);

      const data = await analyzeEmail(emailContent);

      setResult(data);

      // Share successful analysis with parent component
      onAnalysisComplete?.(selectedEmail, data);

      setActiveTab("summary");
      setShowEditor(false);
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

  // Clear selected email
  const handleClearSelection = () => {
    setEmailContent("");
    setResult(null);
    setError("");
    setCompletedItems([]);
    setActiveTab("summary");
    setShowEditor(true);

    onClearSelection?.();
  };

  // Toggle action completion
  const toggleAction = (index) => {
    setCompletedItems((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  };

  // Priority styling
  const priority = (result?.priority || "Medium").toLowerCase();

  const priorityClass =
    priority === "high"
      ? "priority-high"
      : priority === "low"
      ? "priority-low"
      : "priority-medium";

  // Category styling
  const categoryClass = (result?.category || "Other")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

  return (
    <section className="ai-analyzer">
      {/* Selected Email */}
      {selectedEmail && (
        <div className="selected-email-card">
          <div className="selected-email-top">
            <div className="selected-email-icon">
              <Mail size={16} />
            </div>

            <span className="selected-email-label">
              CURRENT EMAIL
            </span>

            <span className="selected-email-status">
              <CheckCircle2 size={12} />
              Selected
            </span>

            <button
              type="button"
              onClick={handleClearSelection}
              className="selected-email-clear"
              title="Clear selected email"
              aria-label="Clear selected email"
            >
              <X size={16} />
            </button>
          </div>

          <div className="selected-email-info">
            <strong>
              {selectedEmail.subject || "(No subject)"}
            </strong>

            <span>
              From: {selectedEmail.sender || "Unknown sender"}
            </span>
          </div>
        </div>
      )}

      {/* Email Content Input */}
      <div className="analyzer-input-section">
        <div className="analyzer-input-heading">
          <label className="analyzer-label">
            <FileText size={15} />
            Email Content
          </label>

          {result && (
            <button
              type="button"
              className="edit-email-button"
              onClick={() => setShowEditor(!showEditor)}
            >
              {showEditor ? "Close editor" : "Edit email"}
            </button>
          )}
        </div>

        {showEditor && (
          <>
            <textarea
              value={emailContent}
              onChange={(e) => setEmailContent(e.target.value)}
              placeholder="Paste email content here or select an email from your inbox..."
              rows={4}
              className="analyzer-textarea"
            />

            {error && (
              <div className="analyzer-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading}
              className="analyze-button"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="spin" />
                  Analyzing email...
                </>
              ) : (
                <>
                  <Sparkles size={17} />
                  {result ? "Analyze Again" : "Analyze Email"}
                </>
              )}
            </button>
          </>
        )}

        {result && !showEditor && (
          <div className="email-collapsed-preview">
            <CheckCircle2 size={15} />

            <span>Email analyzed successfully</span>

            <button
              type="button"
              onClick={() => setShowEditor(true)}
            >
              View email
            </button>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="analyzer-loading">
          <div className="loading-orb">
            <BrainCircuit size={25} />
          </div>

          <strong>Gemini is analyzing your email</strong>

          <p>
            Identifying important information and action items.
          </p>
        </div>
      )}

      {/* Analysis Results */}
      {result && (
        <div className="analysis-results">
          <div className="results-heading">
            <div>
              <span className="results-eyebrow">
                GEMINI AI ANALYSIS
              </span>

              <h4>Analysis Results</h4>
            </div>

            <span className="analysis-complete">
              <CheckCircle2 size={14} />
              Completed
            </span>
          </div>

          {/* Result Tabs */}
          <div className="result-tabs">
            <button
              type="button"
              className={activeTab === "summary" ? "active" : ""}
              onClick={() => setActiveTab("summary")}
            >
              <FileText size={14} />
              Summary
            </button>

            <button
              type="button"
              className={activeTab === "actions" ? "active" : ""}
              onClick={() => setActiveTab("actions")}
            >
              <ListChecks size={14} />
              Actions

              {result.action_items?.length > 0 && (
                <span>{result.action_items.length}</span>
              )}
            </button>

            <button
              type="button"
              className={activeTab === "details" ? "active" : ""}
              onClick={() => setActiveTab("details")}
            >
              <Flag size={14} />
              Details
            </button>
          </div>

          {/* SUMMARY TAB */}
          {activeTab === "summary" && (
            <div className="tab-content">
              <div className="analysis-meta-grid">
                <div className="analysis-meta-card">
                  <div className="meta-card-label">
                    <Tag size={15} />
                    Category
                  </div>

                  <span
                    className={`category-badge category-${categoryClass}`}
                  >
                    {result.category || "Other"}
                  </span>
                </div>

                <div className="analysis-meta-card">
                  <div className="meta-card-label">
                    <Flag size={15} />
                    Priority
                  </div>

                  <span className={`priority-badge ${priorityClass}`}>
                    <span className="priority-dot" />
                    {result.priority || "Medium"}
                  </span>
                </div>
              </div>

              <div className="analysis-detail-card">
                <div className="analysis-card-heading">
                  <div className="analysis-section-icon purple">
                    <FileText size={17} />
                  </div>

                  <h5>AI Summary</h5>
                </div>

                <p className="analysis-summary">
                  {result.summary || "No summary available."}
                </p>
              </div>
            </div>
          )}

          {/* ACTIONS TAB */}
          {activeTab === "actions" && (
            <div className="tab-content">
              <div className="analysis-detail-card">
                <div className="analysis-card-heading">
                  <div className="analysis-section-icon blue">
                    <ListChecks size={17} />
                  </div>

                  <div className="action-heading-content">
                    <h5>Action Items</h5>

                    <span>
                      {result.action_items?.length || 0} tasks identified
                    </span>
                  </div>
                </div>

                {result.action_items?.length > 0 ? (
                  <div className="analysis-action-list">
                    {result.action_items.map((item, index) => {
                      const completed = completedItems.includes(index);

                      return (
                        <button
                          type="button"
                          key={index}
                          className={`analysis-action-item ${
                            completed ? "action-completed" : ""
                          }`}
                          onClick={() => toggleAction(index)}
                        >
                          <span className="action-checkbox">
                            {completed && <Check size={13} />}
                          </span>

                          <span>{item}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="analysis-empty-text">
                    No action items identified in this email.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* DETAILS TAB */}
          {activeTab === "details" && (
            <div className="tab-content">
              <div
                className={`reply-status-card ${
                  result.reply_required
                    ? "reply-needed"
                    : "reply-not-needed"
                }`}
              >
                <div className="reply-status-icon">
                  <MessageSquare size={18} />
                </div>

                <div className="reply-status-content">
                  <strong>Reply Required</strong>

                  <span>
                    {result.reply_required
                      ? "This email may need your response."
                      : "No response is required for this email."}
                  </span>
                </div>

                <span className="reply-status-value">
                  {result.reply_required ? "Yes" : "No"}
                </span>
              </div>

              <p className="analysis-disclaimer">
                AI-generated insights. Review important decisions before acting.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default AIAnalyzer;
