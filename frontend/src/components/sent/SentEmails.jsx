import { useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { getEmailPreview, formatEmailDate, cleanEmailText } from "../../utils/emailHelpers";

function SentEmails({
  emails,
  loading,
  error,
  onRefresh,
  refreshing,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmail, setSelectedEmail] = useState(null);

  const filteredEmails = emails.filter((email) => {
    const search = searchTerm.toLowerCase().trim();

    if (!search) return true;

    return [
      email.to,
      email.subject,
      email.snippet,
      email.body,
    ].some((value) =>
      (value || "").toLowerCase().includes(search)
    );
  });

  // Keep the selected email synchronized after refreshing.
  const currentSelectedEmail = selectedEmail
    ? emails.find((email) => email.id === selectedEmail.id) ||
      selectedEmail
    : null;

  return (
    <div className="page-content">
      <section className="content-card inbox-panel">

        {/* HEADER */}

        <div className="email-toolbar">
          <div>
            <h3>Sent Emails</h3>
            <p>{emails.length} messages fetched from Gmail Sent</p>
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
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* SEARCH */}

        <div className="inbox-controls">
          <div className="inbox-search">
            <Search size={16} />

            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search sent emails..."
            />
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {/* EMAIL LIST */}

        <div className="email-list">
          {loading ? (
            <p className="empty-message">
              Loading sent emails...
            </p>
          ) : filteredEmails.length === 0 ? (
            <p className="empty-message">
              {emails.length === 0
                ? "No sent emails found."
                : "No matching sent emails found."}
            </p>
          ) : (
            filteredEmails.map((email) => {
              const preview = getEmailPreview(email);

              return (
                <button
                  type="button"
                  className={`email-row ${
                    currentSelectedEmail?.id === email.id
                      ? "email-selected"
                      : ""
                  }`}
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                >
                  <div className="email-avatar">
                    {(email.to || "?")
                      .trim()
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="email-main">
                    <div className="email-row-top">
                      <strong>
                        To: {email.to || "Unknown recipient"}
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
                      {preview.length > 160
                        ? `${preview.slice(0, 160)}...`
                        : preview}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* EMAIL DETAILS */}

        {currentSelectedEmail && (
          <div className="content-card sent-email-details">

            <div className="email-toolbar">
              <div>
                <h3>Email Details</h3>
                <p>Full message content</p>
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

              <p>
                <strong>To:</strong>{" "}
                {currentSelectedEmail.to || "Unknown recipient"}
              </p>

              {currentSelectedEmail.cc && (
                <p>
                  <strong>CC:</strong>{" "}
                  {currentSelectedEmail.cc}
                </p>
              )}

              <p>
                <strong>Subject:</strong>{" "}
                {currentSelectedEmail.subject || "(No subject)"}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {formatEmailDate(
                  currentSelectedEmail.received_at ||
                  currentSelectedEmail.date
                ) || "Unknown date"}
              </p>

            </div>

            <div className="sent-email-body">
              {currentSelectedEmail.body?.trim() ? (
                cleanEmailText(currentSelectedEmail.body)
              ) : currentSelectedEmail.snippet?.trim() ? (
                cleanEmailText(currentSelectedEmail.snippet)
              ) : (
                <p className="empty-message">
                  Gmail did not provide readable message content
                  for this email.
                </p>
              )}
            </div>

          </div>
        )}

      </section>
    </div>
  );
}

export default SentEmails;
