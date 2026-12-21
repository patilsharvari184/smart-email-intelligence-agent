
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Inbox,
  Star,
  Send,
  CheckSquare,
  BrainCircuit,
  Settings,
  Sparkles,
  Mail,
  Clock,
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
  Search,
  CalendarDays,
  Activity,
  MailCheck,
} from "lucide-react";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import AIAnalyzer from "./components/AIAnalyzer";

import {
  getDashboardStats,
  getGmailEmails,
  getSentEmails,
} from "./services/api";


/* --------------------------------------------------
   EMAIL HELPERS
-------------------------------------------------- */

function cleanEmailText(text = "") {
  return String(text)
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}


function cleanEmailPreview(text = "") {
  return cleanEmailText(text)
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\bwww\.\S+/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}


function getEmailPreview(email) {
  const preview = cleanEmailPreview(
    email.snippet || email.body || ""
  );

  return preview || "No readable message preview available.";
}


function formatEmailDate(date) {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
}


/* --------------------------------------------------
   STAT CARD
-------------------------------------------------- */

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>

        <div className={`stat-icon ${color}`}>
          <Icon size={19} />
        </div>
      </div>

      <h3>{value}</h3>
      <p>{subtitle}</p>
    </div>
  );
}


/* --------------------------------------------------
   OVERVIEW
-------------------------------------------------- */

function Overview({ stats, loading, emails }) {
  const unread = emails.filter((email) => email.is_unread).length;

  return (
    <div className="page-content overview-page">
      <div className="section-heading">
        <div>
          <h3>Workspace Overview</h3>
          <p>A quick look at your email activity.</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Emails"
          value={loading ? "..." : stats.total_emails}
          subtitle="Fetched from Gmail"
          icon={Mail}
          color="purple"
        />

        <StatCard
          title="Unread Emails"
          value={unread}
          subtitle="Waiting for your attention"
          icon={MailCheck}
          color="blue"
        />

        <StatCard
          title="High Priority"
          value={loading ? "..." : stats.high_priority}
          subtitle="Needs attention"
          icon={AlertCircle}
          color="orange"
        />

        <StatCard
          title="AI Processed"
          value={loading ? "..." : stats.processed}
          subtitle="Analyzed by AI"
          icon={CheckCircle2}
          color="green"
        />
      </div>

      <div className="overview-grid">
        <section className="content-card daily-briefing-card">
          <div className="card-heading">
            <div className="heading-icon">
              <Sparkles size={19} />
            </div>

            <div>
              <h3>Daily AI Briefing</h3>
              <p>Your email intelligence at a glance.</p>
            </div>
          </div>

          <div className="briefing-placeholder">
            <BrainCircuit size={32} />

            <h4>Your daily briefing will appear here.</h4>

            <p>
              Once your emails are analyzed, MailMind will
              highlight important updates, pending actions,
              and upcoming deadlines.
            </p>
          </div>
        </section>

        <section className="content-card">
          <div className="card-heading">
            <div className="heading-icon blue">
              <Activity size={19} />
            </div>

            <div>
              <h3>Email Activity</h3>
              <p>Your current inbox snapshot.</p>
            </div>
          </div>

          <div className="activity-row">
            <span>Fetched emails</span>
            <strong>{emails.length}</strong>
          </div>

          <div className="activity-row">
            <span>Unread emails</span>
            <strong>{unread}</strong>
          </div>

          <div className="activity-row">
            <span>Read emails</span>
            <strong>{emails.length - unread}</strong>
          </div>

          <div className="activity-note">
            <CheckCircle2 size={15} />
            Gmail data loaded from your account.
          </div>
        </section>
      </div>

      <section className="content-card quick-actions-card">
        <div className="card-heading">
          <div>
            <h3>What would you like to do?</h3>
            <p>Quick access to your email workspace.</p>
          </div>
        </div>

        <div className="quick-actions">
          <div className="quick-action">
            <Inbox size={20} />
            <span>Organize inbox</span>
          </div>

          <div className="quick-action">
            <CheckSquare size={20} />
            <span>Review tasks</span>
          </div>

          <div className="quick-action">
            <BrainCircuit size={20} />
            <span>Explore insights</span>
          </div>
        </div>
      </section>
    </div>
  );
}


/* --------------------------------------------------
   SMART INBOX
-------------------------------------------------- */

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


/* --------------------------------------------------
   SENT EMAILS
-------------------------------------------------- */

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


/* --------------------------------------------------
   EMPTY PAGE
-------------------------------------------------- */

function EmptyPage({ title, description, icon: Icon }) {
  return (
    <div className="page-content">
      <section className="content-card empty-page">
        <div className="empty-page-icon">
          <Icon size={30} />
        </div>

        <h3>{title}</h3>
        <p>{description}</p>
      </section>
    </div>
  );
}


/* --------------------------------------------------
   MAIN APP
-------------------------------------------------- */

