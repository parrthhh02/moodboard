export type CanvasAssetType = "IMAGE" | "TEXT" | "NOTE" | "SHAPE";

export interface CanvasAsset {
  id: string;
  type: CanvasAssetType;
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  style?: {
    fontSize?: number;
    fontFamily?: string;
    color?: string;
    backgroundColor?: string;
    fontWeight?: string;
  };
}

export interface BoardTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  thumbnail: string;
  assets: Omit<CanvasAsset, "id">[];
}

export interface AIPaletteResult {
  colors: { hex: string; name: string; percentage: number }[];
  mood: string;
  keywords: string[];
}

export interface AIAnalysisResult {
  style: string;
  mood: string;
  typography: string;
  composition: string;
  suggestions: string[];
}

export interface AIGenerationResult {
  title: string;
  description: string;
  assets: Omit<CanvasAsset, "id">[];
  palette: string[];
}

export interface AIResearchResult {
  answer: string;
  references: string[];
  followUps: string[];
}

export interface AIBrandStrategyResult {
  brandName: string;
  tagline: string;
  mission: string;
  values: string[];
  voiceTone: string;
  targetAudience: string;
  positioning: string;
  colorDirection: string;
  typographyDirection: string;
  keyMessages: string[];
}

export interface AIPresentationSlide {
  title: string;
  content: string;
  notes: string;
}

export interface AIPresentationResult {
  title: string;
  slides: AIPresentationSlide[];
}

export interface AITrendResult {
  summary: string;
  trends: { name: string; description: string; relevance: string }[];
  colorTrends: string[];
  typographyTrends: string[];
  recommendations: string[];
}

