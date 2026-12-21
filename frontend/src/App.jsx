import { useEffect, useState } from "react";
import { BrainCircuit, Settings } from "lucide-react";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import Overview from "./components/dashboard/Overview";
import SmartInbox from "./components/inbox/SmartInbox";
import SentEmails from "./components/sent/SentEmails";
import ImportantEmails from "./components/important/ImportantEmails";
import ActionCenter from "./components/actions/ActionCenter";
import EmptyPage from "./components/common/EmptyPage";

import { getDashboardStats, getGmailEmails, getSentEmails } from "./services/api";
import { getActionItemText } from "./utils/taskHelpers";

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

  // AI analysis results are kept in session state for the Important Emails page.
  const [analyzedEmails, setAnalyzedEmails] = useState([]);
  const [completedTaskIds, setCompletedTaskIds] = useState([]);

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

  // Receive and store successful Gemini analysis results.
  const handleAnalysisComplete = (email, analysis) => {
    if (!email?.id || !analysis) return;

    setAnalyzedEmails((previous) => {
      const updatedEmail = { ...email, analysis };
      const existingIndex = previous.findIndex(
        (item) => item.id === email.id
      );

      if (existingIndex >= 0) {
        return previous.map((item, index) =>
          index === existingIndex ? updatedEmail : item
        );
      }

      return [...previous, updatedEmail];
    });
  };


  const actionTasks = analyzedEmails.flatMap((email) => {
    const items = Array.isArray(email.analysis?.action_items)
      ? email.analysis.action_items
      : [];

    return items
      .map((item, index) => ({
        id: `${email.id}-action-${index}`,
        text: getActionItemText(item),
        subject: email.subject || "(No subject)",
        sender: email.sender || "Unknown sender",
      }))
      .filter((task) => task.text);
  });

  const handleToggleTask = (taskId) => {
    setCompletedTaskIds((previous) =>
      previous.includes(taskId)
        ? previous.filter((id) => id !== taskId)
        : [...previous, taskId]
    );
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
            onAnalysisComplete={handleAnalysisComplete}
          />
        );


      case "Important":
        return <ImportantEmails emails={analyzedEmails} />;


      case "Action Center":
        return (
          <ActionCenter
            tasks={actionTasks}
            completedTaskIds={completedTaskIds}
            onToggleTask={handleToggleTask}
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
