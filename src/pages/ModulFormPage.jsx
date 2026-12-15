import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

const ACCEPTED_FILES = ".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ModulFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    deskripsi: "",
    kelas: "",
    mapel_id: "",
  });
  const [mapelList, setMapelList] = useState([]);
  const [file, setFile] = useState(null);
  const [currentFileName, setCurrentFileName] = useState("");
  const [removeFile, setRemoveFile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadInitialData() {
      try {
        const mapelData = await apiRequest("/mata-pelajaran");
        setMapelList(mapelData);

        if (isEdit) {
          const modulData = await apiRequest(`/modul/${id}`);
          setForm({
            judul: modulData.judul ?? "",
            deskripsi: modulData.deskripsi ?? "",
            kelas: modulData.kelas ?? "",
            mapel_id: modulData.mapel_id ? String(modulData.mapel_id) : "",
          });
          setCurrentFileName(modulData.file_name || "");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, [id, isEdit]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleFileChange(event) {
    const selected = event.target.files[0] || null;
    if (selected && selected.size > MAX_FILE_SIZE) {
      setError("Ukuran file maksimal 5 MB.");
      event.target.value = "";
      setFile(null);
      return;
    }
    setError("");
    setFile(selected);
    if (selected) setRemoveFile(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData();
    formData.append("judul", form.judul);
    formData.append("deskripsi", form.deskripsi);
    formData.append("kelas", form.kelas);
    if (form.mapel_id) formData.append("mapel_id", form.mapel_id);
    if (file) formData.append("file", file);

    if (isEdit) {
      formData.append("_method", "PATCH");
      if (!file && removeFile) formData.append("remove_file", "1");
    }

    try {
      const data = await apiRequest(isEdit ? `/modul/${id}` : "/modul", {
        method: "POST",
        body: formData,
      });

      navigate(`/modul/${data.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="p-16 text-center text-neutral-500">
        <LoaderCircle className="mx-auto size-6 animate-spin" />
        <p className="mt-3 text-sm">Memuat form...</p>
      </div>
    );
  }

  return (
    <div className="p-5 md:p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <Link
          to={isEdit ? `/modul/${id}` : "/"}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft className="size-4" />
          Batal & Kembali
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900">
          {isEdit ? "Edit Modul Pembelajaran" : "Tambah Modul Pembelajaran"}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Lengkapi data modul dan unggah berkas pendukung jika diperlukan.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 mb-6 text-sm text-red-700 rounded-lg bg-red-50 border border-red-200"
        >
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid gap-2">
          <label
            htmlFor="judul"
            className="text-sm font-medium text-neutral-900"
          >
            Judul Modul
          </label>
          <input
            id="judul"
            name="judul"
            value={form.judul}
            onChange={handleChange}
            placeholder="Contoh: Pengenalan Pecahan Dasar"
            className="flex h-9 w-full rounded-md border border-neutral-200 bg-transparent px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-900"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <label
              htmlFor="kelas"
              className="text-sm font-medium text-neutral-900"
            >
              Kelas
            </label>
            <input
              id="kelas"
              name="kelas"
              value={form.kelas}
              onChange={handleChange}
              placeholder="Contoh: Kelas 4 SD"
              className="flex h-9 w-full rounded-md border border-neutral-200 bg-transparent px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-900"
            />
          </div>

          <div className="grid gap-2">
            <label
              htmlFor="mapel_id"
              className="text-sm font-medium text-neutral-900"
            >
              Mata Pelajaran (opsional)
            </label>
            <select
              id="mapel_id"
              name="mapel_id"
              value={form.mapel_id}
              onChange={handleChange}
              className="flex h-9 w-full rounded-md border border-neutral-200 bg-white px-3 py-1 text-sm shadow-xs transition-colors focus:outline-hidden focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-900"
            >
              <option value="">-- Pilih Mata Pelajaran --</option>
              {mapelList.map((mapel) => (
                <option key={mapel.id} value={mapel.id}>
                  {mapel.nama_mapel}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-2">
          <label
            htmlFor="deskripsi"
            className="text-sm font-medium text-neutral-900"
          >
            Deskripsi Modul
          </label>
          <textarea
            id="deskripsi"
            name="deskripsi"
            rows={5}
            value={form.deskripsi}
            onChange={handleChange}
            placeholder="Tuliskan ringkasan materi modul pembelajaran..."
            className="flex w-full rounded-md border border-neutral-200 bg-transparent px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-900/20 focus:border-neutral-900"
          />
        </div>

        <div className="grid gap-2">
          <label
            htmlFor="file"
            className="text-sm font-medium text-neutral-900"
          >
            Berkas Modul (opsional, maks. 5 MB)
          </label>
          <input
            id="file"
            name="file"
            type="file"
            accept={ACCEPTED_FILES}
            onChange={handleFileChange}
            className="flex w-full rounded-md border border-neutral-200 bg-transparent px-3 py-2 text-sm shadow-xs file:mr-3 file:rounded-md file:border-0 file:bg-neutral-100 file:px-3 file:py-1 file:text-xs file:font-medium file:text-neutral-700 hover:file:bg-neutral-200"
          />
          <p className="text-xs text-neutral-500">
            Format yang diizinkan: PDF, DOC, DOCX, PPT, PPTX, JPG, JPEG, PNG.
          </p>

          {isEdit && currentFileName && !file && (
            <label className="mt-2 flex items-center gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={removeFile}
                onChange={(e) => setRemoveFile(e.target.checked)}
              />
              Hapus berkas saat ini ({currentFileName})
            </label>
          )}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 h-10 w-full rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-neutral-800 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting && <LoaderCircle className="size-4 animate-spin" />}
            {submitting
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : "Simpan Modul"}
          </button>
        </div>
      </form>
    </div>
  );
}
