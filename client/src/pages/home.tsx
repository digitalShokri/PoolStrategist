import { useState } from "react";
import CameraCapture from "@/components/camera-capture";
import ProcessingScreen from "@/components/processing-screen";
import ResultsScreen from "@/components/results-screen";
import type { ShotAnalysis } from "@shared/schema";
import { Settings } from "lucide-react";

type Screen = "camera" | "processing" | "results";

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("camera");
  const [currentAnalysis, setCurrentAnalysis] = useState<ShotAnalysis | null>(null);
  const [capturedImage, setCapturedImage] = useState<string>("");

  const handlePhotoCapture = (imageData: string) => {
    setCapturedImage(imageData);
    setCurrentScreen("processing");
  };

  const handleAnalysisComplete = (analysis: ShotAnalysis) => {
    setCurrentAnalysis(analysis);
    setCurrentScreen("results");
  };

  const handleRetake = () => {
    setCurrentScreen("camera");
    setCurrentAnalysis(null);
    setCapturedImage("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="safe-area-top bg-card border-b border-border sticky top-0 z-50">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-secondary" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="12" r="8" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Pool Shot Advisor</h1>
              <p className="text-xs text-muted-foreground">AI-Powered Shot Analysis</p>
            </div>
          </div>
          <button 
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
            data-testid="button-settings"
          >
            <Settings className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {currentScreen === "camera" && (
          <CameraCapture onCapture={handlePhotoCapture} />
        )}
        
        {currentScreen === "processing" && (
          <ProcessingScreen 
            imageData={capturedImage}
            onAnalysisComplete={handleAnalysisComplete}
          />
        )}
        
        {currentScreen === "results" && currentAnalysis && (
          <ResultsScreen 
            analysis={currentAnalysis}
            capturedImage={capturedImage}
            onRetake={handleRetake}
          />
        )}
      </main>
    </div>
  );
}
