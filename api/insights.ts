import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenAI } from "@google/genai";

const json = (res: VercelResponse, status: number, body: unknown) => {
  res.status(status).json(body);
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { error: "Método no permitido." });
  }

  try {
    if (!process.env.GEMINI_API_KEY) {
      return json(res, 500, { error: "Falta GEMINI_API_KEY en variables de entorno." });
    }

    const tasks = req.body?.tasks;
    if (!Array.isArray(tasks)) {
      return json(res, 400, { error: "Se requiere un arreglo en 'tasks'." });
    }

    const taskSummary = tasks.map((t: Record<string, unknown>) => ({
      actividad: t.actividad,
      estado: t.estado,
      modulo: t.modulo,
      responsable: t.responsable,
      notas: t.notas,
    }));

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `Actúa como un Gerente de Proyectos Senior. Analiza las siguientes tareas de un proyecto y proporciona un resumen ejecutivo breve (máximo 3 párrafos) que incluya:
1. Salud general del proyecto.
2. Riesgos críticos basados en tareas bloqueadas o pendientes.
3. Una recomendación estratégica para el equipo.

Tareas: ${JSON.stringify(taskSummary)}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        systemInstruction:
          "Eres un analista experto en gestión de proyectos. Hablas español profesional.",
      },
    });

    return json(res, 200, {
      text: response.text || "No se pudo generar el análisis en este momento.",
    });
  } catch (error) {
    return json(res, 500, {
      error: "Error al generar insights con Gemini.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