function App() {
  const [activePage, setActivePage] = useState("Overview");

  const [theme, setTheme] = useState(
    () => localStorage.getItem("mailmind-theme") || "light"
  );

  const [stats, setStats] = useState({
    total_emails: 0,
    high_priority: 0,
    pending_replies: 0,
    processed: 0,
  });

  const [loading, setLoading] = useState(true);

  const [emails, setEmails] = useState([]);

  const [sentEmails, setSentEmails] = useState([]);
  const [sentLoading, setSentLoading] = useState(false);
  const [sentError, setSentError] = useState("");
  const [sentRefreshing, setSentRefreshing] = useState(false);

  const [emailsLoading, setEmailsLoading] = useState(true);
  const [emailError, setEmailError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [selectedEmail, setSelectedEmail] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);


  /* THEME */

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("mailmind-theme", theme);
  }, [theme]);


  /* DASHBOARD STATISTICS */

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error("Dashboard API error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);


  /* FETCH INBOX EMAILS */

  const fetchEmails = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setEmailsLoading(true);

      setEmailError("");

      const data = await getGmailEmails(20);
      const messages = data.emails || [];

      setEmails(messages);

      setStats((previous) => ({
        ...previous,
        total_emails: data.total ?? messages.length,
      }));

    } catch (error) {
      console.error("Gmail fetch error:", error);

      setEmailError(
        error.response?.data?.detail ||
        "Unable to fetch Gmail messages. Check your Gmail connection."
      );

    } finally {
      setEmailsLoading(false);
      setRefreshing(false);
    }
  };


  useEffect(() => {
    fetchEmails();
  }, []);


  /* FETCH SENT EMAILS */

  const fetchSentEmails = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setSentRefreshing(true);
      } else {
        setSentLoading(true);
      }

      setSentError("");

      const data = await getSentEmails(20);

      setSentEmails(data.emails || []);

    } catch (error) {
      console.error("Sent emails fetch error:", error);

      setSentError(
        error.response?.data?.detail ||
        "Unable to fetch sent emails. Check your Gmail connection."
      );

    } finally {
      setSentLoading(false);
      setSentRefreshing(false);
    }
  };


  /* LOAD SENT EMAILS WHEN SENT PAGE OPENS */

  useEffect(() => {
    if (activePage === "Sent") {
      fetchSentEmails();
    }
  }, [activePage]);


  const handleSelectEmail = (email) => {
    setSelectedEmail(email);
  };


  /* PAGE ROUTING */

  const renderPage = () => {
    switch (activePage) {

      case "Overview":
        return (
          <Overview
            stats={stats}
            loading={loading}
            emails={emails}
          />
        );


      case "Smart Inbox":
        return (
          <SmartInbox
            emails={emails}
            loading={emailsLoading}
            error={emailError}
            selectedEmail={selectedEmail}
            onSelectEmail={handleSelectEmail}
            onRefresh={() => fetchEmails(true)}
            refreshing={refreshing}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
        );


      case "Important":
        return (
          <EmptyPage
            title="Important Emails"
            description="Your analyzed high-priority emails will appear here. Priority analysis and saved results will be connected in the next development phase."
            icon={Star}
          />
        );


      case "Action Center":
        return (
          <EmptyPage
            title="Action Center"
            description="Tasks, deadlines, and follow-up reminders extracted from your emails will appear here."
            icon={CheckSquare}
          />
        );


      case "Sent":
        return (
          <SentEmails
            emails={sentEmails}
            loading={sentLoading}
            error={sentError}
            onRefresh={() => fetchSentEmails(true)}
            refreshing={sentRefreshing}
          />
        );


      case "AI Insights":
        return (
          <EmptyPage
            title="AI Insights"
            description="Email trends, research results, and daily AI briefings will appear here as the agent workflows are implemented."
            icon={BrainCircuit}
          />
        );


      case "Settings":
        return (
          <EmptyPage
            title="Settings"
            description="Manage your MailMind appearance and preferences. Use the theme toggle in the top bar to switch themes."
            icon={Settings}
          />
        );


      default:
        return null;
    }
  };


  /* MAIN LAYOUT */

  return (
    <div className="app-layout">

      <Sidebar
        activePage={activePage}
        onNavigate={(page) => {
          if (page === "__toggle_sidebar") {
            setSidebarCollapsed((value) => !value);
          } else {
            setActivePage(page);
          }
        }}
        collapsed={sidebarCollapsed}
      />

      <main
        className={`app-main ${
          sidebarCollapsed ? "sidebar-is-collapsed" : ""
        }`}
      >
        <Topbar
          activePage={activePage}
          theme={theme}
          onToggleTheme={() =>
            setTheme((current) =>
              current === "dark" ? "light" : "dark"
            )
          }
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        {renderPage()}

      </main>
    </div>
  );
}


export default App;
