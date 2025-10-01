import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ZoomIn, Share2, Check, Camera } from "lucide-react";
import ShotVisualization from "./shot-visualization";
import type { ShotRecommendation, AlternativeShot, TableAnalysis } from "@shared/schema";

interface ResultsViewProps {
  analysisId: string;
  capturedImage: string;
  onRetake: () => void;
}

type TabType = "recommended" | "alternatives" | "details";

export default function ResultsView({
  analysisId,
  capturedImage,
  onRetake,
}: ResultsViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>("recommended");

  const { data: analysis, isLoading } = useQuery<{
    id: string;
    recommendation: ShotRecommendation;
    alternatives: AlternativeShot[];
    tableAnalysis: TableAnalysis;
    processingTime: number;
  }>({
    queryKey: ["/api/analysis", analysisId],
  });

  if (isLoading || !analysis) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-accent/10 text-accent";
      case "Medium":
        return "bg-primary/10 text-primary";
      case "Hard":
        return "bg-destructive/10 text-destructive";
      case "Very Hard":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getBallGradient = (color: string) => {
    const gradients: Record<string, string> = {
      yellow: "from-yellow-400 to-yellow-600",
      red: "from-red-500 to-red-700",
      blue: "from-blue-500 to-blue-700",
      purple: "from-purple-600 to-purple-800",
      orange: "from-orange-500 to-orange-700",
      green: "from-green-500 to-green-700",
      brown: "from-amber-700 to-amber-900",
      black: "from-gray-800 to-gray-950",
    };
    return gradients[color.toLowerCase()] || "from-gray-400 to-gray-600";
  };

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Shot Visualization */}
      <div className="relative bg-gray-900" style={{ height: "50vh" }}>
        <img
          src={`data:image/jpeg;base64,${capturedImage}`}
          alt="Captured pool table"
          className="w-full h-full object-cover"
          data-testid="img-captured-table"
        />
        
        <ShotVisualization recommendation={analysis.recommendation} />

        {/* Image Actions */}
        <div className="absolute top-4 right-4 flex gap-2 z-10">
          <Button
            size="icon"
            className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm hover:bg-black/70"
            data-testid="button-zoom-image"
          >
            <ZoomIn className="h-5 w-5 text-white" />
          </Button>
          <Button
            size="icon"
            className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm hover:bg-black/70"
            data-testid="button-share-analysis"
          >
            <Share2 className="h-5 w-5 text-white" />
          </Button>
        </div>
      </div>

      {/* Analysis Details */}
      <div className="flex-1 overflow-y-auto">
        {/* Tabs */}
        <div className="bg-card border-b border-border sticky top-0 z-10">
          <div className="flex">
            <button
              className={`tab-button flex-1 ${activeTab === "recommended" ? "active" : ""}`}
              onClick={() => setActiveTab("recommended")}
              data-testid="button-tab-recommended"
            >
              Recommended
            </button>
            <button
              className={`tab-button flex-1 ${activeTab === "alternatives" ? "active" : ""}`}
              onClick={() => setActiveTab("alternatives")}
              data-testid="button-tab-alternatives"
            >
              Alternatives
            </button>
            <button
              className={`tab-button flex-1 ${activeTab === "details" ? "active" : ""}`}
              onClick={() => setActiveTab("details")}
              data-testid="button-tab-details"
            >
              Details
            </button>
          </div>
        </div>

        {/* Recommended Tab */}
        {activeTab === "recommended" && (
          <div className="p-4">
            <div className="bg-card rounded-xl shadow-sm border border-border p-5 mb-4">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-foreground mb-1" data-testid="text-shot-type">
                    {analysis.recommendation.shotType}
                  </h3>
                  <p className="text-sm text-muted-foreground">Best probability for this situation</p>
                </div>
                <div className={`difficulty-badge ${getDifficultyColor(analysis.recommendation.difficulty)}`}>
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.# thoughts

This project requires building a pool shot advisor web application that uses camera capture and Claude AI vision to analyze pool table layouts and provide shot recommendations. The key components needed are:

1. **Camera Interface**: HTML5 camera API for capturing photos of the pool table with live preview
2. **Claude Vision Integration**: Backend API endpoint to send images to Claude's vision API for analysis
3. **Shot Visualization**: Canvas/SVG overlay system to display recommended ball paths
4. **Mobile-First Design**: Responsive UI optimized for both mobile and desktop

The design reference shows a three-screen flow:
- Camera capture screen with controls
- Processing/analysis screen with loading state
- Results screen with tabbed interface showing recommended shot, alternatives, and technical details

Key technical decisions:
- Use in-memory storage for shot history
- Integrate Anthropic Claude API with vision capabilities on backend
- Use Canvas API for shot path visualization overlays
- Implement file upload via HTML5 File API (no Multer needed since we're handling base64)
- Follow the color scheme from the design reference (green primary, blue accent)

# useful_guidelines_from_blueprints

From javascript_anthropic blueprint:
- The newest Anthropic model is "claude-sonnet-4-20250514"
- Use Anthropic SDK with vision capabilities for image analysis
- For image analysis, send base64-encoded images with proper media_type
- Structure vision API calls with both text prompts and image content blocks
- Always use the DEFAULT_MODEL_STR constant for model selection

# directory_structure
```json
[
  {"path": "shared/schema.ts", "status": "overwritten"},
  {"path": "server/storage.ts", "status": "overwritten"},
  {"path": "server/routes.ts", "status": "overwritten"},
  {"path": "server/services/claude.ts", "status": "new"},
  {"path": "client/src/index.css", "status": "overwritten"},
  {"path": "client/src/pages/home.tsx", "status": "new"},
  {"path": "client/src/components/camera-capture.tsx", "status": "new"},
  {"path": "client/src/components/processing-screen.tsx", "status": "new"},
  {"path": "client/src/components/results-screen.tsx", "status": "new"},
  {"path": "client/src/components/shot-visualization.tsx", "status": "new"},
  {"path": "client/src/App.tsx", "status": "overwritten"},
  {"path": "tailwind.config.ts", "status": "overwritten"}
]
