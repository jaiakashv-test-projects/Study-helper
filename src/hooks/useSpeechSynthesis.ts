import { useState, useEffect, useCallback, useRef } from "react";

interface UseSpeechSynthesisReturn {
  speak: (text: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  isSpeaking: boolean;
  isPaused: boolean;
  voices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  setSelectedVoice: (voice: SpeechSynthesisVoice) => void;
  rate: number;
  setRate: (rate: number) => void;
  progress: number;
  isSupported: boolean;
}

export function useSpeechSynthesis(): UseSpeechSynthesisReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [rate, setRate] = useState(1);
  const [progress, setProgress] = useState(0);
  const [isSupported, setIsSupported] = useState(true);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const textRef = useRef<string>("");

  useEffect(() => {
    // Check if speech synthesis is supported
    if (!window.speechSynthesis) {
      console.error("Speech synthesis not supported");
      setIsSupported(false);
      return;
    }

    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      console.log("Available voices:", availableVoices);
      
      // Prefer high-quality voices that support both English and Tamil
      const preferredVoices = availableVoices.filter(voice => {
        // Include both English and Tamil voices
        const isEnglish = voice.lang.startsWith("en");
        const isTamil = voice.lang.startsWith("ta");
        const isHighQuality = 
          voice.name.includes("Google") || 
          voice.name.includes("Microsoft") ||
          voice.name.includes("Zira") ||
          voice.name.includes("David") ||
          voice.name.includes("Ravi") ||
          voice.name.includes("Prabhat");
        
        return (isEnglish || isTamil) && isHighQuality;
      });
      
      // If no preferred voices found, fall back to all available voices
      const voicesToUse = preferredVoices.length > 0 ? preferredVoices : availableVoices;
      setVoices(voicesToUse);
      
      // Try to find the best available voice (prioritize Google's Tamil voice if available)
      const findVoice = (patterns: string[]) => 
        voicesToUse.find(voice => 
          patterns.some(pattern => voice.name.includes(pattern))
        );
      
      // Try to find the best voice in this order
      const bestVoice = 
        findVoice(["Google தமிழ்", "Microsoft Ravi"]) || // Tamil voices
        findVoice(["Google UK English Female", "Google US English", "Samantha", "Alex"]) || // English voices
        findVoice(["Google", "Microsoft", "Samantha", "Alex"]) || // Any Google/Microsoft voice
        voicesToUse[0]; // Fallback to first available
      
      if (bestVoice && !selectedVoice) {
        console.log("Selected voice:", bestVoice.name, bestVoice.lang);
        setSelectedVoice(bestVoice);
      }
    };

    // Load voices immediately and on change
    loadVoices();
    
    // Chrome loads voices asynchronously
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Some browsers need a small delay
    setTimeout(loadVoices, 100);

    return () => {
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const speak = useCallback((text: string) => {
    if (!window.speechSynthesis) {
      console.error("Speech synthesis not supported");
      return;
    }

    if (!text.trim()) {
      console.error("No text to speak");
      return;
    }

    console.log("Starting speech, text length:", text.length);
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    textRef.current = text;
    setProgress(0);
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    // If we have a selected voice, use it
    if (selectedVoice) {
      utterance.voice = selectedVoice;
      console.log("Using selected voice:", selectedVoice.name, selectedVoice.lang);
    } else if (voices.length > 0) {
      // If no voice is selected but we have voices available, try to pick the best one
      // Check if text contains Tamil characters
      const hasTamil = /[\u0B80-\u0BFF]/.test(text);
      
      // Find the most appropriate voice based on content
      const bestVoice = voices.find(voice => 
        hasTamil ? voice.lang.startsWith('ta') : voice.lang.startsWith('en')
      ) || voices[0];
      
      if (bestVoice) {
        utterance.voice = bestVoice;
        setSelectedVoice(bestVoice);
        console.log("Auto-selected voice:", bestVoice.name, bestVoice.lang);
      }
    }

    utterance.onstart = () => {
      console.log("Speech started");
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      console.log("Speech ended");
      setIsSpeaking(false);
      setIsPaused(false);
      setProgress(100);
    };

    utterance.onerror = (event) => {
      console.error("Speech error:", event.error);
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onpause = () => {
      console.log("Speech paused");
      setIsPaused(true);
    };

    utterance.onresume = () => {
      console.log("Speech resumed");
      setIsPaused(false);
    };

    utterance.onboundary = (event) => {
      const progressPercent = (event.charIndex / text.length) * 100;
      setProgress(progressPercent);
    };

    utteranceRef.current = utterance;
    
    // Small delay to ensure everything is ready
    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
    }, 50);
  }, [selectedVoice, rate]);

  const pause = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  const resume = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, []);

  const stop = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
      setProgress(0);
    }
  }, []);

  return {
    speak,
    pause,
    resume,
    stop,
    isSpeaking,
    isPaused,
    voices,
    selectedVoice,
    setSelectedVoice,
    rate,
    setRate,
    progress,
    isSupported,
  };
}
