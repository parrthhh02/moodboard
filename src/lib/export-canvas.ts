import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export async function exportCanvasToPng(
  element: HTMLElement,
  filename: string
): Promise<void> {
  const canvas = await html2canvas(element, {
    backgroundColor: "#f8f9fb",
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const link = document.createElement("a");
  link.download = `${filename}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export async function exportCanvasToPdf(
  element: HTMLElement,
  filename: string,
  title?: string
): Promise<void> {
  const canvas = await html2canvas(element, {
    backgroundColor: "#f8f9fb",
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL("image/png");
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;

  const pdfWidth = 297;
  const pdfHeight = (imgHeight * pdfWidth) / imgWidth;

  const pdf = new jsPDF({
    orientation: pdfHeight > pdfWidth ? "portrait" : "landscape",
    unit: "mm",
    format: [pdfWidth, Math.max(pdfHeight, 210)],
  });

  if (title) {
    pdf.setFontSize(16);
    pdf.text(title, 10, 10);
    pdf.addImage(imgData, "PNG", 0, 20, pdfWidth, pdfHeight);
  } else {
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
  }

  pdf.save(`${filename}.pdf`);
}
