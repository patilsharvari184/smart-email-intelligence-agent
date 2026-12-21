import { useState } from "react";
import { CheckSquare, Clock, CheckCircle2, Search, ListChecks, Mail } from "lucide-react";

function ActionCenter({ tasks, completedTaskIds, onToggleTask }) {
  const [filter, setFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const pendingCount = tasks.filter(
    (task) => !completedTaskIds.includes(task.id)
  ).length;
  const completedCount = tasks.length - pendingCount;

  const filteredTasks = tasks.filter((task) => {
    const isCompleted = completedTaskIds.includes(task.id);
    const matchesFilter =
      filter === "All" ||
      (filter === "Pending" && !isCompleted) ||
      (filter === "Completed" && isCompleted);

    const search = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !search ||
      [task.text, task.subject, task.sender].some((value) =>
        String(value || "").toLowerCase().includes(search)
      );

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="page-content">
      <section className="content-card inbox-panel">
        <div className="email-toolbar">
          <div>
            <h3>Action Center</h3>
            <p>Tasks extracted from your Gemini-analyzed emails.</p>
          </div>
          <span className="analysis-complete">
            <CheckCircle2 size={14} />
            {pendingCount} pending
          </span>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-top">
              <span>Total tasks</span>
              <div className="stat-icon purple"><CheckSquare size={19} /></div>
            </div>
            <h3>{tasks.length}</h3>
            <p>Extracted from analyzed emails</p>
          </div>
          <div className="stat-card">
            <div className="stat-card-top">
              <span>Pending</span>
              <div className="stat-icon orange"><Clock size={19} /></div>
            </div>
            <h3>{pendingCount}</h3>
            <p>Still need your attention</p>
          </div>
          <div className="stat-card">
            <div className="stat-card-top">
              <span>Completed</span>
              <div className="stat-icon green"><CheckCircle2 size={19} /></div>
            </div>
            <h3>{completedCount}</h3>
            <p>Marked as completed</p>
          </div>
        </div>

        <div className="inbox-controls">
          <div className="inbox-search">
            <Search size={16} />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search tasks or related emails..."
            />
          </div>
          <div className="filter-tabs">
            {["All", "Pending", "Completed"].map((item) => (
              <button
                type="button"
                key={item}
                className={filter === item ? "filter-active" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-page">
            <div className="empty-page-icon"><ListChecks size={28} /></div>
            <h3>No tasks extracted yet</h3>
            <p>
              Analyze an email in Smart Inbox. Any action items identified by
              Gemini will appear here automatically.
            </p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <p className="empty-message">No tasks match your search or filter.</p>
        ) : (
          <div className="email-list">
            {filteredTasks.map((task) => {
              const isCompleted = completedTaskIds.includes(task.id);
              return (
                <div
                  className={`email-row ${isCompleted ? "action-completed" : ""}`}
                  key={task.id}
                  style={{ cursor: "default", alignItems: "flex-start" }}
                >
                  <button
                    type="button"
                    className="action-checkbox"
                    aria-label={isCompleted ? "Mark task pending" : "Mark task completed"}
                    onClick={() => onToggleTask(task.id)}
                    style={{ flexShrink: 0, marginTop: 5 }}
                  >
                    {isCompleted && <CheckCircle2 size={17} />}
                  </button>

                  <div className="email-main">
                    <div className="email-row-top">
                      <strong>{task.subject || "(No subject)"}</strong>
                      <span className={isCompleted ? "analysis-complete" : "priority-badge priority-medium"}>
                        {isCompleted ? "Completed" : "Pending"}
                      </span>
                    </div>
                    <h4 style={{ textDecoration: isCompleted ? "line-through" : "none" }}>
                      {task.text}
                    </h4>
                    <p>
                      <Mail size={13} style={{ display: "inline", marginRight: 5 }} />
                      {task.sender || "Unknown sender"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <p className="analysis-disclaimer">
          Task completion is currently kept in this browser session. Due dates,
          reminders and permanent storage will be added in a later phase.
        </p>
      </section>
    </div>
  );
}

export default ActionCenter;
