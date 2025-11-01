import React, { useEffect, useState } from "react";

function CommandConsole({ socket, onUserMessage }) {
  const [listening, setListening] = useState(false);
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.continuous = false;
  recognition.lang = "en-US";

  useEffect(() => {
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      console.log("Heard:", transcript);

      if (transcript.includes("jarvis")) {
        setListening(true);
        speak("Yes, how can I help?");
      } else if (listening) {
        onUserMessage(transcript);
        socket?.send(JSON.stringify({ type: "command", payload: { text: transcript } }));
        setListening(false);
      }
    };

    recognition.onend = () => {
      if (listening) recognition.start();
    };
  }, [socket, listening]);

  const speak = (text) => {
    const synth = window.speechSynthesis;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    utter.pitch = 1.2;
    synth.speak(utter);
  };

  const startListening = () => recognition.start();

  return (
    <div className="console-container">
      <button className="mic-btn" onClick={startListening}>
        🎤
      </button>
    </div>
  );
}

export default CommandConsole;
