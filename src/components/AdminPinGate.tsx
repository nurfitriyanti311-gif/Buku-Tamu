// Komponen gerbang PIN untuk membatasi akses ke halaman petugas.
import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { verifyAdminPin } from '../lib/storage';

interface AdminPinGateProps {
  storedPin: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function AdminPinGate({ storedPin, onSuccess, onCancel }: AdminPinGateProps) {
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!verifyAdminPin(pinInput, storedPin)) {
      setError('PIN petugas salah, contoh PIN awal: 1234.');
      inputRef.current?.focus();
      return;
    }
    setError(null);
    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex items-center gap-2 text-blue-700">
        <Lock className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="text-sm font-medium">Akses Petugas</span>
      </div>
      <h2 className="mt-1 text-2xl font-semibold text-neutral-900">Masuk Halaman Petugas</h2>
      <p className="mt-2 text-base text-neutral-600">
        Masukkan PIN petugas untuk melihat riwayat kunjungan dan mengelola data.
      </p>

      <div className="mt-6">
        <label htmlFor="admin-pin-input" className="block text-sm font-medium text-neutral-900">
          PIN Petugas
        </label>
        <input
          ref={inputRef}
          id="admin-pin-input"
          name="adminPin"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          value={pinInput}
          onChange={(event) => {
            setPinInput(event.target.value);
            if (error) {
              setError(null);
            }
          }}
          placeholder="Masukkan 4 digit PIN"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'admin-pin-error' : undefined}
          className={`mt-2 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            error ? 'border-red-700' : 'border-neutral-200'
          }`}
        />
        {error ? (
          <p id="admin-pin-error" className="mt-2 text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-base font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Kembali ke Buku Tamu</span>
        </button>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-6 py-2.5 text-base font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Masuk
        </button>
      </div>
    </form>
  );
}
