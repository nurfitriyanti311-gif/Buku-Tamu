// Komponen Langkah 1 dari 3 untuk identifikasi tamu terdaftar maupun pendaftaran tamu baru.
import { useRef, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Search, UserPlus } from 'lucide-react';
import { STEP_ONE_ASSETS, type GuestRecord } from '../config';
import { formatPhoneDisplay, normalizePhoneNumber } from '../lib/format';
import {
  createGuestRecord,
  findGuestByPhone,
  validateNewGuestForm,
  validateSearchPhone,
  type NewGuestFieldName,
  type NewGuestFormErrors,
  type NewGuestFormInput,
} from '../lib/storage';

type StepOneMode = 'choice' | 'search' | 'found' | 'not-found' | 'register';

interface StepGuestIdentityProps {
  guests: GuestRecord[];
  onSelectExistingGuest: (guest: GuestRecord) => void;
  onRegisterNewGuest: (guest: GuestRecord) => void;
}

export function StepGuestIdentity({
  guests,
  onSelectExistingGuest,
  onRegisterNewGuest,
}: StepGuestIdentityProps) {
  const [mode, setMode] = useState<StepOneMode>('choice');
  const [searchPhone, setSearchPhone] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);
  const [foundGuest, setFoundGuest] = useState<GuestRecord | null>(null);

  const [formInput, setFormInput] = useState<NewGuestFormInput>({
    fullName: '',
    phoneNumber: '',
    address: '',
    organization: '',
  });
  const [formErrors, setFormErrors] = useState<NewGuestFormErrors>({});
  const [duplicateGuest, setDuplicateGuest] = useState<GuestRecord | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const fullNameRef = useRef<HTMLInputElement>(null);
  const phoneNumberRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const organizationRef = useRef<HTMLInputElement>(null);

  function resetToChoice() {
    setMode('choice');
    setSearchError(null);
    setFoundGuest(null);
    setFormErrors({});
    setDuplicateGuest(null);
  }

  function openRegisterWithPhone(prefillPhone: string) {
    setFormInput({
      fullName: '',
      phoneNumber: prefillPhone,
      address: '',
      organization: '',
    });
    setFormErrors({});
    setDuplicateGuest(null);
    setMode('register');
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = validateSearchPhone(searchPhone);
    if (error) {
      setSearchError(error);
      searchInputRef.current?.focus();
      return;
    }

    setSearchError(null);
    const matched = findGuestByPhone(guests, searchPhone);
    if (matched) {
      setFoundGuest(matched);
      setMode('found');
    } else {
      setFoundGuest(null);
      setMode('not-found');
    }
  }

  function handleRegisterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateNewGuestForm(formInput);
    setFormErrors(errors);

    const fieldOrder: NewGuestFieldName[] = [
      'fullName',
      'phoneNumber',
      'address',
      'organization',
    ];
    const firstErrorField = fieldOrder.find((field) => Boolean(errors[field]));

    if (firstErrorField) {
      const refMap = {
        fullName: fullNameRef,
        phoneNumber: phoneNumberRef,
        address: addressRef,
        organization: organizationRef,
      };
      refMap[firstErrorField].current?.focus();
      return;
    }

    const existing = findGuestByPhone(guests, formInput.phoneNumber);
    if (existing) {
      setDuplicateGuest(existing);
      return;
    }

    const created = createGuestRecord(formInput);
    onRegisterNewGuest(created);
  }

  if (mode === 'choice') {
    return (
      <div>
        <p className="text-sm font-medium text-blue-700">Langkah 1 dari 3</p>
        <h2 className="mt-1 text-2xl font-semibold text-neutral-900">
          Identifikasi Status Tamu
        </h2>
        <p className="mt-2 text-base text-neutral-600">
          Apakah Anda sudah pernah berkunjung sebelumnya?
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-xl bg-neutral-50 p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <img
                    src={STEP_ONE_ASSETS.returningGuestLogo.src}
                    alt={STEP_ONE_ASSETS.returningGuestLogo.alt}
                    className="h-10 w-10 shrink-0 rounded-full object-contain"
                  />
                  <h3 className="text-lg font-semibold text-neutral-900">Tamu</h3>
                </div>
              </div>
              <p className="mt-2 text-sm text-neutral-600">
                Sudah pernah berkunjung sebelumnya dan terdaftar di sistem.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchError(null);
                setMode('search');
              }}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-base font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>Masuk sebagai Tamu</span>
            </button>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl bg-neutral-50 p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <img
                    src={STEP_ONE_ASSETS.newGuestLogo.src}
                    alt={STEP_ONE_ASSETS.newGuestLogo.alt}
                    className="h-10 w-10 shrink-0 rounded-full object-contain"
                  />
                  <h3 className="text-lg font-semibold text-neutral-900">Tamu Baru</h3>
                </div>
                <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                  Baru
                </span>
              </div>
              <p className="mt-2 text-sm text-neutral-600">
                Belum pernah berkunjung sebelumnya atau baru pertama kali datang.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openRegisterWithPhone('')}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-700 bg-white px-4 py-3 text-base font-medium text-blue-700 transition-colors duration-150 ease-out hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>Daftar sebagai Tamu Baru</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'search') {
    return (
      <form onSubmit={handleSearchSubmit} noValidate>
        <p className="text-sm font-medium text-blue-700">Langkah 1 dari 3</p>
        <h2 className="mt-1 text-2xl font-semibold text-neutral-900">Cari Data Tamu</h2>
        <p className="mt-2 text-base text-neutral-600">
          Masukkan nomor telepon atau WhatsApp yang terdaftar.
        </p>

        <div className="mt-6">
          <label htmlFor="search-phone" className="block text-sm font-medium text-neutral-900">
            Nomor Telepon
          </label>
          <input
            ref={searchInputRef}
            id="search-phone"
            name="searchPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={searchPhone}
            onChange={(event) => {
              setSearchPhone(event.target.value);
              if (searchError) {
                setSearchError(null);
              }
            }}
            placeholder="Contoh: 081234567890"
            aria-invalid={Boolean(searchError)}
            aria-describedby={searchError ? 'search-phone-error' : undefined}
            className={`mt-2 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              searchError ? 'border-red-700' : 'border-neutral-200'
            }`}
          />
          {searchError ? (
            <p id="search-phone-error" className="mt-2 text-sm text-red-800" role="alert">
              {searchError}
            </p>
          ) : null}
        </div>

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={resetToChoice}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-base font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali</span>
          </button>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-2.5 text-base font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Cari</span>
          </button>
        </div>
      </form>
    );
  }

  if (mode === 'found' && foundGuest) {
    return (
      <div>
        <p className="text-sm font-medium text-blue-700">Langkah 1 dari 3</p>
        <h2 className="mt-1 text-2xl font-semibold text-neutral-900">Data Tamu Ditemukan</h2>

        <div
          className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          role="status"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Data Anda sudah terdaftar dan siap digunakan.</span>
        </div>

        <dl className="mt-4 divide-y divide-neutral-200 rounded-xl border border-neutral-200">
          <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
            <dt className="text-sm text-neutral-600">Nama Lengkap</dt>
            <dd className="text-base font-medium text-neutral-900">{foundGuest.fullName}</dd>
          </div>
          <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
            <dt className="text-sm text-neutral-600">Nomor Telepon</dt>
            <dd className="text-base font-medium text-neutral-900 tabular-nums">
              {formatPhoneDisplay(foundGuest.phoneNumber)}
            </dd>
          </div>
          <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
            <dt className="text-sm text-neutral-600">Alamat</dt>
            <dd className="text-base font-medium text-neutral-900">{foundGuest.address}</dd>
          </div>
          <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
            <dt className="text-sm text-neutral-600">Instansi / Perusahaan</dt>
            <dd className="text-base font-medium text-neutral-900">{foundGuest.organization}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={() => setMode('search')}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-base font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectExistingGuest(foundGuest)}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-6 py-2.5 text-base font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            Lanjutkan
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'not-found') {
    return (
      <div>
        <p className="text-sm font-medium text-blue-700">Langkah 1 dari 3</p>
        <h2 className="mt-1 text-2xl font-semibold text-neutral-900">Cari Data Tamu</h2>

        <div
          className="mt-4 flex items-start gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800"
          role="status"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Nomor belum terdaftar</p>
            <p className="mt-1">
              Nomor <span className="font-medium tabular-nums">{searchPhone.trim()}</span> belum
              tercatat di sistem.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={() => setMode('search')}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-base font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali</span>
          </button>
          <button
            type="button"
            onClick={() => openRegisterWithPhone(formatPhoneDisplay(normalizePhoneNumber(searchPhone)))}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-2.5 text-base font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Daftar sebagai Tamu Baru</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleRegisterSubmit} noValidate>
      <p className="text-sm font-medium text-blue-700">Langkah 1 dari 3</p>
      <h2 className="mt-1 text-2xl font-semibold text-neutral-900">Data Tamu Baru</h2>
      <p className="mt-2 text-base text-neutral-600">Lengkapi data diri Anda</p>

      {duplicateGuest ? (
        <div
          className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800"
          role="alert"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-medium">
                Nomor ini sudah terdaftar atas nama {duplicateGuest.fullName} (
                {duplicateGuest.organization}).
              </p>
              <p className="mt-1">
                Anda dapat langsung memakai data lama atau mengubah nomor telepon di bawah.
              </p>
            </div>
          </div>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => onSelectExistingGuest(duplicateGuest)}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Pakai Data Lama
            </button>
          </div>
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="guest-full-name" className="block text-sm font-medium text-neutral-900">
            Nama Lengkap
          </label>
          <input
            ref={fullNameRef}
            id="guest-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            value={formInput.fullName}
            onChange={(event) => {
              setFormInput((prev) => ({ ...prev, fullName: event.target.value }));
              if (formErrors.fullName) {
                setFormErrors((prev) => ({ ...prev, fullName: undefined }));
              }
            }}
            placeholder="Contoh: Budi Santoso"
            aria-invalid={Boolean(formErrors.fullName)}
            aria-describedby={formErrors.fullName ? 'guest-full-name-error' : undefined}
            className={`mt-2 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              formErrors.fullName ? 'border-red-700' : 'border-neutral-200'
            }`}
          />
          {formErrors.fullName ? (
            <p id="guest-full-name-error" className="mt-1 text-sm text-red-800" role="alert">
              {formErrors.fullName}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="guest-phone" className="block text-sm font-medium text-neutral-900">
            Nomor Telepon
          </label>
          <input
            ref={phoneNumberRef}
            id="guest-phone"
            name="phoneNumber"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={formInput.phoneNumber}
            onChange={(event) => {
              setFormInput((prev) => ({ ...prev, phoneNumber: event.target.value }));
              if (formErrors.phoneNumber) {
                setFormErrors((prev) => ({ ...prev, phoneNumber: undefined }));
              }
              if (duplicateGuest) {
                setDuplicateGuest(null);
              }
            }}
            placeholder="Contoh: 081234567890"
            aria-invalid={Boolean(formErrors.phoneNumber)}
            aria-describedby={formErrors.phoneNumber ? 'guest-phone-error' : 'guest-phone-help'}
            className={`mt-2 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              formErrors.phoneNumber ? 'border-red-700' : 'border-neutral-200'
            }`}
          />
          {formErrors.phoneNumber ? (
            <p id="guest-phone-error" className="mt-1 text-sm text-red-800" role="alert">
              {formErrors.phoneNumber}
            </p>
          ) : (
            <p id="guest-phone-help" className="mt-1 text-sm text-neutral-600">
              Gunakan nomor WhatsApp aktif untuk tautan survei.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="guest-address" className="block text-sm font-medium text-neutral-900">
            Alamat
          </label>
          <input
            ref={addressRef}
            id="guest-address"
            name="address"
            type="text"
            autoComplete="street-address"
            value={formInput.address}
            onChange={(event) => {
              setFormInput((prev) => ({ ...prev, address: event.target.value }));
              if (formErrors.address) {
                setFormErrors((prev) => ({ ...prev, address: undefined }));
              }
            }}
            placeholder="Contoh: Bantul, DIY"
            aria-invalid={Boolean(formErrors.address)}
            aria-describedby={formErrors.address ? 'guest-address-error' : undefined}
            className={`mt-2 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              formErrors.address ? 'border-red-700' : 'border-neutral-200'
            }`}
          />
          {formErrors.address ? (
            <p id="guest-address-error" className="mt-1 text-sm text-red-800" role="alert">
              {formErrors.address}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="guest-organization"
            className="block text-sm font-medium text-neutral-900"
          >
            Instansi / Perusahaan
          </label>
          <input
            ref={organizationRef}
            id="guest-organization"
            name="organization"
            type="text"
            autoComplete="organization"
            value={formInput.organization}
            onChange={(event) => {
              setFormInput((prev) => ({ ...prev, organization: event.target.value }));
              if (formErrors.organization) {
                setFormErrors((prev) => ({ ...prev, organization: undefined }));
              }
            }}
            placeholder="Contoh: PT Maju Jaya / Hotel Maju Jaya"
            aria-invalid={Boolean(formErrors.organization)}
            aria-describedby={formErrors.organization ? 'guest-organization-error' : undefined}
            className={`mt-2 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              formErrors.organization ? 'border-red-700' : 'border-neutral-200'
            }`}
          />
          {formErrors.organization ? (
            <p id="guest-organization-error" className="mt-1 text-sm text-red-800" role="alert">
              {formErrors.organization}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={resetToChoice}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-base font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Kembali</span>
        </button>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-6 py-2.5 text-base font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Lanjutkan
        </button>
      </div>
    </form>
  );
}
