
import {
  Search,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  Command,
} from "lucide-react";

export default function Topbar({
  activePage,
  theme,
  onToggleTheme,
  searchTerm = "",
  onSearchChange,
}) {
  const descriptions = {
    Overview: "Your email workspace at a glance.",
    "Smart Inbox": "Manage and understand your emails intelligently.",
    Important: "Emails that need your attention.",
    "Action Center": "Stay on top of tasks and follow-ups.",
    Sent: "Your sent email conversations.",
    "AI Insights": "Discover insights from your email activity.",
    Settings: "Manage your MailMind preferences.",
  };

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <div className="topbar-breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-divider">/</span>
          <span className="breadcrumb-current">{activePage}</span>
        </div>

        <h2 className="topbar-title">{activePage}</h2>

        <p className="topbar-description">
          {descriptions[activePage] || "Welcome to MailMind AI."}
        </p>
      </div>

      <div className="topbar-actions">
        <div className="topbar-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search anything..."
            value={searchTerm}
            onChange={(event) =>
              onSearchChange?.(event.target.value)
            }
          />

          <span className="search-shortcut">
            <Command size={12} /> K
          </span>
        </div>

        <button
          type="button"
          className="topbar-icon-button theme-toggle"
          onClick={onToggleTheme}
          title={
            theme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          aria-label="Toggle color theme"
        >
          {theme === "dark" ? (
            <Sun size={19} />
          ) : (
            <Moon size={19} />
          )}
        </button>

        <button
          type="button"
          className="topbar-icon-button notification-button"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <button
          type="button"
          className="topbar-profile"
          title="User profile"
        >
          <div className="profile-avatar">S</div>

          <div className="profile-details">
            <span className="profile-name">My Account</span>
            <span className="profile-role">Personal Workspace</span>
          </div>

          <ChevronDown size={15} className="profile-chevron" />
        </button>
      </div>
    </header>
  );
}