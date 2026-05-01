import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getUsersApi, updateUserRoleApi } from "../api/user.api";

export default function UsersAdmin() {
  const [users, setUsers] = useState([]);

  const load = () => getUsersApi().then(({ data }) => setUsers(data.data));
  useEffect(() => { load(); }, []);

  const toggleRole = async (user) => {
    const role = user.role === "ADMIN" ? "MEMBER" : "ADMIN";
    await updateUserRoleApi(user.id, { role });
    toast.success("Role updated");
    await load();
  };

  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <h1 className="mb-3 text-2xl font-bold">User Management</h1>
      <table className="w-full text-left text-sm">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th /></tr></thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t">
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{new Date(user.createdAt).toLocaleDateString()}</td>
              <td><button className="rounded bg-slate-900 px-2 py-1 text-white" onClick={() => toggleRole(user)}>Toggle Role</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
