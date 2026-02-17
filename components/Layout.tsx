
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { UserRole, User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return <>{children}</>;

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊', roles: [UserRole.ADMIN, UserRole.LIDER, UserRole.COLABORADOR, UserRole.LECTOR] },
    { path: '/tasks', label: 'Tareas', icon: '📋', roles: [UserRole.ADMIN, UserRole.LIDER, UserRole.COLABORADOR, UserRole.LECTOR] },
    { path: '/admin/import', label: 'Importar Excel', icon: '📥', roles: [UserRole.ADMIN, UserRole.LIDER] },
    { path: '/admin/users', label: 'Usuarios', icon: '👥', roles: [UserRole.ADMIN] },
  ];

  const filteredNav = navItems.filter(item => item.roles.includes(user.role));

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-900 text-white flex-shrink-0 shadow-xl hidden md:flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold tracking-tight">EME Tracker</h1>
          <p className="text-indigo-300 text-sm">Gestión de Proyectos</p>
        </div>
        
        <nav className="flex-1 mt-6 px-4 space-y-2">
          {filteredNav.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname === item.path ? 'bg-indigo-700 text-white' : 'text-indigo-100 hover:bg-indigo-800'
              }`}
            >
              <span>{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-indigo-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-indigo-300 capitalize">{user.role}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full text-left px-4 py-2 text-sm text-indigo-200 hover:text-white transition-colors flex items-center gap-2"
          >
            <span>🚪</span> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white h-16 border-b flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-slate-800">
            {navItems.find(i => i.path === location.pathname)?.label || 'Detalle'}
          </h2>
          <div className="flex items-center gap-4">
             <span className="text-sm text-slate-500">{new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          </div>
        </header>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
