import { v4 as uuidv4 } from "uuid";
import type {
  CanvasAsset,
  AIPaletteResult,
  AIAnalysisResult,
  AIGenerationResult,
  AIResearchResult,
  AIBrandStrategyResult,
  AIPresentationResult,
  AITrendResult,
} from "@/lib/constants";

export { callAi, getActiveProvider } from "@/lib/ai-provider";

export function generateId() {
  return uuidv4();
}

export function mockPaletteExtraction(prompt?: string): AIPaletteResult {
  const palettes = [
    {
      colors: [
        { hex: "#667eea", name: "Soft Indigo", percentage: 35 },
        { hex: "#764ba2", name: "Deep Purple", percentage: 25 },
        { hex: "#f093fb", name: "Blush Pink", percentage: 20 },
        { hex: "#f8f9fa", name: "Cloud White", percentage: 12 },
        { hex: "#2d3436", name: "Charcoal", percentage: 8 },
      ],
      mood: "Modern & Creative",
      keywords: ["innovative", "elegant", "digital", "premium"],
    },
    {
      colors: [
        { hex: "#c9b99a", name: "Warm Sand", percentage: 30 },
        { hex: "#8b7355", name: "Earth Brown", percentage: 28 },
        { hex: "#e8ddd0", name: "Linen", percentage: 22 },
        { hex: "#5c4f42", name: "Espresso", percentage: 12 },
        { hex: "#f5f0e8", name: "Cream", percentage: 8 },
      ],
      mood: "Organic & Calm",
      keywords: ["natural", "warm", "minimal", "serene"],
    },
    {
      colors: [
        { hex: "#ff6b6b", name: "Coral Red", percentage: 30 },
        { hex: "#feca57", name: "Golden Yellow", percentage: 25 },
        { hex: "#48dbfb", name: "Sky Blue", percentage: 20 },
        { hex: "#1dd1a1", name: "Mint Green", percentage: 15 },
        { hex: "#2d3436", name: "Dark Slate", percentage: 10 },
      ],
      mood: "Bold & Energetic",
      keywords: ["vibrant", "youthful", "dynamic", "playful"],
    },
  ];

  const index = prompt ? prompt.length % palettes.length : 0;
  return palettes[index];
}

export function mockStyleAnalysis(): AIAnalysisResult {
  return {
    style: "Contemporary Minimalism with Organic Accents",
    mood: "Calm, sophisticated, and approachable",
    typography: "Clean sans-serif headers paired with readable body text. Consider Inter or DM Sans.",
    composition: "Asymmetric grid with generous whitespace. Hero elements anchor top-left.",
    suggestions: [
      "Increase contrast between primary and secondary elements",
      "Add a warm accent color to break the neutral palette",
      "Consider rounded corners for a friendlier feel",
      "Use photography with natural lighting for consistency",
    ],
  };
}

export function mockBoardGeneration(prompt: string): AIGenerationResult {
  const palette = mockPaletteExtraction(prompt);
  const assets: Omit<CanvasAsset, "id">[] = [
    {
      type: "TEXT",
      content: prompt.slice(0, 40) || "AI Generated Board",
      x: 40,
      y: 30,
      width: 400,
      height: 60,
      rotation: 0,
      zIndex: 1,
      style: { fontSize: 28, fontWeight: "700", color: palette.colors[4]?.hex || "#2d3436" },
    },
    {
      type: "NOTE",
      content: `AI-generated mood board based on: "${prompt}"\n\nMood: ${palette.mood}\nKeywords: ${palette.keywords.join(", ")}`,
      x: 40,
      y: 110,
      width: 320,
      height: 140,
      rotation: 0,
      zIndex: 2,
      style: { backgroundColor: palette.colors[3]?.hex + "33", color: palette.colors[4]?.hex || "#333" },
    },
    ...palette.colors.slice(0, 4).map((color, i) => ({
      type: "SHAPE" as const,
      content: color.hex,
      x: 400 + i * 110,
      y: 50,
      width: 100,
      height: 100,
      rotation: i * 5,
      zIndex: 3 + i,
    })),
  ];

  return {
    title: prompt.slice(0, 50) || "AI Mood Board",
    description: `Generated board with ${palette.mood} aesthetic`,
    assets,
    palette: palette.colors.map((c) => c.hex),
  };
}

