const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export function getModulFileUrl(modulId) {
  return `${API_URL}/modul/${modulId}/file`;
}

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("access_token");
  const isFormData = options.body instanceof FormData;
  const headers = {
    Accept: "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server. Pastikan backend Laravel (php artisan serve) sedang berjalan.",
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:expired"));
    }

    const validationMessage = data?.errors
      ? Object.values(data.errors).flat().join(" ")
      : "";

    const defaultStatusMessages = {
      401: "Sesi tidak valid atau Anda belum login.",
      403: "Anda tidak memiliki izin untuk melakukan aksi ini.",
      404: "Data tidak ditemukan.",
      409: "Terjadi konflik data (misalnya email sudah terdaftar).",
      422: "Data yang dikirim tidak valid.",
    };

    const message =
      validationMessage ||
      data?.message ||
      defaultStatusMessages[response.status] ||
      `Request gagal dengan status ${response.status}`;

    const error = new Error(message);
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
}
