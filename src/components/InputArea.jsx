import React, { useState, useEffect, useRef } from 'react';
import { SpeechService } from '../services/speech';
import './InputArea.css';

export default function InputArea({ onSubmit, isProcessing }) {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const speechServiceRef = useRef(null);

  useEffect(() => {
    speechServiceRef.current = new SpeechService(
      (transcript) => {
        setText(transcript);
        // We don't auto-submit here to allow the user to review the text
      },
      (err) => {
        setIsRecording(false);
      },
      () => {
        setIsRecording(false);
      }
    );
  }, []);

  const handleToggleRecording = () => {
    if (isRecording) {
      speechServiceRef.current?.stop();
      setIsRecording(false);
    } else {
      setText(''); // clear text when starting new recording
      speechServiceRef.current?.start();
      setIsRecording(true);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || isProcessing) return;
    
    onSubmit(text);
    setText('');
  };

  return (
    <div className="input-area-container glass-panel">
      <form onSubmit={handleSubmit} className="input-form">
        <button 
          type="button" 
          className={`mic-btn ${isRecording ? 'recording' : ''}`}
          onClick={handleToggleRecording}
          title={isRecording ? "Stop recording" : "Start recording"}
        >
          {isRecording ? (
             <span className="recording-indicator"></span>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
              <line x1="12" y1="19" x2="12" y2="22"></line>
            </svg>
          )}
        </button>
        
        <input 
          type="text" 
          className="text-input" 
          placeholder={isRecording ? "Listening..." : "e.g. Tomorrow 3pm call John about the project"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isProcessing}
        />
        
        <button 
          type="submit" 
          className="submit-btn" 
          disabled={!text.trim() || isProcessing}
        >
          {isProcessing ? (
            <span className="spinner"></span>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          )}
        </button>
      </form>
    </div>
  );
}