export function mockResearch(query: string, boardContext?: string): AIResearchResult {
  return {
    answer: `Based on your query "${query}", here are key creative insights:\n\n1. **Visual Direction**: Lean into clean, purposeful design with strong hierarchy.\n2. **Reference Points**: Look at contemporary brands in your space that balance minimalism with warmth.\n3. **Application**: Use your mood board palette consistently across touchpoints.${boardContext ? `\n\nYour board context: ${boardContext}` : ""}`,
    references: [
      "Behance — Brand Identity projects",
      "Pinterest — Visual mood collections",
      "Awwwards — Web design inspiration",
    ],
    followUps: [
      "What competitors are doing in this space?",
      "How should this translate to social media?",
      "What typography pairs best with this mood?",
    ],
  };
}

export function mockBrandStrategy(prompt: string): AIBrandStrategyResult {
  const name = prompt.split(" ").slice(0, 2).join(" ") || "Your Brand";
  return {
    brandName: name,
    tagline: "Design that speaks before you do",
    mission: `To deliver ${prompt || "exceptional"} experiences through thoughtful visual design and consistent brand expression.`,
    values: ["Authenticity", "Innovation", "Clarity", "Craft"],
    voiceTone: "Confident, warm, and approachable — professional without being corporate",
    targetAudience: "Design-conscious professionals aged 25–45 who value quality and authenticity",
    positioning: `A premium ${prompt || "creative"} brand that stands apart through intentional design and clear visual language`,
    colorDirection: "Deep indigo primary with warm accent tones. Neutral backgrounds for breathing room.",
    typographyDirection: "Modern geometric sans-serif for headings (Inter, DM Sans). Clean serif or humanist sans for body.",
    keyMessages: [
      "Quality you can see and feel",
      "Designed with intention",
      "Built for people who care about details",
    ],
  };
}

export function mockPresentation(title: string, prompt: string): AIPresentationResult {
  return {
    title: title || "Creative Direction Presentation",
    slides: [
      {
        title: "Project Overview",
        content: prompt || "Creative direction and visual strategy",
        notes: "Open with the project vision and objectives",
      },
      {
        title: "Brand Mood",
        content: "Contemporary, refined, and approachable aesthetic",
        notes: "Reference the mood board visuals",
      },
      {
        title: "Color Palette",
        content: "Primary indigo, accent violet, neutral backgrounds",
        notes: "Show color swatches from the board",
      },
      {
        title: "Typography",
        content: "Clean sans-serif hierarchy with generous spacing",
        notes: "Display type scale examples",
      },
      {
        title: "Application",
        content: "Digital, print, and environmental touchpoints",
        notes: "Show mockups across channels",
      },
      {
        title: "Next Steps",
        content: "Refine, test, and roll out across all brand touchpoints",
        notes: "Timeline and deliverables",
      },
    ],
  };
}

export function mockTrendAnalysis(industry: string): AITrendResult {
  return {
    summary: `Current design trends for ${industry || "creative"} in 2026 emphasize authenticity, sustainable aesthetics, and AI-augmented workflows.`,
    trends: [
      {
        name: "Organic Minimalism",
        description: "Clean layouts with natural textures and warm neutrals",
        relevance: "High — aligns with wellness and sustainability brands",
      },
      {
        name: "Bold Typography",
        description: "Oversized type as a primary visual element",
        relevance: "Medium — effective for editorial and fashion",
      },
      {
        name: "Gradient Revival",
        description: "Soft, multi-stop gradients replacing flat colors",
        relevance: "High — popular in tech and digital products",
      },
      {
        name: "Retro-Futurism",
        description: "Y2K influences merged with modern clean UI",
        relevance: "Medium — strong in music and entertainment",
      },
    ],
    colorTrends: ["Warm terracotta", "Digital lavender", "Sage green", "Deep navy"],
    typographyTrends: ["Variable fonts", "Neo-grotesque revival", "Display serif pairings"],
    recommendations: [
      "Combine organic textures with clean grid systems",
      "Use one bold accent color against neutral backgrounds",
      "Prioritize accessibility in color contrast ratios",
      "Test typography at multiple scales before finalizing",
    ],
  };
}
