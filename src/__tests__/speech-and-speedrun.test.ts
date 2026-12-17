import { describe, it, expect } from "vitest";
import { isSpeechSupported, speakText, stopSpeaking } from "@/lib/audio/speech";

describe("Mentor por Voz (Web Speech API)", () => {
  it("deve lidar de forma segura quando speechSynthesis não está disponível no jsdom", () => {
    expect(typeof isSpeechSupported()).toBe("boolean");
    expect(() => stopSpeaking()).not.toThrow();
    const spoke = speakText("Olá dev, analise a complexidade O(n).");
    expect(typeof spoke).toBe("boolean");
  });
});
