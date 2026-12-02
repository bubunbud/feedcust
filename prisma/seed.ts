import { PrismaClient, type CriteriaGroup, type MarketFormat, type QuestionType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { scaleOptions } from "../src/lib/labels";

const prisma = new PrismaClient();

const instruction =
  "Please fill the questionnaire on the product that you purchase from us by choosing the appropriate answer. Mark N/A for products you did not buy.";

type QuestionSeed = {
  code: string;
  section: string;
  questionText: string;
  type: QuestionType;
  criteria: CriteriaGroup;
  orderHint: number;
  isRequired?: boolean;
  allowNa?: boolean;
  scored?: boolean;
  helpText?: string;
  options?: { text: string; value: string; score: number | null }[];
};

function scaleQuestion(code: string, text: string, criteria: CriteriaGroup, orderHint: number): QuestionSeed {
  return {
    code,
    section: criteria === "quality" ? "Product" : criteria === "delivery" ? "Delivery" : "Service",
    questionText: text,
    type: "scale",
    criteria,
    orderHint,
    scored: true,
    allowNa: true,
    options: scaleOptions.map((option) => ({ ...option })),
  };
}

const questions: QuestionSeed[] = [
  scaleQuestion("Q-APPEAR", "Product appearance", "quality", 10),
  scaleQuestion("Q-DURAB", "Product durability & performance", "quality", 20),
  scaleQuestion("Q-PACK", "Product packaging", "quality", 30),
  scaleQuestion("Q-BAR-REQ", "Fulfilling requirement", "quality", 40),
  scaleQuestion("Q-BAR-CONF", "Conformity", "quality", 50),
  scaleQuestion("Q-BAR-QUAL", "Quality", "quality", 60),
  scaleQuestion("Q-DEL-ACC", "Acceptance on delivery request", "delivery", 10),
  scaleQuestion("Q-DEL-TIME", "Delivery time commitment", "delivery", 20),
  scaleQuestion("Q-DEL-SHIP", "Shipping arrangement", "delivery", 30),
  scaleQuestion("Q-DEL-PO", "The received goods conform to the PO, either items or quantities", "delivery", 40),
  scaleQuestion("Q-DEL-DOC", "No discrepancy on shipping documents", "delivery", 50),
  scaleQuestion("Q-SVC-PO", "Handling on purchase order, correspondences and communications", "service", 10),
  scaleQuestion("Q-SVC-COMP", "Handling on product complaint", "service", 20),
  scaleQuestion("Q-SVC-REG", "Regulatory compliance (Agreement, LOA, FSC, other requirements)", "service", 30),
  {
    code: "Q-NOTE",
    section: "Comment",
    questionText: "Suggestion or other comment",
    type: "text_area",
    criteria: "general",
    orderHint: 90,
    isRequired: false,
    allowNa: false,
    scored: false,
  },
  {
    code: "Q-CHANNEL",
    section: "Comment",
    questionText: "How did you receive product information?",
    helpText: "You may select more than one.",
    type: "multiple_choice",
    criteria: "general",
    orderHint: 100,
    isRequired: false,
    allowNa: false,
    scored: false,
    options: [
      { text: "Sales visit", value: "sales", score: null },
      { text: "Email", value: "email", score: null },
      { text: "Exhibition", value: "exhibition", score: null },
    ],
  },
  {
    code: "Q-CONTACT",
    section: "Comment",
    questionText: "The company may contact me about this feedback",
    type: "checkbox",
    criteria: "general",
    orderHint: 110,
    isRequired: false,
    allowNa: false,
    scored: false,
  },
];

const standard = ["Q-APPEAR", "Q-DURAB", "Q-PACK"];
const barcode = ["Q-BAR-REQ", "Q-BAR-CONF", "Q-BAR-QUAL"];
const delivery = ["Q-DEL-ACC", "Q-DEL-TIME", "Q-DEL-SHIP", "Q-DEL-PO", "Q-DEL-DOC"];
const serviceGlobal = ["Q-SVC-PO", "Q-SVC-COMP"];
const serviceLocal = ["Q-SVC-PO", "Q-SVC-COMP", "Q-SVC-REG"];

const globalProducts: [string, string][] = [
  ["NL", "Natural Latex Product"],
  ["NP", "Neoprene Product"],
  ["PVC", "PVC Product"],
  ["CUFF", "Cuff Products"],
  ["BLC", "Bladderless Cuff Product"],
  ["CASE", "Case Products (Carrying Case, Vinyl Zipper Case, Medical Bag)"],
  ["METAL", "Metal Product (Valve and Connector)"],
  ["ABK", "Aneroid BP Kit Product"],
  ["BAR", "Barcode and Labeling Product"],
];

const localProducts: [string, string][] = [
  ["SPH", "Sphygmomanometer / Aneroid BP Kit"],
  ["STH", "Stethoscope"],
  ["MISC", "Miscellaneous Products (Penlight, Thermometer, Infusion Press Cuff)"],
  ["PART", "Replacement Parts (Cuff with Bladder, Cuff only, Bladder only, Valve, Gauge)"],
];

async function main() {
  const passwordHash = await bcrypt.hash("Feedcust#2026", 10);
  const users = [
    ["Super Admin", "admin@feedcust.test", "super_admin"],
    ["Admin Operasional", "operator@feedcust.test", "admin"],
    ["Pembaca Laporan", "pembaca@feedcust.test", "viewer"],
  ] as const;
  const savedUsers = [];
  for (const [name, email, role] of users) {
    savedUsers.push(
      await prisma.user.upsert({
        where: { email },
        update: { name, role, passwordHash, isActive: true, deletedAt: null },
        create: { name, email, role, passwordHash },
      }),
    );
  }
  const admin = savedUsers[0];

  const questionIds = new Map<string, string>();
  for (const item of questions) {
    const saved = await prisma.question.upsert({
      where: { code: item.code },
      update: {
        section: item.section,
        questionText: item.questionText,
        helpText: item.helpText ?? null,
        type: item.type,
        criteria: item.criteria,
        isRequired: item.isRequired ?? true,
        allowNa: item.allowNa ?? false,
        scored: item.scored ?? false,
        orderHint: item.orderHint,
        deletedAt: null,
      },
      create: {
        code: item.code,
        section: item.section,
        questionText: item.questionText,
        helpText: item.helpText ?? null,
        type: item.type,
        criteria: item.criteria,
        isRequired: item.isRequired ?? true,
        allowNa: item.allowNa ?? false,
        scored: item.scored ?? false,
        orderHint: item.orderHint,
        createdById: admin.id,
      },
    });
    await prisma.questionOption.deleteMany({ where: { questionId: saved.id } });
    if (item.options?.length) {
      await prisma.questionOption.createMany({
        data: item.options.map((option, index) => ({
          questionId: saved.id,
          optionText: option.text,
          optionValue: option.value,
          score: option.score,
          order: index + 1,
        })),
      });
    }
    questionIds.set(item.code, saved.id);
  }

  async function saveProducts(rows: [string, string][], market: MarketFormat) {
    const ids = new Map<string, string>();
    for (const [index, [code, name]] of rows.entries()) {
      const saved = await prisma.product.upsert({
        where: { code },
        update: { name, market, category: market === "global" ? "OEM" : "Lokal", isActive: true, deletedAt: null },
        create: {
          code,
          name,
          market,
          category: market === "global" ? "OEM" : "Lokal",
          description: name,
          createdById: admin.id,
        },
      });
      const assigned = code === "BAR" ? barcode : standard;
      await prisma.productQuestion.deleteMany({ where: { productId: saved.id } });
      await prisma.productQuestion.createMany({
        data: assigned.map((questionCode, order) => ({
          productId: saved.id,
          questionId: questionIds.get(questionCode)!,
          order: order + 1,
          isRequired: true,
        })),
      });
      ids.set(code, saved.id);
      void index;
    }
    return ids;
  }

  const globalIds = await saveProducts(globalProducts, "global");
  const localIds = await saveProducts(localProducts, "lokal");

  async function saveQuestionnaire(input: {
    code: string;
    name: string;
    format: MarketFormat;
    buyerLabel: string;
    products: Map<string, string>;
    service: string[];
  }) {
    const saved = await prisma.questionnaire.upsert({
      where: { code: input.code },
      update: {
        name: input.name,
        format: input.format,
        buyerLabel: input.buyerLabel,
        instruction,
        weightQuality: 40,
        weightDelivery: 30,
        weightService: 30,
        isActive: true,
        deletedAt: null,
      },
      create: {
        code: input.code,
        name: input.name,
        format: input.format,
        buyerLabel: input.buyerLabel,
        instruction,
        createdById: admin.id,
      },
    });
    await prisma.questionnaireProduct.deleteMany({ where: { questionnaireId: saved.id } });
    await prisma.questionnaireQuestion.deleteMany({ where: { questionnaireId: saved.id } });
    await prisma.questionnaireProduct.createMany({
      data: [...input.products.entries()].map(([, productId], index) => ({
        questionnaireId: saved.id,
        productId,
        order: (index + 1) * 10,
      })),
    });
    const shared = [...delivery, ...input.service];
    await prisma.questionnaireQuestion.createMany({
      data: shared.map((questionCode, index) => ({
        questionnaireId: saved.id,
        questionId: questionIds.get(questionCode)!,
        order: index + 1,
      })),
    });
    return saved.id;
  }

  const globalFormId = await saveQuestionnaire({
    code: "oem-global",
    name: "Customer Satisfaction Questionnaire I",
    format: "global",
    buyerLabel: "OEM Buyer",
    products: globalIds,
    service: serviceGlobal,
  });
  await saveQuestionnaire({
    code: "abn-lokal",
    name: "Customer Satisfaction Questionnaire II",
    format: "lokal",
    buyerLabel: "Buyer",
    products: localIds,
    service: serviceLocal,
  });

  await seedSample({
    submissionCode: "CSQ-2025-000001",
    questionnaireId: globalFormId,
    customerName: "CHINKOU MEDICAL",
    country: "TAIWAN",
    answered: ["NL", "NP"],
    scores: { "Q-APPEAR": 50, "Q-DURAB": 50, "Q-PACK": 50 },
    deliveryScores: [50, 50, 50, 50, 50],
    serviceScores: [50, 50],
    productIds: globalIds,
    questionIds,
  });
  await seedSample({
    submissionCode: "CSQ-2025-000002",
    questionnaireId: globalFormId,
    customerName: "A&R TEXTIL",
    country: "GERMANY",
    answered: ["CUFF"],
    scores: { "Q-APPEAR": 40, "Q-DURAB": 30, "Q-PACK": 40 },
    deliveryScores: [40, 40, 30, 40, 40],
    serviceScores: [50, 40],
    productIds: globalIds,
    questionIds,
  });
}

async function seedSample(input: {
  submissionCode: string;
  questionnaireId: string;
  customerName: string;
  country: string;
  answered: string[];
  scores: Record<string, number>;
  deliveryScores: number[];
  serviceScores: number[];
  productIds: Map<string, string>;
  questionIds: Map<string, string>;
}) {
  const existing = await prisma.submission.findUnique({ where: { submissionCode: input.submissionCode } });
  const submission =
    existing ??
    (await prisma.submission.create({
      data: {
        submissionCode: input.submissionCode,
        questionnaireId: input.questionnaireId,
        customerName: input.customerName,
        country: input.country,
        periodYear: 2025,
        status: "reviewed",
      },
    }));
  await prisma.submission.update({
    where: { id: submission.id },
    data: { customerName: input.customerName, country: input.country, periodYear: 2025, status: "reviewed", questionnaireId: input.questionnaireId },
  });
  await prisma.submissionAnswer.deleteMany({ where: { submissionId: submission.id } });
  await prisma.submissionProductSkip.deleteMany({ where: { submissionId: submission.id } });

  const answers = [];
  for (const productCode of input.answered) {
    const productId = input.productIds.get(productCode)!;
    for (const [questionCode, score] of Object.entries(input.scores)) {
      answers.push(storedAnswer(submission.id, input.questionIds.get(questionCode)!, productId, score));
    }
  }
  delivery.forEach((questionCode, index) =>
    answers.push(storedAnswer(submission.id, input.questionIds.get(questionCode)!, null, input.deliveryScores[index])),
  );
  serviceGlobal.forEach((questionCode, index) =>
    answers.push(storedAnswer(submission.id, input.questionIds.get(questionCode)!, null, input.serviceScores[index])),
  );
  await prisma.submissionAnswer.createMany({ data: answers });

  const skips = [...input.productIds.entries()]
    .filter(([code]) => !input.answered.includes(code))
    .map(([, productId]) => ({ submissionId: submission.id, productId }));
  if (skips.length) await prisma.submissionProductSkip.createMany({ data: skips });
}

function storedAnswer(submissionId: string, questionId: string, productId: string | null, score: number) {
  const letters: Record<number, string> = { 50: "A", 40: "B", 30: "C", 20: "D", 10: "E" };
  return {
    submissionId,
    questionId,
    productId,
    scopeKey: productId ? `p_${productId}` : "shared",
    optionValue: letters[score] ?? null,
    isNa: false,
    score,
  };
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
