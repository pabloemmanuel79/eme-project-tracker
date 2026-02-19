import { Task, TaskStatus } from "@prisma/client";

export const UI_STATUS = {
  PENDIENTE: "⏳ Pendiente",
  EN_PROGRESO: "▶ En progreso",
  COMPLETADA: "✅ Completada",
  BLOQUEADA: "⛔ Bloqueada",
} as const;

type UiStatus = (typeof UI_STATUS)[keyof typeof UI_STATUS];

const uiToDbStatusMap: Record<UiStatus, TaskStatus> = {
  [UI_STATUS.PENDIENTE]: "PENDIENTE",
  [UI_STATUS.EN_PROGRESO]: "EN_PROGRESO",
  [UI_STATUS.COMPLETADA]: "COMPLETADA",
  [UI_STATUS.BLOQUEADA]: "BLOQUEADA",
};

const dbToUiStatusMap: Record<TaskStatus, UiStatus> = {
  PENDIENTE: UI_STATUS.PENDIENTE,
  EN_PROGRESO: UI_STATUS.EN_PROGRESO,
  COMPLETADA: UI_STATUS.COMPLETADA,
  BLOQUEADA: UI_STATUS.BLOQUEADA,
};

export const mapUiToDbStatus = (value: unknown): TaskStatus | null => {
  if (typeof value !== "string") return null;

  if ((Object.values(UI_STATUS) as string[]).includes(value)) {
    return uiToDbStatusMap[value as UiStatus];
  }

  const upper = value.trim().toUpperCase();
  if (upper in dbToUiStatusMap) {
    return upper as TaskStatus;
  }

  return null;
};

export const mapDbToUiStatus = (value: TaskStatus): UiStatus => dbToUiStatusMap[value];

export const parseDateInput = (value: unknown): Date | null => {
  if (value == null || value === "") return null;

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }

  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const isoDate = new Date(trimmed);
  if (!Number.isNaN(isoDate.getTime())) {
    return isoDate;
  }

  const match = trimmed.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
  if (!match) return null;

  const day = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const year = match[3] ? Number.parseInt(match[3], 10) : 2026;
  const normalizedYear = year < 100 ? 2000 + year : year;
  const parsed = new Date(Date.UTC(normalizedYear, month - 1, day));

  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
};

export const taskToUi = (task: Task) => ({
  id: task.id,
  number: task.number,
  modulo: task.modulo,
  subSeccion: task.subSeccion,
  actividad: task.actividad,
  responsable: task.responsable,
  estado: mapDbToUiStatus(task.estado),
  fechaLimite: task.fechaLimite?.toISOString() ?? null,
  fechaLimiteRaw: task.fechaLimiteRaw ?? null,
  notas: task.notas ?? "",
  createdAt: task.createdAt.toISOString(),
  updatedAt: task.updatedAt.toISOString(),
});
