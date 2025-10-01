import { type ShotAnalysis, type InsertShotAnalysis } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createShotAnalysis(analysis: InsertShotAnalysis): Promise<ShotAnalysis>;
  getShotAnalysis(id: string): Promise<ShotAnalysis | undefined>;
  getAllShotAnalyses(): Promise<ShotAnalysis[]>;
}

export class MemStorage implements IStorage {
  private shotAnalyses: Map<string, ShotAnalysis>;

  constructor() {
    this.shotAnalyses = new Map();
  }

  async createShotAnalysis(insertAnalysis: InsertShotAnalysis): Promise<ShotAnalysis> {
    const id = randomUUID();
    const analysis: ShotAnalysis = {
      ...insertAnalysis,
      id,
      createdAt: new Date(),
    };
    this.shotAnalyses.set(id, analysis);
    return analysis;
  }

  async getShotAnalysis(id: string): Promise<ShotAnalysis | undefined> {
    return this.shotAnalyses.get(id);
  }

  async getAllShotAnalyses(): Promise<ShotAnalysis[]> {
    return Array.from(this.shotAnalyses.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }
}

export const storage = new MemStorage();
