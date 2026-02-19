import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AuditLog, Task, TaskStatus, User, UserRole } from "../types";
import { STATUS_COLORS } from "../constants";

interface TaskDetailProps {
  tasks: Task[];
  onUpdate: (taskId: string, updates: Partial<Task>) => Promise<void>;
  user: User;
  auditLogs: AuditLog[];
}

const TaskDetail: React.FC<TaskDetailProps> = ({ tasks, onUpdate, user, auditLogs }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const task = tasks.find((t) => t.id === id);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<Task>>({});

  useEffect(() => {
    if (task) {
      setFormData({ ...task });
    }
  }, [task, isEditing]);

  if (!task) return <div className="text-center p-12">Tarea no encontrada</div>;

  const taskLogs = auditLogs
    .filter((log) => log.taskId === task.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const canEditFull = [UserRole.ADMIN, UserRole.LIDER].includes(user.role);
  const canUpdateStatusAndNotes = [UserRole.ADMIN, UserRole.LIDER, UserRole.COLABORADOR].includes(user.role);
  const isLector = user.role === UserRole.LECTOR;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onUpdate(task.id, formData);
      setIsEditing(false);
    } catch (error) {
      console.error("Error actualizando tarea:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate("/tasks")}
          className="text-slate-500 hover:text-indigo-600 flex items-center gap-2 transition-colors"
        >
          ← Volver al listado
        </button>
        {!isEditing && !isLector && (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
          >
            Editar Tarea
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1 mr-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tarea #{task.number}</span>
                <h1 className="text-2xl font-bold text-slate-800 mt-1 break-words">{task.actividad}</h1>
              </div>
              <span className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-bold border ${STATUS_COLORS[task.estado]}`}>
                {task.estado}
              </span>
            </div>

            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Módulo</label>
                    <input
                      disabled={!canEditFull}
                      type="text"
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 bg-slate-50 disabled:bg-slate-100 disabled:text-slate-500"
                      value={formData.modulo || ""}
                      onChange={(e) => setFormData({ ...formData, modulo: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Sub-sección</label>
                    <input
                      disabled={!canEditFull}
                      type="text"
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 bg-slate-50 disabled:bg-slate-100 disabled:text-slate-500"
                      value={formData.subSeccion || ""}
                      onChange={(e) => setFormData({ ...formData, subSeccion: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Responsable</label>
                  <input
                    disabled={!canEditFull}
                    type="text"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 bg-slate-50 disabled:bg-slate-100 disabled:text-slate-500"
                    value={formData.responsable || ""}
                    onChange={(e) => setFormData({ ...formData, responsable: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Estado</label>
                  <select
                    disabled={!canUpdateStatusAndNotes}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white disabled:bg-slate-100 disabled:text-slate-500 cursor-pointer"
                    value={formData.estado || task.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value as TaskStatus })}
                  >
                    {Object.values(TaskStatus).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Notas / Avances</label>
                  <textarea
                    disabled={!canUpdateStatusAndNotes}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 h-32 disabled:bg-slate-100 disabled:text-slate-500"
                    placeholder="Describe el progreso o bloqueos..."
                    value={formData.notas || ""}
                    onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  />
                </div>

                <div className="flex gap-4 pt-4 border-t mt-6">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 md:flex-none bg-indigo-600 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md"
                  >
                    {isSaving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                        Guardando...
                      </>
                    ) : (
                      "Guardar Cambios"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    disabled={isSaving}
                    className="flex-1 md:flex-none bg-slate-100 text-slate-600 px-8 py-2.5 rounded-lg font-bold hover:bg-slate-200 disabled:opacity-50 transition-all"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Responsable</p>
                    <p className="text-slate-700 font-semibold mt-1">{task.responsable}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Fecha Límite</p>
                    <p className="text-slate-700 font-semibold mt-1">{task.fechaLimiteRaw || "Por definir"}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Módulo / Sub-sección</p>
                  <p className="text-slate-700 font-semibold mt-1">
                    {task.modulo} {task.subSeccion && task.subSeccion !== "-" ? ` > ${task.subSeccion}` : ""}
                  </p>
                </div>
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-tighter">Notas y Comentarios</p>
                  <p className="text-slate-600 whitespace-pre-wrap leading-relaxed">
                    {task.notas || "Sin notas adicionales registradas."}
                  </p>
                </div>
                <div className="text-[10px] text-slate-400 pt-4 flex flex-wrap gap-4 border-t border-slate-50">
                  <span>Creado: {new Date(task.createdAt).toLocaleString()}</span>
                  <span>Última actualización: {new Date(task.updatedAt).toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">Historial</h3>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold">{taskLogs.length}</span>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {taskLogs.length > 0 ? (
              <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                {taskLogs.map((log) => (
                  <div key={log.id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm font-bold text-slate-700">{log.userName}</span>
                      <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {log.changes.map((change, idx) => (
                        <div key={idx} className="text-xs leading-tight">
                          <span className="text-slate-400 font-medium capitalize">{change.field}:</span>{" "}
                          <span className="text-rose-400 line-through mr-1 opacity-70">{String(change.oldValue) || "vacío"}</span>
                          <span className="text-indigo-600 font-bold">→ {String(change.newValue) || "vacío"}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <div className="text-slate-300 text-3xl mb-2">🕒</div>
                <p className="text-slate-400 italic text-sm">No hay cambios registrados todavía.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;
