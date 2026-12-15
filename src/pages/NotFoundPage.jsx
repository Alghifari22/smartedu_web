import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="p-10 text-center max-w-md mx-auto my-12">
      <h1 className="text-6xl font-bold text-neutral-900 mb-3">404</h1>
      <p className="text-lg font-semibold text-neutral-800 mb-2">
        Halaman Tidak Ditemukan
      </p>
      <p className="text-sm text-neutral-500 mb-6">
        Maaf, halaman yang Anda tuju tidak tersedia.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center h-9 px-4 rounded-md bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
      >
        Kembali ke Daftar Modul
      </Link>
    </div>
  );
}
