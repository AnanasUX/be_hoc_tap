"use client";

import audioManifest from "./audioManifest.json";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
const MANIFEST = audioManifest as Record<string, string>;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private lastSpokenText: string = "";
  private currentAudio: HTMLAudioElement | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopSpeaking();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    delay: number = 0,
    volume: number = 0.16
  ) {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  /** Soft bubble/wooden tap sound */
  public playTap() {
    this.playTone(520, 0.08, "sine", 0, 0.12);
    this.playTone(680, 0.07, "triangle", 0.03, 0.08);
  }

  /** Joyful ascending chime when child answers correctly */
  public playCorrect() {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, "triangle", idx * 0.075, 0.16);
    });
  }

  /** Gentle warm boing when child needs another try (never harsh!) */
  public playEncourage() {
    this.playTone(392, 0.14, "sine", 0, 0.11); // G4
    this.playTone(440, 0.18, "sine", 0.11, 0.11); // A4 (uplifting!)
  }

  /** Celebration fanfare on completing a lesson */
  public playCelebrate() {
    const melody = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.1 },
      { f: 783.99, d: 0.12, t: 0.2 },
      { f: 1046.5, d: 0.35, t: 0.3 },
      { f: 783.99, d: 0.12, t: 0.5 },
      { f: 1046.5, d: 0.45, t: 0.62 },
    ];
    melody.forEach((m) => {
      this.playTone(m.f, m.d, "triangle", m.t, 0.18);
    });
  }

  /** Speak Vietnamese text using pre-generated AI MP3 voice, with Web Speech fallback */
  public speak(text: string, onEnd?: () => void) {
    const cleanText = text?.trim();
    if (!cleanText) return;
    this.lastSpokenText = cleanText;

    if (this.muted) {
      if (onEnd) onEnd();
      return;
    }

    this.stopSpeaking();

    const audioPath = MANIFEST[cleanText];
    if (audioPath && typeof window !== "undefined") {
      try {
        const audio = new Audio(`${BASE_PATH}${audioPath}`);
        this.currentAudio = audio;
        audio.playbackRate = 0.96;
        audio.onended = () => {
          if (this.currentAudio === audio) this.currentAudio = null;
          if (onEnd) onEnd();
        };
        audio.onerror = () => {
          if (this.currentAudio === audio) this.currentAudio = null;
          this.speakWithRemoteOrSynthesis(cleanText, onEnd);
        };
        audio.play().catch(() => {
          this.speakWithRemoteOrSynthesis(cleanText, onEnd);
        });
        return;
      } catch {
        // fallback below
      }
    }

    this.speakWithRemoteOrSynthesis(cleanText, onEnd);
  }

  private speakWithRemoteOrSynthesis(text: string, onEnd?: () => void) {
    if (API_URL && typeof window !== "undefined") {
      try {
        const ttsUrl = `${API_URL}/tts?text=${encodeURIComponent(text)}`;
        const audio = new Audio(ttsUrl);
        this.currentAudio = audio;
        audio.onended = () => {
          if (this.currentAudio === audio) this.currentAudio = null;
          if (onEnd) onEnd();
        };
        audio.onerror = () => {
          if (this.currentAudio === audio) this.currentAudio = null;
          this.speakWithSynthesis(text, onEnd);
        };
        audio.play().catch(() => {
          this.speakWithSynthesis(text, onEnd);
        });
        return;
      } catch {
        // fallback to Web Speech API
      }
    }
    this.speakWithSynthesis(text, onEnd);
  }

  private speakWithSynthesis(text: string, onEnd?: () => void) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      if (onEnd) onEnd();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "vi-VN";
      utterance.rate = 0.88;
      utterance.pitch = 1.12;

      const voices = window.speechSynthesis.getVoices();
      const viVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith("vi")
      );
      if (viVoice) {
        utterance.voice = viVoice;
      }

      if (onEnd) {
        utterance.onend = () => onEnd();
        utterance.onerror = () => onEnd();
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      if (onEnd) onEnd();
    }
  }

  public replayLast() {
    if (this.lastSpokenText) {
      this.speak(this.lastSpokenText);
    }
  }

  public stopSpeaking() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const audioEngine = new AudioEngine();
