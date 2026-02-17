
import { GoogleGenAI } from "@google/genai";
import { Task } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getProjectInsights = async (tasks: Task[]) => {
  try {
    const taskSummary = tasks.map(t => ({
      actividad: t.actividad,
      estado: t.estado,
      modulo: t.modulo,
      responsable: t.responsable,
      notas: t.notas
    }));

    const prompt = `Actúa como un Gerente de Proyectos Senior. Analiza las siguientes tareas de un proyecto y proporciona un resumen ejecutivo breve (máximo 3 párrafos) que incluya:
    1. Salud general del proyecto.
    2. Riesgos críticos basados en tareas bloqueadas o pendientes.
    3. Una recomendación estratégica para el equipo.
    
    Tareas: ${JSON.stringify(taskSummary)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
          systemInstruction: "Eres un analista experto en gestión de proyectos. Hablas español profesional."
      }
    });

    return response.text || "No se pudo generar el análisis en este momento.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error al conectar con la IA de análisis de proyectos.";
  }
};
