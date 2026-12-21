import { Inbox, CheckSquare, BrainCircuit, Sparkles, Mail, Activity, MailCheck, AlertCircle, CheckCircle2 } from "lucide-react";
import StatCard from "./StatCard";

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

export default Overview;
