import React, { useState } from "react";
import "./JarvisBrain.css";

const JarvisBrain = ({ messages, isSpeaking, currentTaskQueue }) => {
  const [expanded, setExpanded] = useState({});

  return (
    <div className="jarvis-brain">
      <div className="brain-header">
        <h2>🧠 Jarvis Brain</h2>
        {isSpeaking && <div className="voice-pulse"></div>}
      </div>

      {currentTaskQueue && currentTaskQueue.length > 0 && (
        <div className="task-queue">
          <h3>Active Tasks:</h3>
          <ul>
            {currentTaskQueue.map((task, i) => (
              <li key={i}>{task}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="message-feed">
        {messages.map((msg, index) => {
          const isLong = msg.text.length > 200;
          const showFull = expanded[index];
          return (
            <div key={index} className={`message ${msg.role}`}>
              <span className="speaker">
                {msg.role === "user" ? "👤 You:" : "🤖 Jarvis:"}
              </span>
              <p className="message-text">
                {isLong && !showFull
                  ? (msg.summary || msg.text.slice(0, 200)) + "..."
                  : msg.text}
              </p>
              {isLong && (
                <button
                  className="expand-btn"
                  onClick={() =>
                    setExpanded((prev) => ({
                      ...prev,
                      [index]: !prev[index],
                    }))
                  }
                >
                  {showFull ? "Hide" : "View More"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default JarvisBrain;
