// Komponen wadah halaman petugas dengan tab Riwayat Kunjungan, Data Pegawai, dan Survei WhatsApp.
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { EmployeeRecord, GuestRecord, VisitRecord, WaSurveyStatus } from '../config';
import type { EmployeeFormInput } from '../lib/storage';
import { AdminEmployeeManager } from './AdminEmployeeManager';
import { AdminSurveyMonitor } from './AdminSurveyMonitor';
import { AdminVisitHistory } from './AdminVisitHistory';

type AdminTab = 'history' | 'employees' | 'survey';

interface AdminDashboardProps {
  visits: VisitRecord[];
  guests: GuestRecord[];
  employees: EmployeeRecord[];
  surveyUrl: string;
  adminPin: string;
  onAddEmployee: (input: EmployeeFormInput) => void;
  onUpdateEmployee: (id: string, input: EmployeeFormInput) => void;
  onToggleEmployeeActive: (id: string) => void;
  onUpdateSettings: (surveyUrl: string, adminPin: string) => void;
  onUpdateVisitStatus: (visitId: string, status: WaSurveyStatus) => void;
  onExitAdmin: () => void;
}

export function AdminDashboard({
  visits,
  guests,
  employees,
  surveyUrl,
  adminPin,
  onAddEmployee,
  onUpdateEmployee,
  onToggleEmployeeActive,
  onUpdateSettings,
  onUpdateVisitStatus,
  onExitAdmin,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('history');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-neutral-900">Halaman Petugas</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Pantau kunjungan harian, kelola pegawai, dan kirim survei WhatsApp.
          </p>
        </div>
        <button
          type="button"
          onClick={onExitAdmin}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Keluar ke Mode Tamu</span>
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Menu halaman petugas"
        className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'history'}
          onClick={() => setActiveTab('history')}
          className={`min-h-11 rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            activeTab === 'history'
              ? 'bg-blue-700 text-white'
              : 'bg-neutral-50 text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          Riwayat Kunjungan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'employees'}
          onClick={() => setActiveTab('employees')}
          className={`min-h-11 rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            activeTab === 'employees'
              ? 'bg-blue-700 text-white'
              : 'bg-neutral-50 text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          Data Pegawai
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'survey'}
          onClick={() => setActiveTab('survey')}
          className={`min-h-11 rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            activeTab === 'survey'
              ? 'bg-blue-700 text-white'
              : 'bg-neutral-50 text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          Survei WhatsApp
        </button>
      </div>

      {activeTab === 'history' ? (
        <AdminVisitHistory visits={visits} guests={guests} employees={employees} />
      ) : null}

      {activeTab === 'employees' ? (
        <AdminEmployeeManager
          employees={employees}
          onAddEmployee={onAddEmployee}
          onUpdateEmployee={onUpdateEmployee}
          onToggleEmployeeActive={onToggleEmployeeActive}
        />
      ) : null}

      {activeTab === 'survey' ? (
        <AdminSurveyMonitor
          visits={visits}
          guests={guests}
          employees={employees}
          surveyUrl={surveyUrl}
          adminPin={adminPin}
          onUpdateSettings={onUpdateSettings}
          onUpdateVisitStatus={onUpdateVisitStatus}
        />
      ) : null}
    </div>
  );
}
