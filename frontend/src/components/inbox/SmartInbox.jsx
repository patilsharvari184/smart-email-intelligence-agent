import { useState } from "react";
import { RefreshCw, Search, Sparkles, BrainCircuit } from "lucide-react";
import AIAnalyzer from "../AIAnalyzer";
import { cleanEmailText, formatEmailDate } from "../../utils/emailHelpers";

function SmartInbox({
  emails,
  loading,
  error,
  selectedEmail,
  onSelectEmail,
  onRefresh,
  refreshing,
  searchTerm,
  onSearchChange,
  onAnalysisComplete,
}) {
  const [filter, setFilter] = useState("All");

  const filtered = emails.filter((email) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch = [
      email.sender,
      email.subject,
      email.snippet,
      email.body,
    ].some((value) =>
      (value || "").toLowerCase().includes(search)
    );

    const matchesFilter =
      filter === "All" ||
      (filter === "Unread" && email.is_unread) ||
      (filter === "Read" && !email.is_unread);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="page-content">
      <div className="smart-inbox-layout">

        {/* LEFT: EMAIL LIST */}

        <section className="content-card inbox-panel">
          <div className="email-toolbar">
            <div>
              <h3>Inbox</h3>
              <p>{emails.length} emails fetched from Gmail</p>
            </div>

            <button
              className="primary-button"
              onClick={onRefresh}
              disabled={refreshing}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="inbox-controls">
            <div className="inbox-search">
              <Search size={16} />

              <input
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search emails..."
              />
            </div>

            <div className="filter-tabs">
              {["All", "Unread", "Read"].map((item) => (
                <button
                  key={item}
                  className={filter === item ? "filter-active" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="error-message">{error}</p>
          )}

          <div className="email-list">
            {loading ? (
              <p className="empty-message">
                Loading Gmail messages...
              </p>
            ) : filtered.length === 0 ? (
              <p className="empty-message">
                No matching emails found.
              </p>
            ) : (
              filtered.map((email) => (
                <button
                  key={email.id}
                  onClick={() => onSelectEmail(email)}
                  className={`email-row ${
                    selectedEmail?.id === email.id
                      ? "email-selected"
                      : ""
                  }`}
                >
                  <div className="email-avatar">
                    {(email.sender || "?")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="email-main">
                    <div className="email-row-top">
                      <strong>
                        {email.sender || "Unknown sender"}
                      </strong>

                      <span>
                        {formatEmailDate(
                          email.received_at || email.date
                        )}
                      </span>
                    </div>

                    <h4>
                      {email.subject || "(No subject)"}
                    </h4>

                    <p>
                      {cleanEmailText(
                        email.snippet || email.body || ""
                      ).slice(0, 140)}
                    </p>
                  </div>

                  {email.is_unread && (
                    <span className="unread-dot" />
                  )}
                </button>
              ))
            )}
          </div>
        </section>

        {/* RIGHT: AI ANALYZER */}

        <section className="content-card inbox-ai-panel">
          <div className="ai-panel-heading">
            <div className="heading-icon">
              <Sparkles size={19} />
            </div>

            <div>
              <h3>AI Assistant</h3>
              <p>Understand your emails with Gemini AI.</p>
            </div>
          </div>

          {selectedEmail ? (
            <div className="inbox-analyzer-content">
              <AIAnalyzer
                selectedEmail={selectedEmail}
                onClearSelection={() => onSelectEmail(null)}
                onAnalysisComplete={onAnalysisComplete}
              />
            </div>
          ) : (
            <div className="ai-empty-state">
              <div className="ai-empty-icon">
                <BrainCircuit size={38} />
              </div>

              <h3>Your AI assistant is ready</h3>

              <p>
                Select an email from your inbox to summarize
                it, detect its priority, and identify action items.
              </p>

              <div className="ai-suggestions">
                <span>Summarize email</span>
                <span>Detect priority</span>
                <span>Extract actions</span>
              </div>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

export default SmartInbox;
