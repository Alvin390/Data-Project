import jsPDF from 'jspdf';

/**
 * Generates a PDF report from survey data and analysis results
 * @param {Array} responses - Raw survey responses
 * @param {Object} analysisResults - AI analysis document
 */
export const generatePDFReport = async (responses, analysisResults) => {
  const doc = new jsPDF();
  const lineHeight = 7;
  let y = 20;

  // Title Page
  doc.setFontSize(22);
  doc.setTextColor(37, 99, 235); // Blue
  doc.text("Kenya Social Attitudes Survey 2026", 105, y, { align: "center" });
  y += 15;
  
  doc.setFontSize(16);
  doc.setTextColor(60, 60, 60);
  doc.text("Research Report & Analysis", 105, y, { align: "center" });
  y += 20;

  doc.setFontSize(12);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 105, y, { align: "center" });
  y += 10;
  doc.text(`Total Responses: ${responses.length}`, 105, y, { align: "center" });
  y += 30;

  // Divider
  doc.setLineWidth(0.5);
  doc.line(20, y, 190, y);
  y += 20;

  // AI Summary Section
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text("1. Executive Summary (AI Generated)", 20, y);
  y += 10;

  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  
  const reportText = analysisResults?.final_report || "No analysis report available yet.";
  
  // Clean markdown somewhat (very basic)
  const cleanText = reportText.replace(/#/g, '').replace(/\*/g, '');
  
  const splitText = doc.splitTextToSize(cleanText, 170);
  
  // Pagination loop for long text
  for (let i = 0; i < splitText.length; i++) {
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
    doc.text(splitText[i], 20, y);
    y += lineHeight;
  }

  // Methodology Section (Static)
  doc.addPage();
  y = 20;
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text("2. Methodology", 20, y);
  y += 10;

  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  const methodology = `
  This survey was conducted online using a secure, anonymous platform.
  
  Design:
  - 16 questions covering demographics, attitudes, and behavioral scenarios.
  - Indirect questioning techniques used to minimize social desirability bias.
  - No personally identifiable information (PII) was collected.
  
  Limitations:
  - Sample is self-selected and internet-connected.
  - Results may skew towards younger, urban populations.
  - Analysis is performed by Google Gemini 2.0 based on aggregate data.
  `;
  
  const splitMethod = doc.splitTextToSize(methodology, 170);
  doc.text(splitMethod, 20, y);

  doc.save('kenya_gender_attitudes_report.pdf');
};
