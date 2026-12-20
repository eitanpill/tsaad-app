import { describe, expect, it } from "vitest";
import {
  FEEDBACK_HELPED,
  FEEDBACK_CLUB_INTEREST,
  FEEDBACK_NEXT_STEPS,
  csvCell,
  feedbackCsv,
  feedbackOpen,
  parseFeedbackForm,
  summarize,
  type FeedbackInput,
} from "./model";

const base: FeedbackInput = {
  bodyFeel: "4",
  helped: [],
  appEase: null,
  hard: null,
  takeaway: null,
  recommend: null,
  nextStep: null,
  clubInterest: null,
  testimonial: null,
  testimonialConsent: null,
};
const parse = (o: Partial<FeedbackInput>) => parseFeedbackForm({ ...base, ...o });

describe("parseFeedbackForm", () => {
  it("accepts only the first question and nulls everything else", () => {
    expect(parse({})).toEqual({
      ok: true,
      answers: {
        bodyFeel: 4,
        helped: [],
        appEase: null,
        hard: null,
        takeaway: null,
        recommend: null,
        nextStep: null,
        clubInterest: null,
        testimonial: null,
        testimonialConsent: false,
      },
    });
  });

  it("requires body_feel (missing or blank)", () => {
    expect(parse({ bodyFeel: null })).toEqual({ ok: false, error: "bodyFeelRequired" });
    expect(parse({ bodyFeel: "" })).toEqual({ ok: false, error: "bodyFeelRequired" });
    expect(parse({ bodyFeel: "  " })).toEqual({ ok: false, error: "bodyFeelRequired" });
  });

  it("rejects out-of-range and forged values", () => {
    for (const bodyFeel of ["0", "6", "-1", "3.5", "abc", "1e1", "05x"]) {
      expect(parse({ bodyFeel })).toEqual({ ok: false, error: "invalid" });
    }
    expect(parse({ appEase: "6" }).ok).toBe(false);
    expect(parse({ appEase: "0" }).ok).toBe(false);
    expect(parse({ recommend: "11" }).ok).toBe(false);
    expect(parse({ recommend: "-1" }).ok).toBe(false);
    expect(parse({ nextStep: "hack" }).ok).toBe(false);
    expect(parse({ clubInterest: "hack" }).ok).toBe(false);
    expect(parse({ helped: ["nope"] }).ok).toBe(false);
  });

  it("accepts the boundaries, including recommend 0 and 10", () => {
    expect(parse({ recommend: "0" })).toMatchObject({ ok: true, answers: { recommend: 0 } });
    expect(parse({ recommend: "10" })).toMatchObject({ ok: true, answers: { recommend: 10 } });
    expect(parse({ bodyFeel: "1", appEase: "5" })).toMatchObject({ ok: true, answers: { bodyFeel: 1, appEase: 5 } });
  });

  it("keeps every allowed helped key once, in display order, and every next step", () => {
    const r = parse({ helped: ["group", "habits", "habits", "long_practice"] });
    expect(r).toMatchObject({ ok: true, answers: { helped: ["long_practice", "habits", "group"] } });
    for (const k of FEEDBACK_HELPED) expect(parse({ helped: [k] }).ok).toBe(true);
    for (const k of FEEDBACK_NEXT_STEPS) expect(parse({ nextStep: k })).toMatchObject({ ok: true, answers: { nextStep: k } });
    for (const k of FEEDBACK_CLUB_INTEREST) expect(parse({ clubInterest: k })).toMatchObject({ ok: true, answers: { clubInterest: k } });
    expect(parse({ clubInterest: "" })).toMatchObject({ ok: true, answers: { clubInterest: null } });
  });

  it("trims text, treats blank as null and enforces the length limits", () => {
    expect(parse({ hard: "  קשה  " })).toMatchObject({ answers: { hard: "קשה" } });
    expect(parse({ hard: "   " })).toMatchObject({ answers: { hard: null } });
    expect(parse({ hard: "a\u0000b" })).toMatchObject({ answers: { hard: "ab" } });
    expect(parse({ hard: "\u0000 " })).toMatchObject({ answers: { hard: null } });
    expect(parse({ hard: "א".repeat(2000) }).ok).toBe(true);
    expect(parse({ hard: "א".repeat(2001) }).ok).toBe(false);
    expect(parse({ takeaway: "א".repeat(2001) }).ok).toBe(false);
    expect(parse({ testimonial: "א".repeat(1000) }).ok).toBe(true);
    expect(parse({ testimonial: "א".repeat(1001) }).ok).toBe(false);
  });

  it("stores consent only with a testimonial, and only for the exact checkbox value", () => {
    expect(parse({ testimonial: "תודה", testimonialConsent: "on" })).toMatchObject({
      answers: { testimonial: "תודה", testimonialConsent: true },
    });
    expect(parse({ testimonial: "", testimonialConsent: "on" })).toMatchObject({ answers: { testimonial: null, testimonialConsent: false } });
    expect(parse({ testimonial: "   ", testimonialConsent: "on" })).toMatchObject({ answers: { testimonialConsent: false } });
    expect(parse({ testimonial: "תודה", testimonialConsent: "true" })).toMatchObject({ answers: { testimonialConsent: false } });
    expect(parse({ testimonial: "תודה", testimonialConsent: null })).toMatchObject({ answers: { testimonialConsent: false } });
  });

  it("does not accept non-string form values (File) as text", () => {
    expect(parse({ hard: new Blob(["x"]) }).ok).toBe(false);
  });
});

