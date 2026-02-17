
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { User, Task, UserRole, TaskStatus, AuditLog } from './types';
import { INITIAL_USERS, INITIAL_TASKS } from './constants';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import TaskDetail from './components/TaskDetail';
import ImportExcel from './components/ImportExcel';
import Login from './components/Login';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('eme_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('eme_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('eme_audit');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('eme_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('eme_audit', JSON.stringify(auditLogs));
  }, [auditLogs]);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('eme_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('eme_user');
  };

  const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const oldTask = { ...t };
        const changes: AuditLog['changes'] = [];
        
        // Identificar cambios para la auditoría
        Object.keys(updates).forEach(key => {
          const k = key as keyof Task;
          if (updates[k] !== undefined && updates[k] !== oldTask[k]) {
            changes.push({
              field: k,
              oldValue: oldTask[k],
              newValue: updates[k]
            });
          }
        });

        // Registrar auditoría si hay cambios
        if (changes.length > 0 && user) {
          const newLog: AuditLog = {
            id: Math.random().toString(36).substr(2, 9),
            taskId: taskId,
            userId: user.id,
            userName: user.name,
            action: 'UPDATE',
            changes,
            timestamp: new Date().toISOString()
          };
          setAuditLogs(prevLogs => [...prevLogs, newLog]);
        }

        // Devolver la tarea actualizada
        return { 
          ...t, 
          ...updates, 
          updatedAt: new Date().toISOString() 
        };
      }
      return t;
    }));
  };

  const handleImportTasks = (newTasks: Task[]) => {
    setTasks(prev => {
      const updated = [...prev];
      newTasks.forEach(newTask => {
        const index = updated.findIndex(t => t.number === newTask.number);
        if (index >= 0) {
          updated[index] = { ...updated[index], ...newTask, updatedAt: new Date().toISOString() };
        } else {
          updated.push(newTask);
        }
      });
      return updated;
    });
  };

  if (!user) return <Login onLogin={handleLogin} />;

  return (
    <Router>
      <Layout user={user} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Dashboard tasks={tasks} />} />
          <Route path="/tasks" element={<TaskList tasks={tasks} user={user} />} />
          <Route path="/tasks/:id" element={<TaskDetail tasks={tasks} onUpdate={handleUpdateTask} user={user} auditLogs={auditLogs} />} />
          <Route 
            path="/admin/import" 
            element={
              [UserRole.ADMIN, UserRole.LIDER].includes(user.role) 
                ? <ImportExcel onTasksImported={handleImportTasks} /> 
                : <Navigate to="/" />
            } 
          />
          <Route 
            path="/admin/users" 
            element={
              user.role === UserRole.ADMIN 
                ? (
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
                          {INITIAL_USERS.map(u => (
                            <tr key={u.id} className="hover:bg-slate-50">
                              <td className="p-4 font-medium text-slate-700">{u.name}</td>
                              <td className="p-4 text-slate-600">{u.email}</td>
                              <td className="p-4">
                                <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-[10px] font-bold uppercase">{u.role}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) 
                : <Navigate to="/" />
            } 
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
