import { GraduationCap, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });

      login(data.access_token, data.user);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center p-6 md:p-10 min-h-[70vh]">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center gap-3 mb-8 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-neutral-900 text-white">
            <GraduationCap className="size-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
              Log in to your account
            </h1>
            <p className="text-sm text-neutral-500">
              Enter your email and password below to log in
            </p>
          </div>
        </div>

        {location.state?.message && (
          <div className="p-3 mb-4 text-sm text-emerald-800 rounded-lg bg-emerald-50 border border-emerald-200">
            {location.state.message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3 mb-4 text-sm text-red-700 rounded-lg bg-red-50 border border-red-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid gap-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-neutral-900"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoFocus
              value={form.email}
              onChange={handleChange}
              placeholder="email@example.com"
              className="flex h-9 w-full rounded-md border border-neutral-200 bg-transparent px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-900"
            />
          </div>

          <div className="grid gap-2">
            <label
              htmlFor="password"
              className="text-sm font-medium text-neutral-900"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
              className="flex h-9 w-full rounded-md border border-neutral-200 bg-transparent px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-900"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 h-9 w-full rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-neutral-800 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting && <LoaderCircle className="size-4 animate-spin" />}
            Log in
          </button>

          <div className="text-center text-sm text-neutral-500">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-neutral-900 underline underline-offset-4 hover:text-neutral-700"
            >
              Sign up
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
