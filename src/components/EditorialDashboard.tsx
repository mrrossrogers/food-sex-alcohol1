import { useMemo, useState } from "react";
import type {
  EditorialSnapshot,
  EditorialView,
  SubmissionRecord,
  StoryRecord,
  StoryState,
} from "../data/editorial";

type Props = {
  initialSnapshot: EditorialSnapshot;
  ownerEmail: string;
  developmentAccess: boolean;
};

const navigation: Array<{ view: EditorialView; label: string; short: string }> = [
  { view: "overview", label: "Editorial home", short: "EH" },
  { view: "submissions", label: "Submissions", short: "IN" },
  { view: "issues", label: "Issue builder", short: "IB" },
  { view: "pipeline", label: "Story pipeline", short: "SP" },
  { view: "standards", label: "Rights & standards", short: "RS" },
  { view: "review", label: "Owner review", short: "OR" },
  { view: "publish", label: "Astro handoff", short: "AH" },
  { view: "distribution", label: "Distribution", short: "DP" },
  { view: "analytics", label: "Performance", short: "PF" },
];

const stateLabels: Record<string, string> = {
  "owner-review": "Owner review",
  "standards-review": "Standards review",
  "rights-blocked": "Rights blocked",
  "sensitivity-review": "Sensitivity review",
  "needs-revision": "Needs revision",
  "in-production": "In production",
};

const stateLabel = (state: string) => stateLabels[state] || state.replace(/-/g, " ");

const stateTone = (state: string) => {
  if (["rights-blocked", "correction-needed", "withdrawn"].includes(state)) return "danger";
  if (["owner-review", "sensitivity-review", "needs-revision"].includes(state)) return "attention";
  if (["approved", "scheduled", "published", "measured", "clear", "verified"].includes(state)) return "good";
  return "neutral";
};

const shortDate = (date: string) => {
  const isoDate = date.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  const parsed = new Date(isoDate ? `${isoDate}T12:00:00` : date);
  if (Number.isNaN(parsed.getTime())) return "Date pending";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(parsed);
};

function StatusPill({ value }: { value: string }) {
  return <span className={`ed-pill ed-pill-${stateTone(value)}`}>{stateLabel(value)}</span>;
}

function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div className="ed-progress" aria-label={`${label}: ${value}%`}>
      <span style={{ width: `${value}%` }} />
    </div>
  );
}

function EmptyWorkspace({ title, detail, action, onAction }: { title: string; detail: string; action: string; onAction: () => void }) {
  return <section className="ed-empty-workspace ed-panel"><p className="ed-kicker">Workspace waiting</p><h1>{title}</h1><p>{detail}</p><button className="ed-button ed-button-dark" onClick={onAction}>{action} <span>→</span></button></section>;
}

