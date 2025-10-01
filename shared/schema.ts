import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const shotAnalyses = pgTable("shot_analyses", {
  id: varchar("id").primaryKey(),
  imageData: text("image_data").notNull(),
  analysisResult: jsonb("analysis_result").notNull().$type<AnalysisResult>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertShotAnalysisSchema = createInsertSchema(shotAnalyses).omit({
  id: true,
  createdAt: true,
});

export type InsertShotAnalysis = z.infer<typeof insertShotAnalysisSchema>;
export type ShotAnalysis = typeof shotAnalyses.$inferSelect;

// Types for shot analysis results
export interface BallPosition {
  number: number;
  color: string;
  x: number;
  y: number;
  type: 'solid' | 'stripe' | 'cue' | '8ball';
}

export interface ShotRecommendation {
  targetBall: BallPosition;
  targetPocket: string;
  angle: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'very-hard';
  successProbability: number;
  power: number;
  instructions: string[];
  cueBallEndPosition: { x: number; y: number };
  path: {
    cueToBall: { x1: number; y1: number; x2: number; y2: number };
    ballToPocket: { x1: number; y1: number; x2: number; y2: number };
  };
}

export interface AnalysisResult {
  balls: BallPosition[];
  cueBall: BallPosition;
  recommendedShot: ShotRecommendation;
  alternativeShots: ShotRecommendation[];
  tableAnalysis: {
    ballsRemaining: string;
    tableType: string;
    cueBallPosition: string;
    blockingBalls: number;
    tableCondition: string;
  };
  aiMetadata: {
    ballDetectionConfidence: number;
    pocketsDetected: number;
    trajectoriesCalculated: number;
    processingTime: number;
  };
}
