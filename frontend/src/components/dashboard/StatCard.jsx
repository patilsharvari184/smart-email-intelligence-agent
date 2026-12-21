import React from "react";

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

export default StatCard;