export default function EditorialDashboard({ initialSnapshot, ownerEmail, developmentAccess }: Props) {
  const [view, setView] = useState<EditorialView>("overview");
  const [stories, setStories] = useState(initialSnapshot.stories);
  const [submissions, setSubmissions] = useState(initialSnapshot.submissions);
  const [selectedStoryId, setSelectedStoryId] = useState(initialSnapshot.reviewPacket.storyId);
  const [pipelineFilter, setPipelineFilter] = useState("active");
  const [sectionFilter, setSectionFilter] = useState("All");
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [working, setWorking] = useState(false);
  const [submissionForm, setSubmissionForm] = useState({ title: "", section: "Food", authorName: "", authorEmail: "", pitch: "", body: "", rightsAttested: false, disclosure: "" });

  const currentIssue = initialSnapshot.issues.find((issue) => issue.id === initialSnapshot.currentIssueId) || initialSnapshot.issues[0];
  const selectedStory = stories.find((story) => story.id === selectedStoryId) || stories[0];
  const reviewStory = stories.find((story) => story.id === initialSnapshot.reviewPacket.storyId) || stories.find((story) => story.state === "owner-review") || stories[0];
  const blockers = stories.filter((story) => ["rights-blocked", "sensitivity-review", "correction-needed"].includes(story.state));
  const ownerActions = stories.filter((story) => story.state === "owner-review" || story.state === "needs-revision");
  const interIssueDue = stories.filter((story) => story.relationship === "inter-issue");

  const filteredStories = useMemo(() => stories.filter((story) => {
    const sectionMatches = sectionFilter === "All" || story.section === sectionFilter;
    const stateMatches = pipelineFilter === "all"
      || (pipelineFilter === "active" && !["parked", "published", "measured", "withdrawn"].includes(story.state))
      || (pipelineFilter === "owner" && ["owner-review", "needs-revision"].includes(story.state))
      || (pipelineFilter === "blocked" && ["rights-blocked", "sensitivity-review", "correction-needed"].includes(story.state));
    return sectionMatches && stateMatches;
  }), [stories, sectionFilter, pipelineFilter]);

  const navigate = (nextView: EditorialView) => {
    setView(nextView);
    setMobileNavigationOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openStory = (story: StoryRecord) => {
    setSelectedStoryId(story.id);
    setView("pipeline");
  };

  const makeDecision = async (state: Extract<StoryState, "approved" | "needs-revision" | "parked">) => {
    if (!reviewStory?.currentRevisionId) return;
    setWorking(true);
    setNotice("");
    const nextAction = state === "approved"
      ? "Create preview deployment and verify route"
      : state === "needs-revision"
        ? "Resolve the owner's exact revision request"
        : "Hold until the editorial moment changes";
    const optimistic = { ...reviewStory, state, nextAction };

    if (initialSnapshot.mode !== "database") {
      setStories((current) => current.map((story) => story.id === reviewStory.id ? optimistic : story));
      setNotice(`Preview decision applied for this session: ${stateLabel(state)}. Connect the database to write the audit record.`);
      setWorking(false);
      return;
    }

    try {
      const response = await fetch(`/api/editorial/stories/${reviewStory.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state, revisionId: reviewStory.currentRevisionId, note: reviewNote }),
      });
      const result = await response.json() as { story?: StoryRecord; error?: string };
      if (!response.ok || !result.story) throw new Error(result.error || "The decision could not be recorded.");
      setStories((current) => current.map((story) => story.id === result.story!.id ? result.story! : story));
      setNotice(`Decision recorded with its audit event: ${stateLabel(state)}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The decision could not be recorded.");
    } finally {
      setWorking(false);
    }
  };

  const submitArticle = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setWorking(true);
    setNotice("");
    try {
      const response = await fetch("/api/editorial/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(submissionForm) });
      const result = await response.json() as { submission?: SubmissionRecord; error?: string };
      if (!response.ok || !result.submission) throw new Error(result.error || "The submission could not be saved.");
      setSubmissions((current) => [result.submission!, ...current]);
      setSubmissionForm({ title: "", section: "Food", authorName: "", authorEmail: "", pitch: "", body: "", rightsAttested: false, disclosure: "" });
      setNotice("Submission received. It is ready for triage.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The submission could not be saved.");
    } finally {
      setWorking(false);
    }
  };

  const updateSubmissionStatus = async (submission: SubmissionRecord, status: "triage" | "needs-info" | "accepted" | "rejected") => {
    setWorking(true);
    try {
      const response = await fetch(`/api/editorial/submissions/${submission.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const result = await response.json() as { submission?: SubmissionRecord; error?: string };
      if (!response.ok || !result.submission) throw new Error(result.error || "The submission could not be updated.");
      setSubmissions((current) => current.map((item) => item.id === submission.id ? result.submission! : item));
      setNotice(`Submission moved to ${stateLabel(status)}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The submission could not be updated.");
    } finally {
      setWorking(false);
    }
  };

  const convertSubmission = async (submission: SubmissionRecord) => {
    setWorking(true);
    try {
      const response = await fetch(`/api/editorial/submissions/${submission.id}/convert`, { method: "POST" });
      const result = await response.json() as { submission?: SubmissionRecord; story?: StoryRecord; error?: string };
      if (!response.ok || !result.submission || !result.story) throw new Error(result.error || "The submission could not be converted.");
      setSubmissions((current) => current.map((item) => item.id === submission.id ? result.submission! : item));
      setStories((current) => [result.story!, ...current]);
      setSelectedStoryId(result.story.id);
      setNotice("Submission converted to a reporting story. It is now in the pipeline.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The submission could not be converted.");
    } finally {
      setWorking(false);
    }
  };

  const archiveExamples = async () => {
    if (!window.confirm("Archive the seeded demo stories, claims, rights, and revisions? They will remain auditable but disappear from the active workspace.")) return;
    setWorking(true);
    try {
      const response = await fetch("/api/editorial/archive-examples", { method: "POST" });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "The demo records could not be archived.");
      setNotice("Seeded examples archived. New submissions are now the active editorial queue.");
      window.location.reload();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The demo records could not be archived.");
      setWorking(false);
    }
  };

  const renderSubmissions = () => (
    <>
      <header className="ed-page-heading"><div><p className="ed-kicker">Intake → triage → story</p><h1>Submissions.</h1></div><p>Every article enters privately,<br/>with rights and disclosure attached.</p></header>
      <section className="ed-submission-grid">
        <form className="ed-panel ed-submission-form" onSubmit={submitArticle}>
          <div className="ed-panel-heading"><div><p className="ed-kicker">New intake</p><h2>Receive an article.</h2></div><span>Private</span></div>
          <label><span>Working title</span><input required value={submissionForm.title} onChange={(event) => setSubmissionForm({ ...submissionForm, title: event.target.value })} placeholder="What is the reader meant to feel or do?" /></label>
          <label><span>Section</span><select value={submissionForm.section} onChange={(event) => setSubmissionForm({ ...submissionForm, section: event.target.value })}><option>Food</option><option>Sex</option><option>Alcohol</option></select></label>
          <div className="ed-form-two"><label><span>Author name</span><input required value={submissionForm.authorName} onChange={(event) => setSubmissionForm({ ...submissionForm, authorName: event.target.value })} /></label><label><span>Author email</span><input required type="email" value={submissionForm.authorEmail} onChange={(event) => setSubmissionForm({ ...submissionForm, authorEmail: event.target.value })} /></label></div>
          <label><span>Pitch / reader promise</span><textarea required rows={3} value={submissionForm.pitch} onChange={(event) => setSubmissionForm({ ...submissionForm, pitch: event.target.value })} placeholder="Why should FSA spend editorial attention here?" /></label>
          <label><span>Article body or draft</span><textarea required rows={8} value={submissionForm.body} onChange={(event) => setSubmissionForm({ ...submissionForm, body: event.target.value })} placeholder="Paste the draft, reported notes, or a clear submission outline." /></label>
          <label><span>Disclosure / conflicts</span><input value={submissionForm.disclosure} onChange={(event) => setSubmissionForm({ ...submissionForm, disclosure: event.target.value })} placeholder="Hosted access, gifts, sponsorship, affiliate links, or none" /></label>
          <label className="ed-check-field"><input type="checkbox" checked={submissionForm.rightsAttested} onChange={(event) => setSubmissionForm({ ...submissionForm, rightsAttested: event.target.checked })} /><span>I attest that I own or can document the rights to this submission.</span></label>
          <button className="ed-button ed-button-dark" disabled={working} type="submit">Receive submission <span>→</span></button>
        </form>
        <aside className="ed-panel ed-intake-rules"><p className="ed-kicker">The first gate</p><h2>What happens next.</h2><ol><li><strong>Received</strong><span>Private intake record and audit event.</span></li><li><strong>Triage</strong><span>Rights, originality, sensitivity, and fit.</span></li><li><strong>Accepted</strong><span>Owner chooses whether to commission reporting.</span></li><li><strong>Converted</strong><span>One linked story record enters the pipeline.</span></li></ol><button className="ed-button ed-button-outline" disabled={working || !initialSnapshot.stories.length} onClick={archiveExamples}>Archive seeded examples</button><small>Examples are archived, never deleted, and remain in the audit trail.</small></aside>
      </section>
      <section className="ed-panel ed-submission-list"><div className="ed-panel-heading"><div><p className="ed-kicker">Inbox</p><h2>Submission queue.</h2></div><span>{submissions.length} records</span></div>{submissions.length ? submissions.map((submission) => <article key={submission.id}><div><span className={`ed-section-dot ed-section-${submission.section.toLowerCase()}`} /><div><small>{submission.section} · {submission.authorName} · {shortDate(submission.submittedAt)}</small><h3>{submission.title}</h3><p>{submission.pitch}</p></div></div><div className="ed-submission-actions"><StatusPill value={submission.status} />{submission.status === "received" && <button disabled={working} onClick={() => updateSubmissionStatus(submission, "triage")}>Start triage</button>}{submission.status === "triage" && <><button disabled={working} onClick={() => updateSubmissionStatus(submission, "needs-info")}>Request info</button><button disabled={working} onClick={() => updateSubmissionStatus(submission, "accepted")}>Accept</button></>}{submission.status === "accepted" && <button disabled={working} onClick={() => convertSubmission(submission)}>Convert to story</button>}</div></article>) : <div className="ed-empty">No submissions yet. Use the intake form to start the real queue.</div>}</section>
    </>
  );

  const copyText = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(message);
    } catch {
      setNotice("Copy was unavailable. Select the prepared text manually.");
    }
  };

  const initializeStorage = async () => {
    setWorking(true);
    setNotice("");
    try {
      const response = await fetch("/api/editorial/bootstrap", { method: "POST" });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "The workspace could not be initialized.");
      window.location.reload();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The workspace could not be initialized.");
      setWorking(false);
    }
  };

  const renderOverview = () => (
    <>
      <section className="ed-issue-hero">
        <div className="ed-issue-copy">
          <p className="ed-kicker">Current issue <span>·</span> No. {currentIssue.number}</p>
          <h1>{currentIssue.theme}</h1>
          <p className="ed-reader-promise">{currentIssue.readerPromise}</p>
          <div className="ed-hero-actions">
            <button className="ed-button ed-button-dark" onClick={() => navigate("issues")}>Open issue builder <span>→</span></button>
            <p>Launch target <strong>{shortDate(currentIssue.launchTarget)}</strong></p>
          </div>
        </div>
        <div className="ed-readiness-card">
          <p>Issue readiness</p>
          <div className="ed-readiness-ring" style={{ "--progress": `${currentIssue.readiness * 3.6}deg` } as React.CSSProperties}>
            <strong>{currentIssue.readiness}</strong><span>%</span>
          </div>
          <div><span>Cycle position</span><strong>Week {currentIssue.cycleWeek} of 8</strong></div>
          <div><span>Current state</span><StatusPill value={currentIssue.status} /></div>
        </div>
      </section>

      <section className="ed-metric-grid" aria-label="Editorial status summary">
        <article><span>Owner action</span><strong>{ownerActions.length.toString().padStart(2, "0")}</strong><p>Exact revisions waiting</p></article>
        <article><span>Active stories</span><strong>{stories.filter((story) => !["parked", "withdrawn"].includes(story.state)).length.toString().padStart(2, "0")}</strong><p>Across both queues</p></article>
        <article className="ed-metric-alert"><span>Editorial blockers</span><strong>{blockers.length.toString().padStart(2, "0")}</strong><p>Rights or sensitivity</p></article>
        <article><span>Inter-issue</span><strong>{interIssueDue.length.toString().padStart(2, "0")}</strong><p>Due this month</p></article>
      </section>

      <section className="ed-home-grid">
        <div className="ed-panel ed-owner-panel">
          <div className="ed-panel-heading"><div><p className="ed-kicker">Needs your eye</p><h2>Owner actions</h2></div><button onClick={() => navigate("review")}>Review all →</button></div>
          {ownerActions.length ? ownerActions.map((story) => (
            <button className="ed-action-story" key={story.id} onClick={() => { setSelectedStoryId(story.id); navigate("review"); }}>
              <span className={`ed-section-dot ed-section-${story.section.toLowerCase()}`} />
              <span><small>{story.section} · {story.role}</small><strong>{story.title}</strong><em>{story.nextAction}</em></span>
              <StatusPill value={story.state} />
            </button>
          )) : <div className="ed-empty">No exact revisions are waiting for owner action.</div>}
        </div>

        <div className="ed-panel ed-milestone-panel">
          <div className="ed-panel-heading"><div><p className="ed-kicker">Eight-week cycle</p><h2>Next milestone</h2></div><span className="ed-date-chip">Aug 14</span></div>
          <h3>Exact-revision lock</h3>
          <p>Claims, media, credits, disclosures, route metadata, and owner decisions freeze together.</p>
          <div className="ed-cycle" aria-label="Issue cycle, currently week 6">
            {["Shape", "Report", "Report", "Draft", "Standards", "Lock", "Assemble", "Launch"].map((label, index) => (
              <div className={index + 1 < currentIssue.cycleWeek ? "done" : index + 1 === currentIssue.cycleWeek ? "current" : ""} key={`${label}-${index}`}>
                <span>{index + 1}</span><small>{label}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ed-home-grid ed-home-grid-lower">
        <div className="ed-panel">
          <div className="ed-panel-heading"><div><p className="ed-kicker">Active work</p><h2>Pipeline pulse</h2></div><button onClick={() => navigate("pipeline")}>View pipeline →</button></div>
          <div className="ed-pulse-list">
            {stories.slice(0, 5).map((story) => (
              <button key={story.id} onClick={() => openStory(story)}>
                <span className="ed-pulse-title"><i className={`ed-section-dot ed-section-${story.section.toLowerCase()}`} />{story.title}</span>
                <span><StatusPill value={story.state} /><time>{shortDate(story.dueDate)}</time></span>
              </button>
            ))}
          </div>
        </div>
        <div className="ed-panel ed-blocker-panel">
          <div className="ed-panel-heading"><div><p className="ed-kicker">Handle with care</p><h2>Blockers</h2></div><span className="ed-count-chip">{blockers.length}</span></div>
          {blockers.map((story) => (
            <button key={story.id} onClick={() => openStory(story)}>
              <span><StatusPill value={story.state} /><strong>{story.title}</strong></span>
              <p>{story.nextAction}</p>
            </button>
          ))}
        </div>
      </section>
    </>
  );

  const renderIssues = () => {
    const issueStories = stories.filter((story) => story.issueId === currentIssue.id).sort((a, b) => (a.slot || 99) - (b.slot || 99));
    const sectionCounts = (["Food", "Sex", "Alcohol"] as const).map((section) => ({
      section,
      count: issueStories.filter((story) => story.section === section).length,
    }));
    return (
      <>
        <header className="ed-page-heading"><div><p className="ed-kicker">Issue No. {currentIssue.number}</p><h1>Build the edition.</h1></div><div><StatusPill value={currentIssue.status} /><span>Target · {shortDate(currentIssue.launchTarget)}</span></div></header>
        <section className="ed-builder-hero ed-panel">
          <div><p className="ed-kicker">Theme</p><h2>{currentIssue.theme}</h2><p>{currentIssue.readerPromise}</p></div>
          <div className="ed-builder-meta"><span>Edition title<strong>{currentIssue.title}</strong></span><span>Season<strong>{currentIssue.season}</strong></span><span>Owner<strong>{currentIssue.owner}</strong></span><span>Next action<strong>{currentIssue.nextAction}</strong></span></div>
        </section>
        <section className="ed-builder-grid">
          <div className="ed-panel">
            <div className="ed-panel-heading"><div><p className="ed-kicker">Ordered run</p><h2>Story architecture</h2></div><span>{issueStories.length} of 9 slots</span></div>
            <div className="ed-slot-list">
              {issueStories.map((story) => <button key={story.id} onClick={() => openStory(story)}><span>{String(story.slot).padStart(2, "0")}</span><span><small>{story.section} · {story.role}</small><strong>{story.title}</strong></span><StatusPill value={story.state} /></button>)}
              <button className="ed-open-slot"><span>09</span><span><small>Open slot</small><strong>Closing essay or service piece</strong></span><em>Commission →</em></button>
            </div>
          </div>
          <aside className="ed-builder-aside">
            <div className="ed-panel"><p className="ed-kicker">Section balance</p><h2>Three outcomes,<br/>one promise.</h2>{sectionCounts.map(({ section, count }) => <div className="ed-balance" key={section}><span><i className={`ed-section-dot ed-section-${section.toLowerCase()}`} />{section}</span><strong>{count}</strong><Progress value={(count / Math.max(...sectionCounts.map((entry) => entry.count))) * 100} label={`${section} balance`} /></div>)}</div>
            <div className="ed-panel ed-checklist"><p className="ed-kicker">Readiness check</p>{[
              ["Theme and reader promise", true], ["Opening editor's letter", true], ["Section balance", true], ["All rights clear", false], ["Owner revisions locked", false], ["Issue navigation tested", false], ["Social-preview brief", true],
            ].map(([label, done]) => <div key={String(label)}><span className={done ? "done" : "open"}>{done ? "✓" : "·"}</span><p>{label}</p><small>{done ? "Ready" : "Open"}</small></div>)}</div>
          </aside>
        </section>
        <section className="ed-future-issues"><div className="ed-panel-heading"><div><p className="ed-kicker">Issue horizon</p><h2>What comes next</h2></div></div><div>{initialSnapshot.issues.slice(1).map((issue) => <article key={issue.id}><span>Issue {issue.number}</span><h3>{issue.title}</h3><p>{issue.theme}</p><div><StatusPill value={issue.status} /><strong>{issue.readiness}% shaped</strong></div></article>)}</div></section>
      </>
    );
  };

  const renderPipeline = () => (
    <>
      <header className="ed-page-heading"><div><p className="ed-kicker">Two queues, one standard</p><h1>Story pipeline.</h1></div><p>Every card carries one state, one owner,<br/>and one next action.</p></header>
      <section className="ed-pipeline-toolbar" aria-label="Story filters">
        <div>{[["active", "Active"], ["owner", "Owner action"], ["blocked", "Blocked"], ["all", "All stories"]].map(([value, label]) => <button className={pipelineFilter === value ? "active" : ""} key={value} onClick={() => setPipelineFilter(value)}>{label}</button>)}</div>
        <label><span className="sr-only">Filter by section</span><select value={sectionFilter} onChange={(event) => setSectionFilter(event.target.value)}><option>All</option><option>Food</option><option>Sex</option><option>Alcohol</option></select></label>
      </section>
      <section className="ed-pipeline-layout">
        <div className="ed-story-table">
          <div className="ed-story-table-head"><span>Story</span><span>Relationship</span><span>State / next action</span><span>Due</span></div>
            {filteredStories.map((story) => (
              <button className={selectedStory?.id === story.id ? "selected" : ""} key={story.id} onClick={() => setSelectedStoryId(story.id)}>
              <span className="ed-story-main"><i className={`ed-section-dot ed-section-${story.section.toLowerCase()}`} /><span><small>{story.section} · {story.role}</small><strong>{story.title}</strong><em>{story.owner}</em></span></span>
              <span className="ed-relationship"><strong>{stateLabel(story.relationship)}</strong><small>{story.issueId ? `Issue 01 · Slot ${String(story.slot).padStart(2, "0")}` : "This month"}</small></span>
              <span className="ed-story-state"><StatusPill value={story.state} /><small>{story.nextAction}</small></span>
              <time>{shortDate(story.dueDate)}</time>
            </button>
          ))}
          {!filteredStories.length && <div className="ed-empty">No stories match these filters.</div>}
        </div>
        {selectedStory ? <aside className="ed-story-inspector ed-panel">
          <div className="ed-inspector-top"><p className="ed-kicker">Story record</p><StatusPill value={selectedStory.state} /></div>
          <span className={`ed-section-label ed-section-label-${selectedStory.section.toLowerCase()}`}>{selectedStory.section} · {selectedStory.emotionalOutcome}</span>
          <h2>{selectedStory.title}</h2>
          <blockquote>“{selectedStory.whyTime}”</blockquote>
          <div className="ed-inspector-progress"><span>Editorial progress <strong>{selectedStory.progress}%</strong></span><Progress value={selectedStory.progress} label="Editorial progress" /></div>
          <dl><div><dt>Relationship</dt><dd>{stateLabel(selectedStory.relationship)}</dd></div><div><dt>Format</dt><dd>{selectedStory.role}</dd></div><div><dt>Rights</dt><dd><StatusPill value={selectedStory.rightsStatus} /></dd></div><div><dt>Owner</dt><dd>{selectedStory.owner}</dd></div><div><dt>Permanent slug</dt><dd>/{selectedStory.section.toLowerCase()}/{selectedStory.slug}/</dd></div></dl>
          <div className="ed-originality"><span>Originality promise</span><p>{selectedStory.originalityPromise}</p></div>
          <button className="ed-button ed-button-dark" onClick={() => navigate(selectedStory.state === "owner-review" ? "review" : "standards")}>{selectedStory.state === "owner-review" ? "Open review packet" : "Open evidence"} <span>→</span></button>
        </aside> : <aside className="ed-story-inspector ed-panel"><p className="ed-kicker">Story record</p><h2>No active stories yet.</h2><p>Receive a submission, complete triage, and convert it to create the first live story record.</p><button className="ed-button ed-button-dark" onClick={() => navigate("submissions")}>Open submissions <span>→</span></button></aside>}
      </section>
    </>
  );

  const renderStandards = () => (
    <>
      <header className="ed-page-heading"><div><p className="ed-kicker">Evidence before assertion</p><h1>Rights & standards.</h1></div><p>Observed fact, interpretation, recommendation,<br/>and uncertainty stay visibly separate.</p></header>
      <section className="ed-safety-band"><span>FSA safeguard</span><p>Adult editorial tone. Affirmative consent. Reputable health and safety sourcing. No dangerous-drinking, coercive, exploitative, or pay-for-positive framing.</p></section>
      <section className="ed-standards-grid">
        <div className="ed-panel">
          <div className="ed-panel-heading"><div><p className="ed-kicker">Claim ledger</p><h2>What the copy asserts</h2></div><span>{initialSnapshot.claims.filter((claim) => claim.status !== "verified").length} open</span></div>
          <div className="ed-claim-list">{initialSnapshot.claims.map((claim) => <article key={claim.id}><div><span className="ed-claim-kind">{claim.kind}</span><StatusPill value={claim.status} /></div><h3>{claim.claim}</h3><p>{claim.source}</p><footer><span>Confidence</span><strong>{claim.confidence}</strong></footer></article>)}</div>
        </div>
        <div className="ed-panel">
          <div className="ed-panel-heading"><div><p className="ed-kicker">Rights ledger</p><h2>Permission, not assumption</h2></div><span>{initialSnapshot.rights.length} records</span></div>
          <div className="ed-rights-list">{initialSnapshot.rights.map((right) => <article key={right.id}><div><StatusPill value={right.status} /><small>{right.id}</small></div><h3>{right.asset}</h3><dl><div><dt>Likely owner</dt><dd>{right.owner}</dd></div><div><dt>Requested use</dt><dd>{right.requestedUse}</dd></div><div><dt>Evidence</dt><dd>{right.evidence}</dd></div>{right.restriction && <div><dt>Restriction</dt><dd>{right.restriction}</dd></div>}</dl></article>)}</div>
        </div>
      </section>
      <section className="ed-boundary-panel ed-panel"><div><p className="ed-kicker">Private by design</p><h2>Contributor boundaries never enter the public bundle.</h2></div><div><span>Private records</span><p>Age confirmation, contact information, signed consent, withdrawal terms, private source notes.</p></div><div><span>Public content</span><p>Approved attribution, required credit, disclosure language, and the exact consented excerpt only.</p></div></section>
    </>
  );

  const renderReview = () => {
    if (!reviewStory) return <EmptyWorkspace title="No stories are ready for owner review." detail="Accept a submission and convert it into a story before opening the review packet." action="Open submissions" onAction={() => navigate("submissions")} />;
    const packet = initialSnapshot.reviewPacket;
    return (
      <>
        <header className="ed-page-heading"><div><p className="ed-kicker">One revision, one decision</p><h1>Owner review.</h1></div><div><StatusPill value={reviewStory.state} /><span>Frozen {packet.frozenAt}</span></div></header>
        <section className="ed-review-grid">
          <article className="ed-review-document">
            <div className="ed-document-mast"><span>FOOD <i>·</i> SEX <i>·</i> ALCOHOL</span><small>Founding Edition · 01</small></div>
            <p className="ed-kicker">Food · Feature</p><h2>{reviewStory.title}</h2><p className="ed-review-deck">Six restaurants for the night when the table matters more than the reservation.</p>
            <div className="ed-byline"><span>By Ross Rogers</span><span>Revision 017</span></div>
            <p className="ed-dropcap">There are dinners that occupy an evening, and dinners that seem to remove the clock from the room. The difference is rarely theater. It is attention: a table allowed to breathe, service that understands when to disappear, and the person across from you feeling more interesting with every course.</p>
            <blockquote>“The best table is not the hardest one to book. It is the one that makes leaving feel premature.”</blockquote>
            <h3>The hour is the luxury</h3><p>Each recommendation begins with the human moment. We visited anonymously, paid for our meals, and measured the experience against a harder question than novelty: did the room make it easier to be fully there?</p>
            <div className="ed-copy-fade"><span>Final copy continues · 2,184 words</span></div>
          </article>
          <aside className="ed-review-packet">
            <div className="ed-packet-lock"><span>Revision locked</span><strong>{packet.revisionId}</strong><code>{packet.fingerprint}</code><p>Any material copy, claim, media, credit, disclosure, or route change invalidates this decision.</p></div>
            <div className="ed-packet-checks">{[
              ["Final copy", packet.finalCopyStatus], ["Sources & claims", packet.sourcesStatus], ["Rights & consent", packet.rightsStatus], ["Disclosure", packet.disclosureStatus], ["Media & alt text", packet.mediaStatus], ["Issue placement", packet.placement], ["Launch assets", packet.launchAssets],
            ].map(([label, value]) => <div key={label}><span>✓</span><p><strong>{label}</strong><small>{value}</small></p></div>)}</div>
            <div className="ed-seo-card"><p className="ed-kicker">Route & discovery</p><strong>{packet.seoTitle}</strong><span>{packet.canonical}</span><p>{packet.description}</p><small>{packet.schema}</small></div>
            <label className="ed-review-note"><span>Exact change note</span><textarea value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} placeholder="Name the sentence, claim, asset, or metadata field that must change." rows={3} /></label>
            <div className="ed-decision-actions"><button disabled={working} className="ed-button ed-button-approve" onClick={() => makeDecision("approved")}>Approve revision <span>✓</span></button><button disabled={working} className="ed-button ed-button-outline" onClick={() => makeDecision("needs-revision")}>Request exact changes</button><button disabled={working} className="ed-text-button" onClick={() => makeDecision("parked")}>Park this story</button></div>
          </aside>
        </section>
      </>
    );
  };

  const renderPublish = () => {
    if (!reviewStory) return <EmptyWorkspace title="No story is ready for handoff." detail="The Astro handoff appears after a story has been accepted and reviewed." action="Open submissions" onAction={() => navigate("submissions")} />;
    const approved = reviewStory.state === "approved";
    const handoff = `FSA ASTRO PREVIEW HANDOFF\nStory: ${reviewStory.title}\nRevision: ${initialSnapshot.reviewPacket.revisionId}\nFingerprint: ${initialSnapshot.reviewPacket.fingerprint}\nRoute: ${reviewStory.route}\nTarget: src/content/stories/${reviewStory.slug}.mdx\nProduction: owner-gated`;
    return (
      <>
        <header className="ed-page-heading"><div><p className="ed-kicker">Approved revision → reviewable change</p><h1>Astro handoff.</h1></div><p>No direct publishing. Preview, readback,<br/>then an explicit production gate.</p></header>
        <section className="ed-handoff-hero ed-panel"><div><span className="ed-system-mark">A</span><div><p className="ed-kicker">Publishing target</p><h2>Structured Astro content</h2><p>Typed story records, stable routes, generated issue indexes, and deployment fingerprints.</p></div></div><StatusPill value={approved ? "approved" : "owner-review"} /></section>
        <section className="ed-publish-grid">
          <div className="ed-panel ed-deploy-card"><div className="ed-panel-heading"><div><p className="ed-kicker">Next deployment</p><h2>Preview change</h2></div><span className={approved ? "ed-ready-dot" : "ed-wait-dot"}>{approved ? "Ready" : "Waiting"}</span></div><dl><div><dt>Story route</dt><dd>{reviewStory.route}</dd></div><div><dt>Content target</dt><dd>src/content/stories/{reviewStory.slug}.mdx</dd></div><div><dt>Revision</dt><dd>{initialSnapshot.reviewPacket.revisionId}</dd></div><div><dt>Fingerprint</dt><dd>{initialSnapshot.reviewPacket.fingerprint}</dd></div></dl><button className="ed-button ed-button-dark" onClick={() => copyText(handoff, "The Astro preview handoff was copied.")}>Copy preview handoff <span>↗</span></button><p className="ed-fine-print">The executor creates a reviewable change and returns its preview URL, commit, timestamp, and matching fingerprint.</p></div>
          <div className="ed-panel ed-gate-card"><p className="ed-kicker">Production gate</p><h2>Owner approval travels with the revision.</h2><div className="ed-gate-path"><span className="done">Exact revision</span><i>→</i><span className={approved ? "done" : "current"}>Owner decision</span><i>→</i><span>Preview readback</span><i>→</i><span>Production</span></div><div className="ed-gate-rule"><strong>Hard rule</strong><p>A changed hash returns the story to owner review. Production never inherits approval from an earlier revision.</p></div><button className="ed-button ed-button-disabled" disabled>Publish to production <span>Locked</span></button></div>
        </section>
        <section className="ed-public-private"><article><span>Public repository</span><h3>Safe to ship</h3><p>Approved copy, public byline, route metadata, alt text, required credit, disclosure, issue placement.</p></article><article><span>Private database</span><h3>Never bundled</h3><p>Contributor contact, signed evidence, age confirmation, private boundaries, unpublished drafts, internal notes.</p></article></section>
      </>
    );
  };

  const renderDistribution = () => {
    if (!reviewStory) return <EmptyWorkspace title="No story is ready for distribution." detail="Distribution packages are created from an approved story revision." action="Open submissions" onAction={() => navigate("submissions")} />;
    const packageText = `Subject: The table where time disappears\nPreview: Six dinners chosen for the quality of the shared hour.\nURL: ${reviewStory.route}\nInstagram: The reservation is not the point. The hour is. Six tables worth giving an evening to.\nUTM: utm_source=newsletter&utm_medium=email&utm_campaign=founding_edition`;
    return (
      <>
        <header className="ed-page-heading"><div><p className="ed-kicker">One truth, adapted by channel</p><h1>Distribution package.</h1></div><div><StatusPill value="approved" /><span>Linked to {initialSnapshot.reviewPacket.revisionId}</span></div></header>
        <section className="ed-distribution-grid">
          <div className="ed-panel ed-newsletter-card"><div className="ed-panel-heading"><div><p className="ed-kicker">Newsletter</p><h2>The table where<br/>time disappears.</h2></div><span>Sep 18 · 7:10 AM</span></div><label><span>Subject</span><input readOnly value="The table where time disappears" /></label><label><span>Preview text</span><textarea readOnly rows={2} value="Six dinners chosen for the quality of the shared hour—not the difficulty of the reservation." /></label><label><span>Reader-facing summary</span><textarea readOnly rows={4} value="A great dinner does more than feed you. It changes the texture of an evening. We visited six rooms that make attention feel like the rarest luxury." /></label><div className="ed-package-meta"><span>Owner<strong>Ross Rogers</strong></span><span>Campaign<strong>founding_edition</strong></span><span>Disclosure<strong>None required</strong></span></div><button className="ed-button ed-button-dark" onClick={() => copyText(packageText, "The linked distribution package was copied.")}>Copy linked package <span>↗</span></button></div>
          <aside className="ed-channel-stack"><article><div><span>IG</span><StatusPill value="approved" /></div><h3>Instagram</h3><p>The reservation is not the point. The hour is. Six tables worth giving an evening to.</p><small>Credit: Photography by FSA / commissioned</small></article><article><div><span>LI</span><StatusPill value="approved" /></div><h3>LinkedIn</h3><p>Every recommendation asks a reader to spend part of a finite life. Our founding feature begins with the experience, not the inventory.</p><small>Editorial launch · no commercial relationship</small></article><article><div><span>CR</span><StatusPill value="in-review" /></div><h3>Contributor amplification</h3><p>One permissioned note with the final route and approved credit language.</p><small>Send only after contributor confirms channel scope</small></article></aside>
        </section>
      </>
    );
  };

  const renderAnalytics = () => (
    <>
      <header className="ed-page-heading"><div><p className="ed-kicker">Observe first, then interpret</p><h1>Performance.</h1></div><p>Founding Edition baseline · first 14 days<br/>Updated Aug 05, 4:00 PM</p></header>
      <section className="ed-performance-hero"><article><span>Engaged time</span><strong>3:42</strong><p><i>+18%</i> above story baseline</p></article><article><span>Story completion</span><strong>64%</strong><p><i>+9 pts</i> versus issue median</p></article><article><span>Issue continuation</span><strong>38%</strong><p><i>+6 pts</i> opened a second story</p></article><article><span>Reader signups</span><strong>184</strong><p><i>3.8%</i> visitor conversion</p></article></section>
      <section className="ed-analytics-grid">
        <div className="ed-panel"><div className="ed-panel-heading"><div><p className="ed-kicker">Observed data</p><h2>Stories earning attention</h2></div><span>14-day window</span></div><div className="ed-performance-table"><div><span>Story</span><span>Engaged</span><span>Complete</span><span>Continue</span></div>{[
          ["The Dinner That Makes Time Disappear", "4:18", "71%", "44%"], ["Desire Begins Before the Bedroom", "3:56", "68%", "39%"], ["The Cocktail That Starts a Celebration", "3:02", "54%", "36%"], ["The Long Lunch Is Not Dead", "2:48", "51%", "31%"],
        ].map((row) => <div key={row[0]}>{row.map((cell, index) => <span key={cell} className={index === 0 ? "title" : ""}>{cell}</span>)}</div>)}</div></div>
        <aside className="ed-panel ed-insights"><div className="ed-panel-heading"><div><p className="ed-kicker">Improvement flags</p><h2>What to test next</h2></div></div><article><span className="ed-observation">Observed</span><h3>Readers who reach the first service detail are highly likely to finish.</h3><p>Move one practical detail 180 words earlier in the next Food feature.</p><footer><span>Confidence · High</span><span>Success · +5 completion pts</span></footer></article><article><span className="ed-hypothesis">Hypothesis</span><h3>Issue continuation may improve with a more emotional related-story label.</h3><p>Test “Keep the evening going” against “Related stories.”</p><footer><span>Owner · Ross</span><span>Success · +4 continuation pts</span></footer></article></aside>
      </section>
    </>
  );

  const viewContent: Record<EditorialView, () => React.ReactNode> = {
    overview: renderOverview,
    submissions: renderSubmissions,
    issues: renderIssues,
    pipeline: renderPipeline,
    standards: renderStandards,
    review: renderReview,
    publish: renderPublish,
    distribution: renderDistribution,
    analytics: renderAnalytics,
  };

  return (
    <div className="editorial-app">
      <a className="ed-skip" href="#editorial-main">Skip to editorial workspace</a>
      <aside className={`ed-sidebar ${mobileNavigationOpen ? "open" : ""}`}>
        <div className="ed-brand"><a href="/" aria-label="Food Sex Alcohol public site">FOOD <i>·</i> SEX <i>·</i> ALCOHOL</a><span>Editorial control room</span></div>
        <nav aria-label="Editorial workspace">{navigation.map((item, index) => <button className={view === item.view ? "active" : ""} onClick={() => navigate(item.view)} key={item.view}><span>{item.short}</span><strong>{item.label}</strong><small>{String(index + 1).padStart(2, "0")}</small></button>)}</nav>
        <div className="ed-sidebar-cycle"><div><span>Issue 01</span><strong>{currentIssue.readiness}%</strong></div><Progress value={currentIssue.readiness} label="Issue readiness" /><p>Week {currentIssue.cycleWeek} · Owner review</p></div>
        <form method="post" action="/api/editorial/logout"><button className="ed-owner"><span>RR</span><span><strong>Ross Rogers</strong><small>{developmentAccess ? "Development access" : ownerEmail}</small></span><i>↗</i></button></form>
      </aside>
      {mobileNavigationOpen && <button className="ed-nav-scrim" onClick={() => setMobileNavigationOpen(false)} aria-label="Close navigation" />}
      <main className="ed-main" id="editorial-main">
        <header className="ed-topbar"><button className="ed-mobile-menu" onClick={() => setMobileNavigationOpen(true)} aria-label="Open editorial navigation"><span /><span /></button><div><span className="ed-private-dot" />Private workspace <i>·</i> {stateLabel(view)}</div><div><span>Human judgment leads.</span><a href="/" target="_blank">View publication ↗</a></div></header>
        {initialSnapshot.mode !== "database" && <div className={`ed-storage-banner ed-storage-${initialSnapshot.mode}`}><span>{initialSnapshot.mode === "degraded" ? "Storage needs attention" : "Development preview"}</span><p>{initialSnapshot.storageNotice}</p>{initialSnapshot.mode === "degraded" && <button disabled={working} onClick={initializeStorage}>Initialize workspace →</button>}</div>}
        {notice && <div className="ed-notice" role="status"><p>{notice}</p><button onClick={() => setNotice("")} aria-label="Dismiss message">×</button></div>}
        <div className="ed-content">{viewContent[view]()}</div>
        <footer className="ed-workspace-footer"><span>FSA Editorial · Founding Edition</span><p>Life is short. Spend it well.</p><span>Private & auditable</span></footer>
      </main>
    </div>
  );
}
