import {
  Eye,
  FileImage,
  FileText,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, getModulFileUrl } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function FileLink({ url, name }) {
  if (!url) {
    return <span className="text-neutral-400">-</span>;
  }

  const isImage = /\.(jpe?g|png|gif|webp)$/i.test(name ?? "");
  const Icon = isImage ? FileImage : FileText;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-neutral-900 inline-flex items-center gap-1.5 underline-offset-4 hover:underline font-medium"
    >
      <Icon className="size-4 text-neutral-500" />
      <span>{name ?? "Lihat berkas"}</span>
    </a>
  );
}

export default function ModulPage() {
  const { token } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    async function loadModul() {
      try {
        const data = await apiRequest("/modul");
        setRecords(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadModul();
  }, []);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return records;
    return records.filter((item) => {
      const mapelName = item.mata_pelajaran?.nama_mapel || "";
      return (
        item.judul?.toLowerCase().includes(q) ||
        item.kelas?.toLowerCase().includes(q) ||
        item.deskripsi?.toLowerCase().includes(q) ||
        mapelName.toLowerCase().includes(q)
      );
    });
  }, [records, keyword]);

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Hapus modul "${item.judul}" beserta berkasnya?`,
    );
    if (!confirmed) return;

    setError("");
    setSuccessMessage("");
    setDeletingId(item.id);

    try {
      await apiRequest(`/modul/${item.id}`, { method: "DELETE" });
      setRecords((current) => current.filter((m) => m.id !== item.id));
      setSuccessMessage("Modul berhasil dihapus.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold text-neutral-900">
            Data Modul Pembelajaran
            <span className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700 border border-neutral-200">
              {records.length}
            </span>
          </h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            Kelola dan akses modul pembelajaran inklusif beserta berkas
            pendukungnya.
          </p>
        </div>

        {token && (
          <Link
            to="/modul/new"
            className="inline-flex items-center gap-2 h-9 px-4 rounded-md bg-neutral-900 text-white text-sm font-medium shadow-xs hover:bg-neutral-800 transition-colors"
          >
            <Plus className="size-4" />
            <span>Tambah Modul</span>
          </Link>
        )}
      </div>

      {successMessage && (
        <div className="p-3 text-sm text-emerald-800 rounded-lg bg-emerald-50 border border-emerald-200">
          {successMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3 text-sm text-red-700 rounded-lg bg-red-50 border border-red-200"
        >
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <div className="relative max-w-sm">
        <Search className="text-neutral-400 absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari judul, mata pelajaran, kelas..."
          className="flex h-9 w-full rounded-md border border-neutral-200 bg-transparent pl-9 pr-3 py-1 text-sm shadow-xs transition-colors placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-900"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-neutral-200">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50/80 text-left text-neutral-600">
            <tr>
              <th className="px-4 py-3 font-medium w-12">No</th>
              <th className="px-4 py-3 font-medium">Judul Modul</th>
              <th className="px-4 py-3 font-medium">Mata Pelajaran</th>
              <th className="px-4 py-3 font-medium">Kelas</th>
              <th className="px-4 py-3 font-medium">Berkas</th>
              <th className="px-4 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td
                  colSpan={6}
                  className="text-neutral-500 px-4 py-10 text-center"
                >
                  <LoaderCircle className="mx-auto size-5 animate-spin" />
                  <span className="sr-only">Memuat data...</span>
                </td>
              </tr>
            )}

            {!loading && filtered.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="text-neutral-500 px-4 py-10 text-center"
                >
                  {records.length === 0
                    ? "Belum ada data modul."
                    : "Data tidak ditemukan."}
                </td>
              </tr>
            )}

            {!loading &&
              filtered.map((item, index) => (
                <tr
                  key={item.id}
                  className="border-t border-neutral-200 hover:bg-neutral-50/60 transition-colors"
                >
                  <td className="px-4 py-3 text-neutral-500">{index + 1}</td>
                  <td className="px-4 py-3 font-medium text-neutral-900">
                    <Link
                      to={`/modul/${item.id}`}
                      className="hover:underline underline-offset-4"
                    >
                      {item.judul}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">
                    {item.mata_pelajaran?.nama_mapel ||
                      (item.mapel_id ? `Mapel #${item.mapel_id}` : "-")}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700 border border-neutral-200">
                      {item.kelas}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <FileLink
                      url={item.file_url ? getModulFileUrl(item.id) : null}
                      name={item.file_name}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/modul/${item.id}`}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-neutral-200 bg-white text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                      >
                        <Eye className="size-3.5" />
                        <span>Detail</span>
                      </Link>

                      {token && (
                        <>
                          <Link
                            to={`/modul/${item.id}/edit`}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-neutral-200 bg-white text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            disabled={deletingId === item.id}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-red-600 text-xs font-medium text-white hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                            <span>
                              {deletingId === item.id ? "Menghapus..." : "Hapus"}
                            </span>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
