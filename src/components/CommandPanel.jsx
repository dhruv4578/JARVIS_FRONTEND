import React from "react";
import "./CommandPanel.css";

function CommandPanel({ commands }) {
  return (
    <div className="command-panel">
      <h2 className="command-title">User Commands</h2>
      <div className="command-list">
        {commands.length === 0 ? (
          <p className="empty">No commands yet...</p>
        ) : (
          commands.map((cmd, index) => (
            <div key={index} className="command-item">
              ▶ {cmd}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CommandPanel;
