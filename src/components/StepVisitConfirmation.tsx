// Komponen Langkah 3 dari 3 untuk konfirmasi kunjungan dan layar sukses mode kios.
import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import {
  APP_CONFIG,
  PUBLIC_SERVICES,
  type EmployeeRecord,
  type GuestRecord,
  type VisitRecord,
} from '../config';
import { formatDateId, formatPhoneDisplay, formatTimeWib } from '../lib/format';
import type { StepTwoSelection } from '../lib/storage';

interface StepVisitConfirmationProps {
  guest: GuestRecord;
  employees: EmployeeRecord[];
  selection: StepTwoSelection;
  onBack: () => void;
  onConfirmVisit: () => VisitRecord;
  onFinish: () => void;
}

export function StepVisitConfirmation({
  guest,
  employees,
  selection,
  onBack,
  onConfirmVisit,
  onFinish,
}: StepVisitConfirmationProps) {
  const [confirmedVisit, setConfirmedVisit] = useState<VisitRecord | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(APP_CONFIG.kioskAutoResetSeconds);
  const [previewDate] = useState<Date>(() => new Date());

  const employee = selection.employeeId
    ? employees.find((item) => item.id === selection.employeeId)
    : null;
  const service = selection.serviceCategory
    ? PUBLIC_SERVICES.find((item) => item.id === selection.serviceCategory)
    : null;

  const purposeText =
    selection.visitType === 'MEET_EMPLOYEE'
      ? `Bertemu ${employee?.name ?? '-'}`
      : service?.name ?? '-';

  useEffect(() => {
    if (!confirmedVisit) {
      return;
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          onFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [confirmedVisit, onFinish]);

  function handleConfirm() {
    const saved = onConfirmVisit();
    setSecondsLeft(APP_CONFIG.kioskAutoResetSeconds);
    setConfirmedVisit(saved);
  }

  if (confirmedVisit) {
    return (
      <div>
        <div
          className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          role="status"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Kunjungan Anda telah tercatat</span>
        </div>

        <h2 className="mt-4 text-2xl font-semibold text-neutral-900">
          Terima Kasih, Kunjungan Tercatat
        </h2>
        <p className="mt-2 text-base text-neutral-600">
          Data kunjungan atas nama <span className="font-medium text-neutral-900">{guest.fullName}</span>{' '}
          sudah tersimpan.
        </p>

        <div className="mt-6 rounded-xl bg-neutral-50 p-6 text-center">
          <p className="text-sm text-neutral-600">Nomor Registrasi Kunjungan</p>
          <p className="mt-1 text-3xl font-semibold text-blue-700 tabular-nums">
            {confirmedVisit.registrationNumber}
          </p>
          <p className="mt-2 text-sm text-neutral-600 tabular-nums">
            {formatDateId(confirmedVisit.visitTimestamp)}, {formatTimeWib(confirmedVisit.visitTimestamp)}
          </p>
        </div>

        <p className="mt-4 text-sm text-neutral-600">
          Survei Kepuasan Masyarakat dijadwalkan untuk dikirim ke WhatsApp Anda pada pukul{' '}
          <span className="font-medium text-neutral-900">{APP_CONFIG.surveyScheduleLabel}</span>.
        </p>

        <p className="mt-3 text-sm font-medium text-blue-700 tabular-nums">
          Kembali ke halaman awal dalam {secondsLeft} detik…
        </p>

        <div className="mt-6">
          <button
            type="button"
            onClick={onFinish}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-blue-700 px-6 py-2.5 text-base font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:w-auto"
          >
            Selesai Sekarang
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm font-medium text-blue-700">Langkah 3 dari 3</p>
      <h2 className="mt-1 text-2xl font-semibold text-neutral-900">Konfirmasi Kunjungan</h2>
      <p className="mt-2 text-base text-neutral-600">
        Periksa kembali data Anda sebelum menyimpan kunjungan.
      </p>

      <dl className="mt-6 divide-y divide-neutral-200 rounded-xl border border-neutral-200">
        <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
          <dt className="text-sm text-neutral-600">Nama Lengkap</dt>
          <dd className="text-base font-medium text-neutral-900">{guest.fullName}</dd>
        </div>
        <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
          <dt className="text-sm text-neutral-600">Nomor Telepon</dt>
          <dd className="text-base font-medium text-neutral-900 tabular-nums">
            {formatPhoneDisplay(guest.phoneNumber)}
          </dd>
        </div>
        <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
          <dt className="text-sm text-neutral-600">Alamat</dt>
          <dd className="text-base font-medium text-neutral-900">{guest.address}</dd>
        </div>
        <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
          <dt className="text-sm text-neutral-600">Instansi / Perusahaan</dt>
          <dd className="text-base font-medium text-neutral-900">{guest.organization}</dd>
        </div>
        <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
          <dt className="text-sm text-neutral-600">Tujuan Kunjungan</dt>
          <dd className="text-base font-semibold text-blue-700">{purposeText}</dd>
        </div>
        {selection.appointmentNote ? (
          <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
            <dt className="text-sm text-neutral-600">Catatan</dt>
            <dd className="text-base font-medium text-neutral-900">{selection.appointmentNote}</dd>
          </div>
        ) : null}
        <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between">
          <dt className="text-sm text-neutral-600">Waktu Kedatangan</dt>
          <dd className="text-base font-medium text-neutral-900 tabular-nums">
            {formatDateId(previewDate)}, {formatTimeWib(previewDate)}
          </dd>
        </div>
      </dl>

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
          type="button"
          onClick={handleConfirm}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-6 py-2.5 text-base font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Konfirmasi & Selesai
        </button>
      </div>
    </div>
  );
}
