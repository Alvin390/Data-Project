import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';
import { generatePDFReport } from '../../utils/exportPDF';

const ExportTab = ({ responses, analysisResults }) => {
  const [generating, setGenerating] = useState(false);

  const handleDownloadCSV = () => {
    if (!responses || responses.length === 0) return;

    // Convert data to CSV
    const headers = [
      'Timestamp', 'Gender', 'Age', 'Location', 'Education', 'Ideology',
      'Q6', 'Q7', 'Q8', 'Q9', 'Q10', 'Q11', 'Q12', 
      'Q13', 'Q14', 'Q15', 'Repeat'
    ];

    const csvRows = [headers.join(',')];

    responses.forEach(r => {
      const row = [
        r.timestamp?.toDate ? r.timestamp.toDate().toISOString() : (r.client_timestamp || ''),
        r.gender,
        r.age_range,
        `"${r.location}"`, // Quote to handle commas in "Kenya (urban)"
        r.education,
        r.ideology,
        r.q6, r.q7, r.q8, r.q9, r.q10, r.q11, r.q12,
        `"${r.q13}"`,
        `"${r.q14}"`,
        `"${r.q15}"`,
        r.q16_repeat
      ];
      csvRows.push(row.join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kenya_survey_data_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleGeneratePDF = async () => {
    setGenerating(true);
    try {
      // Pass both raw data and the AI analysis report
      await generatePDFReport(responses, analysisResults);
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-2xl font-bold text-gray-800">Export Data & Reports</h2>
        <p className="text-gray-500 mt-2">Download raw data for your own analysis or generate a formatted PDF report.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* CSV Export Card */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mb-6 mx-auto">
            <FileSpreadsheet className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 text-center mb-2">Raw Data (CSV)</h3>
          <p className="text-gray-500 text-center text-sm mb-8">
            Export all {responses.length} anonymized responses including demographics and individual answers.
          </p>
          <button
            onClick={handleDownloadCSV}
            className="w-full py-3 px-4 bg-white border-2 border-green-600 text-green-700 font-bold rounded-lg hover:bg-green-50 transition-colors flex items-center justify-center"
          >
            <Download className="w-5 h-5 mr-2" />
            DOWNLOAD CSV
          </button>
        </div>

        {/* PDF Report Card */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mb-6 mx-auto">
            <FileText className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 text-center mb-2">Full Research Report (PDF)</h3>
          <p className="text-gray-500 text-center text-sm mb-8">
            Generate a professional PDF containing executive summary, charts, AI analysis, and methodology.
          </p>
          <button
            onClick={handleGeneratePDF}
            disabled={generating}
            className={`
              w-full py-3 px-4 bg-blue-600 text-white font-bold rounded-lg shadow hover:bg-blue-700 transition-all flex items-center justify-center
              ${generating ? 'opacity-75 cursor-wait' : ''}
            `}
          >
            {generating ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                GENERATING...
              </>
            ) : (
              <>
                <FileText className="w-5 h-5 mr-2" />
                GENERATE REPORT
              </>
            )}
          </button>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 text-center text-xs text-gray-400 mt-8">
        Data is anonymized before export. No session IDs or timestamps are linked to user identities.
      </div>
    </div>
  );
};

export default ExportTab;
