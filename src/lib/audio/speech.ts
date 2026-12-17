// Wrapper SSR-safe para Web Speech API (Síntese de Voz nativa do navegador)

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // noop
  }
}

export function speakText(
  text: string,
  options?: { lang?: string; rate?: number; onStart?: () => void; onEnd?: () => void }
): boolean {
  if (!isSpeechSupported()) return false;

  const cleanText = text
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\n+/g, ". ")
    .trim();

  if (!cleanText) return false;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = options?.lang || "pt-BR";
    utterance.rate = options?.rate ?? 1.05;

    const voices = window.speechSynthesis.getVoices();
    const ptVoice = voices.find((v) => v.lang.toLowerCase().startsWith("pt"));
    if (ptVoice) utterance.voice = ptVoice;

    if (options?.onStart) utterance.onstart = options.onStart;
    if (options?.onEnd) {
      utterance.onend = options.onEnd;
      utterance.onerror = options.onEnd;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
