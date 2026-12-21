
import {
  LayoutDashboard,
  Inbox,
  Star,
  Send,
  FileText,
  Settings,
  Search,
  Bell,
  Sparkles,
  ArrowUpRight,
  Clock,
  AlertCircle,
  CheckCircle2,
  Mail,
  RefreshCw,
  MailCheck
} from "lucide-react";

import { useEffect, useState } from "react";

import {
  getDashboardStats,
  getGmailEmails
} from "./services/api";

import AIAnalyzer from "./components/AIAnalyzer";


function cleanEmailText(text = "") {
  return text
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}


function formatEmailDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short"
  });
}


function App() {

  // Dashboard statistics
  const [stats, setStats] = useState({
    total_emails: 0,
    high_priority: 0,
    pending_replies: 0,
    processed: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Gmail emails
  const [emails, setEmails] = useState([]);
  const [emailsLoading, setEmailsLoading] = useState(true);
  const [emailError, setEmailError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Selected email for AI analysis
  const [selectedEmail, setSelectedEmail] = useState(null);

  // Search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [emailFilter, setEmailFilter] = useState("All");


  // Fetch dashboard statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        console.error("Dashboard API Error:", err);
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);


  // Fetch real Gmail messages
  const fetchEmails = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setEmailsLoading(true);
      }

      setEmailError("");

      const data = await getGmailEmails(20);
      const gmailMessages = data.emails || [];

      setEmails(gmailMessages);

      // Update total count using actual Gmail result
      setStats((previous) => ({
        ...previous,
        total_emails: data.total ?? gmailMessages.length
      }));

    } catch (err) {
      console.error("Gmail Fetch Error:", err);

      setEmailError(
        err.response?.data?.detail ||
        "Unable to fetch Gmail messages. Please check your Gmail connection."
      );

    } finally {
      setEmailsLoading(false);
      setRefreshing(false);
    }
  };


  useEffect(() => {
    fetchEmails();
  }, []);


  // Search and filtering
  const filteredEmails = emails.filter((email) => {

    const sender = email.sender || "";
    const subject = email.subject || "";
    const snippet = email.snippet || "";
    const body = email.body || "";

    const search = searchTerm.toLowerCase();

    const matchesSearch =
      sender.toLowerCase().includes(search) ||
      subject.toLowerCase().includes(search) ||
      snippet.toLowerCase().includes(search) ||
      body.toLowerCase().includes(search);

    const matchesFilter =
      emailFilter === "All" ||
      (emailFilter === "Unread" && email.is_unread) ||
      (emailFilter === "Read" && !email.is_unread);

    return matchesSearch && matchesFilter;
  });


  // Select an email for AI analysis
  const handleSelectEmail = (email) => {
    setSelectedEmail(email);

    // Scroll to the AI Analyzer
    document.getElementById("ai-analyzer")?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  };


  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 p-6 hidden md:block">

        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-xl text-white">
            <Sparkles size={22} />
          </div>

          <div>
            <h1 className="font-bold text-lg">MailMind</h1>
            <p className="text-xs text-slate-400">
              AI Email Assistant
            </p>
          </div>
        </div>

        <p className="text-xs font-semibold text-slate-400 mb-4">
          WORKSPACE
        </p>

        <nav className="space-y-2">

          {[
            [LayoutDashboard, "Overview"],
            [Inbox, "Smart Inbox"],
            [Star, "Important"],
            [Send, "Sent"],
            [FileText, "AI Insights"]
          ].map(([Icon, label], index) => (

            <div
              key={label}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer ${
                index === 0
                  ? "bg-blue-50 text-blue-600 font-semibold"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <Icon size={19} />
              <span className="text-sm">{label}</span>
            </div>

          ))}

        </nav>

        <div className="absolute bottom-8 space-y-3">
          <div className="flex items-center gap-3 text-slate-500 text-sm">
            <Settings size={19} />
            Settings
          </div>
        </div>

      </aside>


      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 min-w-0">

        {/* Header */}
        <header className="flex justify-between items-center mb-10">

          <div>
            <p className="text-sm text-slate-400">
              Workspace / Overview
            </p>

            <h2 className="text-2xl font-bold mt-1">
              Email Overview
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Your inbox, intelligently organized.
            </p>
          </div>

          <div className="flex items-center gap-4">

            <button className="p-3 bg-white border border-slate-200 rounded-xl">
              <Bell size={19} />
            </button>

            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              S
            </div>

          </div>

        </header>


        {/* Dashboard Error */}
        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}


        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

          {[
            ["Total Emails", stats.total_emails, Mail, "Fetched from Gmail"],
            ["High Priority", stats.high_priority, AlertCircle, "Needs attention"],
            ["Pending Replies", stats.pending_replies, Clock, "Awaiting response"],
            ["Processed", stats.processed, CheckCircle2, "Analyzed by AI"]
          ].map(([label, value, Icon, note]) => (

            <div
              key={label}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >

              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500">
                  {label}
                </p>

                <Icon size={20} className="text-blue-500" />
              </div>

              <h3 className="text-3xl font-bold mt-4">
                {loading && label !== "Total Emails" ? "..." : value}
              </h3>

              <p className="text-xs text-slate-400 mt-2">
                {note}
              </p>

            </div>

          ))}

        </div>


        {/* AI Insights */}
        <section className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white mb-8">

          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={20} />

            <span className="font-semibold">
              AI Daily Insights
            </span>
          </div>

          <h3 className="text-xl font-bold mb-2">
            Your inbox, simplified.
          </h3>

          <p className="text-sm text-blue-100">
            Your AI assistant will summarize important emails,
            detect priorities and identify pending actions here.
          </p>

          <button className="mt-5 bg-white text-blue-700 px-5 py-2 rounded-lg text-sm font-semibold">
            Explore AI Insights
            <ArrowUpRight size={16} className="inline ml-1" />
          </button>

        </section>


        {/* AI Email Analyzer */}
        <div id="ai-analyzer">
          <AIAnalyzer
            selectedEmail={selectedEmail}
            onClearSelection={() => setSelectedEmail(null)}
          />
        </div>


        {/* Recent Gmail Emails */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 mt-8">

          {/* Section Header */}
          <div className="flex flex-col lg:flex-row justify-between gap-4 mb-6">

            <div>
              <div className="flex items-center gap-2">

                <h3 className="font-bold text-lg">
                  Recent Emails
                </h3>

                <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  <MailCheck size={13} />
                  Gmail Connected
                </span>

              </div>

              <p className="text-sm text-slate-400 mt-1">
                Your actual Gmail inbox messages
              </p>

            </div>


            {/* Search, Filter and Refresh */}
            <div className="flex flex-wrap items-center gap-3">

              <select
                value={emailFilter}
                onChange={(e) => setEmailFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
              >
                <option value="All">All Emails</option>
                <option value="Unread">Unread</option>
                <option value="Read">Read</option>
              </select>


              <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2">

                <Search size={17} className="text-slate-400" />

                <input
                  type="text"
                  placeholder="Search emails..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent outline-none text-sm w-40"
                />

              </div>


              <button
                onClick={() => fetchEmails(true)}
                disabled={refreshing}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 rounded-xl text-sm font-medium"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />
                {refreshing ? "Refreshing..." : "Refresh"}
              </button>

            </div>

          </div>


          {/* Gmail Fetch Error */}
          {emailError && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm mb-5">
              {emailError}
            </div>
          )}


          {/* Email List */}
          <div className="space-y-5">

            {emailsLoading ? (

              <div className="text-sm text-blue-600 py-5">
                Fetching your Gmail messages...
              </div>

            ) : filteredEmails.length === 0 ? (

              <div className="text-sm text-slate-400 py-5">
                No matching emails found.
              </div>

            ) : (

              filteredEmails.map((email) => (

                <div
                  key={email.id}
                  onClick={() => handleSelectEmail(email)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectEmail(email);
                    }
                  }}
                  className={`border-b border-slate-100 pb-5 last:border-0 cursor-pointer rounded-lg p-3 transition ${
                    selectedEmail?.id === email.id
                      ? "bg-blue-50 border-blue-200"
                      : "hover:bg-slate-50"
                  }`}
                >

                  <div className="flex flex-col sm:flex-row sm:justify-between gap-3">

                    <div className="min-w-0">

                      <div className="flex items-center gap-2">

                        <h4 className="font-semibold text-sm truncate">
                          {email.sender || "Unknown sender"}
                        </h4>

                        {email.is_unread && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                        )}

                      </div>

                      <p className="font-medium text-sm mt-2 break-words">
                        {email.subject || "(No subject)"}
                      </p>

                      <p className="text-xs text-slate-500 mt-2 leading-relaxed break-words">
                        {cleanEmailText(email.snippet || email.body || "").slice(0, 220)}
                        {(email.snippet || email.body || "").length > 220 ? "..." : ""}
                      </p>

                    </div>


                    <div className="flex sm:flex-col items-center sm:items-end gap-3 shrink-0">

                      <span className="text-xs text-slate-400">
                        {formatEmailDate(email.received_at || email.date)}
                      </span>

                      <span className={`text-xs px-3 py-1 rounded-full ${
                        email.is_unread
                          ? "bg-blue-50 text-blue-600"
                          : "bg-slate-100 text-slate-500"
                      }`}>
                        {email.is_unread ? "Unread" : "Read"}
                      </span>

                    </div>

                  </div>

                </div>

              ))

            )}

          </div>


          {/* Footer */}
          {!emailsLoading && emails.length > 0 && (
            <div className="border-t border-slate-100 mt-5 pt-4 text-xs text-slate-400">
              Showing {filteredEmails.length} of {emails.length} fetched Gmail messages.
            </div>
          )}

        </section>

      </main>

    </div>
  );
}

export default App;
