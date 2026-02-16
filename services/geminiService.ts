
import { GoogleGenAI } from "@google/genai";

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const generateHardcoreShield = async (
  base64Image: string, 
  mimeType: string,
  styleNotes: string = ""
): Promise<string | null> => {
  const maxRetries = 3;
  let attempt = 0;

  const executeRequest = async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1],
              mimeType: mimeType,
            },
          },
          {
            text: `
              ACT AS: A master 3D artist and industrial designer.
              
              TASK: Transform this 2D shield sketch into a hyper-realistic 3D render.
              
              STYLE: 
              - Dark Hardcore/Metal aesthetic.
              - Material: Heavy blackened steel, brushed industrial chrome, and carbon fiber.
              - Textures: Spectacular, clean (prolijas), and high-detail. Add realistic metallic sheen and depth.
              - Lighting: High-contrast cinematic studio lighting with red/white rim lights.
              - Background: Pure solid black to make the shield pop.
              
              USER SPECIFIC INSTRUCTIONS: ${styleNotes}
              
              The final output must be a perfectly centered, symmetrical 3D asset ready for a high-end music album cover.
            `,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    if (!response.candidates?.[0]?.content?.parts) {
      throw new Error("No se pudo generar el render. Inténtalo con otra imagen.");
    }

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  };

  while (attempt < maxRetries) {
    try {
      return await executeRequest();
    } catch (error: any) {
      const isQuotaError = error.message?.includes("429") || error.message?.includes("quota") || error.message?.includes("RESOURCE_EXHAUSTED");
      
      if (isQuotaError && attempt < maxRetries - 1) {
        attempt++;
        const waitTime = Math.pow(2, attempt) * 1000; // 2s, 4s...
        console.warn(`Cuota excedida. Reintentando en ${waitTime}ms (Intento ${attempt}/${maxRetries})`);
        await delay(waitTime);
        continue;
      }
      
      console.error("Error en geminiService:", error);
      throw error;
    }
  }
  
  return null;
};
