function normalizeEnvValue(value: string | undefined): string {
  return (value ?? "").trim().replace(/^["']|["']$/g, "").toLowerCase();
}

const PUBLIC_DEPLOY_ENV = normalizeEnvValue(import.meta.env.PUBLIC_DEPLOY_ENV);
const IS_EXPLICIT_STAGING = normalizeEnvValue(import.meta.env.PUBLIC_IS_STAGING) === "true";
const IS_PREVIEW_DEPLOY_ENV = PUBLIC_DEPLOY_ENV === "preview" || PUBLIC_DEPLOY_ENV === "staging";

const CF_PAGES_FLAG = normalizeEnvValue(process.env.CF_PAGES);
const CF_PAGES_BRANCH = normalizeEnvValue(process.env.CF_PAGES_BRANCH);
const IS_CLOUDFLARE_PREVIEW =
  (CF_PAGES_FLAG === "1" || CF_PAGES_FLAG === "true") &&
  CF_PAGES_BRANCH !== "" &&
  CF_PAGES_BRANCH !== "main";

export const IS_STAGING = IS_EXPLICIT_STAGING || IS_PREVIEW_DEPLOY_ENV || IS_CLOUDFLARE_PREVIEW;

export const SITE_CONFIG = {
  origin: "https://lunytales.com",
  hotmartUrlEs: "https://pay.hotmart.com/H100949723W?off=94i6su53",
  hotmartUrlEn: "https://pay.hotmart.com/K104828315K",
  alexaActivationUrlEs: "https://alexa-skills.amazon.com/apis/custom/skills/amzn1.ask.skill.bb928d37-e806-4c26-be97-c247491e9a26/launch",
  alexaVoiceCommandEs: "Alexa, abre cuentos luna",
  // Temporary production validation property. See the analytics section of the handbook.
  gaMeasurementId: "G-8RCWV9MWFQ",
  paths: {
    home: "",
    homeEn: "en/",
    privacy: "privacy/",
    terms: "terms/",
    faq: "faq/",
    privacyEn: "en/privacy/",
    termsEn: "en/terms/",
    faqEn: "en/faq/",
    bedtimeStoriesEs: "3-cuentos-para-dormir/",
    bedtimeStoriesEn: "en/3-minute-bedtime-stories/",
    demoPdf: "assets/demo/demo.pdf",
    demoPdfEn: "assets/demo/demo_eng.pdf",
    ogImage: "assets/img/og-lunytales.jpg",
  },
  trackingGate: true, // Require ?track=1 for checkout and demo events.
} as const;

export const SITE_ORIGIN = SITE_CONFIG.origin;

export function toHref(path: string): string {
  return path === "" ? "./" : path;
}
