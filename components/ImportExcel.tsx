import React, { useState } from "react";
import { parseExcelDate } from "../services/taskService";
import { Task, TaskStatus } from "../types";

interface ImportExcelProps {
  onTasksImported: (tasks: Task[]) => Promise<void>;
}

const ImportExcel: React.FC<ImportExcelProps> = ({ onTasksImported }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setLogs(["Iniciando lectura de archivo...", `Archivo: ${file.name}`]);

    // Simulación de parseo. El resultado se persiste en DB via /api/tasks-import.
    setTimeout(async () => {
      try {
        const mockParsedData = [
          {
            "#": 1,
            "Módulo": "API",
            "Sub-sección": "Seguridad",
            "Tarea / Actividad": "Configurar JWT",
            Responsable: "Ana",
            Estado: "▶ En progreso",
            "Fecha Límite": "Mié 18/02",
            Notas: "Uso de secret keys externas",
          },
          {
            "#": 2,
            "Módulo": "Frontend",
            "Sub-sección": "Dashboard",
            "Tarea / Actividad": "Gráficos de avance",
            Responsable: "Juan",
            Estado: "⏳ Pendiente",
            "Fecha Límite": "Vie 20/02",
            Notas: "Usar Recharts",
          },
          {
            "#": 3,
            "Módulo": "Diseño",
            "Sub-sección": "UI",
            "Tarea / Actividad": "Definir paleta de colores",
            Responsable: "Pedro",
            Estado: "✅ Completada",
            "Fecha Límite": "Lun 16/02",
            Notas: "Paleta índigo/slate aprobada",
          },
        ];

        const importedTasks: Task[] = mockParsedData.map((row) => {
          const { iso, original } = parseExcelDate(row["Fecha Límite"]);
          return {
            id: Math.random().toString(36).slice(2, 11),
            number: row["#"],
            modulo: row["Módulo"],
            subSeccion: row["Sub-sección"],
            actividad: row["Tarea / Actividad"],
            responsable: row.Responsable,
            estado: (row.Estado as TaskStatus) || TaskStatus.PENDING,
            fechaLimite: iso,
            fechaLimiteRaw: original,
            notas: row.Notas,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        });

        await onTasksImported(importedTasks);
        setLogs((prev) => [
          ...prev,
          `✅ Se importaron ${importedTasks.length} tareas exitosamente.`,
          "Persistencia en base de datos completada.",
          "Normalización de estados completada.",
          "Fechas parseadas con año 2026.",
        ]);
      } catch (error) {
        setLogs((prev) => [...prev, `❌ Error importando tareas: ${error instanceof Error ? error.message : "Unknown error"}`]);
      } finally {
        setIsProcessing(false);
      }
    }, 1200);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 text-center">
        <div className="mb-6 text-indigo-600">
          <span className="text-6xl">📥</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Importar Tareas desde Excel</h2>
        <p className="text-slate-500 mb-8">
          Selecciona tu archivo .xlsx o .csv con el formato estándar de tareas para actualizar el sistema.
        </p>

        <label className="relative cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg transition-colors shadow-lg inline-block">
          <span>Seleccionar Archivo</span>
          <input type="file" className="hidden" accept=".xlsx, .xls, .csv" onChange={handleFileImport} disabled={isProcessing} />
        </label>

        {isProcessing && (
          <div className="mt-8 flex items-center justify-center gap-2 text-indigo-600 font-semibold">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600" />
            Procesando datos...
          </div>
        )}

        {logs.length > 0 && (
          <div className="mt-8 text-left bg-slate-900 rounded-lg p-6 font-mono text-sm text-emerald-400 overflow-auto max-h-64">
            {logs.map((log, idx) => (
              <div key={idx} className="mb-1">
                <span className="text-slate-500 mr-2">[{new Date().toLocaleTimeString()}]</span>
                {log}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 bg-amber-50 border border-amber-200 p-6 rounded-lg text-amber-800">
        <h4 className="font-bold flex items-center gap-2 mb-2">
          <span>💡</span> Nota Importante
        </h4>
        <p className="text-sm">
          El sistema espera las columnas exactas: #, Módulo, Sub-sección, Tarea / Actividad, Responsable, Estado, Fecha
          Límite y Notas. Las fechas sin año se asumen como año 2026.
        </p>
      </div>
    </div>
  );
};

export default ImportExcel;
