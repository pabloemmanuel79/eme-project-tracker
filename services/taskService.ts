
import { Task } from "../types";

const ensureOk = async (response: Response) => {
  if (response.ok) return;
  const payload = await response.json().catch(() => ({}));
  const message =
    typeof payload.error === "string"
      ? payload.error
      : `Request failed with status ${response.status}`;
  throw new Error(message);
};

export const getTasks = async (): Promise<Task[]> => {
  const response = await fetch("/api/tasks");
  await ensureOk(response);
  const data = (await response.json()) as { tasks: Task[] };
  return data.tasks ?? [];
};

export const updateTask = async (
  taskId: string,
  updates: Partial<Task>,
): Promise<Task> => {
  const response = await fetch("/api/tasks", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: taskId, ...updates }),
  });
  await ensureOk(response);
  const data = (await response.json()) as { task: Task };
  return data.task;
};

export const importTasks = async (tasks: Task[]): Promise<Task[]> => {
  const response = await fetch("/api/tasks-import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tasks }),
  });
  await ensureOk(response);
  const data = (await response.json()) as { tasks: Task[] };
  return data.tasks ?? [];
};

export const parseExcelDate = (raw: string): { iso: string | null, original: string } => {
  if (!raw || raw.toLowerCase().includes('por definir')) {
    return { iso: null, original: 'Por definir' };
  }

  // Expecting format: "Mié 18/02"
  const parts = raw.split(' ');
  const datePart = parts.length > 1 ? parts[1] : parts[0];
  const [day, month] = datePart.split('/').map(n => parseInt(n));

  if (!isNaN(day) && !isNaN(month)) {
    // Assume year 2026 as per requirement
    const date = new Date(2026, month - 1, day);
    return { iso: date.toISOString(), original: raw };
  }

  return { iso: null, original: raw };
};

export const exportTasksToCSV = (tasks: Task[]) => {
  const headers = ['#', 'Módulo', 'Sub-sección', 'Tarea/Actividad', 'Responsable', 'Estado', 'Fecha Límite', 'Notas'];
  const rows = tasks.map(t => [
    t.number,
    t.modulo,
    t.subSeccion || '',
    t.actividad,
    t.responsable,
    t.estado,
    t.fechaLimiteRaw || '',
    t.notas
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(r => r.map(val => `"${val}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `tareas_proyecto_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
