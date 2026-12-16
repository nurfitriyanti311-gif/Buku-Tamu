// Komponen pemantauan antrean survei WhatsApp harian, deduplikasi nomor, dan pengaturan tautan SKM.
import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  Save,
} from 'lucide-react';
import {
  APP_CONFIG,
  WA_STATUS_LABELS,
  type EmployeeRecord,
  type GuestRecord,
  type VisitRecord,
  type WaSurveyStatus,
} from '../config';
import { formatPhoneDisplay, formatTimeWib, getWibDateKey } from '../lib/format';
import {
  buildDailySurveyQueue,
  getSurveyWindowStatus,
  validateAdminSettings,
  type AdminSettingsErrors,
} from '../lib/storage';

interface AdminSurveyMonitorProps {
  visits: VisitRecord[];
  guests: GuestRecord[];
  employees: EmployeeRecord[];
  surveyUrl: string;
  adminPin: string;
  onUpdateSettings: (surveyUrl: string, adminPin: string) => void;
  onUpdateVisitStatus: (visitId: string, status: WaSurveyStatus) => void;
}

export function AdminSurveyMonitor({
  visits,
  guests,
  employees,
  surveyUrl,
  adminPin,
  onUpdateSettings,
  onUpdateVisitStatus,
}: AdminSurveyMonitorProps) {
  const [selectedDate, setSelectedDate] = useState<string>(() => getWibDateKey(new Date()));
  const [urlInput, setUrlInput] = useState(surveyUrl);
  const [pinInput, setPinInput] = useState(adminPin);
  const [settingsErrors, setSettingsErrors] = useState<AdminSettingsErrors>({});
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [expandedVisitId, setExpandedVisitId] = useState<string | null>(null);

  const urlInputRef = useRef<HTMLInputElement>(null);
  const pinInputRef = useRef<HTMLInputElement>(null);

  const windowStatus = useMemo(() => getSurveyWindowStatus(selectedDate), [selectedDate]);

  const queueItems = useMemo(
    () =>
      buildDailySurveyQueue({
        dateKey: selectedDate,
        visits,
        guests,
        employees,
        surveyUrl,
      }),
    [selectedDate, visits, guests, employees, surveyUrl]
  );

  const uniqueReceiversCount = queueItems.filter((item) => !item.isDuplicatePhone).length;

  function handleSaveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateAdminSettings({
      surveyUrl: urlInput,
      adminPin: pinInput,
    });
    setSettingsErrors(errors);

    if (errors.surveyUrl) {
      setSettingsSaved(false);
      urlInputRef.current?.focus();
      return;
    }
    if (errors.adminPin) {
      setSettingsSaved(false);
      pinInputRef.current?.focus();
      return;
    }

    onUpdateSettings(urlInput.trim(), pinInput.trim());
    setSettingsSaved(true);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSaveSettings} noValidate className="rounded-xl bg-neutral-50 p-4 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-neutral-900">Pengaturan Survei &amp; PIN</h3>
          <p className="text-sm text-neutral-600">
            Atur tautan kuesioner SKM yang disisipkan ke pesan WhatsApp dan PIN petugas.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="survey-url-input" className="block text-sm font-medium text-neutral-900">
              Tautan Survei SKM
            </label>
            <input
              ref={urlInputRef}
              id="survey-url-input"
              name="surveyUrl"
              type="url"
              value={urlInput}
              onChange={(event) => {
                setUrlInput(event.target.value);
                setSettingsSaved(false);
                if (settingsErrors.surveyUrl) {
                  setSettingsErrors((prev) => ({ ...prev, surveyUrl: undefined }));
                }
              }}
              placeholder="Contoh: https://skm.contoh.go.id/survei"
              aria-invalid={Boolean(settingsErrors.surveyUrl)}
              aria-describedby={settingsErrors.surveyUrl ? 'survey-url-error' : undefined}
              className={`mt-1 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                settingsErrors.surveyUrl ? 'border-red-700' : 'border-neutral-200'
              }`}
            />
            {settingsErrors.surveyUrl ? (
              <p id="survey-url-error" className="mt-1 text-sm text-red-800" role="alert">
                {settingsErrors.surveyUrl}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="new-admin-pin" className="block text-sm font-medium text-neutral-900">
              PIN Petugas
            </label>
            <input
              ref={pinInputRef}
              id="new-admin-pin"
              name="newAdminPin"
              type="text"
              inputMode="numeric"
              value={pinInput}
              onChange={(event) => {
                setPinInput(event.target.value);
                setSettingsSaved(false);
                if (settingsErrors.adminPin) {
                  setSettingsErrors((prev) => ({ ...prev, adminPin: undefined }));
                }
              }}
              placeholder="Contoh: 1234"
              aria-invalid={Boolean(settingsErrors.adminPin)}
              aria-describedby={settingsErrors.adminPin ? 'new-admin-pin-error' : undefined}
              className={`mt-1 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                settingsErrors.adminPin ? 'border-red-700' : 'border-neutral-200'
              }`}
            />
            {settingsErrors.adminPin ? (
              <p id="new-admin-pin-error" className="mt-1 text-sm text-red-800" role="alert">
                {settingsErrors.adminPin}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {settingsSaved ? (
            <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-800" role="status">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Pengaturan berhasil disimpan.</span>
            </p>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Simpan Pengaturan</span>
          </button>
        </div>
      </form>

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900">Antrean Survei WhatsApp</h3>
            <p className="text-sm text-neutral-600 tabular-nums">
              {uniqueReceiversCount} penerima unik dari {queueItems.length} kunjungan pada tanggal dipilih.
            </p>
          </div>
          <div>
            <label htmlFor="survey-date-filter" className="block text-sm font-medium text-neutral-900">
              Tanggal Kunjungan
            </label>
            <input
              id="survey-date-filter"
              name="surveyDate"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="mt-1 block min-h-11 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            />
          </div>
        </div>

        {windowStatus === 'READY' ? (
          <div
            className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
            role="status"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              Waktu pengiriman pukul {APP_CONFIG.surveyScheduleLabel} sudah masuk. Antrean siap
              dikirim lewat WhatsApp.
            </span>
          </div>
        ) : (
          <div
            className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800"
            role="status"
          >
            <Clock className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              Jadwal pengiriman hari ini pukul {APP_CONFIG.surveyScheduleLabel}. Anda tetap dapat
              memeriksa atau mengirim lebih awal jika diperlukan.
            </span>
          </div>
        )}

        {queueItems.length === 0 ? (
          <p className="rounded-xl bg-neutral-50 px-4 py-6 text-center text-base text-neutral-600">
            Belum ada kunjungan pada tanggal yang dipilih.
          </p>
        ) : (
          <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
            {queueItems.map((item) => {
              const { visit, guest, purposeLabel, isDuplicatePhone, message, whatsappUrl } = item;
              const isExpanded = expandedVisitId === visit.id;
              return (
                <div key={visit.id} className="p-4 space-y-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-blue-700 tabular-nums">
                          {visit.registrationNumber}
                        </span>
                        <span className="text-sm text-neutral-600 tabular-nums">
                          {formatTimeWib(visit.visitTimestamp)}
                        </span>
                      </div>
                      <p className="mt-1 text-base font-semibold text-neutral-900">
                        {guest?.fullName ?? '-'}
                      </p>
                      <p className="text-sm text-neutral-600">
                        <span className="tabular-nums">
                          {guest ? formatPhoneDisplay(guest.phoneNumber) : '-'}
                        </span>{' '}
                        ({guest?.organization ?? '-'})
                      </p>
                      <p className="mt-1 text-sm text-neutral-900">{purposeLabel}</p>
                    </div>

                    <div className="shrink-0">
                      {isDuplicatePhone ? (
                        <span className="inline-flex items-center rounded-full bg-neutral-100 px-3 py-1 text-sm font-medium text-neutral-800">
                          Duplikat Harian
                        </span>
                      ) : visit.waSurveyStatus === 'SENT' ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800">
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{WA_STATUS_LABELS.SENT}</span>
                        </span>
                      ) : visit.waSurveyStatus === 'FAILED' ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-800">
                          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{WA_STATUS_LABELS.FAILED}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800">
                          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{WA_STATUS_LABELS.SCHEDULED}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {isDuplicatePhone ? (
                    <p className="rounded-xl bg-neutral-50 px-3 py-2 text-sm text-neutral-600">
                      Nomor telepon ini sudah masuk antrean survei pada tanggal yang sama sehingga
                      tidak dikirimi pesan ganda.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {whatsappUrl ? (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener"
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                          >
                            {visit.waSurveyStatus === 'FAILED' ? (
                              <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {visit.waSurveyStatus === 'FAILED' ? 'Kirim Ulang' : 'Kirim WhatsApp'}
                            </span>
                          </a>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => onUpdateVisitStatus(visit.id, 'SENT')}
                          className="inline-flex min-h-11 items-center rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                        >
                          Tandai Terkirim
                        </button>

                        <button
                          type="button"
                          onClick={() => onUpdateVisitStatus(visit.id, 'FAILED')}
                          className="inline-flex min-h-11 items-center rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                        >
                          Tandai Gagal
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedVisitId(isExpanded ? null : visit.id)}
                          className="inline-flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                        >
                          {isExpanded ? 'Tutup Pesan' : 'Lihat Pesan'}
                        </button>
                      </div>

                      {isExpanded ? (
                        <pre className="whitespace-pre-wrap rounded-xl bg-neutral-50 p-3 font-sans text-sm text-neutral-900">
                          {message}
                        </pre>
                      ) : null}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
