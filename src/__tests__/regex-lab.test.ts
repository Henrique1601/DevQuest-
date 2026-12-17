import { describe, it, expect } from "vitest";
import { REGEX_CHALLENGES } from "@/lib/data/regexChallenges";
import {
  evaluateRegexSafely,
  explainRegexTokens,
  testRegexAgainstCases,
} from "@/lib/regex/regexAnalyzer";

describe("Regex Master Lab", () => {
  it("todas as missões devem passar 100% nos seus casos usando solutionPattern", () => {
    expect(REGEX_CHALLENGES).toHaveLength(8);
    for (const ch of REGEX_CHALLENGES) {
      const results = testRegexAgainstCases(ch.solutionPattern, ch.solutionFlags, ch.testCases);
      expect(results.every((r) => r.passed)).toBe(true);
    }
  });

  it("deve capturar matches e proteger contra regex inválido ou loop infinito", () => {
    const valid = evaluateRegexSafely("\\d+", "g", "Item 10 e 25");
    expect(valid.isValid).toBe(true);
    expect(valid.matches).toHaveLength(2);
    expect(valid.matches[0].match).toBe("10");

    const zeroLength = evaluateRegexSafely(".*", "g", "abc");
    expect(zeroLength.isValid).toBe(true);

    const invalid = evaluateRegexSafely("([a-z", "g", "abc");
    expect(invalid.isValid).toBe(false);
    expect(invalid.error).toBeTruthy();
  });

  it("deve decompor tokens regex em explicações em português", () => {
    const tokens = explainRegexTokens("^(?=.*[A-Z])\\d+$");
    expect(tokens.length).toBeGreaterThanOrEqual(4);
  });
});
