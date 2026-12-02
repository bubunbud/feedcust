export type CriteriaKey = "quality" | "delivery" | "service" | "general";

export type ScoredAnswer = {
  criteria: CriteriaKey;
  score: number | null;
  isNa: boolean;
  scored: boolean;
};

export type LetterKey = "A" | "B" | "C" | "D" | "E";

export type LetterTally = Record<LetterKey, number>;

export type CriteriaResult = {
  average: number | null;
  hundredths: number | null;
  count: number;
  tally: LetterTally;
  scores: number[];
};

export type Evaluation = {
  quality: CriteriaResult;
  delivery: CriteriaResult;
  service: CriteriaResult;
  evaluation: number | null;
  category: string | null;
  renormalized: boolean;
  weightsUsed: { quality: number; delivery: number; service: number };
};

const emptyTally = (): LetterTally => ({ A: 0, B: 0, C: 0, D: 0, E: 0 });

export function letterOf(score: number | null): LetterKey | null {
  if (score === 50) return "A";
  if (score === 40) return "B";
  if (score === 30) return "C";
  if (score === 20) return "D";
  if (score === 10) return "E";
  return null;
}

export function categoryOf(score: number | null) {
  if (score == null) return null;
  if (score >= 42) return "EXCELLENT";
  if (score >= 34) return "VERY GOOD";
  if (score >= 26) return "GOOD";
  if (score >= 18) return "FAIR";
  return "POOR";
}

export function averageHundredths(values: number[]) {
  if (!values.length) return null;
  const sum = values.reduce((total, value) => total + value, 0);
  return Math.round((sum * 100) / values.length);
}

export function fromHundredths(value: number | null) {
  return value == null ? null : value / 100;
}

function criteriaResult(answers: ScoredAnswer[], criteria: CriteriaKey): CriteriaResult {
  const scores = answers
    .filter((answer) => answer.criteria === criteria && answer.scored && !answer.isNa && answer.score != null)
    .map((answer) => answer.score as number);
  const tally = emptyTally();
  for (const score of scores) {
    const letter = letterOf(score);
    if (letter) tally[letter] += score;
  }
  const hundredths = averageHundredths(scores);
  return { average: fromHundredths(hundredths), hundredths, count: scores.length, tally, scores };
}

export function evaluate(input: {
  answers: ScoredAnswer[];
  weightQuality: number;
  weightDelivery: number;
  weightService: number;
}): Evaluation {
  const quality = criteriaResult(input.answers, "quality");
  const delivery = criteriaResult(input.answers, "delivery");
  const service = criteriaResult(input.answers, "service");
  const parts = [
    { key: "quality" as const, result: quality, weight: input.weightQuality },
    { key: "delivery" as const, result: delivery, weight: input.weightDelivery },
    { key: "service" as const, result: service, weight: input.weightService },
  ].filter((part) => part.result.average != null && part.weight > 0);

  const weightSum = parts.reduce((total, part) => total + part.weight, 0);
  const weightsUsed = { quality: 0, delivery: 0, service: 0 };
  if (!weightSum) {
    return { quality, delivery, service, evaluation: null, category: null, renormalized: false, weightsUsed };
  }

  const numerator = parts.reduce((total, part) => total + (part.result.hundredths ?? 0) * part.weight, 0);
  const evaluation = Math.round((numerator * 10) / weightSum) / 1000;
  for (const part of parts) weightsUsed[part.key] = part.weight;
  const activeWeights = [input.weightQuality, input.weightDelivery, input.weightService].filter((weight) => weight > 0).length;
  return {
    quality,
    delivery,
    service,
    evaluation,
    category: categoryOf(evaluation),
    renormalized: parts.length < activeWeights,
    weightsUsed,
  };
}

export function formatScore(value: number | null, digits: number) {
  if (value == null) return "—";
  return value.toFixed(digits);
}

export function meanRounded(values: number[], digits: number) {
  if (!values.length) return null;
  const sum = values.reduce((total, value) => total + value, 0);
  const factor = 10 ** digits;
  return Math.round((sum / values.length) * factor) / factor;
}
