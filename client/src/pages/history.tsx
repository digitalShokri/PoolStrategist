import { useQuery } from "@tanstack/react-query";
import type { ShotAnalysis } from "@shared/schema";
import { ArrowLeft, Calendar, Target } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function History() {
  const { data: analyses, isLoading } = useQuery<ShotAnalysis[]>({
    queryKey: ["/api/analyses"],
  });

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
    <div className="min-h-screen flex flex-col bg-background">
      <header className="safe-area-top bg-card border-b border-border sticky top-0 z-50">
        <div className="px-4 py-3 flex items-center gap-3">
          <Link href="/">
            <button 
              className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
          </Link>
          <div>
            <h1 className="text-lg font-bold text-foreground">Shot History</h1>
            <p className="text-xs text-muted-foreground">Review previous analyses</p>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="spinner" data-testid="spinner-loading"></div>
          </div>
        ) : !analyses || analyses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Target className="w-16 h-16 text-muted-foreground opacity-50 mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">No History Yet</h2>
            <p className="text-muted-foreground max-w-sm">
              Analyze your first pool table to start building your shot history
            </p>
            <Link href="/">
              <button className="mt-6 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors">
                Take First Photo
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {analyses.map((analysis) => (
              <Link key={analysis.id} href={`/history/${analysis.id}`}>
                <div 
                  className="shot-card bg-card rounded-xl shadow-sm border border-border p-4 hover:border-primary transition-all"
                  data-testid={`card-history-${analysis.id}`}
                >
                  <div className="flex gap-4">
                    <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-gray-900 flex-shrink-0">
                      <img 
                        src={analysis.imageData} 
                        alt="Pool table"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-foreground truncate">
                            {analysis.analysisResult.recommendedShot.targetPocket} Shot
                          </h3>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                            <Calendar className="w-3 h-3" />
                            <span>{format(new Date(analysis.createdAt), "MMM d, h:mm a")}</span>
                          </div>
                        </div>
                        <div className={`difficulty-badge ${getDifficultyColor(analysis.analysisResult.recommendedShot.difficulty)}`}>
                          <span className="text-xs">{getDifficultyLabel(analysis.analysisResult.recommendedShot.difficulty)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Ball: </span>
                          <span className="font-medium text-foreground">
                            {analysis.analysisResult.recommendedShot.targetBall.number}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Success: </span>
                          <span className="font-medium text-primary">
                            {Math.round(analysis.analysisResult.recommendedShot.successProbability)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
