import type { VercelRequest, VercelResponse } from "@vercel/node";
import prisma from "./_lib/prisma";
import { mapUiToDbStatus, parseDateInput, taskToUi } from "./_lib/task-utils";

const json = (res: VercelResponse, status: number, body: unknown) => {
  res.status(status).json(body);
};

type IncomingTask = {
  number: number;
  modulo: string;
  subSeccion?: string | null;
  actividad: string;
  responsable: string;
  estado?: string | null;
  fechaLimite?: string | null;
  fechaLimiteRaw?: string | null;
  notas?: string | null;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { error: "Método no permitido." });
  }

  try {
    const tasks = req.body?.tasks;
    if (!Array.isArray(tasks)) {
      return json(res, 400, { error: "Se requiere un arreglo en 'tasks'." });
    }

    const imported = [];
    const errors: Array<{ index: number; reason: string }> = [];

    for (let i = 0; i < tasks.length; i += 1) {
      const row = tasks[i] as IncomingTask;

      if (
        !Number.isInteger(row?.number) ||
        typeof row?.modulo !== "string" ||
        typeof row?.actividad !== "string" ||
        typeof row?.responsable !== "string"
      ) {
        errors.push({ index: i, reason: "Campos obligatorios inválidos." });
        continue;
      }

      const estado = mapUiToDbStatus(row.estado ?? "⏳ Pendiente") ?? "PENDIENTE";
      const fechaLimiteRaw = typeof row.fechaLimiteRaw === "string" ? row.fechaLimiteRaw : null;
      const fechaLimite = parseDateInput(row.fechaLimite ?? fechaLimiteRaw);

      const saved = await prisma.task.upsert({
        where: { number: row.number },
        create: {
          number: row.number,
          modulo: row.modulo.trim(),
          subSeccion: row.subSeccion?.trim() || null,
          actividad: row.actividad.trim(),
          responsable: row.responsable.trim(),
          estado,
          fechaLimite,
          fechaLimiteRaw,
          notas: typeof row.notas === "string" ? row.notas : "",
        },
        update: {
          modulo: row.modulo.trim(),
          subSeccion: row.subSeccion?.trim() || null,
          actividad: row.actividad.trim(),
          responsable: row.responsable.trim(),
          estado,
          fechaLimite,
          fechaLimiteRaw,
          notas: typeof row.notas === "string" ? row.notas : "",
        },
      });

      imported.push(taskToUi(saved));
    }

    return json(res, 200, {
      importedCount: imported.length,
      errorCount: errors.length,
      errors,
      tasks: imported,
    });
  } catch (error) {
    return json(res, 500, {
      error: "Error interno al importar tareas.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
