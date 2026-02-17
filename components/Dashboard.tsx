
import React, { useState, useEffect } from 'react';
import { Task, TaskStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { getProjectInsights } from '../services/geminiService';

interface DashboardProps {
  tasks: Task[];
}

const Dashboard: React.FC<DashboardProps> = ({ tasks }) => {
  const [insights, setInsights] = useState<string>('Cargando análisis inteligente...');
  
  const total = tasks.length;
  const completed = tasks.filter(t => t.estado === TaskStatus.COMPLETED).length;
  const inProgress = tasks.filter(t => t.estado === TaskStatus.IN_PROGRESS).length;
  const pending = tasks.filter(t => t.estado === TaskStatus.PENDING).length;
  const blocked = tasks.filter(t => t.estado === TaskStatus.BLOCKED).length;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  useEffect(() => {
    const fetchInsights = async () => {
      if (tasks.length > 0) {
        const text = await getProjectInsights(tasks);
        setInsights(text);
      }
    };
    fetchInsights();
  }, [tasks]);

  const statsData = [
    { name: 'Pendiente', count: pending, color: '#94a3b8' },
    { name: 'En progreso', count: inProgress, color: '#3b82f6' },
    { name: 'Completada', count: completed, color: '#10b981' },
    { name: 'Bloqueada', count: blocked, color: '#f43f5e' },
  ];

  const moduleData = Array.from(new Set(tasks.map(t => t.modulo))).map(mod => {
    const modTasks = tasks.filter(t => t.modulo === mod);
    const modCompleted = modTasks.filter(t => t.estado === TaskStatus.COMPLETED).length;
    return {
      name: mod,
      total: modTasks.length,
      completado: modCompleted,
      percent: Math.round((modCompleted / modTasks.length) * 100)
    };
  });

  return (
    <div className="space-y-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 uppercase">Total Tareas</p>
          <p className="text-3xl font-bold mt-1 text-slate-800">{total}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-emerald-500">
          <p className="text-sm font-medium text-slate-500 uppercase">Completadas</p>
          <p className="text-3xl font-bold mt-1 text-emerald-600">{completed}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-blue-500">
          <p className="text-sm font-medium text-slate-500 uppercase">En Progreso</p>
          <p className="text-3xl font-bold mt-1 text-blue-600">{inProgress}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-rose-500">
          <p className="text-sm font-medium text-slate-500 uppercase">Bloqueadas</p>
          <p className="text-3xl font-bold mt-1 text-rose-600">{blocked}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-indigo-500">
          <p className="text-sm font-medium text-slate-500 uppercase">Avance General</p>
          <div className="flex items-center gap-2 mt-1">
             <p className="text-3xl font-bold text-indigo-600">{progressPercent}%</p>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-2">
            <div 
              className="bg-indigo-600 h-2 rounded-full transition-all duration-1000" 
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Charts */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold mb-6">Estado de Tareas</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {statsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights Card */}
        <div className="bg-indigo-900 text-white p-8 rounded-xl shadow-xl border border-indigo-700 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-8xl">✨</div>
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <span>✨</span> Análisis con IA (Gemini)
          </h3>
          <div className="prose prose-invert max-w-none text-indigo-100 leading-relaxed text-sm">
            {insights.split('\n').map((line, i) => (
              <p key={i} className="mb-3">{line}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Module Progress */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold mb-6">Progreso por Módulo</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {moduleData.map(mod => (
            <div key={mod.name} className="p-4 rounded-lg border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-md transition-all">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-slate-700">{mod.name}</span>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">{mod.percent}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-1.5">
                <div 
                  className="bg-indigo-500 h-1.5 rounded-full" 
                  style={{ width: `${mod.percent}%` }}
                ></div>
              </div>
              <div className="flex justify-between mt-2 text-xs text-slate-500">
                <span>{mod.total} tareas totales</span>
                <span>{mod.completado} completadas</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
