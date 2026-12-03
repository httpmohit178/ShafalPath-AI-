import { useState } from 'react';
import { AlertCircle, CheckCircle2, Copy, Download, FileText, GraduationCap, Lightbulb, Sparkles, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { API, useAuth } from '../context/AuthContext';
import { DEGREES, TARGET_ROLES, getRoleProfile } from '../lib/roleProfile';

export default function ResumeAnalyzer() {
  const { user, syncUser } = useAuth();
  const initialProfile = getRoleProfile(user);
  const [targetRole, setTargetRole] = useState(initialProfile.role);
  const [degree, setDegree] = useState(initialProfile.degree);
  const [resumeText, setResumeText] = useState(user?.resumeText || '');
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(() =>
    user?.resumeRewrite
      ? {
          aiMode: 'local',
          atsScore: user.atsScore || 0,
          summary: `Saved resume review for ${initialProfile.role} (${initialProfile.degree}). Re-run analysis for updated feedback.`,
          skills: user.skills || [],
          missingSkills: user.missingSkills || [],
          strengths: [],
          experienceInsights: [],
          improvements: [],
          suggestedProjects: [],
          correctedResume: user.resumeRewrite,
        }
      : null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const activeProfile = getRoleProfile(targetRole, degree);

  const downloadText = (name, content) => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    link.download = name;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const handleAnalyze = async () => {
    if (!file && !resumeText.trim()) {
      setError('Upload your resume or paste its text to begin.');
      return;
    }
    if (user?.demoMode && file?.type === 'application/pdf' && !resumeText.trim()) {
      setError('PDF text extraction needs the backend. Paste the resume text here, or start the backend to analyze this PDF.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const body = new FormData();
      body.append('targetRole', targetRole);
      body.append('degree', degree);
      body.append('resumeText', file && file.type !== 'application/pdf' ? await file.text() : resumeText);
      if (file) body.append('resumePdf', file);
      const { data } = await API.post('/ai/analyze-resume', body);
      setAnalysis({ ...data.analysis, aiMode: data.aiMode || 'groq' });
      syncUser(data.user, data.levelInfo);
    } catch (err) {
      setError(err.response?.data?.error || 'Resume analysis failed. Check the PDF is readable and the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 resume-page">
      <div className="resume-heading-row">
        <div>
          <span className="eyebrow">
            <Sparkles size={14} /> {activeProfile.trackLabel.toUpperCase()} · ROLE &amp; QUALIFICATION AUDIT
          </span>
          <h1 className="page-title">Audit your resume for {targetRole}.</h1>
          <p className="page-subtitle">
            Evaluated strictly for <b>{targetRole}</b> and qualification <b>{degree}</b> — detecting missing role skills, degree visibility, and ATS fixes.
          </p>
        </div>
        <div>
          <Link to="/resume-builder" className="secondary-button">
            Build a resume
          </Link>
          <Link to="/jobs" className="primary-button">
            Find {targetRole} jobs
          </Link>
        </div>
      </div>

      <section className="theme-card resume-form">
        <div className="resume-role-qual-grid">
          <label>
            Target role
            <select value={TARGET_ROLES.includes(targetRole) ? targetRole : 'Other'} onChange={(e) => setTargetRole(e.target.value)}>
              {TARGET_ROLES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Qualification / degree
            <select value={DEGREES.includes(degree) ? degree : 'Other / not listed'} onChange={(e) => setDegree(e.target.value)}>
              {DEGREES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="upload-zone">
          <Upload size={24} />
          <b>{file ? file.name : 'Choose a PDF or text resume'}</b>
          <small>PDF or .txt · max 5 MB · Audited for {targetRole} ({degree})</small>
          <input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </label>

        <div className="or-divider">or paste resume text</div>
        <textarea
          rows={7}
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder={`Paste your ${targetRole} resume including ${degree} qualification details…`}
        />
        {error && (
          <p className="inline-error">
            <AlertCircle size={16} />
            {error}
          </p>
        )}
        <button className="primary-button" disabled={loading} onClick={handleAnalyze}>
          <Sparkles size={17} />
          {loading ? `Auditing for ${targetRole}…` : `Audit resume for ${targetRole} (${degree})`}
        </button>
      </section>

      {analysis && (
        <div className="resume-results">
          <section className="theme-card ats-card">
            <div>
              <small>ROLE + QUALIFICATION MATCH · {targetRole.toUpperCase()} ({degree.toUpperCase()})</small>
              <b>
                {analysis.atsScore}
                <i>/100</i>
              </b>
              <p>{analysis.summary}</p>
            </div>
            <div className="ats-ring" style={{ '--score': `${analysis.atsScore}%` }}>
              <span>{analysis.atsScore}%</span>
            </div>
          </section>

          <section className="theme-card result-section">
            <h2>
              <CheckCircle2 size={19} /> Skills found in your resume
            </h2>
            <div className="skill-chips">{analysis.skills?.map((s) => <span key={s}>{s}</span>)}</div>
            <h3>{targetRole} skills &amp; keywords to add</h3>
            <div className="skill-chips missing">{analysis.missingSkills?.map((s) => <span key={s}>{s}</span>)}</div>
          </section>

          {analysis.skillGaps?.length > 0 && (
            <section className="theme-card result-section">
              <h2>
                <Lightbulb size={19} /> Role &amp; qualification gap plan
              </h2>
              <div className="gap-grid">
                {analysis.skillGaps.map((gap) => (
                  <article key={gap.skill}>
                    <b>{gap.skill}</b>
                    <p>{gap.whyItMatters}</p>
                    <small>NEXT STEP</small>
                    <p>{gap.nextStep}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {analysis.aiMode === 'local' && (
            <div className="resume-local-note">
              <GraduationCap size={16} /> Local role + qualification check active for {targetRole} ({degree}). Add a Groq key for deep bullet-by-bullet AI rewriting.
            </div>
          )}

          <section className="theme-card result-section">
            <h2>
              <AlertCircle size={19} /> Resume issue checklist <span className="issue-count">{analysis.issues?.length || 0} items</span>
            </h2>
            <p className="resume-checklist-note">
              Flags role, qualification, and ATS formatting gaps visible in the supplied resume text.
            </p>
            {analysis.issues?.length ? (
              <div className="gap-grid">
                {analysis.issues.map((issue, idx) => (
                  <article key={`${issue.issue}-${idx}`}>
                    <b>{issue.issue}</b>
                    <p>{issue.whyItHurts}</p>
                    <small>HOW TO FIX</small>
                    <p>{issue.fix}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="resume-clear-state">
                <CheckCircle2 size={18} /> No common ATS or qualification issues detected. Review dates and metrics before applying.
              </div>
            )}
          </section>

          <div className="result-columns">
            <section className="theme-card result-section">
              <h2>
                <FileText size={19} /> What’s already working
              </h2>
              <ul>{analysis.strengths?.map((x) => <li key={x}>{x}</li>)}</ul>
              <h3>Experience insights</h3>
              <ul>{analysis.experienceInsights?.map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
            <section className="theme-card result-section">
              <h2>
                <Sparkles size={19} /> Tailor further for {targetRole}
              </h2>
              <ul>{analysis.improvements?.map((x) => <li key={x}>{x}</li>)}</ul>
              <h3>Project ideas ({degree})</h3>
              <ul>{analysis.suggestedProjects?.map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
          </div>

          {analysis.correctedResume && (
            <section className="theme-card result-section corrected-resume">
              <div className="corrected-header">
                <div>
                  <h2>
                    <CheckCircle2 size={19} />
                    {analysis.aiMode === 'local' ? 'Original resume text' : `${targetRole} AI resume draft`}
                  </h2>
                  <p>
                    {analysis.aiMode === 'local'
                      ? 'Offline checks preserve your supplied text as-is. Open Resume Builder below to polish and export A4.'
                      : `AI draft tailored to ${targetRole} (${degree}). Verify every fact before applying.`}
                  </p>
                </div>
                <div>
                  <button
                    className="secondary-button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(analysis.correctedResume);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    }}
                  >
                    <Copy size={14} />
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button className="secondary-button" onClick={() => downloadText('safalpath-resume-draft.txt', analysis.correctedResume)}>
                    <Download size={14} />
                    Download
                  </button>
                </div>
              </div>
              <pre>{analysis.correctedResume}</pre>
              <Link className="primary-button" to="/resume-builder">
                Open {targetRole} resume builder <FileText size={16} />
              </Link>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
