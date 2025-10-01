import { useState } from "react";
import type { ShotAnalysis } from "@shared/schema";
import ShotVisualization from "./shot-visualization";
import { Camera, Share2, ZoomIn, Star, CheckCircle, Target } from "lucide-react";

interface ResultsScreenProps {
  analysis: ShotAnalysis;
  capturedImage: string;
  onRetake: () => void;
}

type Tab = "recommended" | "alternatives" | "details";

export default function ResultsScreen({ analysis, capturedImage, onRetake }: ResultsScreenProps) {
  const [activeTab, setActiveTab] = useState<Tab>("recommended");
  const { recommendedShot, alternativeShots, tableAnalysis, aiMetadata } = analysis.analysisResult;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-accent/10 text-accent";
      case "medium": return "bg-primary/10 text-primary";
      case "hard": return "bg-destructive/10 text-destructive";
      case "very-hard": return "bg-destructive/10 text-destructive";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    return difficulty.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Shot Visualization */}
      <div className="relative bg-gray-900" style={{ height: "50vh" }}>
        <img 
          src={capturedImage} 
          alt="Captured pool table" 
          className="w-full h-full object-cover"
          data-testid="img-captured"
        />
        
        <ShotVisualization 
          shot={recommendedShot}
          cueBall={analysis.analysisResult.cueBall}
        />

        {/* Image Actions */}
        <div className="absolute top-4 right-4 flex gap-2 z-10">
          <button 
            className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors"
            data-testid="button-zoom"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
          <button 
            className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors"
            data-testid="button-share"
          >
            <Share2 className="w-5 h-5" />
          </button>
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
              data-testid="tab-recommended"
            >
              Recommended
            </button>
            <button 
              className={`tab-button flex-1 ${activeTab === "alternatives" ? "active" : ""}`}
              onClick={() => setActiveTab("alternatives")}
              data-testid="tab-alternatives"
            >
              Alternatives
            </button>
            <button 
              className={`tab-button flex-1 ${activeTab === "details" ? "active" : ""}`}
              onClick={() => setActiveTab("details")}
              data-testid="tab-details"
            >
              Details
            </button>
          </div>
        </div>

        {/* Tab Content: Recommended Shot */}
        {activeTab === "recommended" && (
          <div className="p-4">
            <div className="bg-card rounded-xl shadow-sm border border-border p-5 mb-4">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-foreground mb-1" data-testid="text-shot-name">
                    {recommendedShot.targetPocket} Shot
                  </h3>
                  <p className="text-sm text-muted-foreground">Best probability for this situation</p>
                </div>
                <div className={`difficulty-badge ${getDifficultyColor(recommendedShot.difficulty)}`}>
                  <Star className="w-3 h-3" />
                  <span>{getDifficultyLabel(recommendedShot.difficulty)}</span>
                </div>
              </div>

              {/* Shot Details */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Target Ball</span>
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: recommendedShot.targetBall.color }}
                    ></div>
                    <span className="font-semibold text-foreground" data-testid="text-target-ball">
                      {recommendedShot.targetBall.number} Ball ({recommendedShot.targetBall.color})
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Target Pocket</span>
                  <span className="font-semibold text-foreground" data-testid="text-target-pocket">
                    {recommendedShot.targetPocket}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Shot Angle</span>
                  <span className="font-semibold text-foreground" data-testid="text-shot-angle">
                    {Math.round(recommendedShot.angle)}° Cut Shot
                  </span>
                </div>
              </div>

              {/* Success Probability */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">Success Probability</span>
                  <span className="text-lg font-bold text-primary" data-testid="text-success-rate">
                    {Math.round(recommendedShot.successProbability)}%
                  </span>
                </div>
                <div className="confidence-bar">
                  <div 
                    className="confidence-fill" 
                    style={{ width: `${recommendedShot.successProbability}%` }}
                  ></div>
                </div>
              </div>

              {/* Shot Instructions */}
              <div className="bg-muted rounded-lg p-4">
                <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  Shot Technique
                </h4>
                <ul className="space-y-2 text-sm text-foreground">
                  {recommendedShot.instructions.map((instruction, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span data-testid={`instruction-${idx}`}>{instruction}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-card rounded-xl shadow-sm border border-border p-4 text-center">
                <div className="text-2xl font-bold text-primary mb-1" data-testid="stat-angle">
                  {Math.round(recommendedShot.angle)}°
                </div>
                <div className="text-xs text-muted-foreground">Cut Angle</div>
              </div>
              <div className="bg-card rounded-xl shadow-sm border border-border p-4 text-center">
                <div className="text-2xl font-bold text-accent mb-1" data-testid="stat-power">
                  {Math.round(recommendedShot.power)}%
                </div>
                <div className="text-xs text-muted-foreground">Power</div>
              </div>
              <div className="bg-card rounded-xl shadow-sm border border-border p-4 text-center">
                <div className="text-2xl font-bold text-foreground mb-1" data-testid="stat-distance">
                  2.4m
                </div>
                <div className="text-xs text-muted-foreground">Distance</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button 
                className="py-3 px-4 bg-primary text-primary-foreground rounded-xl font-semibold shadow-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
                data-testid="button-use-shot"
              >
                <CheckCircle className="w-5 h-5" />
                Use This Shot
              </button>
              <button 
                className="py-3 px-4 bg-muted text-foreground rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-muted/80 transition-colors"
                onClick={onRetake}
                data-testid="button-retake"
              >
                <Camera className="w-5 h-5" />
                Retake Photo
              </button>
            </div>
          </div>
        )}

        {/* Tab Content: Alternative Shots */}
        {activeTab === "alternatives" && (
          <div className="p-4">
            {alternativeShots.map((shot, idx) => (
              <div 
                key={idx} 
                className="shot-card bg-card rounded-xl shadow-sm border border-border p-4 mb-3"
                data-testid={`card-alternative-${idx}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground mb-1">
                      {shot.targetPocket} Shot
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      {shot.targetBall.number} Ball to {shot.targetPocket}
                    </p>
                  </div>
                  <div className={`difficulty-badge ${getDifficultyColor(shot.difficulty)}`}>
                    <Star className="w-3 h-3" />
                    <span>{getDifficultyLabel(shot.difficulty)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: shot.targetBall.color }}
                    >
                      {shot.targetBall.number}
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Success Rate</div>
                      <div className="font-semibold text-foreground">
                        {Math.round(shot.successProbability)}%
                      </div>
                    </div>
                  </div>
                  <button 
                    className="px-4 py-2 bg-muted text-foreground rounded-lg text-sm font-medium hover:bg-muted/80 transition-colors"
                    data-testid={`button-view-alternative-${idx}`}
                  >
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab Content: Technical Details */}
        {activeTab === "details" && (
          <div className="p-4">
            <div className="bg-card rounded-xl shadow-sm border border-border p-5 mb-4">
              <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                Table Analysis
              </h4>

              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-border">
                  <span className="text-sm text-muted-foreground">Balls Remaining</span>
                  <span className="font-semibold text-foreground" data-testid="text-balls-remaining">
                    {tableAnalysis.ballsRemaining}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-border">
                  <span className="text-sm text-muted-foreground">Table Type</span>
                  <span className="font-semibold text-foreground" data-testid="text-table-type">
                    {tableAnalysis.tableType}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-border">
                  <span className="text-sm text-muted-foreground">Cue Ball Position</span>
                  <span className="font-semibold text-foreground" data-testid="text-cue-position">
                    {tableAnalysis.cueBallPosition}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-border">
                  <span className="text-sm text-muted-foreground">Blocking Balls</span>
                  <span className="font-semibold text-foreground" data-testid="text-blocking-balls">
                    {tableAnalysis.blockingBalls} obstruction{tableAnalysis.blockingBalls !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-muted-foreground">Table Condition</span>
                  <span className="font-semibold text-foreground flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-primary" />
                    {tableAnalysis.tableCondition}
                  </span>
                </div>
              </div>
            </div>

            {/* AI Analysis Info */}
            <div className="bg-card rounded-xl shadow-sm border border-border p-5 mb-4">
              <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                AI Analysis Details
              </h4>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium text-foreground">Ball Detection</div>
                    <div className="text-muted-foreground">
                      {analysis.analysisResult.balls.length} balls identified with {Math.round(aiMetadata.ballDetectionConfidence)}% confidence
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium text-foreground">Pocket Recognition</div>
                    <div className="text-muted-foreground">
                      {aiMetadata.pocketsDetected} pockets mapped accurately
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium text-foreground">Physics Simulation</div>
                    <div className="text-muted-foreground">
                      Calculated {aiMetadata.trajectoriesCalculated} possible shot trajectories
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium text-foreground">Strategy Evaluation</div>
                    <div className="text-muted-foreground">
                      Considered positioning and run-out potential
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Processing Time */}
            <div className="bg-muted rounded-xl p-4 text-center">
              <div className="text-xs text-muted-foreground mb-1">Analysis completed in</div>
              <div className="text-lg font-bold text-foreground" data-testid="text-processing-time">
                {aiMetadata.processingTime.toFixed(1)} seconds
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
