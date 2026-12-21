import { useState } from "react";
import { Search, Star } from "lucide-react";

function ImportantEmails({ emails }) {
  const [filter, setFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmail, setSelectedEmail] = useState(null);

  const importantEmails = emails.filter((email) => {
    const priority = String(email.analysis?.priority || "").toLowerCase();
    return ["high", "medium", "low"].includes(priority);
  });

  const filteredEmails = importantEmails.filter((email) => {
    const priority = String(email.analysis?.priority || "").toLowerCase();
    const matchesFilter =
      filter === "All" || priority === filter.toLowerCase();

    const search = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !search ||
      [
        email.sender,
        email.subject,
        email.analysis?.summary,
        email.analysis?.category,
      ].some((value) => String(value || "").toLowerCase().includes(search));

    return matchesFilter && matchesSearch;
  });

  const priorityClass = (priority) =>
    `priority-badge priority-${String(priority || "low").toLowerCase()}`;

  return (
    <div className="page-content">
      <section className="content-card inbox-panel">
        <div className="email-toolbar">
          <div>
            <h3>Important Emails</h3>
            <p>
              {importantEmails.length} email
              {importantEmails.length === 1 ? "" : "s"} analyzed by Gemini AI
            </p>
          </div>
        </div>

        <div className="inbox-controls">
          <div className="inbox-search">
            <Search size={16} />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search analyzed emails..."
            />
          </div>

          <div className="filter-tabs">
            {["All", "High", "Medium", "Low"].map((item) => (
              <button
                key={item}
                className={filter === item ? "filter-active" : ""}
                onClick={() => setFilter(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {importantEmails.length === 0 ? (
          <div className="empty-page">
            <div className="empty-page-icon">
              <Star size={28} />
            </div>
            <h3>No analyzed emails yet</h3>
            <p>
              Open Smart Inbox, select an email, and run Gemini AI analysis.
              Emails with a detected priority will appear here.
            </p>
          </div>
        ) : filteredEmails.length === 0 ? (
          <p className="empty-message">No emails match your search or filter.</p>
        ) : (
          <div className="email-list">
            {filteredEmails.map((email) => (
              <button
                type="button"
                key={email.id}
                className={`email-row ${
                  selectedEmail?.id === email.id ? "email-selected" : ""
                }`}
                onClick={() =>
                  setSelectedEmail((current) =>
                    current?.id === email.id ? null : email
                  )
                }
              >
                <div className="email-avatar">
                  {(email.sender || "?").charAt(0).toUpperCase()}
                </div>

                <div className="email-main">
                  <div className="email-row-top">
                    <strong>{email.sender || "Unknown sender"}</strong>
                    <span className={priorityClass(email.analysis?.priority)}>
                      {email.analysis?.priority || "Unclassified"} priority
                    </span>
                  </div>
                  <h4>{email.subject || "(No subject)"}</h4>
                  <p>{email.analysis?.summary || "No AI summary available."}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {selectedEmail && (
          <div className="content-card sent-email-details">
            <div className="email-toolbar">
              <div>
                <h3>Email Analysis</h3>
                <p>{selectedEmail.subject || "(No subject)"}</p>
              </div>
              <button
                type="button"
                className="primary-button"
                onClick={() => setSelectedEmail(null)}
              >
                Close
              </button>
            </div>

            <div className="sent-email-meta">
              <p><strong>From:</strong> {selectedEmail.sender || "Unknown sender"}</p>
              <p><strong>Category:</strong> {selectedEmail.analysis?.category || "Not classified"}</p>
              <p><strong>Priority:</strong> {selectedEmail.analysis?.priority || "Not classified"}</p>
              <p><strong>Reply required:</strong> {selectedEmail.analysis?.reply_required ? "Yes" : "No"}</p>
            </div>

            <div className="sent-email-body">
              <h4>AI Summary</h4>
              <p>{selectedEmail.analysis?.summary || "No summary available."}</p>

              <h4>Action Items</h4>
              {Array.isArray(selectedEmail.analysis?.action_items) &&
              selectedEmail.analysis.action_items.length > 0 ? (
                <ul>
                  {selectedEmail.analysis.action_items.map((item, index) => (
                    <li key={`${selectedEmail.id}-action-${index}`}>
                      {typeof item === "string"
                        ? item
                        : item?.task || item?.description || JSON.stringify(item)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No action items detected.</p>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default ImportantEmails;
