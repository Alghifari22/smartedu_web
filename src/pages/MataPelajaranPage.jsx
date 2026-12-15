import {
  Check,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";

export default function MataPelajaranPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [namaMapel, setNamaMapel] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingNama, setEditingNama] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function loadMapel() {
      try {
        const data = await apiRequest("/mata-pelajaran");
        setRecords(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadMapel();
  }, []);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return records;
    return records.filter((item) =>
      item.nama_mapel?.toLowerCase().includes(q),
    );
  }, [records, keyword]);

  async function handleCreate(event) {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setSubmitting(true);

    try {
      const created = await apiRequest("/mata-pelajaran", {
        method: "POST",
        body: JSON.stringify({ nama_mapel: namaMapel }),
      });
      setRecords((current) => [created, ...current]);
      setNamaMapel("");
      setSuccessMessage("Mata pelajaran berhasil ditambahkan.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(item) {
    setError("");
    setSuccessMessage("");
    setEditingId(item.id);
    setEditingNama(item.nama_mapel);
  }

  async function handleUpdate(id) {
    setError("");
    setSuccessMessage("");
    setBusyId(id);

    try {
      const updated = await apiRequest(`/mata-pelajaran/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ nama_mapel: editingNama }),
      });
      setRecords((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      );
      setEditingId(null);
      setSuccessMessage("Mata pelajaran berhasil diperbarui.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Hapus mata pelajaran "${item.nama_mapel}"?`,
    );
    if (!confirmed) return;

    setError("");
    setSuccessMessage("");
    setBusyId(item.id);

    try {
      await apiRequest(`/mata-pelajaran/${item.id}`, { method: "DELETE" });
      setRecords((current) => current.filter((m) => m.id !== item.id));
      setSuccessMessage("Mata pelajaran berhasil dihapus.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-semibold text-neutral-900">
          Data Mata Pelajaran
          <span className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700 border border-neutral-200">
            {records.length}
          </span>
        </h1>
        <p className="text-sm text-neutral-500 mt-0.5">
          Kelola daftar mata pelajaran untuk pengelompokan modul pembelajaran.
        </p>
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

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <form
          onSubmit={handleCreate}
          noValidate
          className="flex gap-2 flex-1 max-w-md"
        >
          <input
            value={namaMapel}
            onChange={(e) => setNamaMapel(e.target.value)}
            placeholder="Tambah mata pelajaran baru..."
            className="flex h-9 w-full rounded-md border border-neutral-200 bg-transparent px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-900"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-neutral-900 text-white text-sm font-medium shadow-xs hover:bg-neutral-800 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            {submitting ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Plus className="size-4" />
            )}
            <span>Tambah</span>
          </button>
        </form>

        <div className="relative w-full sm:max-w-xs">
          <Search className="text-neutral-400 absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Cari mata pelajaran..."
            className="flex h-9 w-full rounded-md border border-neutral-200 bg-transparent pl-9 pr-3 py-1 text-sm shadow-xs transition-colors placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-900"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-neutral-200">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50/80 text-left text-neutral-600">
            <tr>
              <th className="px-4 py-3 font-medium w-12">No</th>
              <th className="px-4 py-3 font-medium">Nama Mata Pelajaran</th>
              <th className="px-4 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td
                  colSpan={3}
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
                  colSpan={3}
                  className="text-neutral-500 px-4 py-10 text-center"
                >
                  {records.length === 0
                    ? "Belum ada data mata pelajaran."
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
                    {editingId === item.id ? (
                      <input
                        value={editingNama}
                        onChange={(e) => setEditingNama(e.target.value)}
                        className="flex h-8 w-full max-w-sm rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-900/20"
                      />
                    ) : (
                      item.nama_mapel
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {editingId === item.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleUpdate(item.id)}
                            disabled={busyId === item.id}
                            className="inline-flex items-center gap-1 h-8 px-3 rounded-md bg-neutral-900 text-xs font-medium text-white hover:bg-neutral-800 cursor-pointer disabled:opacity-50"
                          >
                            <Check className="size-3.5" />
                            Simpan
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="inline-flex items-center gap-1 h-8 px-3 rounded-md border border-neutral-200 bg-white text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                          >
                            <X className="size-3.5" />
                            Batal
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-neutral-200 bg-white text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            disabled={busyId === item.id}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-red-600 text-xs font-medium text-white hover:bg-red-700 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                            Hapus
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
