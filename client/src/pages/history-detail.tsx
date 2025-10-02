import { useQuery } from "@tanstack/react-query";
import type { ShotAnalysis } from "@shared/schema";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "wouter";
import ResultsScreen from "@/components/results-screen";

export default function HistoryDetail() {
  const params = useParams();
  const id = params.id;

  const { data: analysis, isLoading } = useQuery<ShotAnalysis>({
    queryKey: ["/api/analyses", id],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="spinner" data-testid="spinner-loading"></div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <h2 className="text-xl font-bold text-foreground mb-4">Analysis Not Found</h2>
        <Link href="/history">
          <button className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold">
            Back to History
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="safe-area-top bg-card border-b border-border sticky top-0 z-50">
        <div className="px-4 py-3 flex items-center gap-3">
          <Link href="/history">
            <button 
              className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
          </Link>
          <div>
            <h1 className="text-lg font-bold text-foreground">Shot Analysis</h1>
            <p className="text-xs text-muted-foreground">Historical Record</p>
          </div>
        </div>
      </header>

      <ResultsScreen 
        analysis={analysis}
        capturedImage={analysis.imageData}
        onRetake={() => window.location.href = '/'}
      />
    </div>
  );
}
