// Komponen akar aplikasi Buku Tamu Digital yang menghubungkan mode tamu 3 langkah dan halaman petugas.
import { useCallback, useEffect, useState } from 'react';
import { BookOpenCheck, ChevronRight } from 'lucide-react';
import {
  AGENCY_LOGOS,
  APP_CONFIG,
  STEP_ONE_ASSETS,
  WIZARD_STEPS,
  type GuestRecord,
  type VisitRecord,
  type WaSurveyStatus,
} from './config';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminPinGate } from './components/AdminPinGate';
import { StepGuestIdentity } from './components/StepGuestIdentity';
import { StepVisitConfirmation } from './components/StepVisitConfirmation';
import { StepVisitPurpose } from './components/StepVisitPurpose';
import {
  createEmployeeRecord,
  createVisitRecord,
  loadAppData,
  saveAppData,
  toggleEmployeeActive,
  updateEmployeeRecord,
  updateVisitSurveyStatus,
  type AppStorageData,
  type EmployeeFormInput,
  type StepTwoSelection,
} from './lib/storage';

type ViewMode = 'kiosk' | 'admin-pin' | 'admin-dashboard';

const EMPTY_STEP_TWO: StepTwoSelection = {
  visitType: null,
  employeeId: null,
  serviceCategory: null,
  appointmentNote: '',
};

