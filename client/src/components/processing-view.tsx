import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface ProcessingViewProps {
  imageData: string;
  onComplete: (analysisId: string) => void;
  onProgressUpdate: (progress: number) => void;
}

export default function ProcessingView({
  imageData,
  onComplete,
  onProgressUpdate,
}: ProcessingViewProps) {
  
  const analysisMutation = useMutation({
    mutationFn: async (base64Image: string) => {
      // Convert base64 to blob
      const byteCharacters = atob(base64Image);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/jpeg' });

      const formData = new FormData();
      formData.append('image', blob, 'table.jpg');

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || 'Failed to analyze image');
      }

      return await res.json();
    },
    onSuccess: (data) => {
      onComplete(data.id);
    },
  });

  useEffect(() => {
    // Simulate progress animation
    const progressInterval = setInterval(() => {
      onProgressUpdate((prev) => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    // Start analysis
    analysisMutation.mutate(imageData);

    return () => clearInterval(progressInterval);
  }, [imageData]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-background">
      <div className="w-10 h-10 border-3 border-muted border-t-primary rounded-full animate-spin mb-6" data-testid="spinner-loading" />
      <h2 className="text-xl font-bold text-foreground mb-2" data-testid="text-processing-title">
        {analysisMutation.isPending ? "Analyzing Table..." : analysisMutation.isError ? "Analysis Failed" : "Processing..."}
      </h2>
      <p className="text-muted-foreground text-center max-w-sm" data-testid="text-processing-description">
        {analysisMutation.isPending
          ? "AI is examining ball positions and calculating optimal shot strategies"
          : analysisMutation.isError
          ? `Error: ${analysisMutation.error?.message || 'Unknown error occurred'}`
          : "Please wait..."}
      </p>
      {analysisMutation.isPending && (
        <div className="mt-8 w-full max-w-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Analysis Progress</span>
            <span className="text-sm font-semibold text-primary" data-testid="text-progress-percentage">
              {Math.round(Math.min(95, analysisMutation.isPending ? 50 : 100))}%
            </span>
          </div>
          <div className="confidence-bar">
            <div 
              className="confidence-fill" 
              style={{ width: `${Math.min(95, analysisMutation.isPending ? 50 : 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
