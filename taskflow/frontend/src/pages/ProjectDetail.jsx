import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createTaskApi, updateTaskApi } from "../api/task.api";
import { getProjectDetailApi } from "../api/project.api";
import { useAuth } from "../context/AuthContext";

const columns = ["TODO", "IN_PROGRESS", "DONE"];

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: "", description: "", priority: "MEDIUM", dueDate: "", assigneeId: "" });

  useEffect(() => {
    getProjectDetailApi(id).then(({ data }) => setProject(data.data));
  }, [id]);

  const myMembership = useMemo(
    () => project?.members?.find((m) => m.userId === user?.id),
    [project, user]
  );
  const canManage = user?.role === "ADMIN" || myMembership?.role === "ADMIN";

  const createTask = async (e) => {
    e.preventDefault();
    await createTaskApi({ ...taskForm, projectId: id, dueDate: taskForm.dueDate || null, assigneeId: taskForm.assigneeId || null });
    const { data } = await getProjectDetailApi(id);
    setProject(data.data);
    setTaskForm({ title: "", description: "", priority: "MEDIUM", dueDate: "", assigneeId: "" });
  };

  const moveTask = async (taskId, status) => {
    await updateTaskApi(taskId, { status });
    const { data } = await getProjectDetailApi(id);
    setProject(data.data);
  };

  if (!project) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-bold">{project.name}</h1>
        <p className="text-slate-600">{project.description}</p>
        <span className="mt-2 inline-block rounded bg-indigo-100 px-2 py-1 text-xs text-indigo-700">{project.status}</span>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {project.members.map((member) => (
            <span key={member.id} className="rounded bg-slate-200 px-2 py-1">{member.user.name}</span>
          ))}
        </div>
      </div>

      {canManage && (
        <form onSubmit={createTask} className="grid gap-2 rounded-xl bg-white p-4 shadow-sm">
          <h3 className="font-semibold">Add Task</h3>
          <input className="rounded border p-2" required placeholder="Title" value={taskForm.title} onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))} />
          <textarea className="rounded border p-2" placeholder="Description" value={taskForm.description} onChange={(e) => setTaskForm((p) => ({ ...p, description: e.target.value }))} />
          <div className="grid gap-2 md:grid-cols-3">
            <select className="rounded border p-2" value={taskForm.priority} onChange={(e) => setTaskForm((p) => ({ ...p, priority: e.target.value }))}>
              <option value="LOW">LOW</option><option value="MEDIUM">MEDIUM</option><option value="HIGH">HIGH</option>
            </select>
            <input type="date" className="rounded border p-2" value={taskForm.dueDate} onChange={(e) => setTaskForm((p) => ({ ...p, dueDate: e.target.value }))} />
            <select className="rounded border p-2" value={taskForm.assigneeId} onChange={(e) => setTaskForm((p) => ({ ...p, assigneeId: e.target.value }))}>
              <option value="">Unassigned</option>
              {project.members.map((m) => <option key={m.user.id} value={m.user.id}>{m.user.name}</option>)}
            </select>
          </div>
          <button className="w-fit rounded bg-indigo-600 px-4 py-2 text-white">Add Task</button>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {columns.map((col) => (
          <div key={col} className="rounded-xl bg-white p-3 shadow-sm">
            <h3 className="mb-2 font-semibold">{col}</h3>
            <div className="space-y-2">
              {project.tasks.filter((t) => t.status === col).map((task) => {
                const overdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "DONE";
                return (
                  <div key={task.id} className={`rounded border p-2 ${overdue ? "border-red-500 bg-red-50" : ""}`}>
                    <button className="text-left font-medium hover:underline" onClick={() => navigate(`/tasks/${task.id}`)}>{task.title}</button>
                    <p className="text-xs">{task.priority} | {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}</p>
                    <div className="mt-2 flex gap-1">
                      {columns.map((status) => (
                        <button key={status} onClick={() => moveTask(task.id, status)} className="rounded bg-slate-200 px-2 py-1 text-xs">{status}</button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
