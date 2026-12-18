// @vitest-environment node
import { describe, expect, it } from "vitest";
import { parseEnv, parseEnvLenient } from "./env";
import { buildConfig } from "./index";

describe("parseEnv", () => {
  it("accepts an empty environment with safe defaults", () => {
    const e = parseEnv({});
    expect(e.TRACKER_SYNC_ENABLED).toBe(false);
    expect(e.REMINDERS_ENABLED).toBe(false);
    expect(e.TZ_NAME).toBe("Asia/Jerusalem");
    expect(e.UNLOCK_HOUR).toBe("05:00");
    expect(e.REMINDER_TIME).toBe("07:30");
    expect(e.START_DATE).toBeUndefined();
    expect(e.SESSION_SPOTS).toBeUndefined();
  });

  it("NEXT_COHORT_URL is optional and https only", () => {
    expect(parseEnv({}).NEXT_COHORT_URL).toBeUndefined();
    expect(parseEnv({ NEXT_COHORT_URL: "https://next.example.test/x" }).NEXT_COHORT_URL).toBe("https://next.example.test/x");
    expect(() => parseEnv({ NEXT_COHORT_URL: "http://next.example.test" })).toThrow();
  });

  it("BUNNY_AUDIO_* accept a b-cdn host and up to 14 safe file paths", () => {
    expect(parseEnv({ BUNNY_AUDIO_HOST: "tsaad-audio.b-cdn.net" }).BUNNY_AUDIO_HOST).toBe("tsaad-audio.b-cdn.net");
    expect(() => parseEnv({ BUNNY_AUDIO_HOST: "evil.com" })).toThrow();
    expect(parseEnv({ BUNNY_AUDIO_FILES: "med/day01.mp3,,med/day03.m4a" }).BUNNY_AUDIO_FILES).toBe("med/day01.mp3,,med/day03.m4a");
    for (const bad of ["../x.mp3", "/abs.mp3", "a//b.mp3", "a b.mp3", "x.mp3?y=1", Array(15).fill("a.mp3").join(",")]) {
      expect(() => parseEnv({ BUNNY_AUDIO_FILES: bad })).toThrow();
    }
  });

  it("BUNNY_SHORT_VIDEO_IDS has the same format as BUNNY_VIDEO_IDS", () => {
    expect(parseEnv({}).BUNNY_SHORT_VIDEO_IDS).toBeUndefined();
    expect(parseEnv({ BUNNY_SHORT_VIDEO_IDS: "a1,,c_3-" }).BUNNY_SHORT_VIDEO_IDS).toBe("a1,,c_3-");
    expect(() => parseEnv({ BUNNY_SHORT_VIDEO_IDS: "a/b" })).toThrow();
    expect(() => parseEnv({ BUNNY_SHORT_VIDEO_IDS: Array(15).fill("a").join(",") })).toThrow();
  });

  it("treats empty strings as unset", () => {
    const e = parseEnv({ START_DATE: "", LIVE_URL_DAY7: "", TZ_NAME: "", SESSION_SPOTS: "" });
    expect(e.START_DATE).toBeUndefined();
    expect(e.LIVE_URL_DAY7).toBeUndefined();
    expect(e.TZ_NAME).toBe("Asia/Jerusalem");
    expect(e.SESSION_SPOTS).toBeUndefined();
  });

  it("parses booleans only from the literal 'true'", () => {
    for (const v of ["false", "1", "TRUE", "True", "yes", " true", ""]) {
      expect(parseEnv({ REMINDERS_ENABLED: v }).REMINDERS_ENABLED).toBe(false);
    }
    expect(parseEnv({ REMINDERS_ENABLED: "true" }).REMINDERS_ENABLED).toBe(true);
    expect(parseEnv({ TRACKER_SYNC_ENABLED: "true" }).TRACKER_SYNC_ENABLED).toBe(true);
  });

  it("validates dates and times", () => {
    expect(parseEnv({ START_DATE: "2026-12-01" }).START_DATE).toBe("2026-12-01");
    expect(() => parseEnv({ START_DATE: "2026-02-30" })).toThrow(/START_DATE/);
    expect(() => parseEnv({ START_DATE: "01/12/2026" })).toThrow();
    expect(() => parseEnv({ LIVE_TIME_DAY7: "25:00" })).toThrow(/LIVE_TIME_DAY7/);
    expect(() => parseEnv({ LIVE_TIME_DAY0: "25:00" })).toThrow(/LIVE_TIME_DAY0/);
    expect(parseEnv({ LIVE_TIME_DAY0: "19:00" }).LIVE_TIME_DAY0).toBe("19:00");
    expect(parseEnv({ LIVE_TIME_DAY0: "", LIVE_URL_DAY0: "" }).LIVE_TIME_DAY0).toBeUndefined();
    expect(parseEnv({ LIVE_TIME_DAY14: "20:30" }).LIVE_TIME_DAY14).toBe("20:30");
    expect(() => parseEnv({ TZ_NAME: "Mars/Base" })).toThrow(/TZ_NAME/);
  });

  it("validates urls, origin and numbers", () => {
    expect(() => parseEnv({ APP_ORIGIN: "https://x.example/" })).toThrow(/APP_ORIGIN/);
    expect(parseEnv({ APP_ORIGIN: "https://x.example" }).APP_ORIGIN).toBe("https://x.example");
    expect(() => parseEnv({ LIVE_URL_DAY7: "javascript:alert(1)" })).toThrow();
    expect(() => parseEnv({ LIVE_URL_DAY7: "http://zoom.example/j/1" })).toThrow(/LIVE_URL_DAY7/);
    expect(() => parseEnv({ LIVE_URL_DAY0: "http://zoom.example/j/0" })).toThrow(/LIVE_URL_DAY0/);
    expect(() => parseEnv({ LIVE_URL_DAY0: "javascript:alert(1)" })).toThrow();
    expect(parseEnv({ LIVE_URL_DAY0: "https://zoom.example/j/0" }).LIVE_URL_DAY0).toBe("https://zoom.example/j/0");
    expect(() => parseEnv({ GHL_WEBHOOK_URL: "http://hooks.example/x" })).toThrow(/GHL_WEBHOOK_URL/);
    expect(parseEnv({ GHL_WEBHOOK_URL: "https://hooks.example/x" }).GHL_WEBHOOK_URL).toBe("https://hooks.example/x");
    expect(() => parseEnv({ APP_ORIGIN: "http://x.example" })).toThrow(/APP_ORIGIN/);
    expect(parseEnv({ APP_ORIGIN: "http://localhost:3000" }).APP_ORIGIN).toBe("http://localhost:3000");
    expect(parseEnv({ SESSION_SPOTS: "30" }).SESSION_SPOTS).toBe(30);
    expect(() => parseEnv({ ACTIVATION_LINK_TTL_MINUTES: "0" })).toThrow();
    expect(() => parseEnv({ OFFER_WINDOW_HOURS: "abc" })).toThrow();
    expect(() => parseEnv({ SESSION_SECRET: "short" })).toThrow(/SESSION_SECRET/);
  });

  it("does not leak values in error messages", () => {
    expect(() => parseEnv({ SESSION_SECRET: "tooshort" })).toThrow();
    try {
      parseEnv({ SESSION_SECRET: "tooshort", GHL_WEBHOOK_URL: "http://user:pw@hooks.example/secretpath" });
    } catch (e) {
      expect(String(e)).not.toContain("tooshort");
      expect(String(e)).not.toContain("secretpath");
    }
  });
});

