
export enum UserRole {
  ADMIN = 'ADMIN',
  LIDER = 'LIDER',
  COLABORADOR = 'COLABORADOR',
  LECTOR = 'LECTOR'
}

export enum TaskStatus {
  PENDING = '⏳ Pendiente',
  IN_PROGRESS = '▶ En progreso',
  COMPLETED = '✅ Completada',
  BLOCKED = '⛔ Bloqueada'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Task {
  id: string;
  number: number;
  modulo: string;
  subSeccion?: string;
  actividad: string;
  responsable: string;
  estado: TaskStatus;
  fechaLimite: string | null; // ISO string
  fechaLimiteRaw: string | null; // Text like "Mié 18/02"
  notas: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  action: string;
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  timestamp: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
