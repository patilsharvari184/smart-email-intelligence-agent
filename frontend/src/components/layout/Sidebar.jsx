
import {
  LayoutDashboard,
  Inbox,
  Star,
  Send,
  CheckSquare,
  BrainCircuit,
  Settings,
  Sparkles,
  PanelLeftClose,
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Smart Inbox", icon: Inbox },
  { label: "Important", icon: Star },
  { label: "Action Center", icon: CheckSquare },
  { label: "Sent", icon: Send },
  { label: "AI Insights", icon: BrainCircuit },
];

export default function Sidebar({
  activePage,
  onNavigate,
  collapsed = false,
}) {
  return (
    <aside
      className={`sidebar-container ${
        collapsed ? "sidebar-collapsed" : ""
      }`}
    >
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Sparkles size={21} />
        </div>

        {!collapsed && (
          <div>
            <h1 className="brand-name">MailMind</h1>
            <p className="brand-caption">AI EMAIL INTELLIGENCE</p>
          </div>
        )}
      </div>

      <div className="sidebar-section-label">
        {!collapsed && "WORKSPACE"}
      </div>

      <nav className="sidebar-navigation">
        {navigation.map(({ label, icon: Icon }) => {
          const isActive = activePage === label;

          return (
            <button
              key={label}
              onClick={() => onNavigate(label)}
              className={`sidebar-link ${
                isActive ? "sidebar-link-active" : ""
              }`}
              title={collapsed ? label : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />

              {!collapsed && <span>{label}</span>}

              {isActive && <span className="sidebar-active-indicator" />}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button
          onClick={() => onNavigate("Settings")}
          className={`sidebar-link ${
            activePage === "Settings" ? "sidebar-link-active" : ""
          }`}
        >
          <Settings size={19} strokeWidth={1.8} />
          {!collapsed && <span>Settings</span>}
        </button>

        {!collapsed && (
          <div className="sidebar-upgrade-card">
            <div className="upgrade-icon">
              <Sparkles size={17} />
            </div>

            <p className="upgrade-title">Your inbox, smarter.</p>
            <p className="upgrade-description">
              Let AI take care of repetitive email work.
            </p>
          </div>
        )}

        <button
          className="sidebar-collapse-button"
          onClick={() => onNavigate("__toggle_sidebar")}
          title="Toggle sidebar"
        >
          <PanelLeftClose size={18} />
          {!collapsed && <span>Collapse sidebar</span>}
        </button>
      </div>
    </aside>
  );
}
