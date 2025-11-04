import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export const useD3TreeExport = () => {
  const exportToPNG = async (elementId: string, filename: string = 'logframe-tree') => {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Element not found');
    }

    try {
      const dataUrl = await toPng(element, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });

      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Error exporting to PNG:', error);
      throw error;
    }
  };

  const exportToSVG = async (elementId: string, filename: string = 'logframe-tree') => {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Element not found');
    }

    const svgElement = element.querySelector('svg');
    if (!svgElement) {
      throw new Error('SVG element not found');
    }

    try {
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svgElement);
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.download = `${filename}.svg`;
      link.href = url;
      link.click();

      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting to SVG:', error);
      throw error;
    }
  };

  const exportToPDF = async (elementId: string, filename: string = 'logframe-tree') => {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Element not found');
    }

    try {
      const dataUrl = await toPng(element, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: 'a4',
      });

      const imgWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(dataUrl, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`${filename}.pdf`);
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      throw error;
    }
  };

  return {
    exportToPNG,
    exportToSVG,
    exportToPDF,
  };
};
