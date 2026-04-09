import { GoogleGenAI, Type } from "@google/genai";
import { EbookOutline, EbookPage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateOutline(): Promise<EbookOutline> {
  const prompt = `Crie um sumário detalhado para um ebook de 50 páginas sobre "Como fazer dinheiro sem ter uma renda fixa no mês". 
  O ebook deve ser muito explicativo e prático.
  Retorne um JSON com o título do ebook e uma lista de 50 tópicos (um para cada página).`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          pages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                title: { type: Type.STRING }
              },
              required: ["id", "title"]
            }
          }
        },
        required: ["title", "pages"]
      }
    }
  });

  const data = JSON.parse(response.text);
  return {
    title: data.title,
    pages: data.pages.map((p: any) => ({
      ...p,
      status: 'pending'
    }))
  };
}

export async function generatePageContent(pageTitle: string, ebookTitle: string): Promise<string> {
  const prompt = `Você é um especialista em finanças e empreendedorismo. 
  Escreva o conteúdo detalhado para a página intitulada "${pageTitle}" do ebook "${ebookTitle}".
  O conteúdo deve ser explicativo, prático e motivador. 
  Use Markdown para formatação (títulos, listas, negrito).
  Escreva em Português do Brasil.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text || "Erro ao gerar conteúdo.";
}
