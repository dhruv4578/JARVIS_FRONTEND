import React from "react";

function StatusBar({ connected }) {
  return (
    <div className="status-bar">
      <span className={connected ? "online" : "offline"}>
        {connected ? "🟢 Connected" : "🔴 Disconnected"}
      </span>
    </div>
  );
}

export default StatusBar;
