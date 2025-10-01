import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { ShotAnalysis } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface ProcessingScreenProps {
  imageData: string;
  onAnalysisComplete: (analysis: ShotAnalysis) => void;
}

export default function ProcessingScreen({ imageData, onAnalysisComplete }: ProcessingScreenProps) {
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/analyze", { imageData });
      return await res.json() as ShotAnalysis;
    },
    onSuccess: (data) => {
      onAnalysisComplete(data);
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze image",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    analyzeMutation.mutate();
    
    // Simulate progress for better UX
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return prev;
        return prev + Math.random() * 15;
      });
    }, 200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-background">
      <div className="spinner mb-6" data-testid="spinner-loading"></div>
      <h2 className="text-xl font-bold text-foreground mb-2">Analyzing Table...</h2>
      <p className="text-muted-foreground text-center max-w-sm">
        AI is examining ball positions and calculating optimal shot strategies
      </p>
      <div className="mt-8 w-full max-w-md">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Analysis Progress</span>
          <span className="text-sm font-semibold text-primary" data-testid="text-progress">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="confidence-bar">
          <div 
            className="confidence-fill" 
            style={{ width: `${progress}%` }}
            data-testid="progress-bar"
          ></div>
        </div>
      </div>
    </div>
  );
}
