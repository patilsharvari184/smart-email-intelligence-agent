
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
  Mail
} from "lucide-react";

import { useEffect, useState } from "react";
import { getDashboardStats, getEmails } from "./services/api";
import AIAnalyzer from "./components/AIAnalyzer";

function App() {

  // Dashboard statistics state
  const [stats, setStats] = useState({
    total_emails: 0,
    high_priority: 0,
    pending_replies: 0,
    processed: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Emails state
  const [emails, setEmails] = useState([]);
  const [emailsLoading, setEmailsLoading] = useState(true);

  // Search state
  const [searchTerm, setSearchTerm] = useState("");

  // Priority filter state
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Fetch dashboard statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");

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

  // Fetch emails from FastAPI
  useEffect(() => {
    const fetchEmails = async () => {
      try {
        const data = await getEmails();
        setEmails(data);

      } catch (err) {
        console.error("Email API Error:", err);
      } finally {
        setEmailsLoading(false);
      }
    };

    fetchEmails();
  }, []);

  // Search and priority filtering
  const filteredEmails = emails.filter((email) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      email.sender.toLowerCase().includes(search) ||
      email.subject.toLowerCase().includes(search) ||
      email.preview.toLowerCase().includes(search) ||
      email.category.toLowerCase().includes(search);

    const matchesPriority =
      priorityFilter === "All" ||
      email.priority === priorityFilter;

    return matchesSearch && matchesPriority;
  });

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

        {/* API Loading and Error Messages */}
        {loading && (
          <p className="text-sm text-blue-600 mb-4">
            Loading dashboard statistics...
          </p>
        )}

        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

          {[
            ["Total Emails", stats.total_emails, Mail, "All received emails"],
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
                {loading ? "..." : value}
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
        <AIAnalyzer />

        {/* Recent Emails */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">

          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">

            <div>
              <h3 className="font-bold text-lg">
                Recent Emails
              </h3>

              <p className="text-sm text-slate-400">
                Your latest email activity
              </p>
            </div>

            {/* Priority Filter and Search */}
            <div className="flex flex-wrap items-center gap-3">

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
              >
                <option value="All">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

              {/* Search */}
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

            </div>

          </div>

          {/* Email List */}
          <div className="space-y-5">

            {emailsLoading ? (

              <p className="text-sm text-blue-600">
                Loading emails...
              </p>

            ) : filteredEmails.length === 0 ? (

              <p className="text-sm text-slate-400">
                No matching emails found.
              </p>

            ) : (

              filteredEmails.map((email) => (

                <div
                  key={email.id}
                  className="border-b border-slate-100 pb-5 last:border-0"
                >

                  <div className="flex flex-col sm:flex-row sm:justify-between gap-2">

                    <div>
                      <h4 className="font-semibold text-sm">
                        {email.sender}
                      </h4>

                      <p className="font-medium text-sm mt-2">
                        {email.subject}
                      </p>

                      <p className="text-xs text-slate-400 mt-1">
                        {email.preview}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end gap-3">

                      <span className="text-xs text-slate-400">
                        {email.time}
                      </span>

                      <span className={`text-xs px-3 py-1 rounded-full ${
                        email.priority === "High"
                          ? "bg-red-50 text-red-600"
                          : email.priority === "Medium"
                          ? "bg-amber-50 text-amber-600"
                          : "bg-green-50 text-green-600"
                      }`}>
                        {email.priority} Priority
                      </span>

                      <span className="text-xs text-slate-500">
                        {email.category}
                      </span>

                    </div>

                  </div>

                </div>

              ))

            )}

          </div>

        </section>

      </main>
    </div>
  );
}

export default App;
