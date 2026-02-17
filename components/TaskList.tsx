
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Task, TaskStatus, UserRole, User } from '../types';
import { STATUS_COLORS } from '../constants';
import { exportTasksToCSV } from '../services/taskService';

interface TaskListProps {
  tasks: Task[];
  user: User;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, user }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModulo, setFilterModulo] = useState('all');
  const [filterEstado, setFilterEstado] = useState('all');
  const [filterResponsable, setFilterResponsable] = useState('all');
  const [filterDue, setFilterDue] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const modulos = Array.from(new Set(tasks.map(t => t.modulo)));
  const responsables = Array.from(new Set(tasks.map(t => t.responsable)));

  // Lógica de cálculo de vencimiento corregida para evitar desfases de zona horaria
  const getDueStatus = (fechaIso: string | null) => {
    if (!fechaIso) return { label: '-', className: 'text-slate-400', key: 'atiempo' };

    // "Hoy" a las 00:00:00 local
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Interpretamos la fecha guardada (ISO) extrayendo sus componentes UTC 
    // para crear un objeto Date local que represente el mismo día calendario
    const dateObj = new Date(fechaIso);
    const dueLocal = new Date(
      dateObj.getUTCFullYear(), 
      dateObj.getUTCMonth(), 
      dateObj.getUTCDate()
    );

    // Diferencia en días enteros
    const diffTime = dueLocal.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: 'Vencida', className: 'text-rose-600 font-bold uppercase text-[10px]', key: 'vencida' };
    if (diffDays === 0) return { label: 'VENCE HOY', className: 'text-rose-600 font-black animate-pulse uppercase text-[10px]', key: 'hoy' };
    if (diffDays === 1) return { label: 'Vence mañana', className: 'text-rose-500 font-bold uppercase text-[10px]', key: 'manana' };
    if (diffDays <= 7) return { label: `En ${diffDays} días`, className: 'text-amber-600 font-medium text-[10px]', key: 'proxima' };
    
    return { label: 'A tiempo', className: 'text-slate-400 text-[10px]', key: 'atiempo' };
  };

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => {
        const dueStatus = getDueStatus(t.fechaLimite);
        const matchesSearch = t.actividad.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              t.notas.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesModulo = filterModulo === 'all' || t.modulo === filterModulo;
        const matchesEstado = filterEstado === 'all' || t.estado === filterEstado;
        const matchesResp = filterResponsable === 'all' || t.responsable === filterResponsable;
        const matchesDue = filterDue === 'all' || dueStatus.key === filterDue;
        
        return matchesSearch && matchesModulo && matchesEstado && matchesResp && matchesDue;
      })
      .sort((a, b) => {
        // Ordenar: primero las que tienen fecha límite, luego por fecha, luego por #
        if (!a.fechaLimite && b.fechaLimite) return 1;
        if (a.fechaLimite && !b.fechaLimite) return -1;
        if (a.fechaLimite && b.fechaLimite) {
           return new Date(a.fechaLimite).getTime() - new Date(b.fechaLimite).getTime();
        }
        return a.number - b.number;
      });
  }, [tasks, searchTerm, filterModulo, filterEstado, filterResponsable, filterDue]);

  const paginatedTasks = filteredTasks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Barra de Filtros */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="lg:col-span-1">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Buscar</label>
          <input 
            type="text" 
            placeholder="Actividad o notas..."
            className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Módulo</label>
          <select 
            className="w-full px-2 py-2 border rounded-lg bg-white text-sm"
            value={filterModulo}
            onChange={(e) => setFilterModulo(e.target.value)}
          >
            <option value="all">Todos</option>
            {modulos.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Estado</label>
          <select 
            className="w-full px-2 py-2 border rounded-lg bg-white text-sm"
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
          >
            <option value="all">Todos</option>
            {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Responsable</label>
          <select 
            className="w-full px-2 py-2 border rounded-lg bg-white text-sm"
            value={filterResponsable}
            onChange={(e) => setFilterResponsable(e.target.value)}
          >
            <option value="all">Todos</option>
            {responsables.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Vencimiento</label>
          <select 
            className="w-full px-2 py-2 border rounded-lg bg-white text-sm font-semibold text-indigo-600"
            value={filterDue}
            onChange={(e) => setFilterDue(e.target.value)}
          >
            <option value="all">Cualquier fecha</option>
            <option value="vencida">Ya vencidas</option>
            <option value="hoy">Vencen HOY</option>
            <option value="manana">Vencen Mañana</option>
            <option value="proxima">Próximos 7 días</option>
            <option value="atiempo">A tiempo / Futuras</option>
          </select>
        </div>
        <div className="flex items-end">
          <button 
            onClick={() => exportTasksToCSV(filteredTasks)}
            className="w-full bg-slate-50 hover:bg-slate-100 text-slate-600 px-4 py-2 rounded-lg text-sm font-bold transition-all border border-slate-200 flex items-center justify-center gap-2"
          >
            <span>📤</span> CSV
          </button>
        </div>
      </div>

      {/* Tabla de Tareas */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1150px]">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">#</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Módulo / Sub</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Tarea</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Estado</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Responsable</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Límite</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Vence</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {paginatedTasks.length > 0 ? paginatedTasks.map(task => {
                const dueStatus = getDueStatus(task.fechaLimite);
                const isCompleted = task.estado === TaskStatus.COMPLETED;
                
                return (
                  <tr key={task.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 font-semibold text-slate-400">#{task.number}</td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-700 text-sm">{task.modulo}</div>
                      <div className="text-[10px] text-slate-400">{task.subSeccion && task.subSeccion !== '-' ? task.subSeccion : ''}</div>
                    </td>
                    <td className="px-6 py-4 max-w-sm">
                      <div className="truncate font-medium text-slate-800 text-sm" title={task.actividad}>{task.actividad}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-block px-3 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_COLORS[task.estado]}`}>
                        {task.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-2">
                         <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-600">
                           {task.responsable.charAt(0)}
                         </div>
                         <span className="text-xs text-slate-600">{task.responsable}</span>
                       </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 font-medium">
                      {task.fechaLimiteRaw || 'Por definir'}
                    </td>
                    <td className="px-6 py-4">
                      {isCompleted ? (
                        <span className="text-emerald-500 text-[9px] font-bold uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded">Completada</span>
                      ) : (
                        <span className={dueStatus.className}>
                          {dueStatus.label}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        to={`/tasks/${task.id}`}
                        className="text-indigo-600 hover:text-indigo-800 font-bold text-xs transition-colors"
                      >
                        Ver Detalle
                      </Link>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400 italic text-sm">
                    No se encontraron tareas con los filtros actuales.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Paginación */}
        {totalPages > 1 && (
          <div className="bg-slate-50 px-6 py-4 border-t flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Mostrando <span className="font-bold text-slate-600">{paginatedTasks.length}</span> de <span className="font-bold text-slate-600">{filteredTasks.length}</span> tareas
            </p>
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-xs bg-white border rounded hover:bg-slate-50 disabled:opacity-50 transition-colors font-medium"
              >
                Anterior
              </button>
              <button 
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-xs bg-white border rounded hover:bg-slate-50 disabled:opacity-50 transition-colors font-medium"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;
