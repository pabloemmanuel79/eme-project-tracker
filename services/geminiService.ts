import { Task } from "../types";

export const getProjectInsights = async (tasks: Task[]) => {
  try {
    const response = await fetch("/api/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tasks }),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      const message =
        typeof payload.error === "string"
          ? payload.error
          : "No se pudo generar el análisis en este momento.";
      throw new Error(message);
    }

    const data = (await response.json()) as { text?: string };
    return data.text || "No se pudo generar el análisis en este momento.";
  } catch (error) {
    console.error("Gemini backend error:", error);
    return "Error al conectar con la IA de análisis de proyectos.";
  }
};
