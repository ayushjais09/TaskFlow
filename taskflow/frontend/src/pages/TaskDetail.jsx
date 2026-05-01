import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getTaskDetailApi, updateTaskApi } from "../api/task.api";
import { getProjectDetailApi } from "../api/project.api";
import { useAuth } from "../context/AuthContext";

export default function TaskDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [projectMembers, setProjectMembers] = useState([]);
  const [form, setForm] = useState(null);

  useEffect(() => {
    getTaskDetailApi(id).then(async ({ data }) => {
      const taskData = data.data;
      setTask(taskData);
      setForm({
        title: taskData.title,
        description: taskData.description || "",
        status: taskData.status,
        priority: taskData.priority,
        dueDate: taskData.dueDate ? taskData.dueDate.slice(0, 10) : "",
        assigneeId: taskData.assigneeId || ""
      });
      const projectRes = await getProjectDetailApi(taskData.projectId);
      setProjectMembers(projectRes.data.data.members || []);
    });
  }, [id]);

  const canEditAll = useMemo(() => {
    if (!task) return false;
    if (user?.role === "ADMIN") return true;
    const member = projectMembers.find((m) => m.userId === user?.id);
    return member?.role === "ADMIN";
  }, [task, user, projectMembers]);

  const save = async (e) => {
    e.preventDefault();
    const payload = canEditAll ? form : { status: form.status };
    await updateTaskApi(id, payload);
    toast.success("Task updated");
  };

  if (!form) return <div>Loading...</div>;

  return (
    <form onSubmit={save} className="space-y-3 rounded-xl bg-white p-4 shadow-sm">
      <h1 className="text-2xl font-bold">Task Detail</h1>
      <input disabled={!canEditAll} className="w-full rounded border p-2" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
      <textarea disabled={!canEditAll} className="w-full rounded border p-2" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
      <select className="w-full rounded border p-2" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
        <option value="TODO">TODO</option><option value="IN_PROGRESS">IN_PROGRESS</option><option value="DONE">DONE</option>
      </select>
      <select disabled={!canEditAll} className="w-full rounded border p-2" value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}>
        <option value="LOW">LOW</option><option value="MEDIUM">MEDIUM</option><option value="HIGH">HIGH</option>
      </select>
      <input disabled={!canEditAll} type="date" className="w-full rounded border p-2" value={form.dueDate} onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))} />
      <select disabled={!canEditAll} className="w-full rounded border p-2" value={form.assigneeId} onChange={(e) => setForm((p) => ({ ...p, assigneeId: e.target.value }))}>
        <option value="">Unassigned</option>
        {projectMembers.map((m) => <option key={m.user.id} value={m.user.id}>{m.user.name}</option>)}
      </select>
      <button className="rounded bg-indigo-600 px-4 py-2 text-white">Save</button>
    </form>
  );
}
