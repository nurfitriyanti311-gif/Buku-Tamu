// Komponen Langkah 2 dari 3 untuk memilih tujuan kunjungan bertemu pegawai atau ke pelayanan publik.
import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Briefcase, Building2, Check, Search, Users } from 'lucide-react';
import {
  PUBLIC_SERVICES,
  type EmployeeRecord,
  type GuestRecord,
  type ServiceCategoryId,
  type VisitType,
} from '../config';
import {
  getActiveEmployees,
  validateStepTwoSelection,
  type StepTwoErrors,
  type StepTwoSelection,
} from '../lib/storage';

interface StepVisitPurposeProps {
  guest: GuestRecord;
  employees: EmployeeRecord[];
  initialSelection: StepTwoSelection;
  onBack: () => void;
  onContinue: (selection: StepTwoSelection) => void;
}

export function StepVisitPurpose({
  guest,
  employees,
  initialSelection,
  onBack,
  onContinue,
}: StepVisitPurposeProps) {
  const [visitType, setVisitType] = useState<VisitType | null>(initialSelection.visitType);
  const [employeeId, setEmployeeId] = useState<string | null>(initialSelection.employeeId);
  const [serviceCategory, setServiceCategory] = useState<ServiceCategoryId | null>(
    initialSelection.serviceCategory
  );
  const [appointmentNote, setAppointmentNote] = useState(initialSelection.appointmentNote);
  const [employeeQuery, setEmployeeQuery] = useState('');
  const [errors, setErrors] = useState<StepTwoErrors>({});

  const meetButtonRef = useRef<HTMLButtonElement>(null);
  const employeeSearchRef = useRef<HTMLInputElement>(null);
  const firstServiceRef = useRef<HTMLButtonElement>(null);
  const noteInputRef = useRef<HTMLInputElement>(null);

  const filteredEmployees = getActiveEmployees(employees, employeeQuery);

  function handleSelectVisitType(nextType: VisitType) {
    setVisitType(nextType);
    setErrors({});
    if (nextType === 'MEET_EMPLOYEE') {
      setServiceCategory(null);
    } else {
      setEmployeeId(null);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selection: StepTwoSelection = {
      visitType,
      employeeId,
      serviceCategory,
      appointmentNote: appointmentNote.trim(),
    };

    const nextErrors = validateStepTwoSelection(selection, employees);
    setErrors(nextErrors);

    if (nextErrors.visitType) {
      meetButtonRef.current?.focus();
      return;
    }
    if (nextErrors.employeeId) {
      employeeSearchRef.current?.focus();
      return;
    }
    if (nextErrors.serviceCategory) {
      firstServiceRef.current?.focus();
      return;
    }
    if (nextErrors.appointmentNote) {
      noteInputRef.current?.focus();
      return;
    }

    onContinue(selection);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="text-sm font-medium text-blue-700">Langkah 2 dari 3</p>
      <h2 className="mt-1 text-2xl font-semibold text-neutral-900">Pilih Tujuan Kunjungan</h2>
      <p className="mt-2 text-base text-neutral-600">
        Tamu: <span className="font-medium text-neutral-900">{guest.fullName}</span> (
        {guest.organization})
      </p>

      <div className="mt-6">
        <p className="text-sm font-medium text-neutral-900">Kategori Tujuan</p>
        <div
          className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2"
          role="radiogroup"
          aria-label="Kategori tujuan kunjungan"
        >
          <button
            ref={meetButtonRef}
            type="button"
            role="radio"
            aria-checked={visitType === 'MEET_EMPLOYEE'}
            onClick={() => handleSelectVisitType('MEET_EMPLOYEE')}
            className={`flex min-h-11 items-start gap-3 rounded-xl border p-4 text-left transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              visitType === 'MEET_EMPLOYEE'
                ? 'border-blue-700 bg-blue-50'
                : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100'
            }`}
          >
            <Users
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                visitType === 'MEET_EMPLOYEE' ? 'text-blue-700' : 'text-neutral-600'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold text-neutral-900">Bertemu Orang / Pegawai</p>
              <p className="mt-1 text-sm text-neutral-600">
                Menemui pegawai atau pejabat tertentu di kantor.
              </p>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={visitType === 'PUBLIC_SERVICE'}
            onClick={() => handleSelectVisitType('PUBLIC_SERVICE')}
            className={`flex min-h-11 items-start gap-3 rounded-xl border p-4 text-left transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              visitType === 'PUBLIC_SERVICE'
                ? 'border-blue-700 bg-blue-50'
                : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100'
            }`}
          >
            <Building2
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                visitType === 'PUBLIC_SERVICE' ? 'text-blue-700' : 'text-neutral-600'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold text-neutral-900">Ke Pelayanan</p>
              <p className="mt-1 text-sm text-neutral-600">
                Konsultasi perizinan, monitoring, atau penertiban frekuensi.
              </p>
            </div>
          </button>
        </div>

        {errors.visitType ? (
          <p className="mt-2 text-sm text-red-800" role="alert">
            {errors.visitType}
          </p>
        ) : null}
      </div>

      {visitType === 'MEET_EMPLOYEE' ? (
        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="employee-search" className="block text-sm font-medium text-neutral-900">
              Cari Nama Pegawai
            </label>
            <div className="relative mt-2">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
                aria-hidden="true"
              />
              <input
                ref={employeeSearchRef}
                id="employee-search"
                name="employeeSearch"
                type="search"
                value={employeeQuery}
                onChange={(event) => setEmployeeQuery(event.target.value)}
                placeholder="Contoh: Emilya Yanti"
                className="block min-h-11 w-full rounded-xl border border-neutral-200 bg-white pl-10 pr-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              />
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-neutral-900">
              Daftar Pegawai Aktif ({filteredEmployees.length})
            </p>
            {filteredEmployees.length === 0 ? (
              <p className="mt-2 rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-600">
                Tidak ada pegawai aktif yang cocok dengan pencarian Anda.
              </p>
            ) : (
              <div
                className="mt-2 max-h-72 overflow-y-auto divide-y divide-neutral-200 rounded-xl border border-neutral-200"
                role="radiogroup"
                aria-label="Daftar pegawai aktif"
              >
                {filteredEmployees.map((employee) => {
                  const isSelected = employeeId === employee.id;
                  return (
                    <button
                      key={employee.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        setEmployeeId(employee.id);
                        if (errors.employeeId) {
                          setErrors((prev) => ({ ...prev, employeeId: undefined }));
                        }
                      }}
                      className={`flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 ${
                        isSelected ? 'bg-blue-50' : 'bg-white hover:bg-neutral-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className={`text-base ${
                            isSelected
                              ? 'font-semibold text-blue-700'
                              : 'font-medium text-neutral-900'
                          }`}
                        >
                          {employee.name}
                        </p>
                        {employee.position ? (
                          <p className="text-sm text-neutral-600">{employee.position}</p>
                        ) : null}
                      </div>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? 'border-blue-700 bg-blue-700 text-white'
                            : 'border-neutral-300 bg-white'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected ? <Check className="h-3.5 w-3.5" /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {errors.employeeId ? (
              <p className="mt-2 text-sm text-red-800" role="alert">
                {errors.employeeId}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {visitType === 'PUBLIC_SERVICE' ? (
        <div className="mt-6">
          <p className="text-sm font-medium text-neutral-900">Pilih Layanan Publik</p>
          <div className="mt-2 space-y-3" role="radiogroup" aria-label="Pilih layanan publik">
            {PUBLIC_SERVICES.map((service, index) => {
              const isSelected = serviceCategory === service.id;
              return (
                <button
                  key={service.id}
                  ref={index === 0 ? firstServiceRef : undefined}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setServiceCategory(service.id);
                    if (errors.serviceCategory) {
                      setErrors((prev) => ({ ...prev, serviceCategory: undefined }));
                    }
                  }}
                  className={`flex min-h-11 w-full items-start justify-between gap-3 rounded-xl border p-4 text-left transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    isSelected
                      ? 'border-blue-700 bg-blue-50'
                      : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Briefcase
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-blue-700' : 'text-neutral-600'
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={`text-base font-semibold ${
                          isSelected ? 'text-blue-700' : 'text-neutral-900'
                        }`}
                      >
                        {service.name}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                      {service.description}
                    </p>
                  </div>
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      isSelected
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-neutral-300 bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    {isSelected ? <Check className="h-3.5 w-3.5" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
          {errors.serviceCategory ? (
            <p className="mt-2 text-sm text-red-800" role="alert">
              {errors.serviceCategory}
            </p>
          ) : null}
        </div>
      ) : null}

      {visitType ? (
        <div className="mt-6">
          <label htmlFor="appointment-note" className="block text-sm font-medium text-neutral-900">
            Keperluan / Catatan Singkat (Opsional)
          </label>
          <input
            ref={noteInputRef}
            id="appointment-note"
            name="appointmentNote"
            type="text"
            value={appointmentNote}
            onChange={(event) => {
              setAppointmentNote(event.target.value);
              if (errors.appointmentNote) {
                setErrors((prev) => ({ ...prev, appointmentNote: undefined }));
              }
            }}
            placeholder="Contoh: Konsultasi perpanjangan izin"
            aria-invalid={Boolean(errors.appointmentNote)}
            aria-describedby={errors.appointmentNote ? 'appointment-note-error' : undefined}
            className={`mt-2 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              errors.appointmentNote ? 'border-red-700' : 'border-neutral-200'
            }`}
          />
          {errors.appointmentNote ? (
            <p id="appointment-note-error" className="mt-1 text-sm text-red-800" role="alert">
              {errors.appointmentNote}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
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
