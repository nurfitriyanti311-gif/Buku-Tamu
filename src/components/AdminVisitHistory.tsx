// Komponen dashboard riwayat kunjungan beserta filter dan ekspor PDF, CSV, Excel, serta Word.
import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Download, RotateCcw } from 'lucide-react';
import {
  PUBLIC_SERVICES,
  WA_STATUS_LABELS,
  type EmployeeRecord,
  type GuestRecord,
  type ServiceCategoryId,
  type VisitRecord,
  type VisitType,
  type WaSurveyStatus,
} from '../config';
import {
  buildVisitsCsv,
  buildVisitsExcelBytes,
  buildVisitsPdfBytes,
  buildVisitsWordBytes,
  type ExportFormat,
} from '../lib/export';
import { formatDateId, formatPhoneDisplay, formatTimeWib, getWibDateKey } from '../lib/format';
import {
  filterVisits,
  getVisitPurposeLabel,
  type VisitFilterCriteria,
} from '../lib/storage';

interface AdminVisitHistoryProps {
  visits: VisitRecord[];
  guests: GuestRecord[];
  employees: EmployeeRecord[];
}

const INITIAL_FILTER: VisitFilterCriteria = {
  startDate: '',
  endDate: '',
  visitType: 'ALL',
  serviceCategory: 'ALL',
};

