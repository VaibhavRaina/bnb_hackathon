import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const OPENAI_MODEL = process.env.OPENAI_MODEL;

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is required');
}

export const analyzeError = async ({ error, revertReason, from, to, data, chainId }) => {
  try {
    const systemPrompt = `You are an expert blockchain transaction debugger specializing in EVM-based chains, particularly BNB Chain.
Your task is to analyze failed transactions and provide:
1. A clear explanation in plain English (2-3 sentences)
2. Specific actionable suggestions to fix the issue
3. If possible, the corrected transaction parameters
4. A confidence score (0-100) for your analysis

Common error patterns:
- "insufficient allowance" or "TransferHelper: TRANSFER_FROM_FAILED" means token approval needed
- "execution reverted" with no reason often means contract logic failed
- "insufficient funds" means not enough native token for gas or transfer
- "nonce too low" means transaction already processed or wallet state issue
- "gas required exceeds allowance" means gas limit too low

Respond in JSON format:
{
  "explanation": "string",
  "suggestion": "string",
  "fixedTransaction": { "data": "string", "additionalSteps": [] } or null,
  "confidence": number
}`;

    const userPrompt = `Analyze this failed transaction:

Chain ID: ${chainId}
From: ${from}
To: ${to}
Data: ${data.substring(0, 100)}...
Error: ${error}
${revertReason ? `Revert Reason: ${revertReason}` : ''}

Provide analysis in JSON format.`;

    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    });

    const analysis = JSON.parse(completion.choices[0].message.content);

    return {
      explanation: analysis.explanation || 'Unable to determine cause',
      suggestion: analysis.suggestion || 'Review transaction parameters',
      fixedTransaction: analysis.fixedTransaction || null,
      confidence: analysis.confidence || 50
    };
  } catch (error) {
    console.error('AI Analysis Error:', error);
    
    return {
      explanation: 'AI analysis failed. Please review the error message manually.',
      suggestion: 'Check contract documentation and verify all parameters.',
      fixedTransaction: null,
      confidence: 0
    };
  }
};
