export class SpeechCoach {
  public isMuted: boolean = false;
  private lastSpokenTime: number = 0;

  public speak(text: string, lang: 'hi-IN' | 'en-US' = 'hi-IN') {
    if (this.isMuted || typeof window === 'undefined' || !window.speechSynthesis) return;

    const now = Date.now();
    if (now - this.lastSpokenTime < 1400) return;
    this.lastSpokenTime = now;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find((v) =>
      lang === 'hi-IN'
        ? v.lang.includes('hi') || v.name.includes('Hindi') || v.lang.includes('IN')
        : v.lang.includes('en')
    );

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    window.speechSynthesis.speak(utterance);
  }

  public stop() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }
}

export const speechCoach = new SpeechCoach();
