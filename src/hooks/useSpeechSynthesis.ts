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

  // Keep track of the current utterance for cleanup
  const currentUtterance = useRef<SpeechSynthesisUtterance | null>(null);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (currentUtterance.current) {
      const utterance = currentUtterance.current;
      utterance.onstart = null;
      utterance.onend = null;
      utterance.onerror = null;
      utterance.onpause = null;
      utterance.onresume = null;
      utterance.onboundary = null;
      currentUtterance.current = null;
    }

    if (typeof window !== "undefined" && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (error) {
        console.error("Error cancelling speech:", error);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      console.error("Speech synthesis not supported");
      setIsSupported(false);
      return;
    }

    let retryCount = 0;
    const maxRetries = 10;
    const retryDelay = 500;

    const loadVoices = () => {
      try {
        const availableVoices = window.speechSynthesis.getVoices();

        if (!availableVoices || availableVoices.length === 0) {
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

        // Prefer Tamil + Indian English + other English (all free from browser/OS)
        const tamilVoices = availableVoices.filter((v) =>
          v.lang.toLowerCase().startsWith("ta")
        );

        const indianEnglishVoices = availableVoices.filter((v) =>
          v.lang.toLowerCase().startsWith("en-in")
        );

        const otherEnglishVoices = availableVoices.filter(
          (v) =>
            v.lang.toLowerCase().startsWith("en") &&
            !v.lang.toLowerCase().startsWith("en-in")
        );

        const voicesToUse = [
          ...tamilVoices,
          ...indianEnglishVoices,
          ...otherEnglishVoices,
        ];

        console.log("Filtered voices:", voicesToUse);
        setVoices(voicesToUse);

        const findBestVoice = () => {
          const hasTamil =
            typeof document !== "undefined" &&
            /[\u0B80-\u0BFF]/.test(document.documentElement.innerText || "");

          if (hasTamil && tamilVoices.length > 0) {
            return tamilVoices[0];
          }

          if (indianEnglishVoices.length > 0) {
            return indianEnglishVoices[0];
          }

          return voicesToUse[0] || availableVoices[0];
        };

        if (!selectedVoice) {
          const bestVoice = findBestVoice();
          if (bestVoice) {
            console.log("Selected voice:", bestVoice.name, bestVoice.lang, bestVoice);
            setSelectedVoice(bestVoice);
          }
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

    const handleVoicesChanged = () => {
      console.log("Voices changed event received");
      loadVoices();
    };

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
    }

    const initialDelay = setTimeout(loadVoices, 100);

    return () => {
      clearTimeout(initialDelay);
      if (window.speechSynthesis.onvoiceschanged === handleVoicesChanged) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [selectedVoice]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        console.error("Speech synthesis not supported");
        return;
      }

      if (!text?.trim()) {
        console.error("No text to speak");
        return;
      }

      console.log("Starting speech, text length:", text.length);

      // Clean up any existing speech
      cleanup();

      textRef.current = text;
      setProgress(0);

      const utterance = new SpeechSynthesisUtterance(text);
      currentUtterance.current = utterance;

      try {
        utterance.rate = Math.min(Math.max(0.5, rate), 2); // clamp 0.5–2
        utterance.pitch = 1;
        utterance.volume = 1;
      } catch (error) {
        console.error("Error setting utterance properties:", error);
      }

      const availableVoices = window.speechSynthesis.getVoices();

      const findBestVoice = (langPrefix: "ta" | "en") => {
        const tamilVoices = availableVoices.filter((v) =>
          v.lang.toLowerCase().startsWith("ta")
        );

        const indianEnglishVoices = availableVoices.filter((v) =>
          v.lang.toLowerCase().startsWith("en-in")
        );

        const otherEnglishVoices = availableVoices.filter((v) =>
          v.lang.toLowerCase().startsWith("en")
        );

        if (langPrefix === "ta" && tamilVoices.length > 0) {
          return tamilVoices[0];
        }

        if (indianEnglishVoices.length > 0) {
          return indianEnglishVoices[0];
        }

        if (otherEnglishVoices.length > 0) {
          return otherEnglishVoices[0];
        }

        return availableVoices[0];
      };

      const hasTamil = /[\u0B80-\u0BFF]/.test(text);

      let voiceToUse = selectedVoice;

      if (voiceToUse) {
        const voiceStillAvailable = availableVoices.some(
          (v) => v.voiceURI === voiceToUse!.voiceURI
        );
        if (!voiceStillAvailable) {
          voiceToUse = null;
        }
      }

      if (!voiceToUse && availableVoices.length > 0) {
        voiceToUse = findBestVoice(hasTamil ? "ta" : "en");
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
        console.error("Speech error:", event);
        if ((event as any).error !== "interrupted") {
          console.error("Speech synthesis error:", {
            error: (event as any).error,
            name: event.type,
          });
        }
        setIsSpeaking(false);
        setIsPaused(false);
        cleanup();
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

      setTimeout(() => {
        window.speechSynthesis.speak(utterance);
      }, 50);
    },
    [cleanup, rate, selectedVoice]
  );

  const pause = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  const resume = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, []);

  const stop = useCallback(() => {
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.pause();
        window.speechSynthesis.cancel();
        cleanup();
      }
    } catch (error) {
      console.error("Error stopping speech:", error);
    } finally {
      setIsSpeaking(false);
      setIsPaused(false);
      setProgress(0);
    }
  }, [cleanup]);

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
