export async function generateProposalPDF(elementId: string, filename: string): Promise<void> {
  const element = document.getElementById(elementId);

  if (!element) {
    console.error("Element not found:", elementId);
    return;
  }

  // Dynamic import of html2pdf.js (lazy load ~200KB)
  const html2pdf = (await import("html2pdf.js")).default;

  const options = {
    margin: 10,
    filename: filename,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,
      allowTaint: true,
    },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" as const },
  };

  await html2pdf().set(options).from(element).save();
}
