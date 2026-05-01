import { Link, NavLink, Outlet } from "react-router-dom";
import { Home, FolderKanban, Users, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AppLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link to="/dashboard" className="text-xl font-bold text-indigo-600">TaskFlow</Link>
          <div className="flex items-center gap-3 text-sm">
            <span>{user?.name} ({user?.role})</span>
            <button onClick={logout} className="flex items-center gap-1 rounded bg-slate-900 px-3 py-1 text-white">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-12 gap-4 p-4">
        <aside className="col-span-12 rounded-xl bg-white p-3 md:col-span-3">
          <nav className="space-y-1">
            <NavLink to="/dashboard" className="flex items-center gap-2 rounded px-3 py-2 hover:bg-slate-100"><Home size={16} /> Dashboard</NavLink>
            <NavLink to="/projects" className="flex items-center gap-2 rounded px-3 py-2 hover:bg-slate-100"><FolderKanban size={16} /> Projects</NavLink>
            {user?.role === "ADMIN" && (
              <NavLink to="/admin/users" className="flex items-center gap-2 rounded px-3 py-2 hover:bg-slate-100"><Users size={16} /> Users</NavLink>
            )}
          </nav>
        </aside>
        <main className="col-span-12 md:col-span-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
