import { type ShotAnalysis, type InsertShotAnalysis, shotAnalyses } from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { eq, desc } from "drizzle-orm";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

export interface IStorage {
  createShotAnalysis(analysis: InsertShotAnalysis): Promise<ShotAnalysis>;
  getShotAnalysis(id: string): Promise<ShotAnalysis | undefined>;
  getAllShotAnalyses(): Promise<ShotAnalysis[]>;
}

export class DbStorage implements IStorage {
  private db;

  constructor() {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    this.db = drizzle(pool);
  }

  async createShotAnalysis(insertAnalysis: InsertShotAnalysis): Promise<ShotAnalysis> {
    const id = randomUUID();
    const [analysis] = await this.db
      .insert(shotAnalyses)
      .values({
        ...insertAnalysis,
        id,
      })
      .returning();
    return analysis;
  }

  async getShotAnalysis(id: string): Promise<ShotAnalysis | undefined> {
    const [analysis] = await this.db
      .select()
      .from(shotAnalyses)
      .where(eq(shotAnalyses.id, id));
    return analysis;
  }

  async getAllShotAnalyses(): Promise<ShotAnalysis[]> {
    const analyses = await this.db
      .select()
      .from(shotAnalyses)
      .orderBy(desc(shotAnalyses.createdAt));
    return analyses;
  }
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

export const storage = new DbStorage();
