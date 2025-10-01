import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzePoolTable } from "./services/claude";
import { insertShotAnalysisSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Analyze a pool table image
  app.post("/api/analyze", async (req, res) => {
    try {
      const { imageData } = req.body;

      if (!imageData || typeof imageData !== 'string') {
        return res.status(400).json({ 
          message: "Invalid request: imageData (base64 string) is required" 
        });
      }

      // Extract base64 data (remove data:image/... prefix if present)
      const base64Data = imageData.includes(',') 
        ? imageData.split(',')[1] 
        : imageData;

      // Call Claude Vision API
      const analysisResult = await analyzePoolTable(base64Data);

      // Validate and store the analysis
      const validationResult = insertShotAnalysisSchema.safeParse({
        imageData,
        analysisResult,
      });

      if (!validationResult.success) {
        return res.status(400).json({ 
          message: fromZodError(validationResult.error).toString() 
        });
      }

      const shotAnalysis = await storage.createShotAnalysis(validationResult.data);

      res.json(shotAnalysis);
    } catch (error) {
      console.error('Analysis error:', error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to analyze image" 
      });
    }
  });

  // Get analysis history
  app.get("/api/analyses", async (_req, res) => {
    try {
      const analyses = await storage.getAllShotAnalyses();
      res.json(analyses);
    } catch (error) {
      res.status(500).json({ 
        message: "Failed to retrieve analysis history" 
      });
    }
  });

  // Get specific analysis
  app.get("/api/analyses/:id", async (req, res) => {
    try {
      const analysis = await storage.getShotAnalysis(req.params.id);
      if (!analysis) {
        return res.status(404).json({ message: "Analysis not found" });
      }
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ 
        message: "Failed to retrieve analysis" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
