import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    try {
      await login(form);
      navigate("/dashboard");
    } catch (error) {
      const details = error.response?.data?.details || [];
      const mapped = Object.fromEntries(details.map((d) => [d.path, d.message]));
      setErrors(mapped);
      toast.error(error.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold">Login</h1>
        <input className="w-full rounded border p-2" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
        {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
        <input className="w-full rounded border p-2" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} />
        {errors.password && <p className="text-sm text-red-600">{errors.password}</p>}
        <button disabled={loading} className="w-full rounded bg-indigo-600 p-2 text-white">Login</button>
        <p className="text-sm">No account? <Link className="text-indigo-600" to="/register">Register</Link></p>
      </form>
    </div>
  );
}