function renderWaStatusBadge(status: WaSurveyStatus) {
  if (status === 'SENT') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{WA_STATUS_LABELS.SENT}</span>
      </span>
    );
  }
  if (status === 'FAILED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-800">
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{WA_STATUS_LABELS.FAILED}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800">
      <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{WA_STATUS_LABELS.SCHEDULED}</span>
    </span>
  );
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AdminVisitHistory({ visits, guests, employees }: AdminVisitHistoryProps) {
  const [filter, setFilter] = useState<VisitFilterCriteria>(INITIAL_FILTER);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('pdf');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const filteredVisits = useMemo(() => filterVisits(visits, filter), [visits, filter]);

  async function handleExport() {
    if (filteredVisits.length === 0 || isExporting) {
      return;
    }

    setIsExporting(true);
    setExportError(null);
    const dateStamp = getWibDateKey(new Date());
    const payload = { visits: filteredVisits, guests, employees };

    try {
      if (exportFormat === 'csv') {
        const csvContent = buildVisitsCsv(payload);
        triggerDownload(
          new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }),
          `riwayat-kunjungan-${dateStamp}.csv`
        );
      } else if (exportFormat === 'xlsx') {
        const bytes = buildVisitsExcelBytes(payload);
        const arrayBuffer = bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength
        ) as ArrayBuffer;
        triggerDownload(
          new Blob([arrayBuffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          }),
          `riwayat-kunjungan-${dateStamp}.xlsx`
        );
      } else if (exportFormat === 'pdf') {
        const bytes = buildVisitsPdfBytes(payload);
        const arrayBuffer = bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength
        ) as ArrayBuffer;
        triggerDownload(
          new Blob([arrayBuffer], { type: 'application/pdf' }),
          `riwayat-kunjungan-${dateStamp}.pdf`
        );
      } else {
        const bytes = await buildVisitsWordBytes(payload);
        const arrayBuffer = bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength
        ) as ArrayBuffer;
        triggerDownload(
          new Blob([arrayBuffer], {
            type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          }),
          `riwayat-kunjungan-${dateStamp}.docx`
        );
      }
    } catch {
      setExportError('Gagal menyiapkan berkas laporan. Silakan coba format lain.');
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-neutral-900">Riwayat Kunjungan</h3>
          <p className="text-sm text-neutral-600 tabular-nums">
            Menampilkan {filteredVisits.length} dari {visits.length} kunjungan tercatat.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div>
            <label
              htmlFor="export-format-select"
              className="block text-sm font-medium text-neutral-900"
            >
              Format Ekspor
            </label>
            <select
              id="export-format-select"
              name="exportFormat"
              value={exportFormat}
              disabled={filteredVisits.length === 0 || isExporting}
              onChange={(event) => {
                setExportFormat(event.target.value as ExportFormat);
                setExportError(null);
              }}
              className="mt-1 block min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <option value="pdf">PDF (.pdf)</option>
              <option value="csv">CSV (.csv)</option>
              <option value="xlsx">Excel (.xlsx)</option>
              <option value="docx">Dokumen Word (.docx)</option>
            </select>
          </div>
          <button
            type="button"
            onClick={handleExport}
            disabled={filteredVisits.length === 0 || isExporting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 disabled:bg-neutral-300 disabled:text-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isExporting ? 'Menyiapkan…' : 'Unduh Laporan'}</span>
          </button>
        </div>
      </div>

      {exportError ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {exportError}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-3 rounded-xl bg-neutral-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-start-date" className="block text-sm font-medium text-neutral-900">
            Tanggal Mulai
          </label>
          <input
            id="filter-start-date"
            name="startDate"
            type="date"
            value={filter.startDate}
            onChange={(event) =>
              setFilter((prev) => ({ ...prev, startDate: event.target.value }))
            }
            className="mt-1 block min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          />
        </div>

        <div>
          <label htmlFor="filter-end-date" className="block text-sm font-medium text-neutral-900">
            Tanggal Akhir
          </label>
          <input
            id="filter-end-date"
            name="endDate"
            type="date"
            value={filter.endDate}
            onChange={(event) =>
              setFilter((prev) => ({ ...prev, endDate: event.target.value }))
            }
            className="mt-1 block min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          />
        </div>

        <div>
          <label htmlFor="filter-visit-type" className="block text-sm font-medium text-neutral-900">
            Jenis Tujuan
          </label>
          <select
            id="filter-visit-type"
            name="visitType"
            value={filter.visitType}
            onChange={(event) => {
              const nextType = event.target.value as 'ALL' | VisitType;
              setFilter((prev) => ({
                ...prev,
                visitType: nextType,
                serviceCategory: nextType === 'MEET_EMPLOYEE' ? 'ALL' : prev.serviceCategory,
              }));
            }}
            className="mt-1 block min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <option value="ALL">Semua Tujuan</option>
            <option value="MEET_EMPLOYEE">Bertemu Pegawai</option>
            <option value="PUBLIC_SERVICE">Ke Pelayanan</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-service-category"
            className="block text-sm font-medium text-neutral-900"
          >
            Kategori Layanan
          </label>
          <select
            id="filter-service-category"
            name="serviceCategory"
            value={filter.serviceCategory}
            disabled={filter.visitType === 'MEET_EMPLOYEE'}
            onChange={(event) =>
              setFilter((prev) => ({
                ...prev,
                serviceCategory: event.target.value as 'ALL' | ServiceCategoryId,
              }))
            }
            className="mt-1 block min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <option value="ALL">Semua Layanan</option>
            {PUBLIC_SERVICES.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
          <button
            type="button"
            onClick={() => setFilter(INITIAL_FILTER)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Reset Filter</span>
          </button>
        </div>
      </div>

      {filteredVisits.length === 0 ? (
        <p className="rounded-xl bg-neutral-50 px-4 py-6 text-center text-base text-neutral-600">
          Belum ada kunjungan yang sesuai dengan filter.
        </p>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-neutral-50 text-neutral-600 border-b border-neutral-200">
                <tr>
                  <th className="px-4 py-3 font-medium">No. Reg</th>
                  <th className="px-4 py-3 font-medium">Waktu</th>
                  <th className="px-4 py-3 font-medium">Tamu &amp; Instansi</th>
                  <th className="px-4 py-3 font-medium">Telepon</th>
                  <th className="px-4 py-3 font-medium">Tujuan</th>
                  <th className="px-4 py-3 font-medium">Survei WA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 bg-white">
                {filteredVisits.map((visit) => {
                  const guest = guests.find((g) => g.id === visit.guestId);
                  const purpose = getVisitPurposeLabel(visit, employees);
                  return (
                    <tr key={visit.id}>
                      <td className="px-4 py-3 font-semibold text-blue-700 tabular-nums whitespace-nowrap">
                        {visit.registrationNumber}
                      </td>
                      <td className="px-4 py-3 text-neutral-900 tabular-nums whitespace-nowrap">
                        <div>{formatDateId(visit.visitTimestamp)}</div>
                        <div className="text-neutral-600">{formatTimeWib(visit.visitTimestamp)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-neutral-900">{guest?.fullName ?? '-'}</div>
                        <div className="text-neutral-600">{guest?.organization ?? '-'}</div>
                      </td>
                      <td className="px-4 py-3 text-neutral-900 tabular-nums whitespace-nowrap">
                        {guest ? formatPhoneDisplay(guest.phoneNumber) : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-neutral-900">{purpose}</div>
                        {visit.appointmentNote ? (
                          <div className="text-neutral-600">{visit.appointmentNote}</div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {renderWaStatusBadge(visit.waSurveyStatus)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
            {filteredVisits.map((visit) => {
              const guest = guests.find((g) => g.id === visit.guestId);
              const purpose = getVisitPurposeLabel(visit, employees);
              return (
                <div key={visit.id} className="space-y-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-blue-700 tabular-nums">
                      {visit.registrationNumber}
                    </span>
                    <span className="text-sm text-neutral-600 tabular-nums">
                      {formatDateId(visit.visitTimestamp)}, {formatTimeWib(visit.visitTimestamp)}
                    </span>
                  </div>
                  <div>
                    <p className="text-base font-semibold text-neutral-900">
                      {guest?.fullName ?? '-'}
                    </p>
                    <p className="text-sm text-neutral-600">{guest?.organization ?? '-'}</p>
                    <p className="text-sm text-neutral-600 tabular-nums">
                      {guest ? formatPhoneDisplay(guest.phoneNumber) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-900">{purpose}</p>
                    {visit.appointmentNote ? (
                      <p className="text-sm text-neutral-600">{visit.appointmentNote}</p>
                    ) : null}
                  </div>
                  <div className="pt-1">{renderWaStatusBadge(visit.waSurveyStatus)}</div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
