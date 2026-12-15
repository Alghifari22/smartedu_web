import { Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell";
import LoginPage from "./pages/LoginPage";
import MataPelajaranPage from "./pages/MataPelajaranPage";
import ModulDetailPage from "./pages/ModulDetailPage";
import ModulFormPage from "./pages/ModulFormPage";
import ModulPage from "./pages/ModulPage";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/RegisterPage";
import ProtectedRoute from "./routes/ProtectedRoute";

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<ModulPage />} />
        <Route path="/modul/:id" element={<ModulDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/modul/new" element={<ModulFormPage />} />
          <Route path="/modul/:id/edit" element={<ModulFormPage />} />
          <Route path="/mata-pelajaran" element={<MataPelajaranPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppShell>
  );
}
