import React, { useEffect, useState, useRef } from "react";
import "./App.css";

function App() {
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState("Idle");
  const [commands, setCommands] = useState([]);
  const [responses, setResponses] = useState([]);
  const [typedCommand, setTypedCommand] = useState(""); // 🆕 new state
  const ws = useRef(null);
  const recognitionRef = useRef(null);
  const speakingRef = useRef(false);

  // === Voice Setup ===
  const getVoice = () => {
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find(
        (v) =>
          v.name.includes("Brian") ||
          v.name.includes("Microsoft") ||
          v.name.includes("Google")
      ) || voices[0]
    );
  };

  const summarizeText = (text) => {
    if (!text) return "";
    const sentences = text.split(/[.!?]/).filter((s) => s.trim().length > 0);
    const summary = sentences.slice(0, 2).join(". ") + ".";
    return summary.length > 200 ? summary.slice(0, 180) + "..." : summary;
  };

  const speak = (text) => {
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.voice = getVoice();
    speakingRef.current = true;
    utterance.onend = () => {
      speakingRef.current = false;
    };
    window.speechSynthesis.speak(utterance);
  };

  // === WebSocket Setup ===
  useEffect(() => {
    window.speechSynthesis.onvoiceschanged = () => getVoice();

    ws.current = new WebSocket("ws://localhost:8000/ws");

    ws.current.onopen = () => setStatus("🟢 Connected to Jarvis backend");
    ws.current.onclose = () => setStatus("🔴 Disconnected");
    ws.current.onerror = () => setStatus("⚠️ Connection error");

    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.reply) {
          setResponses((prev) => [...prev, data.reply]);
          const isLong = data.reply.length > 180;
          if (isLong) {
            const shortSummary = summarizeText(data.reply);
            speak(shortSummary + " You can see full details in Jarvis Brain box.");
          } else {
            speak(data.reply);
          }
        }
      } catch {
        console.warn("Non-JSON message:", event.data);
      }
    };

    return () => {
      ws.current && ws.current.close();
      window.speechSynthesis.cancel();
    };
  }, []);

  // === Voice Command Handler ===
  const startListening = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Your browser doesn’t support speech recognition!");
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setListening(true);
      setStatus("🎤 Listening...");
    };

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript.toLowerCase();
      setCommands((prev) => [...prev, command]);

      if (command.includes("stop") || command.includes("cancel")) {
        window.speechSynthesis.cancel();
        speakingRef.current = false;
        setStatus("🛑 Task stopped");
        return;
      }

      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.send(JSON.stringify({ command }));
      }
    };

    recognition.onerror = (e) => {
      console.error("Speech recognition error:", e.error);
      setStatus(`⚠️ ${e.error}`);
    };

    recognition.onend = () => {
      setListening(false);
      setStatus("Idle");
    };

    recognition.start();
    setTimeout(() => {
      recognition.stop();
      setListening(false);
      setStatus("Idle");
    }, 60000);
  };

  // === 🆕 Text Command Sender ===
  const sendTextCommand = () => {
    if (!typedCommand.trim()) return;
    const command = typedCommand.trim();
    setCommands((prev) => [...prev, command]);

    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ command }));
    }

    setTypedCommand("");
  };

  // === UI ===
  return (
    <div className="jarvis-ui">
      {/* Left Panel: Command Console */}
      <div className="command-console glass">
        <h2>🗣 Command Console</h2>
        <div className="console-logs">
          {commands.length === 0 ? (
            <p className="placeholder">No commands yet...</p>
          ) : (
            commands.map((cmd, i) => <p key={i}>▶ {cmd}</p>)
          )}
        </div>

        {/* 🆕 Text Input Box */}
        <div className="text-input">
          <input
            type="text"
            placeholder="Type a command for Jarvis..."
            value={typedCommand}
            onChange={(e) => setTypedCommand(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendTextCommand()}
          />
          <button onClick={sendTextCommand}>Send</button>
        </div>
      </div>

      {/* Center: Energy Orb */}
      <div className="energy-orb" onClick={startListening}>
        <div className={`core ${listening ? "listening" : ""}`}></div>
        <div className="halo"></div>
      </div>

      {/* Right: Jarvis Brain */}
      <div className="jarvis-brain glass">
        <h2>🧠 Jarvis Brain</h2>
        <div className="response-box expanded">
          {responses.length === 0 ? (
            <p className="placeholder">Awaiting response...</p>
          ) : (
            responses.map((res, i) => <p key={i}>💬 {res}</p>)
          )}
        </div>
      </div>

      <div className="status-bar">{status}</div>
    </div>
  );
}

export default App;
