import {
  ArrowLeft,
  FileImage,
  FileText,
  LoaderCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, getModulFileUrl } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function isImageFile(fileName) {
  return /\.(jpe?g|png|gif|webp)$/i.test(fileName || "");
}

export default function ModulDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [modul, setModul] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadModul() {
      try {
        const data = await apiRequest(`/modul/${id}`);
        setModul(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadModul();
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus modul ini beserta berkasnya? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError("");
    setDeleting(true);

    try {
      await apiRequest(`/modul/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="p-16 text-center text-neutral-500">
        <LoaderCircle className="mx-auto size-6 animate-spin" />
        <p className="mt-3 text-sm">Memuat detail modul...</p>
      </div>
    );
  }

  if (!modul) {
    return (
      <div className="p-8 max-w-lg mx-auto text-center">
        <div className="p-3 mb-4 text-sm text-red-700 rounded-lg bg-red-50 border border-red-200">
          {error || "Modul tidak ditemukan"}
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 hover:underline"
        >
          <ArrowLeft className="size-4" />
          Kembali ke Daftar Modul
        </Link>
      </div>
    );
  }

  const fileUrl = modul.file_url ? getModulFileUrl(modul.id) : null;

  return (
    <div className="p-5 md:p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft className="size-4" />
          Kembali ke Daftar Modul
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 mb-6 text-sm text-red-700 rounded-lg bg-red-50 border border-red-200"
        >
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <div className="space-y-6">
        <div className="border-b border-neutral-200 pb-5">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center rounded-md bg-neutral-900 px-2.5 py-0.5 text-xs font-medium text-white">
              {modul.kelas}
            </span>
            {(modul.mata_pelajaran?.nama_mapel || modul.mapel_id) && (
              <span className="inline-flex items-center rounded-md bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700 border border-neutral-200">
                {modul.mata_pelajaran?.nama_mapel ||
                  `Mapel #${modul.mapel_id}`}
              </span>
            )}
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900">
            {modul.judul}
          </h1>

          {token && (
            <div className="flex items-center gap-2.5 mt-4">
              <Link
                to={`/modul/${id}/edit`}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md border border-neutral-200 bg-white text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition-colors"
              >
                <Pencil className="size-4" />
                Edit Modul
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-red-600 text-sm font-medium text-white hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="size-4" />
                {deleting ? "Menghapus..." : "Hapus Modul"}
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-neutral-700 uppercase tracking-wider">
            Deskripsi Modul
          </h2>
          <p className="text-neutral-700 leading-relaxed whitespace-pre-line">
            {modul.deskripsi}
          </p>
        </div>

        {fileUrl && (
          <div className="p-5 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-3">
            <h2 className="text-sm font-semibold text-neutral-900 flex items-center gap-2">
              {isImageFile(modul.file_name) ? (
                <FileImage className="size-4 text-neutral-600" />
              ) : (
                <FileText className="size-4 text-neutral-600" />
              )}
              Berkas Pendukung
            </h2>

            {isImageFile(modul.file_name) && (
              <img
                src={fileUrl}
                alt={modul.file_name}
                className="max-h-96 rounded-lg border border-neutral-200 bg-white"
              />
            )}

            <div>
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 underline underline-offset-4 hover:text-neutral-700"
              >
                Buka / unduh {modul.file_name}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
