/**
 * Speech recognition service using Web Speech API
 */

export class SpeechService {
  constructor(onResult, onError, onEnd) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      this.supported = false;
      return;
    }
    
    this.supported = true;
    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'zh-CN'; // Default to Chinese, can be made dynamic
    this.recognition.interimResults = false; // We only want final results for now
    this.recognition.maxAlternatives = 1;

    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (onResult) onResult(transcript);
    };

    this.recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      if (onError) onError(event.error);
    };

    this.recognition.onend = () => {
      if (onEnd) onEnd();
    };
  }

  start() {
    if (!this.supported) {
      alert("您的浏览器不支持语音识别 (推荐使用 Chrome)");
      return;
    }
    this.recognition.start();
  }

  stop() {
    if (this.supported) {
      this.recognition.stop();
    }
  }
}
