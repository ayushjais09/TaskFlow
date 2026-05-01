import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { createProjectApi } from "../api/project.api";
import { useProjects } from "../context/ProjectContext";
import { useAuth } from "../context/AuthContext";

export default function Projects() {
  const { projects, refreshProjects } = useProjects();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [newProject, setNewProject] = useState({ name: "", description: "" });

  const filtered = useMemo(
    () =>
      projects.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) &&
          (!status || p.status === status)
      ),
    [projects, search, status]
  );

  const create = async (e) => {
    e.preventDefault();
    await createProjectApi(newProject);
    setNewProject({ name: "", description: "" });
    await refreshProjects();
    toast.success("Project created");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input className="rounded border p-2" placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="rounded border p-2" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>
      {user?.role === "ADMIN" && (
        <form className="grid gap-2 rounded-xl bg-white p-4 shadow-sm" onSubmit={create}>
          <h3 className="font-semibold">New Project</h3>
          <input className="rounded border p-2" required value={newProject.name} onChange={(e) => setNewProject((p) => ({ ...p, name: e.target.value }))} placeholder="Project name" />
          <textarea className="rounded border p-2" value={newProject.description} onChange={(e) => setNewProject((p) => ({ ...p, description: e.target.value }))} placeholder="Description" />
          <button className="w-fit rounded bg-indigo-600 px-4 py-2 text-white">Create</button>
        </form>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((project) => {
          const stats = {
            TODO: project.tasks?.filter((t) => t.status === "TODO").length || 0,
            IN_PROGRESS: project.tasks?.filter((t) => t.status === "IN_PROGRESS").length || 0,
            DONE: project.tasks?.filter((t) => t.status === "DONE").length || 0
          };
          return (
            <Link key={project.id} to={`/projects/${project.id}`} className="rounded-xl bg-white p-4 shadow-sm">
              <h3 className="text-lg font-semibold">{project.name}</h3>
              <p className="text-sm text-slate-500">{project.description}</p>
              <p className="mt-2 text-sm">Members: {project.members?.length || 0}</p>
              <p className="text-xs text-slate-500">TODO {stats.TODO} | IN_PROGRESS {stats.IN_PROGRESS} | DONE {stats.DONE}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
