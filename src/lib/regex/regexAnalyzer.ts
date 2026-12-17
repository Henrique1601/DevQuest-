export interface RegexMatchResult {
  match: string;
  index: number;
  groups: string[];
}

export interface RegexEvaluation {
  isValid: boolean;
  error?: string;
  matches: RegexMatchResult[];
}

export interface RegexTokenExplanation {
  token: string;
  explanation: string;
}

const KNOWN_TOKENS: { pattern: RegExp; explanation: string }[] = [
  { pattern: /\^/g, explanation: "Início da linha ou string (^)" },
  { pattern: /\$/g, explanation: "Fim da linha ou string ($)" },
  { pattern: /\\d/g, explanation: "Qualquer dígito numérico 0-9 (\\d)" },
  { pattern: /\\w/g, explanation: "Caractere alfanumérico ou underline (\\w)" },
  { pattern: /\\s/g, explanation: "Espaço em branco, tab ou quebra (\\s)" },
  { pattern: /\\b/g, explanation: "Borda de palavra (\\b)" },
  { pattern: /\(\?=/g, explanation: "Lookahead positivo (?=...)" },
  { pattern: /\(\?:/g, explanation: "Grupo não-capturante (?:...)" },
  { pattern: /\+/g, explanation: "1 ou mais repetições (+)" },
  { pattern: /\*/g, explanation: "0 ou mais repetições (*)" },
  { pattern: /\?/g, explanation: "Opcional: 0 ou 1 ocorrência (?)" },
  { pattern: /\{\d+(?:,\d*)?\}/g, explanation: "Quantificador exato ou intervalo {n,m}" },
  { pattern: /\[[^\]]+\]/g, explanation: "Conjunto/classe de caracteres [...]" },
  { pattern: /\|/g, explanation: "Alternância lógica OU (|)" },
];

export function explainRegexTokens(pattern: string): RegexTokenExplanation[] {
  if (!pattern) return [];
  const explanations: RegexTokenExplanation[] = [];
  for (const item of KNOWN_TOKENS) {
    const found = pattern.match(item.pattern);
    if (found && found.length > 0) {
      explanations.push({ token: found[0], explanation: item.explanation });
    }
  }
  return explanations;
}

export function evaluateRegexSafely(
  pattern: string,
  flags: string,
  sampleText: string
): RegexEvaluation {
  if (!pattern) {
    return { isValid: true, matches: [] };
  }

  try {
    const cleanFlags = Array.from(new Set(flags.replace(/[^gimsuy]/g, "").split(""))).join("");
    const regex = new RegExp(pattern, cleanFlags);
    const matches: RegexMatchResult[] = [];

    if (cleanFlags.includes("g")) {
      let match: RegExpExecArray | null;
      let guard = 0;
      while ((match = regex.exec(sampleText)) !== null && guard < 200) {
        guard++;
        matches.push({
          match: match[0],
          index: match.index,
          groups: match.slice(1).map((g) => g ?? ""),
        });
        // Protege contra loop infinito em matches de comprimento zero
        if (match[0].length === 0) {
          regex.lastIndex++;
        }
      }
    } else {
      const match = regex.exec(sampleText);
      if (match) {
        matches.push({
          match: match[0],
          index: match.index,
          groups: match.slice(1).map((g) => g ?? ""),
        });
      }
    }

    return { isValid: true, matches };
  } catch (err) {
    return {
      isValid: false,
      error: err instanceof Error ? err.message : "Expressão regular inválida",
      matches: [],
    };
  }
}

export function testRegexAgainstCases(
  pattern: string,
  flags: string,
  cases: { text: string; shouldMatch: boolean; description: string }[]
) {
  if (!pattern) {
    return cases.map((c) => ({ ...c, passed: false }));
  }

  try {
    // Remove 'g' para evitar estado residual de lastIndex entre chamadas .test()
    const testFlags = flags.replace(/g/g, "").replace(/[^imsuy]/g, "");
    const regex = new RegExp(pattern, testFlags);
    return cases.map((c) => ({
      ...c,
      passed: regex.test(c.text) === c.shouldMatch,
    }));
  } catch {
    return cases.map((c) => ({ ...c, passed: false }));
  }
}
