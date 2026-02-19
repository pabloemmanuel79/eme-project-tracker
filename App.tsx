import React, { useEffect, useState } from "react";
import { HashRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import { AuditLog, Task, User, UserRole } from "./types";
import { INITIAL_USERS } from "./constants";
import { getTasks, importTasks, updateTask } from "./services/taskService";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import TaskList from "./components/TaskList";
import TaskDetail from "./components/TaskDetail";
import ImportExcel from "./components/ImportExcel";
import Login from "./components/Login";

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("eme_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [tasks, setTasks] = useState<Task[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem("eme_audit");
    return saved ? JSON.parse(saved) : [];
  });
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [tasksError, setTasksError] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem("eme_audit", JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    if (!user) return;

    const loadTasks = async () => {
      setIsLoadingTasks(true);
      setTasksError(null);
      try {
        const loaded = await getTasks();
        setTasks(loaded);
      } catch (error) {
        const message = error instanceof Error ? error.message : "No se pudieron cargar las tareas.";
        setTasksError(message);
      } finally {
        setIsLoadingTasks(false);
      }
    };

    loadTasks();
  }, [user]);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem("eme_user", JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("eme_user");
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    const oldTask = tasks.find((task) => task.id === taskId);
    const savedTask = await updateTask(taskId, updates);

    setTasks((prev) => prev.map((task) => (task.id === taskId ? savedTask : task)));

    if (oldTask && user) {
      const keys = Object.keys(updates) as (keyof Task)[];
      const changes: AuditLog["changes"] = keys
        .filter((key) => oldTask[key] !== savedTask[key])
        .map((key) => ({
          field: key,
          oldValue: oldTask[key],
          newValue: savedTask[key],
        }));

      if (changes.length > 0) {
        const newLog: AuditLog = {
          id: Math.random().toString(36).slice(2, 11),
          taskId,
          userId: user.id,
          userName: user.name,
          action: "UPDATE",
          changes,
          timestamp: new Date().toISOString(),
        };
        setAuditLogs((prev) => [...prev, newLog]);
      }
    }
  };

  const handleImportTasks = async (newTasks: Task[]) => {
    await importTasks(newTasks);
    const refreshed = await getTasks();
    setTasks(refreshed);
  };

  if (!user) return <Login onLogin={handleLogin} />;

  if (isLoadingTasks) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-600 flex items-center justify-center">
        Cargando tareas desde la base de datos...
      </div>
    );
  }

  return (
    <Router>
      <Layout user={user} onLogout={handleLogout}>
        {tasksError && (
          <div className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            Error al cargar tareas: {tasksError}
          </div>
        )}
        <Routes>
          <Route path="/" element={<Dashboard tasks={tasks} />} />
          <Route path="/tasks" element={<TaskList tasks={tasks} user={user} />} />
          <Route
            path="/tasks/:id"
            element={<TaskDetail tasks={tasks} onUpdate={handleUpdateTask} user={user} auditLogs={auditLogs} />}
          />
          <Route
            path="/admin/import"
            element={
              [UserRole.ADMIN, UserRole.LIDER].includes(user.role) ? (
                <ImportExcel onTasksImported={handleImportTasks} />
              ) : (
                <Navigate to="/" />
              )
            }
          />
          <Route
            path="/admin/users"
            element={
              user.role === UserRole.ADMIN ? (
                <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
                  <h2 className="text-xl font-bold mb-6">Gestión de Usuarios</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 border-b">
                        <tr>
                          <th className="p-4 text-xs font-bold text-slate-500 uppercase">Nombre</th>
                          <th className="p-4 text-xs font-bold text-slate-500 uppercase">Email</th>
                          <th className="p-4 text-xs font-bold text-slate-500 uppercase">Rol</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {INITIAL_USERS.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-50">
                            <td className="p-4 font-medium text-slate-700">{u.name}</td>
                            <td className="p-4 text-slate-600">{u.email}</td>
                            <td className="p-4">
                              <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-[10px] font-bold uppercase">
                                {u.role}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <Navigate to="/" />
              )
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