export default function App() {
  const [appData, setAppData] = useState<AppStorageData>(() => loadAppData());
  const [viewMode, setViewMode] = useState<ViewMode>('kiosk');
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [selectedGuest, setSelectedGuest] = useState<GuestRecord | null>(null);
  const [stepTwoSelection, setStepTwoSelection] = useState<StepTwoSelection>(EMPTY_STEP_TWO);

  useEffect(() => {
    saveAppData(appData);
  }, [appData]);

  function handleSelectExistingGuest(guest: GuestRecord) {
    setSelectedGuest(guest);
    setStepTwoSelection(EMPTY_STEP_TWO);
    setCurrentStep(2);
  }

  function handleRegisterNewGuest(newGuest: GuestRecord) {
    setAppData((prev) => ({
      ...prev,
      guests: [newGuest, ...prev.guests],
    }));
    setSelectedGuest(newGuest);
    setStepTwoSelection(EMPTY_STEP_TWO);
    setCurrentStep(2);
  }

  function handleCompleteStepTwo(selection: StepTwoSelection) {
    setStepTwoSelection(selection);
    setCurrentStep(3);
  }

  function handleConfirmVisit(): VisitRecord {
    const newVisit = createVisitRecord({
      guest: selectedGuest!,
      selection: stepTwoSelection,
      existingVisits: appData.visits,
    });
    setAppData((prev) => ({
      ...prev,
      visits: [newVisit, ...prev.visits],
    }));
    return newVisit;
  }

  function handleAddEmployee(input: EmployeeFormInput) {
    const created = createEmployeeRecord(input);
    setAppData((prev) => ({
      ...prev,
      employees: [created, ...prev.employees],
    }));
  }

  function handleUpdateEmployee(id: string, input: EmployeeFormInput) {
    setAppData((prev) => ({
      ...prev,
      employees: updateEmployeeRecord(prev.employees, id, input),
    }));
  }

  function handleToggleEmployeeActive(id: string) {
    setAppData((prev) => ({
      ...prev,
      employees: toggleEmployeeActive(prev.employees, id),
    }));
  }

  function handleUpdateSettings(surveyUrl: string, adminPin: string) {
    setAppData((prev) => ({
      ...prev,
      surveyUrl,
      adminPin,
    }));
  }

  function handleUpdateVisitStatus(visitId: string, status: WaSurveyStatus) {
    setAppData((prev) => ({
      ...prev,
      visits: updateVisitSurveyStatus(prev.visits, visitId, status),
    }));
  }

  const handleFinishKiosk = useCallback(() => {
    setSelectedGuest(null);
    setStepTwoSelection(EMPTY_STEP_TWO);
    setCurrentStep(1);
    setViewMode('kiosk');
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-neutral-50 text-neutral-900 flex flex-col">
      <img
        src={STEP_ONE_ASSETS.pageBackground.src}
        alt={STEP_ONE_ASSETS.pageBackground.alt}
        className="pointer-events-none fixed inset-0 h-full w-full scale-105 object-cover"
      />
      <header className="relative z-10 bg-blue-700 text-white">
        <div
          className={`mx-auto px-4 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
            viewMode === 'admin-dashboard' ? 'max-w-5xl' : 'max-w-3xl'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-800">
              <BookOpenCheck className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold leading-tight">{APP_CONFIG.appName}</h1>
              <p className="text-sm text-blue-100 leading-snug">{APP_CONFIG.agencyName}</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-3 self-start rounded-xl bg-white px-3 py-1.5 shrink-0 sm:self-center">
            {AGENCY_LOGOS.map((logo) => (
              <img
                key={logo.src}
                src={logo.src}
                alt={logo.alt}
                className="h-8 w-auto object-contain"
              />
            ))}
          </div>
        </div>
      </header>

      <main
        className={`relative z-10 flex-1 mx-auto w-full px-4 py-6 flex flex-col justify-between gap-6 ${
          viewMode === 'admin-dashboard' ? 'max-w-5xl' : 'max-w-3xl'
        }`}
      >
        <section aria-label="Konten utama" className="bg-white rounded-2xl border border-neutral-200 p-6">
          {viewMode === 'kiosk' ? (
            <nav aria-label="Tahapan pengisian buku tamu" className="mb-6">
              <ol className="grid grid-cols-3 gap-2">
                {WIZARD_STEPS.map((item) => {
                  const isActive = currentStep === item.step;
                  const isCompleted = currentStep > item.step;
                  return (
                    <li key={item.step} className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-colors duration-150 ease-out ${
                          isActive || isCompleted ? 'bg-blue-700' : 'bg-neutral-200'
                        }`}
                      />
                      <p
                        className={`text-sm truncate tabular-nums ${
                          isActive
                            ? 'font-semibold text-blue-700'
                            : isCompleted
                              ? 'font-medium text-neutral-900'
                              : 'text-neutral-500'
                        }`}
                      >
                        {item.step}. {item.title}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </nav>
          ) : null}

          {viewMode === 'kiosk' && currentStep === 1 ? (
            <StepGuestIdentity
              guests={appData.guests}
              onSelectExistingGuest={handleSelectExistingGuest}
              onRegisterNewGuest={handleRegisterNewGuest}
            />
          ) : null}

          {viewMode === 'kiosk' && currentStep === 2 && selectedGuest ? (
            <StepVisitPurpose
              guest={selectedGuest}
              employees={appData.employees}
              initialSelection={stepTwoSelection}
              onBack={() => setCurrentStep(1)}
              onContinue={handleCompleteStepTwo}
            />
          ) : null}

          {viewMode === 'kiosk' && currentStep === 3 && selectedGuest ? (
            <StepVisitConfirmation
              guest={selectedGuest}
              employees={appData.employees}
              selection={stepTwoSelection}
              onBack={() => setCurrentStep(2)}
              onConfirmVisit={handleConfirmVisit}
              onFinish={handleFinishKiosk}
            />
          ) : null}

          {viewMode === 'admin-pin' ? (
            <AdminPinGate
              storedPin={appData.adminPin}
              onSuccess={() => setViewMode('admin-dashboard')}
              onCancel={() => setViewMode('kiosk')}
            />
          ) : null}

          {viewMode === 'admin-dashboard' ? (
            <AdminDashboard
              visits={appData.visits}
              guests={appData.guests}
              employees={appData.employees}
              surveyUrl={appData.surveyUrl}
              adminPin={appData.adminPin}
              onAddEmployee={handleAddEmployee}
              onUpdateEmployee={handleUpdateEmployee}
              onToggleEmployeeActive={handleToggleEmployeeActive}
              onUpdateSettings={handleUpdateSettings}
              onUpdateVisitStatus={handleUpdateVisitStatus}
              onExitAdmin={handleFinishKiosk}
            />
          ) : null}
        </section>

        {viewMode === 'kiosk' ? (
          <footer className="pb-2 text-center">
            <button
              type="button"
              onClick={() => setViewMode('admin-pin')}
              className="inline-flex min-h-11 items-center gap-1 rounded-xl px-4 py-2 text-sm font-medium text-neutral-600 transition-colors duration-150 ease-out hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>{APP_CONFIG.adminLinkLabel}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </footer>
        ) : null}
      </main>
    </div>
  );
}
