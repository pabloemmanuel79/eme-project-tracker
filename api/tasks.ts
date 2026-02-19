import type { VercelRequest, VercelResponse } from "@vercel/node";
import prisma from "./_lib/prisma";
import { mapUiToDbStatus, parseDateInput, taskToUi } from "./_lib/task-utils";

const json = (res: VercelResponse, status: number, body: unknown) => {
  res.status(status).json(body);
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method === "GET") {
      const tasks = await prisma.task.findMany({
        orderBy: [{ fechaLimite: "asc" }, { number: "asc" }],
      });

      const sorted = [...tasks].sort((a, b) => {
        if (!a.fechaLimite && b.fechaLimite) return 1;
        if (a.fechaLimite && !b.fechaLimite) return -1;
        if (a.fechaLimite && b.fechaLimite) {
          return a.fechaLimite.getTime() - b.fechaLimite.getTime();
        }
        return a.number - b.number;
      });

      return json(res, 200, { tasks: sorted.map(taskToUi) });
    }

    if (req.method === "PUT") {
      const { id, estado, notas, responsable, fechaLimite, fechaLimiteRaw } = req.body ?? {};

      if (typeof id !== "string" || !id.trim()) {
        return json(res, 400, { error: "El campo 'id' es obligatorio." });
      }

      const data: {
        estado?: "PENDIENTE" | "EN_PROGRESO" | "COMPLETADA" | "BLOQUEADA";
        notas?: string | null;
        responsable?: string;
        fechaLimite?: Date | null;
        fechaLimiteRaw?: string | null;
      } = {};

      if (estado !== undefined) {
        const mappedStatus = mapUiToDbStatus(estado);
        if (!mappedStatus) {
          return json(res, 400, { error: "Estado inválido." });
        }
        data.estado = mappedStatus;
      }

      if (notas !== undefined) {
        if (notas !== null && typeof notas !== "string") {
          return json(res, 400, { error: "El campo 'notas' debe ser string o null." });
        }
        data.notas = notas;
      }

      if (responsable !== undefined) {
        if (typeof responsable !== "string" || !responsable.trim()) {
          return json(res, 400, { error: "El campo 'responsable' debe ser un string no vacío." });
        }
        data.responsable = responsable.trim();
      }

      if (fechaLimiteRaw !== undefined) {
        if (fechaLimiteRaw !== null && typeof fechaLimiteRaw !== "string") {
          return json(res, 400, { error: "El campo 'fechaLimiteRaw' debe ser string o null." });
        }
        data.fechaLimiteRaw = fechaLimiteRaw;
      }

      if (fechaLimite !== undefined) {
        if (fechaLimite === null) {
          data.fechaLimite = null;
        } else {
          const parsed = parseDateInput(fechaLimite);
          if (!parsed) {
            return json(res, 400, { error: "El campo 'fechaLimite' no tiene un formato válido." });
          }
          data.fechaLimite = parsed;
        }
      } else if (fechaLimiteRaw !== undefined) {
        data.fechaLimite = parseDateInput(fechaLimiteRaw);
      }

      if (Object.keys(data).length === 0) {
        return json(res, 400, { error: "No hay campos válidos para actualizar." });
      }

      const updated = await prisma.task.update({
        where: { id: id.trim() },
        data,
      });

      return json(res, 200, { task: taskToUi(updated) });
    }

    res.setHeader("Allow", "GET, PUT");
    return json(res, 405, { error: "Método no permitido." });
  } catch (error) {
    if ((error as { code?: string }).code === "P2025") {
      return json(res, 404, { error: "Tarea no encontrada." });
    }

    return json(res, 500, {
      error: "Error interno al procesar tareas.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
