import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, TrainingPlan, RunLog, WeeklyEvolution, PlacesResult } from "../types";

// Always initialize GoogleGenAI using the environment variable API_KEY with a named parameter.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const trainingPlanSchema = {
  type: Type.OBJECT,
  properties: {
    schedule: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dayNumber: { type: Type.INTEGER },
          dayName: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          type: { type: Type.STRING }
        },
        required: ["dayNumber", "dayName", "title", "description", "type"]
      }
    },
    warmup: { type: Type.STRING },
    strengthAdvice: { type: Type.STRING },
    injuryPrevention: { type: Type.STRING },
    hydrationAdvice: { type: Type.STRING },
    generalAdvice: { type: Type.STRING }
  },
  required: ["schedule", "warmup", "strengthAdvice", "injuryPrevention", "hydrationAdvice", "generalAdvice"]
};

export const generateTrainingPlan = async (profile: UserProfile, adjustment?: 'intense' | 'lighter' | 'same'): Promise<TrainingPlan> => {
  const painDescription = (profile.pain || []).join(', ');
  
  let adjustmentInstruction = "";
  if (adjustment === 'intense') {
    adjustmentInstruction = "O usuário concluiu a semana anterior e quer EVOLUIR. Aumente levemente a intensidade ou volume (cerca de 10%).";
  } else if (adjustment === 'lighter') {
    adjustmentInstruction = "O usuário achou a semana anterior difícil ou está cansado. Reduza a intensidade para uma semana de RECUPERAÇÃO.";
  }

  const prompt = `Crie um plano de 7 dias para nível ${profile.level}, objetivo ${profile.goal}, correndo nos dias ${profile.availableDays.join(',')}. Dores relatadas: ${painDescription}. ${adjustmentInstruction}`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: trainingPlanSchema,
      systemInstruction: "Você é um Coach de corrida de elite. Retorne um JSON com plano de 7 dias equilibrado, sugerindo intensidades adequadas ao nível do usuário.",
    }
  });
  
  return JSON.parse(response.text || '{}');
};

export const analyzeRunPerformance = async (log: RunLog, profile: UserProfile): Promise<string> => {
  const prompt = `
    Analise esta corrida: ${log.distance}km em ${log.duration}min (Pace: ${log.pace}). 
    Usuário: Nível ${profile.level}, Objetivo ${profile.goal}.
    
    Aja como um Coach Profissional. Dê um feedback muito curto (máximo 150 caracteres).
    Identifique UM ponto de melhoria específico baseado nos dados.
  `;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { 
        temperature: 0.8,
        systemInstruction: "Você é o Coach Runner. Sua missão é dar feedbacks rápidos e precisos para corredores."
      }
    });
    return response.text?.trim() || "Ótimo treino! Mantenha o foco.";
  } catch (e) {
    return "Treino concluído com sucesso!";
  }
};

const weeklyEvolutionSchema = {
  type: Type.OBJECT,
  properties: {
    totalKm: { type: Type.NUMBER },
    totalRuns: { type: Type.INTEGER },
    averagePace: { type: Type.STRING },
    evolutionStatus: { type: Type.STRING },
    analysis: { type: Type.STRING },
    nextWeekTip: { type: Type.STRING }
  },
  required: ["totalKm", "totalRuns", "averagePace", "evolutionStatus", "analysis", "nextWeekTip"]
};

export const generateWeeklyReport = async (logs: RunLog[], profile: UserProfile): Promise<WeeklyEvolution> => {
  const logsSummary = logs.map(l => `- ${l.date}: ${l.distance}km, pace ${l.pace}`).join('\n');
  const prompt = `Analise a semana de treinos: Objetivo: ${profile.goal}\nAtividades:\n${logsSummary}`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: weeklyEvolutionSchema
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    throw new Error("Erro ao gerar relatório semanal.");
  }
};

export const identifyLocation = async (lat: number, lng: number): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Qual o nome deste lugar: ${lat}, ${lng}?`,
            config: { 
                tools: [{ googleMaps: {} }], 
                toolConfig: { retrievalConfig: { latLng: { latitude: lat, longitude: lng } } } 
            }
        });
        return response.candidates?.[0]?.groundingMetadata?.groundingChunks?.find(c => c.maps)?.maps?.title || "Local Desconhecido";
    } catch (e) { return ""; }
};

export const findRunningLocations = async (lat: number, lng: number): Promise<PlacesResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Encontre os melhores lugares para correr (parques, pistas ou trilhas) perto das coordenadas ${lat}, ${lng}.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const places = groundingChunks
      .filter((chunk: any) => chunk.maps)
      .map((chunk: any) => ({
        title: chunk.maps.title || "Local de Corrida",
        uri: chunk.maps.uri || "#"
      }));

    return {
      text: response.text || "Aqui estão algumas sugestões de locais próximos para sua corrida:",
      places: places
    };
  } catch (error) {
    console.error("Error finding running locations:", error);
    return {
      text: "Não foi possível encontrar locais no momento. Tente novamente mais tarde.",
      places: []
    };
  }
};