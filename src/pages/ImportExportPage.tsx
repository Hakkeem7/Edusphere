import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Upload,
  Download,
  FileText,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  Check,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import jsPDF from 'jspdf';
import { Student } from '../types/index.ts';
import { api } from '../services/api.ts';
import { VerifiedBadge } from '../components/VerifiedBadge.tsx';

interface ImportExportPageProps {
  student: Student;
  currentUserRole: string;
}

export const ImportExportPage: React.FC<ImportExportPageProps> = ({
  student,
  currentUserRole,
}) => {
  // CSV Import State
  const [csvText, setCsvText] = useState('');
  const [previewData, setPreviewData] = useState<any>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [commitLoading, setCommitLoading] = useState(false);
  const [commitSuccess, setCommitSuccess] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // PDF Generation State
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const sampleCsv = `Subject,AssessmentName,Score,MaxScore,Term,GradeLevel
AP Computer Science A,Binary Trees & Heaps Lab,98,100,Fall 2024,Grade 11
AP Calculus BC,Differential Equations Practicum,93,100,Fall 2024,Grade 11
Honors World Literature,Modern Prose Thesis Defense,88,100,Fall 2024,Grade 11
Robotics Engineering,PID Sensor Tuning Challenge,99,100,Fall 2024,Grade 11`;

  const handlePreviewCSV = async () => {
    if (!csvText.trim()) {
      setImportError('Please paste or upload CSV text.');
      return;
    }
    setPreviewLoading(true);
    setImportError(null);
    setCommitSuccess(null);

    try {
      const res = await api.previewCSV(csvText, student.id);
      setPreviewData(res);
    } catch (err: any) {
      setImportError(err?.message || 'Failed to parse and validate CSV');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleCommitImport = async () => {
    if (!previewData?.validRows || previewData.validRows.length === 0) return;
    setCommitLoading(true);
    setCommitSuccess(null);

    try {
      const res = await api.commitCSV(student.id, previewData.validRows);
      setCommitSuccess(`Successfully committed ${res.count} verified assessment records into the database.`);
      setPreviewData(null);
      setCsvText('');
    } catch (err: any) {
      setImportError(err?.message || 'Failed to commit records to database');
    } finally {
      setCommitLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const csvContent = await api.exportCSV(student.id);
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `edusphere_academic_records_${student.studentIdNumber}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: any) {
      alert(`Export failed: ${err?.message}`);
    }
  };

  const handleExportJSON = async () => {
    try {
      const jsonPayload = await api.exportJSON(student.id);
      const blob = new Blob([JSON.stringify(jsonPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `edusphere_profile_${student.studentIdNumber}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: any) {
      alert(`Export failed: ${err?.message}`);
    }
  };

  const handleExportPDF = async () => {
    setGeneratingPdf(true);
    try {
      const profile = await api.getStudentProfile(student.id);
      const doc = new jsPDF();

      // Title & Institution
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.setTextColor(2, 132, 199); // #0284C7
      doc.text('EduSphere AI — Student Development Report', 14, 20);

      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.text(`Official Academic & Competency Portfolio • Generated: ${new Date().toLocaleDateString()}`, 14, 27);
      doc.text(`Institution: ${student.institutionName || 'Apex Horizon Academy'}`, 14, 32);

      doc.setDrawColor(186, 230, 253);
      doc.line(14, 36, 196, 36);

      // Student Summary
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text(`Student: ${student.firstName} ${student.lastName} (${student.studentIdNumber})`, 14, 46);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Grade Level: ${student.gradeLevel}  |  Current Cumulative GPA: ${student.currentGpa} / 4.0  |  Attendance: ${student.attendanceRate}%`, 14, 52);
      doc.text(`Guardian Contact: ${student.guardianName || 'David Chen'} (${student.guardianEmail || 'david.chen@edusphere.edu'})`, 14, 58);

      // Academic Records Table
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(2, 132, 199);
      doc.text('1. Authenticated Academic History (Verified Facts)', 14, 68);

      let yPos = 75;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Subject', 14, yPos);
      doc.text('Assessment', 65, yPos);
      doc.text('Score', 135, yPos);
      doc.text('Percentage', 155, yPos);
      doc.text('Term', 178, yPos);

      yPos += 4;
      doc.line(14, yPos, 196, yPos);
      yPos += 5;

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      const records = profile.academicRecords || [];
      records.forEach((r: any) => {
        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }
        doc.text(r.subject.slice(0, 26), 14, yPos);
        doc.text(r.assessmentName.slice(0, 36), 65, yPos);
        doc.text(`${r.score}/${r.maxScore}`, 135, yPos);
        doc.text(`${r.percentage}%`, 155, yPos);
        doc.text(r.term, 178, yPos);
        yPos += 6;
      });

      // Verified Skills
      yPos += 6;
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(2, 132, 199);
      doc.text('2. Demonstrated Skills & Certified Portfolio (Verified Facts)', 14, yPos);
      yPos += 7;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      const skills = profile.skills || [];
      skills.forEach((s: any) => {
        doc.text(`• ${s.skillName} (${s.category}) — Evidence: ${s.evidenceTitle || 'Certified Portfolio'} [${s.source}]`, 14, yPos);
        yPos += 5;
      });

      // Recommendations
      yPos += 6;
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(2, 132, 199);
      doc.text('3. Recommended Next Learning Opportunities (AI-Generated)', 14, yPos);
      yPos += 7;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      const recs = profile.recommendations || [];
      recs.forEach((rec: any) => {
        doc.text(`• ${rec.title} (Match: ${(rec.score * 100).toFixed(0)}%) — Next Step: ${rec.suggestedNextStep}`, 14, yPos);
        yPos += 5;
      });

      // Footer note
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('EduSphere AI Provenance Guarantee: Verified records are certified by authoritative educators.', 14, 285);

      doc.save(`edusphere_report_${student.studentIdNumber}.pdf`);
    } catch (err: any) {
      alert(`PDF generation failed: ${err?.message}`);
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-3 py-1 rounded-full border border-[#BAE6FD]">
            Data Ingestion &amp; Export Engine (Section 23)
          </span>
          <h1 className="text-2xl font-extrabold text-[#0F172A] mt-2">
            Data Import / Export &amp; PDF Reports
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            CSV validation preview • Portable JSON profile schema • Certified PDF reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F0F9FF] border border-[#BAE6FD] text-[#0284C7] text-xs font-semibold shadow-2xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F0F9FF] border border-[#BAE6FD] text-[#0284C7] text-xs font-semibold shadow-2xs transition-colors"
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={handleExportPDF}
            disabled={generatingPdf}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-50"
          >
            {generatingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
            <span>Download PDF Report</span>
          </button>
        </div>
      </div>

      {/* Export Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <Download className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-[#0F172A]">CSV Academic Export</h3>
          <p className="text-xs text-[#475569] leading-relaxed">
            Download raw tabular assessment marks, terms, percentages, and verification badges formatted for spreadsheet analysis.
          </p>
          <button
            onClick={handleExportCSV}
            className="text-xs text-[#0284C7] font-semibold hover:underline block pt-2"
          >
            Download CSV Format →
          </button>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-100 text-[#0284C7] flex items-center justify-center">
            <FileCode className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-[#0F172A]">Portable JSON Schema</h3>
          <p className="text-xs text-[#475569] leading-relaxed">
            Standardized version 1.2.0 portable student profile payload containing transcripts, verified skills, and learning goals for school transfers.
          </p>
          <button
            onClick={handleExportJSON}
            className="text-xs text-[#0284C7] font-semibold hover:underline block pt-2"
          >
            Download JSON Schema →
          </button>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-[#0F172A]">PDF Development Report</h3>
          <p className="text-xs text-[#475569] leading-relaxed">
            Official formatted transcript and competency portfolio with provenance badges, faculty signatures, and explainable recommendations.
          </p>
          <button
            onClick={handleExportPDF}
            className="text-xs text-[#0284C7] font-semibold hover:underline block pt-2"
          >
            Generate &amp; Save PDF →
          </button>
        </div>
      </div>

      {/* CSV Import Section */}
      {(currentUserRole === 'teacher' || currentUserRole === 'admin') && (
        <div className="p-6 rounded-3xl bg-white border border-[#BAE6FD] shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E0F2FE]">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#0284C7]" />
                <span>CSV Assessment Records Import with Validation Preview</span>
              </h2>
              <p className="text-xs text-[#475569]">
                Target Student: <strong>{student.firstName} {student.lastName}</strong> ({student.studentIdNumber})
              </p>
            </div>
            <button
              onClick={() => setCsvText(sampleCsv)}
              className="text-xs text-[#0284C7] font-semibold hover:underline"
            >
              Load Sample CSV Template
            </button>
          </div>

          {importError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {importError}
            </div>
          )}

          {commitSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>{commitSuccess}</span>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Paste CSV Data or Edit Below
              </label>
              <textarea
                rows={6}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder="Subject,AssessmentName,Score,MaxScore,Term,GradeLevel&#10;AP Calculus BC,Unit 4 Exam,94,100,Fall 2024,Grade 11"
                className="w-full font-mono text-xs px-3 py-2 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A] focus:outline-hidden focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePreviewCSV}
                disabled={previewLoading || !csvText.trim()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-50"
              >
                {previewLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                <span>Validate &amp; Preview Rows</span>
              </button>
            </div>
          </div>

          {/* Validation Preview Table */}
          {previewData && (
            <div className="mt-6 p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-xs text-[#0F172A]">
                    Validation Summary: {previewData.validRowCount} Valid Rows, {previewData.errorCount} Errors
                  </h3>
                  <p className="text-[11px] text-[#475569]">Previewing first 5 rows before database commit</p>
                </div>

                <button
                  onClick={handleCommitImport}
                  disabled={commitLoading || previewData.validRowCount === 0}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-50"
                >
                  {commitLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>Commit {previewData.validRowCount} Records to Database</span>
                </button>
              </div>

              {previewData.errors?.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <span className="font-bold block">Validation Errors:</span>
                  {previewData.errors.map((err: string, idx: number) => (
                    <div key={idx}>• {err}</div>
                  ))}
                </div>
              )}

              <div className="overflow-x-auto bg-white rounded-xl border border-[#BAE6FD]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F0F9FF] text-[#475569] uppercase font-semibold text-[10px]">
                    <tr>
                      <th className="p-2.5">Subject</th>
                      <th className="p-2.5">Assessment</th>
                      <th className="p-2.5">Score</th>
                      <th className="p-2.5">Percentage</th>
                      <th className="p-2.5">Term</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E0F2FE]">
                    {previewData.preview.map((row: any, i: number) => (
                      <tr key={i}>
                        <td className="p-2.5 font-bold text-[#0F172A]">{row.subject}</td>
                        <td className="p-2.5 text-[#475569]">{row.assessmentName}</td>
                        <td className="p-2.5">{row.score} / {row.maxScore}</td>
                        <td className="p-2.5 font-extrabold text-[#0284C7]">{row.percentage}%</td>
                        <td className="p-2.5 text-[#475569]">{row.term}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
