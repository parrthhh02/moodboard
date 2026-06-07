import {
  Palette,
  Wand2,
  Users,
  Layout,
  ImagePlus,
  Brain,
  Share2,
  Layers,
} from "lucide-react";

const features = [
  {
    icon: Layout,
    title: "Canvas Editor",
    description: "Drag-and-drop mood boards with images, text, notes, and color swatches on an infinite canvas.",
  },
  {
    icon: ImagePlus,
    title: "Image Uploads",
    description: "Upload inspiration images directly or paste URLs. Organize references without leaving the board.",
  },
  {
    icon: Brain,
    title: "AI Style Analysis",
    description: "Analyze visual direction, typography, composition, and get actionable design suggestions.",
  },
  {
    icon: Palette,
    title: "Palette Extraction",
    description: "Extract harmonious color palettes from images or descriptions with one click.",
  },
  {
    icon: Wand2,
    title: "AI Board Generation",
    description: "Describe your vision and let AI generate a complete mood board layout instantly.",
  },
  {
    icon: Layers,
    title: "Templates",
    description: "Start fast with templates for branding, interior design, fashion, marketing, and UI/UX.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Share boards, leave comments, and collaborate in real-time with your creative team.",
  },
  {
    icon: Share2,
    title: "Export & Present",
    description: "Export boards as PNG or JSON. Share public gallery links with clients and stakeholders.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Everything you need for creative research
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Stop juggling Pinterest, Figma, and spreadsheets. One platform for the entire inspiration workflow.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border bg-card p-6 hover:shadow-lg hover:shadow-violet-500/5 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-600 group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:text-white transition-all duration-300">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
