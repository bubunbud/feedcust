import { describe, expect, it } from "vitest";
import { categoryOf, evaluate, letterOf } from "@/lib/scoring";

function scale(criteria: "quality" | "delivery" | "service", scores: number[]) {
  return scores.map((score) => ({ criteria, score, isNa: false, scored: true }));
}

const weights = { weightQuality: 40, weightDelivery: 30, weightService: 30 };

describe("evaluate", () => {
  it("menghitung pelanggan semua nilai 50 sebagai EXCELLENT", () => {
    const result = evaluate({
      answers: [...scale("quality", [50, 50, 50, 50, 50, 50]), ...scale("delivery", [50, 50, 50, 50, 50]), ...scale("service", [50, 50])],
      ...weights,
    });
    expect(result.quality.average).toBe(50);
    expect(result.quality.count).toBe(6);
    expect(result.quality.tally.A).toBe(300);
    expect(result.delivery.average).toBe(50);
    expect(result.service.average).toBe(50);
    expect(result.evaluation).toBe(50);
    expect(result.category).toBe("EXCELLENT");
    expect(result.renormalized).toBe(false);
  });

  it("mengikuti contoh A&R Textil: 36.67, 38, 45 menjadi 39.568 VERY GOOD", () => {
    const result = evaluate({
      answers: [...scale("quality", [40, 30, 40]), ...scale("delivery", [40, 40, 30, 40, 40]), ...scale("service", [50, 40])],
      ...weights,
    });
    expect(result.quality.average).toBe(36.67);
    expect(result.delivery.average).toBe(38);
    expect(result.service.average).toBe(45);
    expect(result.evaluation).toBe(39.568);
    expect(result.category).toBe("VERY GOOD");
  });

  it("mengikuti contoh Baum dan Nissei pada tabel distribusi", () => {
    const baum = evaluate({
      answers: [...scale("quality", Array(12).fill(50)), ...scale("delivery", [50, 40, 40, 50, 50]), ...scale("service", [50, 50])],
      ...weights,
    });
    expect(baum.delivery.average).toBe(46);
    expect(baum.evaluation).toBe(48.8);
    expect(baum.category).toBe("EXCELLENT");

    const nissei = evaluate({
      answers: [...scale("quality", [50, 40, 50]), ...scale("delivery", [50, 50, 50, 50, 50]), ...scale("service", [50, 50])],
      ...weights,
    });
    expect(nissei.quality.average).toBe(46.67);
    expect(nissei.evaluation).toBe(48.668);
    expect(nissei.category).toBe("EXCELLENT");
  });

  it("mengabaikan N/A dan pertanyaan yang tidak dinilai", () => {
    const result = evaluate({
      answers: [
        { criteria: "quality", score: 50, isNa: true, scored: true },
        { criteria: "quality", score: null, isNa: false, scored: true },
        { criteria: "quality", score: 40, isNa: false, scored: false },
        { criteria: "quality", score: 30, isNa: false, scored: true },
        ...scale("delivery", [40]),
        ...scale("service", [40]),
      ],
      ...weights,
    });
    expect(result.quality.average).toBe(30);
    expect(result.quality.count).toBe(1);
  });

  it("menghitung ulang bobot bila satu kriteria kosong", () => {
    const result = evaluate({
      answers: [...scale("quality", [50]), ...scale("service", [40])],
      ...weights,
    });
    expect(result.delivery.average).toBeNull();
    expect(result.renormalized).toBe(true);
    expect(result.evaluation).toBe(45.714);
  });
});

describe("categoryOf", () => {
  it("memakai batas resmi", () => {
    expect(categoryOf(50)).toBe("EXCELLENT");
    expect(categoryOf(42)).toBe("EXCELLENT");
    expect(categoryOf(41.999)).toBe("VERY GOOD");
    expect(categoryOf(34)).toBe("VERY GOOD");
    expect(categoryOf(33.999)).toBe("GOOD");
    expect(categoryOf(26)).toBe("GOOD");
    expect(categoryOf(18)).toBe("FAIR");
    expect(categoryOf(17.999)).toBe("POOR");
    expect(categoryOf(null)).toBeNull();
    expect(letterOf(40)).toBe("B");
    expect(letterOf(15)).toBeNull();
  });
});
