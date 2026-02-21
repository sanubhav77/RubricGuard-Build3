
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { RubricCriterion } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = "gemini-3-flash-preview";

export const validateExplanation = async (
  submissionText: string,
  criterion: RubricCriterion,
  score: number,
  explanation: string,
  highlightedText: string | null
): Promise<any> => {
  if (!API_KEY) {
    // Mock response for development if API key is not available
    return new Promise(resolve => setTimeout(() => {
        const statuses = ['Supported', 'Partially Supported', 'Not Supported'];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        resolve({
            validationStatus: randomStatus,
            ai_feedback: {
                reasoning: "This is a mock response because the API key is not configured. The justification's alignment with the submission text is plausible but lacks specific direct quotes.",
                referencedExcerpt: submissionText.substring(20, 120) + "...",
                suggestedRefinement: "For a stronger justification, consider quoting a specific phrase that exemplifies your point. For instance: 'The student writes, \"...totalitarian, suppressing individual freedom...\", which supports the score given for critical analysis.'"
            }
        });
    }, 1000));
  }

  const prompt = `
    You are RubricGuard AI, an expert assistant for a university professor. Your task is to validate the professor's grading justification in real-time.

    You will be given the following information:
    1.  **Full Submission Text:** The student's complete essay.
    2.  **Rubric Criterion:** The specific grading standard being applied.
    3.  **Score Given:** The numeric score the professor assigned for this criterion (out of ${criterion.max_points}).
    4.  **Professor's Explanation:** The justification written by the professor for the score.
    5.  **Highlighted Excerpt (Optional):** A piece of text the professor highlighted as evidence.

    Your analysis must be grounded *only* in the provided submission text. Do not invent information.

    **Analysis Steps:**
    1.  **Claim vs. Evidence:** Does the professor's explanation accurately reflect the content of the submission text and the highlighted excerpt (if provided)?
    2.  **Score vs. Rubric:** Is the score given consistent with the rubric's definition and the quality of evidence in the submission? For example, a high score for "Excellent" work requires strong evidence.
    3.  **Synthesis:** Based on the above, determine the validation status.

    **Return a JSON object with the following structure and nothing else:**
    - "validationStatus": One of "Supported", "Partially Supported", or "Not Supported".
    - "ai_feedback": An object containing:
        - "reasoning": A concise, professional explanation for your validation status.
        - "referencedExcerpt": The *single most relevant quote* from the submission text that supports your reasoning.
        - "suggestedRefinement": A constructive suggestion to improve the professor's explanation, making it more specific or better tied to the text.

    ---

    **INPUT DATA:**

    **Submission Text:**
    \`\`\`
    ${submissionText}
    \`\`\`

    **Rubric Criterion: "${criterion.name}"**
    *Description:* ${criterion.description}
    *Max Points:* ${criterion.max_points}

    **Score Given:** ${score}/${criterion.max_points}
    
    **Professor's Explanation:**
    "${explanation}"

    ${highlightedText ? `**Professor's Highlighted Excerpt:**\n"${highlightedText}"` : ''}
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            validationStatus: { type: Type.STRING },
            ai_feedback: {
              type: Type.OBJECT,
              properties: {
                reasoning: { type: Type.STRING },
                referencedExcerpt: { type: Type.STRING },
                suggestedRefinement: { type: Type.STRING },
              },
            },
          },
        },
      },
    });

    const jsonText = response.text.trim();
    const parsedResponse = JSON.parse(jsonText);
    return parsedResponse;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return {
        validationStatus: "Error",
        ai_feedback: {
            reasoning: "An error occurred while communicating with the AI. Please check your connection and API key.",
            referencedExcerpt: "N/A",
            suggestedRefinement: "N/A"
        }
    };
  }
};
