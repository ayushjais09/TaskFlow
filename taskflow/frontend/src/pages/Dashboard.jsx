import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link } from "react-router-dom";
import { useProjects } from "../context/ProjectContext";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { projects } = useProjects();
  const { user } = useAuth();

  const allTasks = useMemo(() => projects.flatMap((p) => p.tasks || []), [projects]);
  const myTasks = allTasks.filter((t) => t.assigneeId === user?.id);
  const overdue = allTasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "DONE");
  const done = allTasks.filter((t) => t.status === "DONE");
  const recent = [...allTasks].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5);

  const chartData = ["TODO", "IN_PROGRESS", "DONE"].map((status) => ({
    status,
    count: allTasks.filter((task) => task.status === status).length
  }));

  const cards = [
    { label: "Total Projects", value: projects.length },
    { label: "My Tasks", value: myTasks.length },
    { label: "Overdue Tasks", value: overdue.length },
    { label: "Done Tasks", value: done.length }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{card.label}</p>
            <h2 className="text-2xl font-bold">{card.value}</h2>
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <h3 className="mb-3 font-semibold">Tasks by Status</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#4f46e5" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold">Recent Activity</h3>
          <ul className="space-y-2 text-sm">
            {recent.map((task) => <li key={task.id}>{task.title} - {task.status}</li>)}
          </ul>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold">Quick Links</h3>
          <ul className="space-y-2">
            {projects.slice(0, 5).map((project) => (
              <li key={project.id}>
                <Link className="text-indigo-600 hover:underline" to={`/projects/${project.id}`}>{project.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