describe("feedbackOpen", () => {
  it("opens on day 14 and after the end, never before", () => {
    expect(feedbackOpen({ phase: "active", day: 14 })).toBe(true);
    expect(feedbackOpen({ phase: "ended", day: null })).toBe(true);
    expect(feedbackOpen({ phase: "active", day: 13 })).toBe(false);
    expect(feedbackOpen({ phase: "active", day: 1 })).toBe(false);
    expect(feedbackOpen({ phase: "before_start", day: null })).toBe(false);
  });
});

describe("summarize", () => {
  it("is empty-safe", () => {
    const s = summarize([]);
    expect(s.count).toBe(0);
    expect(s.avgBodyFeel).toBeNull();
    expect(s.avgAppEase).toBeNull();
    expect(s.nps).toBeNull();
    expect(Object.values(s.helped).every((n) => n === 0)).toBe(true);
  });

  it("averages ignoring unanswered optional questions", () => {
    const s = summarize([
      { bodyFeel: 5, helped: [], appEase: 4, recommend: null, nextStep: null, clubInterest: null },
      { bodyFeel: 3, helped: [], appEase: null, recommend: null, nextStep: null, clubInterest: null },
      { bodyFeel: 4, helped: [], appEase: 2, recommend: null, nextStep: null, clubInterest: null },
    ]);
    expect(s.avgBodyFeel).toBe(4);
    expect(s.avgAppEase).toBe(3);
    expect(s.nps).toBeNull();
  });

  it("computes NPS as promoters (9-10) minus detractors (0-6) over those who answered", () => {
    const rec = (recommend: number | null) => ({ bodyFeel: 3, helped: [], appEase: null, recommend, nextStep: null, clubInterest: null });
    // 3 promoters (9,10,10), 1 passive (7), 2 detractors (6,0), one unanswered
    const s = summarize([rec(9), rec(10), rec(10), rec(7), rec(6), rec(0), rec(null)]);
    expect(s.nps).toEqual({ score: 17, promoters: 3, passives: 1, detractors: 2, answered: 6 });
    // 7 and 8 are passives; 6 is a detractor; 9 is a promoter
    expect(summarize([rec(8), rec(7)]).nps).toMatchObject({ score: 0, passives: 2 });
    expect(summarize([rec(6)]).nps).toMatchObject({ score: -100, detractors: 1 });
    expect(summarize([rec(9)]).nps).toMatchObject({ score: 100, promoters: 1 });
  });

  it("counts helped items and next steps, ignoring unknown keys and duplicates", () => {
    const s = summarize([
      { bodyFeel: 3, helped: ["habits", "group", "habits"], appEase: null, recommend: null, nextStep: "yesodot", clubInterest: "yes" },
      { bodyFeel: 3, helped: ["habits", "bogus"], appEase: null, recommend: null, nextStep: "not_sure", clubInterest: "bogus" },
      { bodyFeel: 3, helped: [], appEase: null, recommend: null, nextStep: null, clubInterest: null },
    ]);
    expect(s.helped.habits).toBe(2);
    expect(s.helped.group).toBe(1);
    expect(s.helped.meditation).toBe(0);
    expect(s.nextStep).toEqual({ yesodot: 1, another_challenge: 0, not_sure: 1 });
    expect(s.clubInterest).toEqual({ yes: 1, maybe: 0, no: 0 });
  });
});

describe("csv", () => {
  it("prefixes formula-like cells with a single quote and quotes special characters", () => {
    expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvCell("+972")).toBe("'+972");
    expect(csvCell("-1")).toBe("'-1");
    expect(csvCell("@cmd")).toBe("'@cmd");
    expect(csvCell("\t=x")).toBe("'\t=x");
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell("line1\nline2")).toBe('"line1\nline2"');
    expect(csvCell("=1,2")).toBe(`"'=1,2"`);
    expect(csvCell(5)).toBe("5");
    expect(csvCell(0)).toBe("0");
    expect(csvCell(null)).toBe("");
    expect(csvCell("שלום")).toBe("שלום");
  });

  it("builds a header row and one row per entry with labels and consent", () => {
    const csv = feedbackCsv(
      [
        {
          displayName: "=evil()",
          username: "u1",
          email: null,
          phone: "+972501234567",
          updatedAt: new Date("2026-12-20T10:00:00Z"),
          bodyFeel: 5,
          helped: ["habits", "group"],
          appEase: 4,
          hard: "שורה\nשנייה",
          takeaway: null,
          recommend: 10,
          nextStep: "yesodot",
          clubInterest: "maybe",
          testimonial: "מעולה",
          testimonialConsent: true,
        },
      ],
      { headers: ["a", "b"], helped: { habits: "הרגלים", group: "קבוצה" }, nextStep: { yesodot: "יסודות" }, clubInterest: { maybe: "אולי" }, yes: "כן", no: "לא" },
    );
    const lines = csv.split("\r\n");
    expect(lines[0]).toBe("a,b");
    expect(lines[1]).toBe(`'=evil(),u1,,'+972501234567,2026-12-20,5,הרגלים; קבוצה,4,"שורה\nשנייה",,10,יסודות,אולי,מעולה,כן`);
  });
});
