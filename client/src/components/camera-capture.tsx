import { useRef, useState, useEffect } from "react";
import { Camera, Image, History, Zap, Grid3x3, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface CameraCaptureProps {
  onCapture: (imageData: string) => void;
}

export default function CameraCapture({ onCapture }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [showGrid, setShowGrid] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
    } catch (error) {
      console.error("Camera error:", error);
      toast({
        title: "Camera Access Error",
        description: "Unable to access camera. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    const imageData = canvas.toDataURL("image/jpeg", 0.9);
    
    onCapture(imageData);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = e.target?.result as string;
      onCapture(imageData);
    };
    reader.readAsDataURL(file);
  };

  const switchCamera = () => {
    setFacingMode(prev => prev === "user" ? "environment" : "user");
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Camera Viewport */}
      <div className="relative flex-1 bg-gray-900">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          data-testid="video-camera"
        />
        
        <canvas ref={canvasRef} className="hidden" />

        {/* Grid Overlay */}
        {showGrid && (
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
              backgroundSize: "50px 50px"
            }}
          />
        )}

        {/* Camera Controls Overlay */}
        <div className="absolute top-4 left-4 right-4 flex items-start justify-between z-10">
          <button 
            className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-colors"
            onClick={() => toast({ title: "Flash", description: "Flash control not available" })}
            data-testid="button-flash"
          >
            <Zap className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            <button 
              className={`w-10 h-10 rounded-full backdrop-blur-sm flex items-center justify-center text-white transition-colors ${
                showGrid ? "bg-primary" : "bg-black/50 hover:bg-black/60"
              }`}
              onClick={() => setShowGrid(!showGrid)}
              data-testid="button-grid"
            >
              <Grid3x3 className="w-5 h-5" />
            </button>
            <button 
              className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-colors"
              onClick={switchCamera}
              data-testid="button-switch-camera"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Instructions */}
        <div className="absolute bottom-32 left-4 right-4 z-10">
          <div className="bg-black/60 backdrop-blur-md rounded-xl p-4 text-white">
            <div className="flex items-center gap-3">
              <Camera className="w-6 h-6 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-semibold">Position your camera</p>
                <p className="text-sm text-white/80">Frame the entire pool table from above</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Camera Action Bar */}
      <div className="safe-area-bottom bg-card border-t border-border p-6">
        <div className="flex items-center justify-center gap-8">
          <button 
            className="w-12 h-12 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
            onClick={() => fileInputRef.current?.click()}
            data-testid="button-gallery"
          >
            <Image className="w-6 h-6 text-muted-foreground" />
          </button>
          
          <button 
            className="capture-button"
            onClick={capturePhoto}
            data-testid="button-capture"
          >
            <div className="capture-button-inner"></div>
          </button>
          
          <button 
            className="w-12 h-12 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
            onClick={() => setLocation("/history")}
            data-testid="button-history"
          >
            <History className="w-6 h-6 text-muted-foreground" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
          data-testid="input-file"
        />
      </div>
    </div>
  );
}