export const BOARD_TEMPLATES: BoardTemplate[] = [
  {
    id: "brand-identity",
    name: "Brand Identity",
    description: "Logo, colors, typography, and brand mood",
    category: "Branding",
    thumbnail: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    assets: [
      {
        type: "TEXT",
        content: "Brand Identity",
        x: 40,
        y: 30,
        width: 300,
        height: 60,
        rotation: 0,
        zIndex: 1,
        style: { fontSize: 32, fontWeight: "700", color: "#1a1a2e" },
      },
      {
        type: "NOTE",
        content: "Define your brand voice, values, and visual language here.",
        x: 40,
        y: 100,
        width: 280,
        height: 120,
        rotation: 0,
        zIndex: 2,
        style: { backgroundColor: "#f8f4ff", color: "#4a4a68" },
      },
      {
        type: "SHAPE",
        content: "#667eea",
        x: 360,
        y: 40,
        width: 120,
        height: 120,
        rotation: 0,
        zIndex: 3,
      },
      {
        type: "SHAPE",
        content: "#764ba2",
        x: 500,
        y: 40,
        width: 120,
        height: 120,
        rotation: 0,
        zIndex: 4,
      },
      {
        type: "SHAPE",
        content: "#f093fb",
        x: 640,
        y: 40,
        width: 120,
        height: 120,
        rotation: 0,
        zIndex: 5,
      },
    ],
  },
  {
    id: "interior-design",
    name: "Interior Design",
    description: "Materials, textures, and spatial mood",
    category: "Interior",
    thumbnail: "linear-gradient(135deg, #c9b99a 0%, #8b7355 100%)",
    assets: [
      {
        type: "TEXT",
        content: "Interior Mood",
        x: 40,
        y: 30,
        width: 300,
        height: 60,
        rotation: 0,
        zIndex: 1,
        style: { fontSize: 28, fontWeight: "600", color: "#3d3229" },
      },
      {
        type: "NOTE",
        content: "Materials: wood, linen, stone\nLighting: warm ambient\nStyle: modern organic",
        x: 40,
        y: 110,
        width: 260,
        height: 140,
        rotation: 0,
        zIndex: 2,
        style: { backgroundColor: "#f5f0e8", color: "#5c4f42" },
      },
      {
        type: "SHAPE",
        content: "#c9b99a",
        x: 340,
        y: 50,
        width: 100,
        height: 100,
        rotation: 0,
        zIndex: 3,
      },
      {
        type: "SHAPE",
        content: "#8b7355",
        x: 460,
        y: 50,
        width: 100,
        height: 100,
        rotation: 0,
        zIndex: 4,
      },
      {
        type: "SHAPE",
        content: "#e8ddd0",
        x: 580,
        y: 50,
        width: 100,
        height: 100,
        rotation: 0,
        zIndex: 5,
      },
    ],
  },
  {
    id: "fashion-collection",
    name: "Fashion Collection",
    description: "Seasonal palette, fabrics, and runway inspiration",
    category: "Fashion",
    thumbnail: "linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)",
    assets: [
      {
        type: "TEXT",
        content: "SS Collection",
        x: 40,
        y: 30,
        width: 300,
        height: 60,
        rotation: 0,
        zIndex: 1,
        style: { fontSize: 30, fontWeight: "700", color: "#2d2d2d" },
      },
      {
        type: "NOTE",
        content: "Silhouettes, fabric swatches, and color story for the season.",
        x: 40,
        y: 100,
        width: 280,
        height: 100,
        rotation: 0,
        zIndex: 2,
        style: { backgroundColor: "#fff5f5", color: "#555" },
      },
      {
        type: "SHAPE",
        content: "#ff6b6b",
        x: 360,
        y: 40,
        width: 90,
        height: 180,
        rotation: 0,
        zIndex: 3,
      },
      {
        type: "SHAPE",
        content: "#feca57",
        x: 470,
        y: 40,
        width: 90,
        height: 180,
        rotation: 0,
        zIndex: 4,
      },
      {
        type: "SHAPE",
        content: "#48dbfb",
        x: 580,
        y: 40,
        width: 90,
        height: 180,
        rotation: 0,
        zIndex: 5,
      },
    ],
  },
  {
    id: "marketing-campaign",
    name: "Marketing Campaign",
    description: "Visual direction for ads, social, and content",
    category: "Marketing",
    thumbnail: "linear-gradient(135deg, #00b894 0%, #0984e3 100%)",
    assets: [
      {
        type: "TEXT",
        content: "Campaign Visuals",
        x: 40,
        y: 30,
        width: 320,
        height: 60,
        rotation: 0,
        zIndex: 1,
        style: { fontSize: 28, fontWeight: "700", color: "#2d3436" },
      },
      {
        type: "NOTE",
        content: "Target audience, key message, channels, and visual hooks.",
        x: 40,
        y: 100,
        width: 300,
        height: 110,
        rotation: 0,
        zIndex: 2,
        style: { backgroundColor: "#e8f8f5", color: "#2d3436" },
      },
      {
        type: "SHAPE",
        content: "#00b894",
        x: 380,
        y: 40,
        width: 130,
        height: 130,
        rotation: 0,
        zIndex: 3,
      },
      {
        type: "SHAPE",
        content: "#0984e3",
        x: 530,
        y: 40,
        width: 130,
        height: 130,
        rotation: 0,
        zIndex: 4,
      },
    ],
  },
  {
    id: "ui-design",
    name: "UI/UX Design",
    description: "Interface patterns, components, and design system",
    category: "UI/UX",
    thumbnail: "linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)",
    assets: [
      {
        type: "TEXT",
        content: "UI Design System",
        x: 40,
        y: 30,
        width: 320,
        height: 60,
        rotation: 0,
        zIndex: 1,
        style: { fontSize: 28, fontWeight: "700", color: "#2d3436" },
      },
      {
        type: "NOTE",
        content: "Components, spacing, typography scale, and interaction patterns.",
        x: 40,
        y: 100,
        width: 280,
        height: 120,
        rotation: 0,
        zIndex: 2,
        style: { backgroundColor: "#f0eeff", color: "#4a4a68" },
      },
      {
        type: "SHAPE",
        content: "#6c5ce7",
        x: 360,
        y: 50,
        width: 80,
        height: 80,
        rotation: 0,
        zIndex: 3,
      },
      {
        type: "SHAPE",
        content: "#a29bfe",
        x: 460,
        y: 50,
        width: 80,
        height: 80,
        rotation: 0,
        zIndex: 4,
      },
      {
        type: "SHAPE",
        content: "#fd79a8",
        x: 560,
        y: 50,
        width: 80,
        height: 80,
        rotation: 0,
        zIndex: 5,
      },
      {
        type: "SHAPE",
        content: "#dfe6e9",
        x: 660,
        y: 50,
        width: 80,
        height: 80,
        rotation: 0,
        zIndex: 6,
      },
    ],
  },
  {
    id: "blank",
    name: "Blank Canvas",
    description: "Start from scratch with an empty board",
    category: "General",
    thumbnail: "linear-gradient(135deg, #dfe6e9 0%, #b2bec3 100%)",
    assets: [],
  },
];

export const PRICING_PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for exploring and personal projects",
    features: [
      "3 mood boards",
      "10 AI credits/month",
      "Basic templates",
      "PNG export",
    ],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    description: "For freelancers and solo designers",
    features: [
      "Unlimited boards",
      "100 AI credits/month",
      "All templates",
      "AI style analysis",
      "PDF & PNG export",
      "Version history",
    ],
    cta: "Start Pro Trial",
    highlighted: true,
  },
  {
    name: "Agency",
    price: "$49",
    period: "/month",
    description: "For teams and creative agencies",
    features: [
      "Everything in Pro",
      "Team workspaces",
      "500 AI credits/month",
      "Client portals",
      "Real-time collaboration",
      "White-label exports",
    ],
    cta: "Contact Sales",
    highlighted: false,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For large organizations with custom needs",
    features: [
      "Unlimited everything",
      "SSO & advanced security",
      "Dedicated support",
      "Custom AI models",
      "API access",
      "SLA guarantee",
    ],
    cta: "Talk to Us",
    highlighted: false,
  },
];
