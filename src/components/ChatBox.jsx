import React, { useState } from "react";

function ChatBox({ messages, socket }) {
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (socket && input.trim()) {
      socket.send(JSON.stringify({ type: "command", payload: { text: input } }));
      setInput("");
    }
  };

  return (
    <div className="chat-box">
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.sender}`}>
            {m.text}
          </div>
        ))}
      </div>
      <div className="input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Jarvis..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default ChatBox;
