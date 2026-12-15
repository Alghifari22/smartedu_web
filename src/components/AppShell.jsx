import {
  Book,
  BookOpen,
  GraduationCap,
  LogIn,
  LogOut,
  Menu,
  Plus,
  UserPlus,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function AppShell({ children }) {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
    navigate("/login");
  }

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-neutral-200/80 text-neutral-900"
        : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
    }`;

  return (
    <div className="min-h-screen flex bg-[#fafafa] text-neutral-900">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#fafafa] border-r border-neutral-200/80 p-3">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-2 py-2.5 mb-4 rounded-lg hover:bg-neutral-100 transition-colors"
        >
          <div className="bg-neutral-900 text-white flex aspect-square size-8 items-center justify-center rounded-md">
            <GraduationCap className="size-5" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold text-neutral-900">
              SmartEdu
            </span>
            <span className="truncate text-xs text-neutral-500">
              Inclusion Portal
            </span>
          </div>
        </Link>

        <div className="px-2 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-neutral-400">
          Platform
        </div>
        <nav className="flex-1 space-y-1">
          <NavLink to="/" end className={navLinkClass}>
            <Book className="size-4" />
            <span>Daftar Modul</span>
          </NavLink>

          {token && (
            <>
              <NavLink to="/mata-pelajaran" className={navLinkClass}>
                <BookOpen className="size-4" />
                <span>Mata Pelajaran</span>
              </NavLink>
              <NavLink to="/modul/new" className={navLinkClass}>
                <Plus className="size-4" />
                <span>Tambah Modul</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="border-t border-neutral-200/80 pt-3 mt-3">
          {token ? (
            <div className="space-y-2">
              <div className="px-2 py-1.5 rounded-lg bg-white border border-neutral-200/80">
                <p className="text-xs font-semibold text-neutral-900 truncate">
                  {user?.name || "Pengguna"}
                </p>
                {user?.email && (
                  <p className="text-[11px] text-neutral-500 truncate">
                    {user.email}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
              >
                <LogOut className="size-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Link
                to="/login"
                className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                <LogIn className="size-4" />
                <span>Log in</span>
              </Link>
              <Link
                to="/register"
                className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium bg-neutral-900 text-white hover:bg-neutral-800 transition-colors"
              >
                <UserPlus className="size-4" />
                <span>Register</span>
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area (Inset style matching hmvc_react_smarteduinclusion) */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-200/70 bg-white/95 backdrop-blur px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden inline-flex items-center justify-center rounded-md p-1.5 text-neutral-600 hover:bg-neutral-100 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
            <Link to="/" className="md:hidden flex items-center gap-2 font-semibold text-sm">
              <GraduationCap className="size-5" />
              <span>SmartEdu</span>
            </Link>
            <span className="hidden md:inline text-sm font-medium text-neutral-500">
              Sistem Informasi Pembelajaran Inklusif
            </span>
          </div>

          <div className="flex items-center gap-2">
            {token ? (
              <span className="text-xs text-neutral-500">
                Masuk sebagai{" "}
                <span className="font-semibold text-neutral-900">
                  {user?.name}
                </span>
              </span>
            ) : (
              <div className="flex items-center gap-2 md:hidden">
                <Link
                  to="/login"
                  className="text-xs font-medium px-3 py-1.5 rounded-md border border-neutral-200 hover:bg-neutral-50"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-medium px-3 py-1.5 rounded-md bg-neutral-900 text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-b border-neutral-200 bg-white px-4 py-3 space-y-1">
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              <Book className="size-4" />
              <span>Daftar Modul</span>
            </NavLink>
            {token && (
              <>
                <NavLink
                  to="/mata-pelajaran"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <BookOpen className="size-4" />
                  <span>Mata Pelajaran</span>
                </NavLink>
                <NavLink
                  to="/modul/new"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <Plus className="size-4" />
                  <span>Tambah Modul</span>
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="size-4" />
                  <span>Logout</span>
                </button>
              </>
            )}
          </div>
        )}

        <main className="flex-1 p-4 md:p-6">
          <div className="mx-auto max-w-6xl bg-white rounded-xl border border-neutral-200/80 shadow-xs min-h-[calc(100vh-7rem)]">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
