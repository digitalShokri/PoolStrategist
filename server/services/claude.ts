import Anthropic from '@anthropic-ai/sdk';
import type { AnalysisResult } from '@shared/schema';

/*
The newest Anthropic model is "claude-sonnet-4-20250514", not "claude-3-7-sonnet-20250219", "claude-3-5-sonnet-20241022" nor "claude-3-sonnet-20240229". 
If the user doesn't specify a model, always prefer using "claude-sonnet-4-20250514" as it is the latest model.
*/

const DEFAULT_MODEL_STR = "claude-sonnet-4-20250514";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function analyzePoolTable(base64Image: string): Promise<AnalysisResult> {
  const startTime = Date.now();

  const systemPrompt = `You are an expert pool/billiards analyst AI. Analyze the pool table image and provide detailed shot recommendations.

Your response must be a valid JSON object with this exact structure:
{
  "balls": [{"number": int, "color": string, "x": float (0-1), "y": float (0-1), "type": "solid"|"stripe"|"cue"|"8ball"}],
  "cueBall": {"number": 0, "color": "white", "x": float, "y": float, "type": "cue"},
  "recommendedShot": {
    "targetBall": {same structure as balls},
    "targetPocket": string,
    "angle": float,
    "difficulty": "easy"|"medium"|"hard"|"very-hard",
    "successProbability": float (0-100),
    "power": float (0-100),
    "instructions": [string array],
    "cueBallEndPosition": {"x": float, "y": float},
    "path": {
      "cueToBall": {"x1": float, "y1": float, "x2": float, "y2": float},
      "ballToPocket": {"x1": float, "y1": float, "x2": float, "y2": float}
    }
  },
  "alternativeShots": [array of same structure as recommendedShot],
  "tableAnalysis": {
    "ballsRemaining": string,
    "tableType": string,
    "cueBallPosition": string,
    "blockingBalls": int,
    "tableCondition": string
  },
  "aiMetadata": {
    "ballDetectionConfidence": float (0-100),
    "pocketsDetected": int,
    "trajectoriesCalculated": int,
    "processingTime": 0
  }
}

Provide realistic shot analysis with accurate geometry and probabilities. Include 2-4 alternative shots.`;

  try {
    const response = await anthropic.messages.create({
      model: DEFAULT_MODEL_STR,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Analyze this pool table and provide shot recommendations in the JSON format specified.',
            },
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: base64Image,
              },
            },
          ],
        },
      ],
    });

    const textContent = response.content.find((c) => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text response from Claude');
    }

    // Extract JSON from response (handle potential markdown code blocks)
    let jsonText = textContent.text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.slice(7, -3).trim();
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.slice(3, -3).trim();
    }

    const result: AnalysisResult = JSON.parse(jsonText);
    
    // Add actual processing time
    result.aiMetadata.processingTime = (Date.now() - startTime) / 1000;

    return result;
  } catch (error) {
    console.error('Claude API error:', error);
    throw new Error(`Failed to analyze pool table: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
