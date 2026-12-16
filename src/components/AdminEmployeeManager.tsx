// Komponen manajemen data pegawai untuk menambah, mengubah, dan menonaktifkan pegawai.
import { useMemo, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, Pencil, Plus, Search, UserX } from 'lucide-react';
import type { EmployeeRecord } from '../config';
import {
  validateEmployeeForm,
  type EmployeeFormErrors,
  type EmployeeFormInput,
} from '../lib/storage';

interface AdminEmployeeManagerProps {
  employees: EmployeeRecord[];
  onAddEmployee: (input: EmployeeFormInput) => void;
  onUpdateEmployee: (id: string, input: EmployeeFormInput) => void;
  onToggleEmployeeActive: (id: string) => void;
}

export function AdminEmployeeManager({
  employees,
  onAddEmployee,
  onUpdateEmployee,
  onToggleEmployeeActive,
}: AdminEmployeeManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formInput, setFormInput] = useState<EmployeeFormInput>({
    name: '',
    position: '',
  });
  const [errors, setErrors] = useState<EmployeeFormErrors>({});

  const nameInputRef = useRef<HTMLInputElement>(null);
  const positionInputRef = useRef<HTMLInputElement>(null);

  const activeCount = useMemo(
    () => employees.filter((emp) => emp.isActive).length,
    [employees]
  );

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase().replace(/`/g, "'");
    if (!query) {
      return employees;
    }
    return employees.filter((emp) => {
      const nameNorm = emp.name.toLowerCase().replace(/`/g, "'");
      const posNorm = emp.position.toLowerCase();
      return nameNorm.includes(query) || posNorm.includes(query);
    });
  }, [employees, searchQuery]);

  function openAddForm() {
    setEditingId(null);
    setFormInput({ name: '', position: '' });
    setErrors({});
    setIsFormOpen(true);
  }

  function openEditForm(employee: EmployeeRecord) {
    setEditingId(employee.id);
    setFormInput({ name: employee.name, position: employee.position });
    setErrors({});
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingId(null);
    setFormInput({ name: '', position: '' });
    setErrors({});
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateEmployeeForm(formInput);
    setErrors(nextErrors);

    if (nextErrors.name) {
      nameInputRef.current?.focus();
      return;
    }
    if (nextErrors.position) {
      positionInputRef.current?.focus();
      return;
    }

    if (editingId) {
      onUpdateEmployee(editingId, formInput);
    } else {
      onAddEmployee(formInput);
    }
    closeForm();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-neutral-900">Data Pegawai</h3>
          <p className="text-sm text-neutral-600 tabular-nums">
            {activeCount} pegawai aktif dari total {employees.length} pegawai.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Tambah Pegawai</span>
        </button>
      </div>

      {isFormOpen ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl bg-neutral-50 p-4 space-y-4"
        >
          <h4 className="text-base font-semibold text-neutral-900">
            {editingId ? 'Ubah Data Pegawai' : 'Tambah Pegawai Baru'}
          </h4>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="employee-name-input"
                className="block text-sm font-medium text-neutral-900"
              >
                Nama Lengkap Pegawai
              </label>
              <input
                ref={nameInputRef}
                id="employee-name-input"
                name="employeeName"
                type="text"
                value={formInput.name}
                onChange={(event) => {
                  setFormInput((prev) => ({ ...prev, name: event.target.value }));
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="Contoh: Emilya Yanti"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'employee-name-error' : undefined}
                className={`mt-1 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  errors.name ? 'border-red-700' : 'border-neutral-200'
                }`}
              />
              {errors.name ? (
                <p id="employee-name-error" className="mt-1 text-sm text-red-800" role="alert">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="employee-position-input"
                className="block text-sm font-medium text-neutral-900"
              >
                Jabatan / Tim Kerja (Opsional)
              </label>
              <input
                ref={positionInputRef}
                id="employee-position-input"
                name="employeePosition"
                type="text"
                value={formInput.position}
                onChange={(event) => {
                  setFormInput((prev) => ({ ...prev, position: event.target.value }));
                  if (errors.position) {
                    setErrors((prev) => ({ ...prev, position: undefined }));
                  }
                }}
                placeholder="Contoh: Analis Frekuensi"
                aria-invalid={Boolean(errors.position)}
                aria-describedby={errors.position ? 'employee-position-error' : undefined}
                className={`mt-1 block min-h-11 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  errors.position ? 'border-red-700' : 'border-neutral-200'
                }`}
              />
              {errors.position ? (
                <p id="employee-position-error" className="mt-1 text-sm text-red-800" role="alert">
                  {errors.position}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeForm}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-5 py-2 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Simpan
            </button>
          </div>
        </form>
      ) : null}

      <div>
        <label htmlFor="admin-employee-search" className="block text-sm font-medium text-neutral-900">
          Cari Pegawai
        </label>
        <div className="relative mt-2">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
          <input
            id="admin-employee-search"
            name="adminEmployeeSearch"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Ketik nama atau jabatan pegawai"
            className="block min-h-11 w-full rounded-xl border border-neutral-200 bg-white pl-10 pr-4 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          />
        </div>
      </div>

      {filteredEmployees.length === 0 ? (
        <p className="rounded-xl bg-neutral-50 px-4 py-6 text-center text-base text-neutral-600">
          Tidak ada data pegawai yang cocok dengan pencarian Anda.
        </p>
      ) : (
        <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
          {filteredEmployees.map((employee) => (
            <div
              key={employee.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-medium text-neutral-900">{employee.name}</p>
                  {employee.isActive ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-sm font-medium text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Aktif</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-sm font-medium text-neutral-800">
                      <UserX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Nonaktif</span>
                    </span>
                  )}
                </div>
                {employee.position ? (
                  <p className="mt-1 text-sm text-neutral-600">{employee.position}</p>
                ) : null}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditForm(employee)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-900 transition-colors duration-150 ease-out hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <Pencil className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Ubah</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleEmployeeActive(employee.id)}
                  className={`inline-flex min-h-11 items-center rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    employee.isActive
                      ? 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
                      : 'border-blue-700 bg-blue-50 text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  {employee.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
