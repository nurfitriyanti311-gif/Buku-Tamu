// Menyusun data laporan kunjungan dan menghasilkan berkas ekspor dalam format PDF, CSV, Excel, dan Word.
import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {
  APP_CONFIG,
  WA_STATUS_LABELS,
  type EmployeeRecord,
  type GuestRecord,
  type VisitRecord,
} from '../config';
import { formatDateId, formatPhoneDisplay, formatTimeWib } from './format';
import { getVisitPurposeLabel } from './storage';

export type ExportFormat = 'pdf' | 'csv' | 'xlsx' | 'docx';

export interface ExportVisitsParams {
  visits: VisitRecord[];
  guests: GuestRecord[];
  employees: EmployeeRecord[];
}

export interface ReportTableData {
  headers: string[];
  rows: string[][];
}

/**
 * Membentuk baris dan kolom baku laporan riwayat kunjungan untuk seluruh format ekspor.
 */
export function buildVisitsReportTable(params: ExportVisitsParams): ReportTableData {
  const headers = [
    'No',
    'Tanggal',
    'Jam WIB',
    'Nama Tamu',
    'Nomor Telepon',
    'Alamat',
    'Instansi',
    'Jenis Tujuan',
    'Tujuan Detail',
    'Catatan',
    'Status Survei WA',
  ];

  const rows = params.visits.map((visit) => {
    const guest = params.guests.find((g) => g.id === visit.guestId);
    const visitTypeLabel =
      visit.visitType === 'MEET_EMPLOYEE' ? 'Bertemu Pegawai' : 'Ke Pelayanan';
    const purposeDetail = getVisitPurposeLabel(visit, params.employees);

    return [
      visit.registrationNumber,
      formatDateId(visit.visitTimestamp),
      formatTimeWib(visit.visitTimestamp),
      guest?.fullName ?? '-',
      guest ? formatPhoneDisplay(guest.phoneNumber) : '-',
      guest?.address ?? '-',
      guest?.organization ?? '-',
      visitTypeLabel,
      purposeDetail,
      visit.appointmentNote || '-',
      WA_STATUS_LABELS[visit.waSurveyStatus],
    ];
  });

  return { headers, rows };
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/\r?\n/g, ' ');
  if (safe.includes(',') || safe.includes('"')) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Menghasilkan isi file CSV ber-UTF-8 BOM untuk laporan riwayat kunjungan.
 */
export function buildVisitsCsv(params: ExportVisitsParams): string {
  const { headers, rows } = buildVisitsReportTable(params);
  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return `\uFEFF${lines.join('\n')}`;
}

/**
 * Menghasilkan berkas Excel (.xlsx) dalam bentuk byte array.
 */
export function buildVisitsExcelBytes(params: ExportVisitsParams): Uint8Array {
  const { headers, rows } = buildVisitsReportTable(params);
  const sheetData = [headers, ...rows];
  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

  worksheet['!cols'] = headers.map((header, colIndex) => {
    const maxLen = Math.max(
      header.length,
      ...rows.map((row) => (row[colIndex] ?? '').length)
    );
    return { wch: Math.min(Math.max(maxLen + 2, 10), 40) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Riwayat Kunjungan');

  const output = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  return new Uint8Array(output);
}

/**
 * Menghasilkan berkas PDF (.pdf) berukuran A4 lanskap dalam bentuk byte array.
 */
export function buildVisitsPdfBytes(params: ExportVisitsParams): Uint8Array {
  const { headers, rows } = buildVisitsReportTable(params);
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  doc.setFontSize(14);
  doc.text(APP_CONFIG.agencyName, 14, 14);
  doc.setFontSize(10);
  doc.text(`Laporan Riwayat Kunjungan - Dicetak ${formatDateId(new Date())}`, 14, 20);

  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 25,
    styles: {
      fontSize: 8,
      cellPadding: 2,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [29, 78, 216],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    margin: { left: 14, right: 14 },
  });

  const output = doc.output('arraybuffer');
  return new Uint8Array(output);
}

/**
 * Menghasilkan berkas Dokumen Word (.docx) berukuran A4 lanskap dalam bentuk byte array.
 */
export async function buildVisitsWordBytes(params: ExportVisitsParams): Promise<Uint8Array> {
  const { headers, rows } = buildVisitsReportTable(params);

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (header) =>
        new TableCell({
          shading: {
            type: ShadingType.SOLID,
            color: 'EFF6FF',
            fill: 'EFF6FF',
          },
          children: [
            new Paragraph({
              children: [new TextRun({ text: header, bold: true, size: 18 })],
            }),
          ],
        })
    ),
  });

  const dataRows = rows.map(
    (row) =>
      new TableRow({
        children: row.map(
          (cell) =>
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: cell, size: 18 })],
                }),
              ],
            })
        ),
      })
  );

  const wordDoc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              orientation: PageOrientation.LANDSCAPE,
            },
          },
        },
        children: [
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [new TextRun({ text: APP_CONFIG.agencyName, bold: true, size: 28 })],
          }),
          new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: `Laporan Riwayat Kunjungan - Dicetak ${formatDateId(new Date())}`,
                size: 20,
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [headerRow, ...dataRows],
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toArrayBuffer(wordDoc);
  return new Uint8Array(buffer);
}
