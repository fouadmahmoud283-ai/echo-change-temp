import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, HeadingLevel, Table, TableRow, TableCell, WidthType, AlignmentType, TextRun } from 'docx';

export interface ExportOptions {
  title: string;
  author?: string;
  orientation?: 'portrait' | 'landscape';
}

export const exportToPDF = async (elementId: string, options: ExportOptions): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Element not found');
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: options.orientation || 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const imgWidth = 210; // A4 width in mm
  const pageHeight = 295; // A4 height in mm
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 0;

  // Add first page
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  // Add additional pages if needed
  while (heightLeft >= 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(`${options.title}.pdf`);
};

export const exportToExcel = (data: any, options: ExportOptions): void => {
  const wb = XLSX.utils.book_new();

  // Overview sheet
  if (data.overview) {
    const overviewData = [
      ['Project Report', ''],
      ['', ''],
      ['Project Name', data.overview.projectName],
      ['Report Title', data.overview.reportTitle],
      ['Generated Date', new Date(data.overview.generatedDate).toLocaleDateString()],
      ['', ''],
      ['Summary', ''],
      ['Total Budget', data.overview.totalBudget || 0],
      ['Total Expenses', data.overview.totalExpenses || 0],
      ['Total Income', data.overview.totalIncome || 0],
      ['Budget Utilization', `${data.overview.budgetUtilization || 0}%`],
    ];
    const ws1 = XLSX.utils.aoa_to_sheet(overviewData);
    XLSX.utils.book_append_sheet(wb, ws1, 'Overview');
  }

  // Indicators sheet
  if (data.indicators && data.indicators.length > 0) {
    const indicatorHeaders = ['Name', 'Type', 'Target', 'Actual', 'Progress %', 'Unit'];
    const indicatorRows = data.indicators.map((ind: any) => [
      ind.name,
      ind.type,
      ind.targetValue || '',
      ind.actualValue || '',
      ind.progress || 0,
      ind.unit || '',
    ]);
    const ws2 = XLSX.utils.aoa_to_sheet([indicatorHeaders, ...indicatorRows]);
    XLSX.utils.book_append_sheet(wb, ws2, 'Indicators');
  }

  // Financials sheet
  if (data.financials) {
    const financialData = [
      ['Financial Summary', ''],
      ['', ''],
      ['Total Budget', data.financials.totalBudget || 0],
      ['Total Income', data.financials.totalIncome || 0],
      ['Total Expenses', data.financials.totalExpenses || 0],
      ['Balance', data.financials.balance || 0],
      ['', ''],
      ['Expenses by Category', ''],
    ];

    if (data.financials.expensesByCategory) {
      Object.entries(data.financials.expensesByCategory).forEach(([category, amount]) => {
        financialData.push([category, amount as number]);
      });
    }

    const ws3 = XLSX.utils.aoa_to_sheet(financialData);
    XLSX.utils.book_append_sheet(wb, ws3, 'Financials');
  }

  // Beneficiaries sheet
  if (data.beneficiaries && data.beneficiaries.length > 0) {
    const beneficiaryHeaders = ['Group Name', 'Category', 'Count', 'Location', 'Description'];
    const beneficiaryRows = data.beneficiaries.map((ben: any) => [
      ben.group_name,
      ben.category || '',
      ben.count || 0,
      ben.location || '',
      ben.description || '',
    ]);
    const ws4 = XLSX.utils.aoa_to_sheet([beneficiaryHeaders, ...beneficiaryRows]);
    XLSX.utils.book_append_sheet(wb, ws4, 'Beneficiaries');
  }

  XLSX.writeFile(wb, `${options.title}.xlsx`);
};

export const exportToWord = async (data: any, options: ExportOptions): Promise<void> => {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Title
          new Paragraph({
            text: data.overview?.reportTitle || options.title,
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // Project Info
          new Paragraph({
            text: `Project: ${data.overview?.projectName || ''}`,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: `Generated: ${new Date(data.overview?.generatedDate || Date.now()).toLocaleDateString()}`,
            spacing: { after: 400 },
          }),

          // Overview Section
          new Paragraph({
            text: 'Executive Summary',
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({
            text: data.overview?.aiNarrative || 'No summary available.',
            spacing: { after: 400 },
          }),

          // Financial Summary
          new Paragraph({
            text: 'Financial Overview',
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400, after: 200 },
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph('Metric')] }),
                  new TableCell({ children: [new Paragraph('Amount')] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph('Total Budget')] }),
                  new TableCell({ children: [new Paragraph(String(data.financials?.totalBudget || 0))] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph('Total Expenses')] }),
                  new TableCell({ children: [new Paragraph(String(data.financials?.totalExpenses || 0))] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph('Total Income')] }),
                  new TableCell({ children: [new Paragraph(String(data.financials?.totalIncome || 0))] }),
                ],
              }),
            ],
          }),

          // Indicators Section
          new Paragraph({
            text: 'Key Indicators',
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400, after: 200 },
          }),
          ...(data.indicators || []).slice(0, 10).map(
            (ind: any) =>
              new Paragraph({
                children: [
                  new TextRun({ text: `${ind.name}: `, bold: true }),
                  new TextRun(`${ind.actualValue || 0} / ${ind.targetValue || 0} ${ind.unit || ''}`),
                ],
                spacing: { after: 100 },
              })
          ),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${options.title}.docx`;
  link.click();
  window.URL.revokeObjectURL(url);
};