describe("buildConfig", () => {
  it("is frozen and carries the challenge constants", () => {
    const c = buildConfig({ START_DATE: "2026-12-01" });
    expect(Object.isFrozen(c)).toBe(true);
    expect(Object.isFrozen(c.env)).toBe(true);
    expect(c.challenge.totalDays).toBe(14);
    expect(c.challenge.daysToComplete).toBe(12);
    expect([...c.challenge.liveDays]).toEqual([7, 14]);
    expect(c.unlockTime).toBe("05:00");
    expect(c.reminderTime).toBe("07:30");
    expect(c.startDate).toBe("2026-12-01");
  });
});

describe("stage 10 env", () => {
  it("accepts offer links only as https, UTM values as safe tokens", () => {
    const e = parseEnv({
      MORNING_URL_SESSION_271: "https://pay.example.test/s",
      OFFER_UTM_SESSION: "session_271",
      PRIVACY_CONTACT: "privacy@example.test",
    });
    expect(e.MORNING_URL_SESSION_271).toBe("https://pay.example.test/s");
    // a leftover YESODOT_OFFER_EXPIRY from an old env is ignored, not an error (the window is the day-14 offer window now)
    expect(() => parseEnv({ YESODOT_OFFER_EXPIRY: "31/12/2026" })).not.toThrow();
    expect(() => parseEnv({ MORNING_URL_BUNDLE_139: "http://pay.example.test" })).toThrow(/MORNING_URL_BUNDLE_139/);
    expect(() => parseEnv({ MORNING_URL_BUNDLE_139: "[MORNING_URL_BUNDLE_139]" })).toThrow();
    expect(() => parseEnv({ OFFER_UTM_YESODOT: "a b&c" })).toThrow(/OFFER_UTM_YESODOT/);
  });

  describe("per-cohort live overrides (LIVE_TIME_DAYn_YYYYMMDD / LIVE_URL_DAYn_YYYYMMDD)", () => {
    it("are parsed and validated like the generic keys", () => {
      const e = parseEnv({ LIVE_TIME_DAY0_20270111: "19:30", LIVE_URL_DAY14_20270111: "https://zoom.example/j/14", LIVE_TIME_DAY14: "20:00" });
      expect(e.LIVE_TIME_DAY0_20270111).toBe("19:30");
      expect(e.LIVE_URL_DAY14_20270111).toBe("https://zoom.example/j/14");
      expect(e.LIVE_TIME_DAY14).toBe("20:00");
      expect(parseEnv({ LIVE_TIME_DAY7_20270111: "" }).LIVE_TIME_DAY7_20270111).toBeUndefined();
    });
    it("an invalid value throws with the variable name only (not the value), like the generic ones", () => {
      expect(() => parseEnv({ LIVE_TIME_DAY14_20270111: "25:00" })).toThrow(/LIVE_TIME_DAY14_20270111/);
      expect(() => parseEnv({ LIVE_TIME_DAY14_20270111: "25:00" })).not.toThrow(/25:00/);
      expect(() => parseEnv({ LIVE_URL_DAY0_20270111: "http://zoom.example/j/0" })).toThrow(/LIVE_URL_DAY0_20270111/);
      expect(() => parseEnv({ LIVE_URL_DAY7_20270111: "javascript:alert(1)" })).toThrow();
    });
    it("lenient parsing drops only the bad cohort key (treated as unset) and reports its name", () => {
      const { env, dropped } = parseEnvLenient({ LIVE_TIME_DAY14_20270111: "99:99", LIVE_TIME_DAY14: "20:00", LIVE_TIME_DAY0_20270111: "19:00" });
      expect(dropped).toEqual(["LIVE_TIME_DAY14_20270111"]);
      expect(env.LIVE_TIME_DAY14_20270111).toBeUndefined();
      expect(env.LIVE_TIME_DAY14).toBe("20:00");
      expect(env.LIVE_TIME_DAY0_20270111).toBe("19:00");
    });
    it("keys that do not match the pattern are not part of the config", () => {
      const e = parseEnv({ LIVE_TIME_DAY3_20270111: "bad", LIVE_TIME_DAY7_2027011: "bad", LIVE_TIME_DAY7_20270111x: "bad" }) as Record<string, unknown>;
      expect(Object.keys(e).filter((k) => k.startsWith("LIVE_TIME_DAY3") || k.includes("2027011"))).toEqual([]);
    });
  });

  describe("per-cohort video overrides (BUNNY_[SHORT_|MEDITATION_]VIDEO_IDS_YYYYMMDD)", () => {
    it("are parsed in the same list format, and allow none", () => {
      const e = parseEnv({
        BUNNY_VIDEO_IDS_20270111: "a1,,none,d_4-",
        BUNNY_SHORT_VIDEO_IDS_20270111: "s1",
        BUNNY_MEDITATION_VIDEO_IDS_20270111: "none",
      });
      expect(e.BUNNY_VIDEO_IDS_20270111).toBe("a1,,none,d_4-");
      expect(e.BUNNY_SHORT_VIDEO_IDS_20270111).toBe("s1");
      expect(e.BUNNY_MEDITATION_VIDEO_IDS_20270111).toBe("none");
      expect(parseEnv({ BUNNY_VIDEO_IDS_20270111: "" }).BUNNY_VIDEO_IDS_20270111).toBeUndefined();
    });
    it("an invalid list throws with the variable name only", () => {
      expect(() => parseEnv({ BUNNY_VIDEO_IDS_20270111: "a/b" })).toThrow(/BUNNY_VIDEO_IDS_20270111/);
      expect(() => parseEnv({ BUNNY_VIDEO_IDS_20270111: "a/b" })).not.toThrow(/a\/b/);
      expect(() => parseEnv({ BUNNY_SHORT_VIDEO_IDS_20270111: Array(15).fill("a").join(",") })).toThrow();
      expect(() => parseEnv({ BUNNY_MEDITATION_VIDEO_IDS_20270111: "a b" })).toThrow();
    });
    it("lenient parsing drops only the bad key and reports its name", () => {
      const { env, dropped } = parseEnvLenient({ BUNNY_VIDEO_IDS_20270111: "bad/id", BUNNY_SHORT_VIDEO_IDS_20270111: "s1", BUNNY_VIDEO_IDS: "a1" });
      expect(dropped).toEqual(["BUNNY_VIDEO_IDS_20270111"]);
      expect(env.BUNNY_VIDEO_IDS_20270111).toBeUndefined();
      expect(env.BUNNY_SHORT_VIDEO_IDS_20270111).toBe("s1");
      expect(env.BUNNY_VIDEO_IDS).toBe("a1");
    });
    it("keys that do not match the strict pattern are not validated", () => {
      expect(() => parseEnv({ BUNNY_VIDEO_IDS_2027011: "a/b", BUNNY_VIDEO_IDS_20270111x: "a/b", BUNNY_AUDIO_VIDEO_IDS_20270111: "a/b", BUNNY_VIDEO_IDS_x: "a/b" })).not.toThrow();
    });
  });
});
