import { useRef, useState, type ChangeEvent } from 'react';
import { SAMPLE_MCA_RESUME_TEXT } from '../../data/starterData';
import { analyzeResumeApi } from '../../lib/api';
import type { ResumeAnalysis, TargetRole } from '../../types/planner';

interface ResumeAnalyzerViewProps {
  analysis: ResumeAnalysis | null;
  onAnalysisComplete: (analysis: ResumeAnalysis) => void;
  onSelectRecommendedRole: (role: TargetRole) => void;
}

const VALID_ROLES: TargetRole[] = [
  'Python Developer',
  'Java Developer',
  'Web Developer',
  'Data Analyst',
  'Software Engineer',
];

export function ResumeAnalyzerView({
  analysis,
  onAnalysisComplete,
  onSelectRecommendedRole,
}: ResumeAnalyzerViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [resumeText, setResumeText] = useState('');
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [fileReading, setFileReading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justAnalyzed, setJustAnalyzed] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setJustAnalyzed(false);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg('Please choose a file under 8 MB.');
      return;
    }

    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    const isText =
      file.type.startsWith('text/') ||
      lowerName.endsWith('.txt') ||
      lowerName.endsWith('.md');

    if (!isPdf && !isText) {
      setErrorMsg('Please upload a PDF or TXT file, or switch to "Paste Text" to paste from Word/Docs.');
      return;
    }

    setSelectedFileName(file.name);
    setFileReading(true);

    const reader = new FileReader();
    reader.onerror = () => {
      setFileReading(false);
      setErrorMsg('Could not read this file. Please try another PDF/TXT or paste your text.');
    };

    if (isPdf) {
      reader.onload = () => {
        const result = String(reader.result || '');
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        setPdfBase64(base64);
        setResumeText('');
        setFileReading(false);
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = () => {
        setResumeText(String(reader.result || ''));
        setPdfBase64(null);
        setFileReading(false);
      };
      reader.readAsText(file);
    }
  };

  const handleAnalyze = async () => {
    setErrorMsg(null);
    setJustAnalyzed(false);
    if (fileReading) {
      setErrorMsg('Still reading your file—please click Analyze Resume again in a moment.');
      return;
    }
    if (!pdfBase64 && !resumeText.trim()) {
      setErrorMsg('Upload a resume file or paste your resume text first.');
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeResumeApi(
        pdfBase64
          ? { pdfBase64, fileName: selectedFileName || 'Resume.pdf' }
          : { resumeText, fileName: selectedFileName || 'Pasted_Resume.txt' }
      );
      onAnalysisComplete(result);
      setJustAnalyzed(true);
      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = () => {
    setInputMode('paste');
    setPdfBase64(null);
    setSelectedFileName('Sample_MCA_Resume.txt');
    setResumeText(SAMPLE_MCA_RESUME_TEXT);
    setErrorMsg(null);
    setJustAnalyzed(false);
  };

  const matchTargetRole = (roleName: string): TargetRole | null => {
    return VALID_ROLES.find((r) => roleName.toLowerCase().includes(r.split(' ')[0].toLowerCase())) || null;
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Simple Input Card */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              AI Resume Analyzer
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Upload your PDF or paste your resume to see your extracted skills, matching roles, and tips to improve.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLoadSample}
            className="self-start sm:self-auto px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap shrink-0"
          >
            Use Sample Resume
          </button>
        </div>

        {/* Simple Mode Toggle */}
        <div className="flex items-center gap-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <button
            type="button"
            onClick={() => setInputMode('upload')}
            className={`px-3 py-1.5 rounded font-label text-label-md transition-colors cursor-pointer ${
              inputMode === 'upload'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            Upload File (PDF / TXT)
          </button>
          <button
            type="button"
            onClick={() => setInputMode('paste')}
            className={`px-3 py-1.5 rounded font-label text-label-md transition-colors cursor-pointer ${
              inputMode === 'paste'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            Paste Text
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md,application/pdf,text/plain"
          onChange={handleFileChange}
          className="hidden"
        />

        {inputMode === 'upload' ? (
          <div className="border border-dashed border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-4 bg-light-surface-container-low/50 dark:bg-dark-surface-container/50">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  upload_file
                </span>
              </span>
              <div>
                <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                  {selectedFileName || 'Choose a PDF or text resume'}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {fileReading ? 'Reading file...' : 'Maximum size 8 MB'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:border-light-primary cursor-pointer whitespace-nowrap"
            >
              {selectedFileName ? 'Change File' : 'Select File'}
            </button>
          </div>
        ) : (
          <textarea
            rows={6}
            value={resumeText}
            onChange={(e) => {
              setResumeText(e.target.value);
              setPdfBase64(null);
            }}
            placeholder="Paste your resume text here..."
            className="w-full px-3 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
          />
        )}

        {errorMsg && (
          <div
            role="alert"
            className="px-gutter-md py-3 rounded bg-light-error-container text-light-on-error-container border border-light-error/30 flex items-center gap-2 font-body text-body-md"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              error
            </span>
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={loading || fileReading}
            onClick={handleAnalyze}
            className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {loading ? 'hourglass_top' : 'auto_awesome'}
            </span>
            <span>{loading ? 'Analyzing Resume...' : 'Analyze Resume'}</span>
          </button>
        </div>
      </div>

      {/* Loading Indicator */}
      {loading && (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-primary/30 rounded-md p-gutter-lg flex items-center gap-3">
          <span className="material-symbols-outlined text-[22px] text-light-primary dark:text-dark-primary animate-pulse" aria-hidden="true">
            auto_awesome
          </span>
          <div>
            <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
              Analyzing your resume...
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Extracting technical skills, checking placement readiness, and matching roles.
            </p>
          </div>
        </div>
      )}

      {/* Results */}
      {analysis && !loading && (
        <div ref={resultsRef} className="flex flex-col gap-gutter-lg">
          {justAnalyzed && (
            <div className="px-gutter-md py-2.5 rounded bg-success-light/15 border border-success/30 text-success flex items-center gap-2 font-label text-label-md">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                check_circle
              </span>
              <span>Resume analysis updated for {analysis.fileName}</span>
            </div>
          )}

          {/* Score & Summary */}
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {analysis.candidateName} · {analysis.educationSummary}
              </p>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {analysis.summaryFeedback}
              </p>
            </div>

            <div className="shrink-0 sm:pl-6 sm:border-l border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                Readiness
              </span>
              <span className="font-display text-display-lg text-light-primary dark:text-dark-primary tabular-nums">
                {analysis.overallReadiness}%
              </span>
            </div>
          </div>

          {/* Matching Roles & Key Skills */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Recommended Roles
              </h2>
              <div className="flex flex-col gap-3">
                {analysis.recommendedRoles.slice(0, 3).map((match) => {
                  const targetRole = matchTargetRole(match.role);
                  return (
                    <div key={match.role} className="flex flex-col gap-1 pb-3 border-b last:border-b-0 border-light-outline-variant dark:border-dark-outline-variant">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                          {match.role}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-body-sm text-light-primary dark:text-dark-primary tabular-nums">
                            {match.matchPercent}%
                          </span>
                          {targetRole && (
                            <button
                              type="button"
                              onClick={() => onSelectRecommendedRole(targetRole)}
                              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                            >
                              Practice Role
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {match.rationale}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Extracted Skills &amp; Improvements
              </h2>

              <div className="flex flex-col gap-2">
                {analysis.extractedSkills.map((group) => (
                  <p key={group.category} className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                    <strong className="font-title">{group.category}:</strong> {group.items.join(', ')}
                  </p>
                ))}
              </div>

              {analysis.strengths.length > 0 && (
                <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <p className="font-label text-label-md text-success mb-1.5">Key Strengths</p>
                  <ul className="list-disc pl-5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant space-y-1">
                    {analysis.strengths.slice(0, 3).map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <p className="font-label text-label-md text-warning mb-1.5">Top Improvements</p>
                <ul className="list-disc pl-5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant space-y-1">
                  {analysis.improvementAreas.slice(0, 3).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
