export interface RegexTestCase {
  text: string;
  shouldMatch: boolean;
  description: string;
}

export interface RegexChallenge {
  id: number;
  title: string;
  difficulty: "Iniciante" | "Intermediário" | "Avançado";
  mission: string;
  sampleText: string;
  starterPattern: string;
  starterFlags: string;
  solutionPattern: string;
  solutionFlags: string;
  tip: string;
  testCases: RegexTestCase[];
}

export const REGEX_CHALLENGES: RegexChallenge[] = [
  {
    id: 1,
    title: "1. Caçador de Dígitos & Números",
    difficulty: "Iniciante",
    mission: "Capture apenas sequências numéricas (1 ou mais dígitos) no texto de pedidos.",
    sampleText: "Pedido #4021 confirmado em 14/09 com 3 itens no valor de R$ 250.",
    starterPattern: "",
    starterFlags: "g",
    solutionPattern: "\\d+",
    solutionFlags: "g",
    tip: "Use \\d para representar dígitos de 0-9 e o quantificador + para um ou mais.",
    testCases: [
      { text: "Pedido 4021", shouldMatch: true, description: "Deve casar com números inteiros" },
      { text: "99", shouldMatch: true, description: "Deve casar com dois dígitos" },
      { text: "abc", shouldMatch: false, description: "Não deve casar com letras puras" },
    ],
  },
  {
    id: 2,
    title: "2. Validação de E-mails Corporativos",
    difficulty: "Iniciante",
    mission: "Valide endereços de e-mail simples no formato usuario@dominio.extensao.",
    sampleText: "Contatos: ana.silva@devquest.io, suporte@empresa.com.br e invalido@semtld",
    starterPattern: "^[a-zA-Z0-9._-]+@",
    starterFlags: "",
    solutionPattern: "^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$",
    solutionFlags: "",
    tip: "Ancore início (^) e fim ($), garanta @ no meio e pelo menos 2 letras após o ponto literal (\\.).",
    testCases: [
      { text: "dev@quest.io", shouldMatch: true, description: "E-mail válido curto" },
      { text: "ana.silva@empresa.com.br", shouldMatch: true, description: "E-mail com ponto e subdomínio" },
      { text: "invalido@semtld", shouldMatch: false, description: "Rejeita domínio sem TLD" },
      { text: "@semusuario.com", shouldMatch: false, description: "Rejeita e-mail sem usuário" },
    ],
  },
  {
    id: 3,
    title: "3. Placas Veiculares Padrão Mercosul",
    difficulty: "Intermediário",
    mission: "Identifique placas no formato Mercosul: 3 letras, 1 número, 1 letra e 2 números (ex: ABC1D23).",
    sampleText: "Frota: ABC1D23 (ativo), XYZ9K88 (em rota), 1234ABC (inválida).",
    starterPattern: "[A-Z]{3}",
    starterFlags: "g",
    solutionPattern: "\\b[A-Z]{3}\\d[A-Z]\\d{2}\\b",
    solutionFlags: "g",
    tip: "Combine classes [A-Z]{3}, \\d, [A-Z] e \\d{2} delimitados por bordas de palavra \\b.",
    testCases: [
      { text: "ABC1D23", shouldMatch: true, description: "Placa Mercosul padrão" },
      { text: "BRA2E19", shouldMatch: true, description: "Placa Mercosul válida" },
      { text: "1234ABC", shouldMatch: false, description: "Rejeita ordem invertida" },
      { text: "AB1D23", shouldMatch: false, description: "Rejeita apenas 2 letras iniciais" },
    ],
  },
  {
    id: 4,
    title: "4. Datas no Formato Brasileiro",
    difficulty: "Iniciante",
    mission: "Extraia datas no formato DD/MM/AAAA com grupos de captura para dia, mês e ano.",
    sampleText: "Deploy em 14/09/2026 e rollback previsto até 01/12/2026 (não 99/9/26).",
    starterPattern: "(\\d{2})/",
    starterFlags: "g",
    solutionPattern: "\\b(\\d{2})/(\\d{2})/(\\d{4})\\b",
    solutionFlags: "g",
    tip: "Envolva (\\d{2}), (\\d{2}) e (\\d{4}) entre parênteses para criar grupos $1, $2 e $3.",
    testCases: [
      { text: "14/09/2026", shouldMatch: true, description: "Data completa DD/MM/AAAA" },
      { text: "01/12/2026", shouldMatch: true, description: "Data com zero à esquerda" },
      { text: "14/9/26", shouldMatch: false, description: "Rejeita formato abreviado" },
    ],
  },
  {
    id: 5,
    title: "5. Códigos Hexadecimais de Cor CSS",
    difficulty: "Intermediário",
    mission: "Capture cores hexadecimais válidas iniciadas com # seguidas de 3 ou 6 dígitos hex (0-9, A-F).",
    sampleText: "Paleta: #06B6D4, #FFF, #8B5CF6, mas ignore #ZZZZZZ e #12.",
    starterPattern: "#[0-9a-fA-F]",
    starterFlags: "gi",
    solutionPattern: "#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b",
    solutionFlags: "gi",
    tip: "Use grupo não-capturante (?:...) com alternância | para aceitar exatamente 6 ou 3 dígitos hexadecimais.",
    testCases: [
      { text: "#06B6D4", shouldMatch: true, description: "Hex de 6 dígitos" },
      { text: "#fff", shouldMatch: true, description: "Hex curto de 3 dígitos" },
      { text: "#GGGGGG", shouldMatch: false, description: "Rejeita caracteres fora de A-F" },
      { text: "#12", shouldMatch: false, description: "Rejeita tamanho inválido" },
    ],
  },
  {
    id: 6,
    title: "6. Senha Forte com Lookahead Positivo",
    difficulty: "Avançado",
    mission: "Valide senhas com mínimo de 8 caracteres contendo ao menos 1 letra maiúscula e 1 dígito.",
    sampleText: "Testes: DevQuest99, senhalonga, Fraca1, SUPERFORTE2026",
    starterPattern: "^(?=.*[A-Z])",
    starterFlags: "",
    solutionPattern: "^(?=.*[A-Z])(?=.*\\d).{8,}$",
    solutionFlags: "",
    tip: "Lookaheads (?=.*[A-Z]) e (?=.*\\d) verificam requisitos sem consumir caracteres antes de .{8,}$.",
    testCases: [
      { text: "DevQuest99", shouldMatch: true, description: "8+ chars, maiúscula e número" },
      { text: "senhalonga1", shouldMatch: false, description: "Falta letra maiúscula" },
      { text: "SemNumeroAqui", shouldMatch: false, description: "Falta dígito numérico" },
      { text: "Ab1", shouldMatch: false, description: "Menor que 8 caracteres" },
    ],
  },
  {
    id: 7,
    title: "7. Extrator de URLs HTTP/HTTPS",
    difficulty: "Intermediário",
    mission: "Capture URLs começando com http:// ou https:// até o próximo espaço.",
    sampleText: "Acesse https://devquest.pro/arena ou http://localhost:3000/docs hoje!",
    starterPattern: "https?://",
    starterFlags: "g",
    solutionPattern: "https?://[^\\s]+",
    solutionFlags: "g",
    tip: "Use s? para tornar o 's' opcional e [^\\s]+ para capturar tudo que não for espaço em branco.",
    testCases: [
      { text: "https://devquest.pro", shouldMatch: true, description: "URL HTTPS válida" },
      { text: "http://localhost:3000", shouldMatch: true, description: "URL HTTP local com porta" },
      { text: "ftp://arquivo.com", shouldMatch: false, description: "Rejeita protocolo FTP" },
    ],
  },
  {
    id: 8,
    title: "8. Valores Monetários em Real (R$)",
    difficulty: "Intermediário",
    mission: "Encontre preços no formato R$ seguido de espaço opcional, dígitos e centavos com vírgula.",
    sampleText: "Plano Pro: R$ 49,90 | Mentoria: R$199,00 | Grátis: R$ 0,00.",
    starterPattern: "R\\$\\s?",
    starterFlags: "g",
    solutionPattern: "R\\$\\s?\\d+,\\d{2}",
    solutionFlags: "g",
    tip: "Escape o cifrão (\\$), use \\s? para espaço opcional e \\d+,\\d{2} para os centavos.",
    testCases: [
      { text: "R$ 49,90", shouldMatch: true, description: "Preço com espaço" },
      { text: "R$199,00", shouldMatch: true, description: "Preço sem espaço" },
      { text: "USD 49.90", shouldMatch: false, description: "Rejeita dólar com ponto" },
    ],
  },
];
