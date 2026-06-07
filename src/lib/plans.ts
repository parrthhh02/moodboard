export type PlanTier = "FREE" | "PRO" | "AGENCY" | "ENTERPRISE";

export const PLAN_LIMITS = {
  FREE: {
    maxBoards: 3,
    maxVersions: 5,
    aiCredits: 10,
    pdfExport: false,
    versionHistory: false,
    cloudStorage: false,
  },
  PRO: {
    maxBoards: Infinity,
    maxVersions: 50,
    aiCredits: 100,
    pdfExport: true,
    versionHistory: true,
    cloudStorage: true,
  },
  AGENCY: {
    maxBoards: Infinity,
    maxVersions: 100,
    aiCredits: 500,
    pdfExport: true,
    versionHistory: true,
    cloudStorage: true,
  },
  ENTERPRISE: {
    maxBoards: Infinity,
    maxVersions: 500,
    aiCredits: 9999,
    pdfExport: true,
    versionHistory: true,
    cloudStorage: true,
  },
} as const;

export function getPlanLimits(plan: string) {
  const key = (plan in PLAN_LIMITS ? plan : "FREE") as PlanTier;
  return PLAN_LIMITS[key];
}

export function canUseFeature(plan: string, feature: keyof (typeof PLAN_LIMITS)["FREE"]) {
  return getPlanLimits(plan)[feature] as boolean | number;
}
