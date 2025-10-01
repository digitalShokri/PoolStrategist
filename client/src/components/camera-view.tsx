import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Image as ImageIcon, History, Zap, Grid3x3, SwitchCamera } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CameraViewProps {
  onCapture: (imageData: string) => void;
}

export default function CameraView({ onCapture }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [hasCamera, setHasCamera] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const { toast } = useToast();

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
      
      setStream(mediaStream);
      setHasCamera(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      setHasCamera(false);
      toast({
        title: "Camera Access Required",
        description: "Please allow camera access or upload an image instead.",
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
    
    canvas.toBlob((blob) => {
      if (!blob) return;
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        onCapture(base64);
      };
      reader.readAsDataURL(blob);
    }, "image/jpeg", 0.95);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      onCapture(base64);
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
        {hasCamera ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
            data-testid="video-camera-feed"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center text-white p-8">
              <Camera className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg mb-2">Camera not available</p>
              <p className="text-sm opacity-75">Please upload an image instead</p>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
        
        {/* Grid Overlay */}
        {showGrid && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '50px 50px'
            }}
            data-testid="overlay-grid"
          />
        )}

        {/* Camera Controls */}
        <div className="absolute top-4 left-4 right-4 flex items-start justify-between z-10">
          <Button
            size="icon"
            className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm hover:bg-black/60"
            onClick={() => toast({ title: "Flash", description: "Flash control not implemented" })}
            data-testid="button-flash"
          >
            <Zap className="h-5 w-5 text-white" />
          </Button>
          <div className="flex gap-2">
            <Button
              size="icon"
              className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm hover:bg-black/60"
              onClick={() => setShowGrid(!showGrid)}
              data-testid="button-toggle-grid"
            >
              <Grid3x3 className="h-5 w-5 text-white" />
            </Button>
            {hasCamera && (
              <Button
                size="icon"
                className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm hover:bg-black/60"
                onClick={switchCamera}
                data-testid="button-switch-camera"
              >
                <SwitchCamera className="h-5 w-5 text-white" />
              </Button>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="absolute bottom-32 left-4 right-4 z-10">
          <div className="bg-black/60 backdrop-blur-md rounded-xl p-4 text-white">
            <div className="flex items-center gap-3">
              <Camera className="h-6 w-6" />
              <div className="flex-1">
                <p className="font-semibold">Position your camera</p>
                <p className="text-sm text-white/80">Frame the entire pool table from above</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="safe-area-bottom bg-card border-t border-border p-6">
        <div className="flex items-center justify-center gap-8">
          <Button
            size="icon"
            variant="ghost"
            className="w-12 h-12 rounded-full bg-muted"
            onClick={() => fileInputRef.current?.click()}
            data-testid="button-open-gallery"
          >
            <ImageIcon className="h-6 w-6 text-muted-foreground" />
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />

          <Button
            size="icon"
            className="w-[72px] h-[72px] rounded-full bg-white border-4 border-primary shadow-lg hover:bg-white/90"
            onClick={capturePhoto}
            disabled={!hasCamera}
            data-testid="button-capture-photo"
          >
            <div className="w-14 h-14 rounded-full bg-primary" />
          </Button>

          <Button
            size="icon"
            variant="ghost"
            className="w-12 h-12 rounded-full bg-muted"
            onClick={() => toast({ title: "History", description: "History feature coming soon" })}
            data-testid="button-view-history"
          >
            <History className="h-6 w-6 text-muted-foreground" />
          </Button>
        </div>
      </div>
    </div>
  );
}
