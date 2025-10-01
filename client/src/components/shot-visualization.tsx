import type { ShotRecommendation, BallPosition } from "@shared/schema";

interface ShotVisualizationProps {
  shot: ShotRecommendation;
  cueBall: BallPosition;
}

export default function ShotVisualization({ shot, cueBall }: ShotVisualizationProps) {
  // Convert normalized coordinates (0-1) to SVG viewBox coordinates (0-800)
  const toSvgCoords = (x: number, y: number) => ({
    x: x * 800,
    y: y * 800
  });

  const cuePos = toSvgCoords(cueBall.x, cueBall.y);
  const targetPos = toSvgCoords(shot.targetBall.x, shot.targetBall.y);
  
  // Calculate pocket position based on shot path endpoint
  const pocketPos = toSvgCoords(
    shot.path.ballToPocket.x2,
    shot.path.ballToPocket.y2
  );

  return (
    <svg 
      className="absolute inset-0 w-full h-full pointer-events-none z-10" 
      viewBox="0 0 800 800" 
      preserveAspectRatio="none"
      data-testid="svg-shot-visualization"
    >
      {/* Cue ball to target ball path */}
      <path 
        className="path-line" 
        d={`M ${cuePos.x} ${cuePos.y} L ${targetPos.x} ${targetPos.y}`}
        stroke="hsl(217 91% 60%)"
        strokeWidth="3"
        strokeDasharray="8,4"
        fill="none"
        style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }}
      />
      
      {/* Target ball to pocket path */}
      <path 
        className="path-line" 
        d={`M ${targetPos.x} ${targetPos.y} L ${pocketPos.x} ${pocketPos.y}`}
        stroke="hsl(217 91% 60%)"
        strokeWidth="3"
        strokeDasharray="8,4"
        fill="none"
        style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }}
      />
      
      {/* Cue Ball Indicator */}
      <circle 
        cx={cuePos.x} 
        cy={cuePos.y} 
        r="20" 
        fill="white" 
        stroke="hsl(217 91% 60%)" 
        strokeWidth="3"
      />
      <text 
        x={cuePos.x} 
        y={cuePos.y + 5} 
        textAnchor="middle" 
        fill="hsl(222 47% 11%)" 
        fontSize="14" 
        fontWeight="bold"
      >
        C
      </text>
      
      {/* Target Ball Indicator */}
      <circle 
        cx={targetPos.x} 
        cy={targetPos.y} 
        r="20" 
        fill={shot.targetBall.color}
        stroke="white" 
        strokeWidth="3"
      />
      <text 
        x={targetPos.x} 
        y={targetPos.y + 5} 
        textAnchor="middle" 
        fill="white" 
        fontSize="14" 
        fontWeight="bold"
      >
        {shot.targetBall.number}
      </text>
      
      {/* Pocket Target */}
      <circle 
        cx={pocketPos.x} 
        cy={pocketPos.y} 
        r="25" 
        fill="none" 
        stroke="hsl(0 84% 60%)" 
        strokeWidth="3" 
        strokeDasharray="4,4"
      />
      <circle 
        cx={pocketPos.x} 
        cy={pocketPos.y} 
        r="15" 
        fill="hsl(0 84% 60%)" 
        opacity="0.3"
      />
    </svg>
  );
}
