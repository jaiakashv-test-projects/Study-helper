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

    let retryCount = 0;
    const maxRetries = 10;
    const retryDelay = 500; // 500ms between retries

    const loadVoices = () => {
      try {
        const availableVoices = window.speechSynthesis.getVoices();
        
        if (availableVoices.length === 0) {
          if (retryCount < maxRetries) {
            retryCount++;
            console.log(`No voices found, retrying (${retryCount}/${maxRetries})...`);
            setTimeout(loadVoices, retryDelay);
            return;
          }
          console.warn("No voices available after retries");
          return;
        }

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
            voice.name.includes("Prabhat") ||
            voice.default;
          
          return (isEnglish || isTamil) && isHighQuality;
        });
        
        // If no preferred voices found, fall back to all available voices
        const voicesToUse = preferredVoices.length > 0 ? preferredVoices : availableVoices;
        setVoices(voicesToUse);
        
        // Try to find the best available voice
        const findVoice = (patterns: string[]) => 
          voicesToUse.find(voice => 
            patterns.some(pattern => voice.name.includes(pattern))
          );
        
        // Try to find the best voice in this order
        const bestVoice = 
          findVoice(["Google தமிழ்", "Microsoft Ravi"]) || // Tamil voices
          findVoice(["Google UK English Female", "Google US English", "Samantha", "Alex"]) || // English voices
          findVoice(["Google", "Microsoft", "Samantha", "Alex"]) || // Any Google/Microsoft voice
          voicesToUse.find(v => v.default) || // Default voice
          voicesToUse[0]; // Fallback to first available
        
        if (bestVoice) {
          console.log("Selected voice:", bestVoice.name, bestVoice.lang, bestVoice);
          setSelectedVoice(bestVoice);
        }
      } catch (error) {
        console.error("Error loading voices:", error);
        if (retryCount < maxRetries) {
          retryCount++;
          console.log(`Error loading voices, retrying (${retryCount}/${maxRetries})...`);
          setTimeout(loadVoices, retryDelay);
        }
      }
    };

    // Initial load
    loadVoices();
    
    // Set up event listener for voice changes
    const handleVoicesChanged = () => {
      console.log("Voices changed event received");
      loadVoices();
    };
    
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
    }

    // Some browsers need a small delay
    const initialDelay = setTimeout(loadVoices, 100);

    return () => {
      clearTimeout(initialDelay);
      if (window.speechSynthesis.onvoiceschanged === handleVoicesChanged) {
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
    
    // Always try to get fresh voices list in case it changed
    const availableVoices = window.speechSynthesis.getVoices();
    
    // Function to find the best voice
    const findBestVoice = (langPrefix: string) => {
      // First try to find a voice that matches the language
      let voice = availableVoices.find(v => v.lang.startsWith(langPrefix));
      
      // If no exact match, try to find any voice that might work
      if (!voice) {
        voice = availableVoices.find(v => 
          v.lang.includes(langPrefix) || 
          (langPrefix === 'ta' && v.lang.includes('tam')) ||
          (langPrefix === 'en' && v.lang.includes('eng'))
        );
      }
      
      // If still no match, try to find any voice
      return voice || availableVoices[0];
    };
    
    // Check if text contains Tamil characters
    const hasTamil = /[\u0B80-\u0BFF]/.test(text);
    
    // If we have a selected voice, verify it's still available
    let voiceToUse = selectedVoice;
    if (selectedVoice) {
      const voiceStillAvailable = availableVoices.some(
        v => v.voiceURI === selectedVoice.voiceURI
      );
      if (!voiceStillAvailable) {
        voiceToUse = null;
      }
    }
    
    // If no valid selected voice, find the best one
    if (!voiceToUse && availableVoices.length > 0) {
      voiceToUse = findBestVoice(hasTamil ? 'ta' : 'en');
      if (voiceToUse) {
        setSelectedVoice(voiceToUse);
      }
    }
    
    if (voiceToUse) {
      utterance.voice = voiceToUse;
      console.log("Using voice:", voiceToUse.name, voiceToUse.lang, voiceToUse);
    } else {
      console.warn("No suitable voice found, using default");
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
