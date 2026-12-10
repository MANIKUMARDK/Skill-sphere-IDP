import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownToLine, ArrowRight, ArrowUpRight, Bell, BookOpen, Briefcase,
  CalendarDays, ChartNoAxesCombined, Check, CheckCircle2, ChevronDown, ChevronRight,
  CircleHelp, Clock3, Download, Grid2X2, LayoutDashboard, LogOut, Menu, MoreHorizontal,
  Plus, Search, Sparkles, Target, Users, X
} from "lucide-react";
import { api, downloadCsv } from "./api.js";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "people", label: "People", icon: Users },
  { id: "matrix", label: "Nine-box matrix", icon: Grid2X2 },
  { id: "plans", label: "Development plans", icon: Target },
  { id: "reports", label: "Reports & learning", icon: ChartNoAxesCombined }
];

const levelNames = ["Low", "Medium", "High"];
const matrixKeys = [
  ["high-high", "high-medium", "high-low"],
  ["medium-high", "medium-medium", "medium-low"],
  ["low-high", "low-medium", "low-low"]
];
const categoryLabels = {
  "low-low": "Low performance · Low potential",
  "low-medium": "Low performance · Medium potential",
  "low-high": "Low performance · High potential",
  "medium-low": "Medium performance · Low potential",
  "medium-medium": "Medium performance · Medium potential",
  "medium-high": "Medium performance · High potential",
  "high-low": "High performance · Low potential",
  "high-medium": "High performance · Medium potential",
  "high-high": "High performance · High potential"
};
const cellGuidance = {
  "high-high": "Stretch & accelerate",
  "high-medium": "Recognize & broaden",
  "high-low": "Deepen expertise",
  "medium-high": "Build momentum",
  "medium-medium": "Grow in role",
  "medium-low": "Strengthen core skills",
  "low-high": "Realign & coach",
  "low-medium": "Clarify expectations",
  "low-low": "Support & reassess"
};

function initials(person) {
  return `${person.firstName?.[0] || ""}${person.lastName?.[0] || ""}`.toUpperCase();
}

function fullName(person) {
  return `${person.firstName || ""} ${person.lastName || ""}`.trim();
}

function percent(value) {
  return `${Math.round(Number(value) || 0)}%`;
}

function Avatar({ person, size = "" }) {
  return (
    <span className={`avatar ${size}`} style={{ backgroundColor: person.avatarColor || "#7974d5" }}>
      {initials(person)}
    </span>
  );
}

function Badge({ children, tone = "" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function ProgressBar({ value, quiet = false }) {
  return (
    <div className={`progress-track ${quiet ? "quiet" : ""}`}>
      <span style={{ width: `${Math.min(100, Math.max(0, Number(value) || 0))}%` }} />
    </div>
  );
}

function StatCard({ icon: Icon, label, value, note, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={18} /></div>
      <span className="stat-label">{label}</span>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </article>
  );
}

function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`modal ${wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-heading">
          <div><h2>{title}</h2><p>Keep employee development clear, specific, and actionable.</p></div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        {children}
      </section>
    </div>
  );
}

function Login({ onLogin, busy, error }) {
  const [email, setEmail] = useState("admin@skillsphere.local");
  const [password, setPassword] = useState("SkillSphere@123");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event) {
    event.preventDefault();
    await onLogin(email, password);
  }

  return (
    <main className="login-screen">
      <div className="login-brand"><span className="brand-mark"><Sparkles size={20} /></span><span>SkillSphere</span></div>
      <section className="login-card">
        <div className="login-eyebrow"><span className="eyebrow-dot" /> TALENT DEVELOPMENT, IN FOCUS</div>
        <h1>Make growth<br />a team sport.</h1>
        <p className="login-intro">Sign in to explore a clearer, more human approach to employee development.</p>
        <form onSubmit={submit} className="login-form">
          <label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password
            <div className="password-wrap">
              <input type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button>
            </div>
          </label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="primary-button login-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <ArrowRight size={17} /></button>
        </form>
        <div className="demo-hint"><Sparkles size={14} /><span>Demo access — <button onClick={() => { setEmail("hr@skillsphere.local"); setPassword("SkillSphere@123"); }}>HR</button> or <button onClick={() => { setEmail("alex@skillsphere.local"); setPassword("SkillSphere@123"); }}>employee</button> account</span></div>
      </section>
      <div className="login-art" aria-hidden="true">
        <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
        <div className="art-center"><Sparkles size={28} /></div>
        <span className="art-label label-one">Performance</span><span className="art-label label-two">Potential</span>
        <span className="art-label label-three">Possibility</span>
        <div className="art-caption"><span>PEOPLE FIRST</span><strong>See potential.<br />Support progress.</strong><p>A development plan should open doors, not put people in boxes.</p></div>
      </div>
      <footer className="login-footer">SkillSphere · Academic demonstration project</footer>
    </main>
  );
}

function Sidebar({ active, setActive, user, onSignOut, mobileOpen, closeMobile }) {
  return (
    <>
      {mobileOpen && <button className="mobile-backdrop" onClick={closeMobile} aria-label="Close navigation" />}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark"><Sparkles size={18} /></span><span>skillsphere</span>
          <button className="icon-button mobile-close" onClick={closeMobile} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <div className="workspace-switch"><span className="workspace-avatar">N</span><span className="workspace-copy"><strong>Northstar Studio</strong><small>People workspace</small></span><ChevronDown size={16} /></div>
        <div className="nav-section-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${active === id ? "active" : ""}`} onClick={() => { setActive(id); closeMobile(); }}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
              {id === "plans" && <span className="nav-count">9</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-bottom">
          <button className="nav-item support-item"><CircleHelp size={17} /><span>Help & resources</span><ArrowUpRight size={14} /></button>
          <div className="user-card">
            <span className="user-avatar">{user.fullName.split(" ").map((word) => word[0]).slice(0, 2).join("")}</span>
            <span className="user-meta"><strong>{user.fullName}</strong><small>{user.role === "hr" ? "People partner" : user.role === "admin" ? "Workspace admin" : "Team member"}</small></span>
            <button className="icon-button user-menu" onClick={onSignOut} title="Sign out" aria-label="Sign out"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Header({ page, user, onMenu, onSearch }) {
  const title = navigation.find((item) => item.id === page)?.label || "Overview";
  return (
    <header className="topbar">
      <button className="icon-button menu-button" onClick={onMenu} aria-label="Open navigation"><Menu size={20} /></button>
      <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{title}</strong></div>
      <div className="topbar-actions">
        {page !== "overview" && page !== "plans" && <button className="top-search" onClick={onSearch}><Search size={16} /><span>Search people</span><kbd>⌘ K</kbd></button>}
        <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
        <span className="topbar-divider" />
        <span className="topbar-greeting">Welcome, {user.fullName.split(" ")[0]}</span>
      </div>
    </header>
  );
}

function Distribution({ title, description, rows, color }) {
  const counts = [1, 2, 3].map((score) => rows.find((row) => row.score === score)?.count || 0);
  const max = Math.max(...counts, 1);
  return (
    <article className="panel distribution-panel">
      <div className="panel-heading"><div><h3>{title}</h3><p>{description}</p></div><button className="icon-button subtle" aria-label={`${title} options`}><MoreHorizontal size={19} /></button></div>
      <div className="distribution-bars">
        {counts.map((count, index) => (
          <div className="distribution-row" key={index}>
            <span>{levelNames[index]}</span><div className="distribution-track"><span style={{ width: `${Math.max(count ? 8 : 0, (count / max) * 100)}%`, background: color }} /></div><strong>{count}</strong>
          </div>
        ))}
      </div>
      <div className="distribution-footnote"><span><i style={{ background: color }} /> Current cycle</span><span>Scale 1–3</span></div>
    </article>
  );
}

function Matrix({ employees, onSelectEmployee, compact = false }) {
  const byCell = useMemo(() => {
    const groups = Object.fromEntries(matrixKeys.flat().map((key) => [key, []]));
    employees.forEach((employee) => {
      if (employee.categoryKey && groups[employee.categoryKey]) groups[employee.categoryKey].push(employee);
    });
    return groups;
  }, [employees]);

  return (
    <div className={`matrix-wrap ${compact ? "compact" : ""}`}>
      <div className="matrix-y-label">PERFORMANCE</div>
      <div className="matrix-main">
        <div className="matrix-row-labels"><span>High</span><span>Medium</span><span>Low</span></div>
        <div className="matrix-grid">
          {matrixKeys.flatMap((row) => row.map((key) => (
            <section key={key} className={`matrix-cell cell-${key}`} aria-label={`${categoryLabels[key]}: ${byCell[key].length} employees`}>
              <div className="matrix-cell-heading"><strong>{cellGuidance[key]}</strong><span>{byCell[key].length}</span></div>
              {!compact && <div className="matrix-cell-category">{categoryLabels[key]}</div>}
              <div className="matrix-people">
                {byCell[key].slice(0, compact ? 2 : 5).map((person) => (
                  <button className="matrix-person" key={person.id} onClick={() => onSelectEmployee(person)} title={fullName(person)}>
                    <Avatar person={person} size="small" /><span>{person.firstName}</span>
                  </button>
                ))}
                {!byCell[key].length && <span className="empty-cell">No team members</span>}
                {byCell[key].length > (compact ? 2 : 5) && <span className="more-people">+{byCell[key].length - (compact ? 2 : 5)} more</span>}
              </div>
            </section>
          )))}
        </div>
        <div className="matrix-x-label"><span>POTENTIAL</span><span>Low</span><span>Medium</span><span>High</span></div>
      </div>
    </div>
  );
}

function Overview({ dashboard, employees, user, onSelectEmployee, setPage }) {
  const goalStats = dashboard?.goals || [];
  const completeGoals = goalStats.find((row) => row.status === "completed")?.count || 0;
  const totalGoals = goalStats.reduce((sum, row) => sum + row.count, 0);
  const training = dashboard?.training || { total: 0, completed: 0 };
  const completionRate = training.total ? Math.round((training.completed / training.total) * 100) : 0;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <>
      <div className="page-intro">
        <div><div className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }).toUpperCase()} <span className="eyebrow-dot" /> H2 REVIEW CYCLE</div><h1>{greeting}, {user.fullName.split(" ")[0]} <span className="wave">✦</span></h1><p>A thoughtful view of your team's growth, progress, and next steps.</p></div>
        <button className="secondary-button" onClick={() => setPage("reports")}><ArrowDownToLine size={16} /> Export overview</button>
      </div>
      <div className="stats-grid">
        <StatCard icon={Users} label="TEAM MEMBERS" value={dashboard?.totalEmployees ?? "—"} note={`${new Set(employees.map((person) => person.department)).size} departments represented`} tone="violet" />
        <StatCard icon={Activity} label="ASSESSMENTS COMPLETE" value={`${employees.filter((person) => person.categoryKey).length}/${dashboard?.totalEmployees || 0}`} note={<><span className="trend-positive">On track</span> for H2 check-in</>} tone="blue" />
        <StatCard icon={Target} label="GOALS COMPLETED" value={`${completeGoals}/${totalGoals}`} note={<><span className="trend-positive">{totalGoals ? Math.round((completeGoals / totalGoals) * 100) : 0}%</span> of active goals</>} tone="peach" />
        <StatCard icon={BookOpen} label="LEARNING IN PROGRESS" value={`${training.total - training.completed}`} note={<><span className="trend-neutral">{completionRate}% complete</span> across learning goals</>} tone="green" />
      </div>
      <section className="insight-banner">
        <span className="insight-icon"><Sparkles size={19} /></span>
        <div><strong>A small nudge can make a big difference.</strong><span> {employees.filter((person) => person.categoryKey?.endsWith("-high")).length} people show high growth potential — a great moment to talk about what’s next.</span></div>
        <button onClick={() => setPage("matrix")}>Explore talent <ArrowRight size={15} /></button>
      </section>
      <div className="dashboard-two-col">
        <Distribution title="Performance distribution" description="Where the team is showing up today" rows={dashboard?.performance || []} color="#7478df" />
        <Distribution title="Potential distribution" description="Room to grow, across the team" rows={dashboard?.potential || []} color="#55a995" />
      </div>
      <section className="panel matrix-preview">
        <div className="panel-heading"><div><div className="section-eyebrow">TALENT LANDSCAPE</div><h3>Nine-box matrix</h3><p>A snapshot of performance and potential across your team.</p></div><button className="text-button" onClick={() => setPage("matrix")}>View full matrix <ArrowRight size={15} /></button></div>
        <Matrix employees={employees} onSelectEmployee={onSelectEmployee} compact />
      </section>
      <section className="panel people-panel">
        <div className="panel-heading"><div><h3>People to know</h3><p>Your team's latest assessment snapshot.</p></div><button className="text-button" onClick={() => setPage("people")}>View all <ArrowRight size={15} /></button></div>
        <PeopleTable employees={(dashboard?.recentEmployees || employees).slice(0, 5)} onSelectEmployee={onSelectEmployee} />
      </section>
    </>
  );
}

function PeopleTable({ employees, onSelectEmployee }) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead><tr><th>TEAM MEMBER</th><th>ROLE</th><th>PERFORMANCE</th><th>POTENTIAL</th><th>PLACEMENT</th><th /></tr></thead>
        <tbody>
          {employees.map((person) => (
            <tr key={person.id} onClick={() => onSelectEmployee(person)}>
              <td><div className="person-cell"><Avatar person={person} /><span><strong>{fullName(person)}</strong><small>{person.department}</small></span></div></td>
              <td>{person.jobTitle}</td>
              <td>{person.performanceScore ? <RatingDots score={person.performanceScore} /> : <span className="muted">Not assessed</span>}</td>
              <td>{person.potentialScore ? <RatingDots score={person.potentialScore} /> : <span className="muted">Not assessed</span>}</td>
              <td>{person.categoryKey ? <Badge tone={person.categoryKey.includes("high-high") ? "badge-purple" : ""}>{person.categoryName.replace(" Performance – ", " · ").replace(" Potential", "")}</Badge> : <span className="muted">—</span>}</td>
              <td><button className="icon-button row-arrow" onClick={(event) => { event.stopPropagation(); onSelectEmployee(person); }} aria-label={`View ${fullName(person)}`}><ChevronRight size={17} /></button></td>
            </tr>
          ))}
          {!employees.length && <tr><td className="empty-table" colSpan="6">No employees found.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function RatingDots({ score }) {
  return <span className="rating-dots" aria-label={`${levelNames[score - 1]} rating`}>{[1, 2, 3].map((level) => <i className={level <= score ? `rating-${score}` : ""} key={level} />)}<small>{levelNames[score - 1]}</small></span>;
}

function PeoplePage({ employees, onSelectEmployee, onAddEmployee, search, setSearch, canEdit }) {
  const filtered = employees.filter((person) => `${fullName(person)} ${person.department} ${person.jobTitle}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <>
      <div className="page-intro compact-intro"><div><div className="eyebrow">YOUR PEOPLE</div><h1>People & profiles</h1><p>Get to know your team and the goals they’re working toward.</p></div>{canEdit && <button className="primary-button" onClick={onAddEmployee}><Plus size={16} /> Add person</button>}</div>
      <section className="panel people-panel full-people">
        <div className="list-toolbar"><div className="toolbar-count"><strong>{employees.length}</strong> team members</div><label className="search-field"><Search size={16} /><input placeholder="Search by name, role, or team" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>⌘ K</kbd></label><button className="secondary-button small-button"><span className="filter-glyph">≡</span> Filter</button></div>
        <PeopleTable employees={filtered} onSelectEmployee={onSelectEmployee} />
      </section>
    </>
  );
}

function MatrixPage({ employees, onSelectEmployee }) {
  const placed = employees.filter((person) => person.categoryKey).length;
  return (
    <>
      <div className="page-intro compact-intro"><div><div className="eyebrow">TALENT LANDSCAPE</div><h1>Nine-box matrix</h1><p>A conversation starter for growth — not a label for someone's potential.</p></div><div className="matrix-page-stats"><span><strong>{placed}</strong> assessed</span><span><strong>{employees.length - placed}</strong> to review</span></div></div>
      <section className="panel matrix-panel">
        <div className="matrix-panel-heading"><div><span className="matrix-cycle"><CalendarDays size={14} /> H2 2026 review cycle</span><p>Each placement reflects the latest manager assessment. Use these insights to tailor a plan together.</p></div><button className="secondary-button small-button"><MoreHorizontal size={16} /> Matrix guide</button></div>
        <Matrix employees={employees} onSelectEmployee={onSelectEmployee} />
        <div className="matrix-legend"><span><i className="legend-dot opportunity" /> Growth opportunity</span><span><i className="legend-dot steady" /> Steady contribution</span><span><i className="legend-dot support" /> Support & coaching</span><span className="matrix-disclaimer">Assessments are a starting point for conversation.</span></div>
      </section>
      <section className="panel people-panel">
        <div className="panel-heading"><div><h3>Assessment coverage</h3><p>Recent placements, based on the latest submitted review.</p></div><span className="review-cycle-badge">H2 2026</span></div>
        <PeopleTable employees={employees} onSelectEmployee={onSelectEmployee} />
      </section>
    </>
  );
}

function PlansPage({ idps, employees, onSelectIdp, selectedIdp, idpDetail, goalDrafts, setGoalDrafts, onSaveGoal, onCreatePlan, canEdit, busy }) {
  return (
    <>
      <div className="page-intro compact-intro"><div><div className="eyebrow">GROWTH, IN MOTION</div><h1>Development plans</h1><p>Small, intentional steps add up. See what each person is building toward.</p></div>{canEdit && <button className="primary-button" onClick={onCreatePlan}><Plus size={16} /> New plan</button>}</div>
      <div className={`plans-layout ${selectedIdp ? "has-detail" : ""}`}>
        <section className="panel plan-list-panel">
          <div className="plan-list-heading"><div><h3>Team plans</h3><p>{idps.length} active development plans</p></div><span className="status-dot-label"><i /> Active</span></div>
          {idps.map((plan) => (
            <button className={`plan-list-item ${selectedIdp?.id === plan.id ? "selected" : ""}`} key={plan.id} onClick={() => onSelectIdp(plan)}>
              <Avatar person={plan} /><span className="plan-list-content"><strong>{fullName(plan)}</strong><small>{plan.focusArea}</small><span className="plan-progress-line"><ProgressBar value={plan.progress} quiet /><em>{percent(plan.progress)}</em></span></span><ChevronRight size={16} />
            </button>
          ))}
          {!idps.length && <div className="empty-state"><Target size={23} /><strong>No development plans yet</strong><span>When a plan is created, it will show up here.</span></div>}
        </section>
        <section className="panel plan-detail-panel">
          {idpDetail ? (
            <>
              <div className="plan-detail-top"><div><Badge tone="badge-green"><i className="inline-dot" /> ACTIVE PLAN</Badge><button className="icon-button subtle" aria-label="Plan options"><MoreHorizontal size={18} /></button></div></div>
              <div className="plan-owner"><Avatar person={idpDetail.idp} size="large" /><div><h2>{fullName(idpDetail.idp)}</h2><p>{idpDetail.idp.jobTitle} <span>·</span> {idpDetail.idp.department}</p></div></div>
              <h3>{idpDetail.idp.title}</h3><p className="plan-focus">{idpDetail.idp.focusArea}</p>
              <div className="plan-meta"><span><CalendarDays size={15} /> {new Date(`${idpDetail.idp.startDate}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })} – {new Date(`${idpDetail.idp.targetDate}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span><span><Target size={15} /> {idpDetail.goals.length} goals</span></div>
              <div className="plan-progress-summary"><div><span>OVERALL PROGRESS</span><strong>{percent(idpDetail.goals.length ? idpDetail.goals.reduce((sum, goal) => sum + Number(goal.progress), 0) / idpDetail.goals.length : 0)}</strong></div><ProgressBar value={idpDetail.goals.length ? idpDetail.goals.reduce((sum, goal) => sum + Number(goal.progress), 0) / idpDetail.goals.length : 0} /></div>
              <div className="detail-divider" />
              <div className="skills-heading"><div><h3>Skills in focus</h3><p>Build from strengths toward a shared goal.</p></div><Sparkles size={17} /></div>
              <div className="skill-list">{idpDetail.skills.map((skill) => <div className="skill-row" key={skill.id}><span>{skill.name}<small>{skill.category}</small></span><div className="skill-levels"><span>{skill.currentLevel}</span><div><i style={{ width: `${skill.currentLevel * 20}%` }} /><b style={{ left: `${skill.targetLevel * 20}%` }} /></div><span>{skill.targetLevel}</span></div></div>)}</div>
              <div className="detail-divider" />
              <div className="goals-heading"><div><h3>Development goals</h3><p>Progress is a conversation, not a scorecard.</p></div></div>
              <div className="goal-list">
                {idpDetail.goals.map((goal) => {
                  const value = goalDrafts[goal.id] ?? goal.progress;
                  return (
                    <article className="goal-card" key={goal.id}>
                      <div className="goal-title-row"><span className={`goal-check ${goal.status === "completed" ? "done" : ""}`}>{goal.status === "completed" ? <Check size={14} /> : <Target size={13} />}</span><div><strong>{goal.title}</strong><p>{goal.description}</p></div><Badge tone={goal.horizon === "short-term" ? "badge-blue" : "badge-sand"}>{goal.horizon}</Badge></div>
                      {goal.trainingTitle && <div className="goal-training"><BookOpen size={14} /><span>{goal.trainingTitle}</span><span className="goal-format">{goal.trainingFormat}</span></div>}
                      <div className="goal-update-row"><span>Due {new Date(`${goal.dueDate}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span><input aria-label={`Progress for ${goal.title}`} type="range" min="0" max="100" step="5" value={value} onChange={(event) => setGoalDrafts((drafts) => ({ ...drafts, [goal.id]: Number(event.target.value) }))} /><strong>{percent(value)}</strong><button className="goal-save" disabled={busy || Number(value) === Number(goal.progress)} onClick={() => onSaveGoal(goal)}>{busy && Number(value) !== Number(goal.progress) ? "Saving…" : "Save"}</button></div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="empty-state detail-empty"><Target size={26} /><strong>Choose a development plan</strong><span>Pick a person to see the goals and skills they’re working on.</span></div>
          )}
        </section>
      </div>
    </>
  );
}

function ReportsPage({ dashboard, evaluations, idps, training, onDownload }) {
  const learningRate = dashboard?.training?.total ? Math.round((dashboard.training.completed / dashboard.training.total) * 100) : 0;
  return (
    <>
      <div className="page-intro compact-intro"><div><div className="eyebrow">INSIGHTS & RESOURCES</div><h1>Reports & learning</h1><p>Share a clear picture of progress, and find a next step worth taking.</p></div></div>
      <div className="report-card-grid">
        <article className="report-card"><div className="report-card-icon violet"><ChartNoAxesCombined size={19} /></div><div className="report-overline">PEOPLE INSIGHTS</div><h3>Evaluation report</h3><p>Download assessment history with performance, potential, and Nine-Box placement.</p><div className="report-card-footer"><span>{evaluations.length} evaluations</span><button onClick={() => onDownload("evaluations")}><Download size={15} /> Download CSV</button></div></article>
        <article className="report-card"><div className="report-card-icon green"><Target size={19} /></div><div className="report-overline">DEVELOPMENT PROGRESS</div><h3>IDP progress report</h3><p>See active plans, goal counts, and each team member’s progress.</p><div className="report-card-footer"><span>{idps.length} active plans</span><button onClick={() => onDownload("idps")}><Download size={15} /> Download CSV</button></div></article>
        <article className="report-card"><div className="report-card-icon peach"><BookOpen size={19} /></div><div className="report-overline">LEARNING CATALOG</div><h3>Learning in motion</h3><p>Practical training suggestions linked to skills in current development plans.</p><div className="report-card-footer"><span>{training.length} learning activities</span><span className="learning-progress">{learningRate}% plan completion</span></div></article>
      </div>
      <section className="panel learning-panel">
        <div className="panel-heading"><div><div className="section-eyebrow">A PLACE TO START</div><h3>Learning library</h3><p>Small learning moments connected to real work.</p></div><Badge tone="badge-sand">DEMO CATALOG</Badge></div>
        <div className="training-grid">{training.map((item) => <article className="training-card" key={item.id}><span className="training-icon"><BookOpen size={17} /></span><div><strong>{item.title}</strong><small>{item.provider} <span>·</span> {item.format} <span>·</span> {item.durationHours} hrs</small><p>{item.description}</p><Badge tone="badge-blue">{item.skillName || "Professional development"}</Badge></div><ArrowUpRight size={16} className="training-arrow" /></article>)}</div>
      </section>
    </>
  );
}

function EmployeeModal({ employeeId, token, canEdit, onClose, onEvaluate, onProfileUpdated }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});

  useEffect(() => {
    api(`/employees/${employeeId}`, { token }).then(setDetails).catch((requestError) => setError(requestError.message));
  }, [employeeId, token]);

  if (showEvaluation) return <EvaluationModal employee={details?.employee} onClose={() => setShowEvaluation(false)} onSubmit={onEvaluate} />;

  const employee = details?.employee;
  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updatedEmployee = await onProfileUpdated(employee.id, profileForm);
      setDetails((current) => ({ ...current, employee: updatedEmployee }));
      setEditingProfile(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Employee profile" onClose={onClose} wide>
      {error ? <div className="form-error">{error}</div> : !employee ? <div className="loading-state">Loading profile…</div> : (
        <div className="profile-content">
          <div className="profile-summary"><Avatar person={employee} size="profile" /><div><h3>{fullName(employee)}</h3><p>{employee.jobTitle} <span>·</span> {employee.department}</p><span className="profile-email">{employee.email}</span></div>{canEdit && !editingProfile && <button className="secondary-button small-button" onClick={() => { setProfileForm({ firstName: employee.firstName, lastName: employee.lastName, jobTitle: employee.jobTitle, department: employee.department, location: employee.location || "", managerName: employee.managerName || "" }); setEditingProfile(true); }}><Briefcase size={15} /> Edit profile</button>}</div>
          {editingProfile && <form className="profile-edit-form" onSubmit={saveProfile}>
            <label>First name<input value={profileForm.firstName} onChange={(event) => setProfileForm((current) => ({ ...current, firstName: event.target.value }))} maxLength="100" required /></label>
            <label>Last name<input value={profileForm.lastName} onChange={(event) => setProfileForm((current) => ({ ...current, lastName: event.target.value }))} maxLength="100" required /></label>
            <label>Job title<input value={profileForm.jobTitle} onChange={(event) => setProfileForm((current) => ({ ...current, jobTitle: event.target.value }))} maxLength="100" required /></label>
            <label>Department<input value={profileForm.department} onChange={(event) => setProfileForm((current) => ({ ...current, department: event.target.value }))} maxLength="100" required /></label>
            <label>Location<input value={profileForm.location} onChange={(event) => setProfileForm((current) => ({ ...current, location: event.target.value }))} maxLength="100" /></label>
            <label>Manager<input value={profileForm.managerName} onChange={(event) => setProfileForm((current) => ({ ...current, managerName: event.target.value }))} maxLength="100" /></label>
            <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setEditingProfile(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button></div>
          </form>}
          <div className="profile-details"><span><small>EMPLOYEE ID</small><strong>{employee.employeeNumber}</strong></span><span><small>LOCATION</small><strong>{employee.location || "Not set"}</strong></span><span><small>MANAGER</small><strong>{employee.managerName || "Not set"}</strong></span><span><small>JOINED</small><strong>{new Date(`${employee.hireDate}T00:00:00`).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</strong></span></div>
          <div className="profile-assessment-heading"><div><h3>Assessment history</h3><p>Ratings are a starting point for a thoughtful conversation.</p></div>{canEdit && <button className="primary-button small-button" onClick={() => setShowEvaluation(true)}><Plus size={15} /> Add assessment</button>}</div>
          {employee.categoryName && <div className="profile-current-placement"><span className="placement-label">CURRENT PLACEMENT</span><Badge tone="badge-purple">{employee.categoryName}</Badge><div><span>Performance</span><RatingDots score={employee.performanceScore} /><span>Potential</span><RatingDots score={employee.potentialScore} /></div></div>}
          <div className="history-list">{details.evaluationHistory.map((assessment) => <div className="history-row" key={assessment.id}><div className="history-date"><CalendarDays size={15} /><span>{assessment.reviewPeriod}</span></div><div><small>Performance</small><RatingDots score={assessment.performanceScore} /></div><div><small>Potential</small><RatingDots score={assessment.potentialScore} /></div><Badge>{new Date(assessment.evaluatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</Badge></div>)}</div>
        </div>
      )}
    </Modal>
  );
}

function EvaluationModal({ employee, onClose, onSubmit }) {
  const [performanceScore, setPerformanceScore] = useState(2);
  const [potentialScore, setPotentialScore] = useState(2);
  const [reviewPeriod, setReviewPeriod] = useState("2026 H2");
  const [performanceNotes, setPerformanceNotes] = useState("");
  const [potentialNotes, setPotentialNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSubmit({ employeeId: employee.id, performanceScore, potentialScore, reviewPeriod, performanceNotes, potentialNotes });
      onClose();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={`Assess ${employee ? fullName(employee) : "employee"}`} onClose={onClose}>
      <form className="dialog-form" onSubmit={submit}>
        <p className="dialog-intro">Consider specific examples and context. Ratings are an invitation to discuss growth, not a fixed judgment.</p>
        <label>Review period<input value={reviewPeriod} maxLength="50" onChange={(event) => setReviewPeriod(event.target.value)} required /></label>
        <RatingSelect label="Performance" description="How consistently are expectations being met?" score={performanceScore} setScore={setPerformanceScore} />
        <label>Performance examples<textarea value={performanceNotes} maxLength="2000" rows="2" placeholder="Share observable outcomes or examples" onChange={(event) => setPerformanceNotes(event.target.value)} /></label>
        <RatingSelect label="Potential" description="What capacity for broader or different work is demonstrated?" score={potentialScore} setScore={setPotentialScore} />
        <label>Potential evidence<textarea value={potentialNotes} maxLength="2000" rows="2" placeholder="Share observed strengths or learning agility" onChange={(event) => setPotentialNotes(event.target.value)} /></label>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? "Saving…" : "Save assessment"}</button></div>
      </form>
    </Modal>
  );
}

function RatingSelect({ label, description, score, setScore }) {
  return (
    <fieldset className="rating-select"><legend>{label}</legend><p>{description}</p><div className="rating-options">{levelNames.map((name, index) => <button type="button" key={name} className={score === index + 1 ? "selected" : ""} onClick={() => setScore(index + 1)}><i className={score >= index + 1 ? `rating-${score}` : ""} />{name}</button>)}</div></fieldset>
  );
}

function AddEmployeeModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", jobTitle: "", department: "", hireDate: new Date().toISOString().slice(0, 10), location: "", managerName: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try { await onSubmit(form); onClose(); } catch (requestError) { setError(requestError.message); } finally { setBusy(false); }
  }
  return (
    <Modal title="Add a team member" onClose={onClose}>
      <form className="dialog-form" onSubmit={submit}>
        <p className="dialog-intro">Add an employee profile to include them in your team's development workspace.</p>
        <div className="form-grid"><label>First name<input name="firstName" value={form.firstName} onChange={change} maxLength="100" required /></label><label>Last name<input name="lastName" value={form.lastName} onChange={change} maxLength="100" required /></label></div>
        <label>Work email<input type="email" name="email" value={form.email} onChange={change} maxLength="254" required /></label>
        <div className="form-grid"><label>Job title<input name="jobTitle" value={form.jobTitle} onChange={change} maxLength="100" required /></label><label>Department<input name="department" value={form.department} onChange={change} maxLength="100" required /></label></div>
        <div className="form-grid"><label>Location<input name="location" value={form.location} onChange={change} maxLength="100" /></label><label>Hire date<input type="date" name="hireDate" value={form.hireDate} onChange={change} required /></label></div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? "Adding…" : "Add person"}</button></div>
      </form>
    </Modal>
  );
}

function AddPlanModal({ employees, onClose, onSubmit }) {
  const [form, setForm] = useState({ employeeId: employees[0]?.id || "", title: "", focusArea: "", shortTermGoal: "", longTermGoal: "", startDate: new Date().toISOString().slice(0, 10), targetDate: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try { await onSubmit(form); onClose(); } catch (requestError) { setError(requestError.message); } finally { setBusy(false); }
  }
  return (
    <Modal title="Create a development plan" onClose={onClose}>
      <form className="dialog-form" onSubmit={submit}>
        <p className="dialog-intro">Agree on the focus together, then add specific goals and learning activities.</p>
        <label>Team member<select name="employeeId" value={form.employeeId} onChange={change} required>{employees.map((person) => <option value={person.id} key={person.id}>{fullName(person)}</option>)}</select></label>
        <label>Plan title<input name="title" value={form.title} onChange={change} maxLength="150" placeholder="e.g. Grow cross-functional impact" required /></label>
        <label>Focus area<input name="focusArea" value={form.focusArea} onChange={change} maxLength="150" placeholder="e.g. Leadership & communication" required /></label>
        <label>Short-term goal<input name="shortTermGoal" value={form.shortTermGoal} onChange={change} maxLength="180" placeholder="e.g. Complete a coaching workshop" /></label>
        <label>Long-term goal<input name="longTermGoal" value={form.longTermGoal} onChange={change} maxLength="180" placeholder="e.g. Lead a cross-team project" /></label>
        <div className="form-grid"><label>Start date<input type="date" name="startDate" value={form.startDate} onChange={change} required /></label><label>Target date<input type="date" name="targetDate" value={form.targetDate} onChange={change} required /></label></div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={busy || !employees.length}>{busy ? "Creating…" : "Create plan"}</button></div>
      </form>
    </Modal>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("skillsphere-token") || "");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem("skillsphere-token")));
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [page, setPage] = useState("overview");
  const [dashboard, setDashboard] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [idps, setIdps] = useState([]);
  const [training, setTraining] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedIdp, setSelectedIdp] = useState(null);
  const [idpDetail, setIdpDetail] = useState(null);
  const [goalDrafts, setGoalDrafts] = useState({});
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [goalBusy, setGoalBusy] = useState(false);
  const [addEmployee, setAddEmployee] = useState(false);
  const [addPlan, setAddPlan] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const canEdit = user?.role === "admin" || user?.role === "hr";

  const loadWorkspace = useCallback(async (activeToken, activeUser) => {
    setLoading(true);
    try {
      const [dashboardData, employeeData, matrixData, evaluationData, idpData, trainingData] = await Promise.all([
        api("/dashboard", { token: activeToken }),
        api("/employees", { token: activeToken }),
        api("/matrix", { token: activeToken }),
        api("/evaluations", { token: activeToken }),
        api("/idps", { token: activeToken }),
        api("/training", { token: activeToken })
      ]);
      setDashboard(dashboardData);
      setEmployees(employeeData.employees);
      setEvaluations(evaluationData.evaluations);
      setIdps(idpData.idps);
      setTraining(trainingData.programs);
      if (activeUser.role === "employee") {
        setPage("plans");
        const ownPlan = idpData.idps[0];
        if (ownPlan) {
          setSelectedIdp(ownPlan);
          const detail = await api(`/idps/${ownPlan.id}`, { token: activeToken });
          setIdpDetail(detail);
        }
      } else {
        setEmployees((current) => current.map((person) => {
          const matrixEmployee = matrixData.employees.find((item) => item.id === person.id);
          return matrixEmployee ? { ...person, ...matrixEmployee } : person;
        }));
      }
    } catch (error) {
      setNotice(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return;
    }
    api("/auth/me", { token }).then(({ user: currentUser }) => {
      setUser(currentUser);
      setAuthLoading(false);
    }).catch(() => {
      localStorage.removeItem("skillsphere-token");
      setToken("");
      setAuthLoading(false);
    });
  }, [token]);

  useEffect(() => {
    if (token && user) loadWorkspace(token, user);
  }, [token, user, loadWorkspace]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 5000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    function onKey(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (page !== "overview" && page !== "plans") setPage("people");
        window.setTimeout(() => document.querySelector(".search-field input, .top-search")?.focus(), 0);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [page]);

  async function login(email, password) {
    setLoginBusy(true);
    setLoginError("");
    try {
      const result = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      localStorage.setItem("skillsphere-token", result.token);
      setToken(result.token);
      setUser(result.user);
    } catch (error) {
      setLoginError(error.message);
    } finally {
      setLoginBusy(false);
    }
  }

  async function refresh() {
    if (user) await loadWorkspace(token, user);
  }

  async function submitEvaluation(data) {
    await api("/evaluations", { token, method: "POST", body: JSON.stringify(data) });
    await refresh();
    setNotice("Assessment saved and the matrix has been updated.");
  }

  async function submitEmployee(data) {
    await api("/employees", { token, method: "POST", body: JSON.stringify(data) });
    await refresh();
    setNotice("Employee profile added.");
  }

  async function submitPlan(data) {
    const { idp } = await api("/idps", { token, method: "POST", body: JSON.stringify(data) });
    await refresh();
    await selectIdp(idp);
    setPage("plans");
    setNotice("Development plan created.");
  }

  async function saveGoal(goal) {
    setGoalBusy(true);
    try {
      const progress = goalDrafts[goal.id] ?? goal.progress;
      await api(`/goals/${goal.id}/progress`, { token, method: "PATCH", body: JSON.stringify({ progress, note: "Progress updated during a development check-in." }) });
      const updated = await api(`/idps/${selectedIdp.id}`, { token });
      setIdpDetail(updated);
      setIdps((current) => current.map((plan) => plan.id === selectedIdp.id ? { ...plan, progress: updated.goals.reduce((sum, item) => sum + item.progress, 0) / Math.max(updated.goals.length, 1) } : plan));
      setGoalDrafts((current) => ({ ...current, [goal.id]: progress }));
      await refresh();
      setNotice("Goal progress saved.");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setGoalBusy(false);
    }
  }

  async function selectIdp(plan) {
    setSelectedIdp(plan);
    setIdpDetail(null);
    try {
      setIdpDetail(await api(`/idps/${plan.id}`, { token }));
      setGoalDrafts({});
    } catch (error) {
      setNotice(error.message);
    }
  }

  async function updateEmployeeProfile(employeeId, changes) {
    const { employee } = await api(`/employees/${employeeId}`, { token, method: "PATCH", body: JSON.stringify(changes) });
    await refresh();
    setNotice("Employee profile updated.");
    return employee;
  }

  function downloadReport(type) {
    if (type === "evaluations") {
      downloadCsv("skillsphere-evaluation-report.csv", evaluations.map(({ employeeName, reviewPeriod, performanceScore, potentialScore, categoryName, evaluatedAt, performanceNotes, potentialNotes }) => ({
        employee: employeeName, reviewPeriod, performance: levelNames[performanceScore - 1], potential: levelNames[potentialScore - 1], placement: categoryName, evaluatedAt, performanceNotes, potentialNotes
      })));
    } else {
      downloadCsv("skillsphere-idp-progress.csv", idps.map((plan) => ({
        employee: fullName(plan), role: plan.jobTitle, department: plan.department, plan: plan.title, focusArea: plan.focusArea, progress: Math.round(plan.progress), goals: plan.goalCount, targetDate: plan.targetDate
      })));
    }
    setNotice("Your report has been downloaded.");
  }

  function signOut() {
    localStorage.removeItem("skillsphere-token");
    setToken("");
    setUser(null);
    setDashboard(null);
    setEmployees([]);
    setEvaluations([]);
    setIdps([]);
    setTraining([]);
    setSelectedIdp(null);
    setIdpDetail(null);
  }

  if (authLoading) return <div className="full-loading"><span className="loader" />Opening your workspace…</div>;
  if (!user) return <Login onLogin={login} busy={loginBusy} error={loginError} />;

  const userEmployees = user.role === "employee" && user.employeeId ? employees.filter((person) => person.id === user.employeeId) : employees;
  const currentPage = user.role === "employee" && page !== "plans" && page !== "reports" ? "plans" : page;

  return (
    <div className="app-shell">
      <Sidebar active={currentPage} setActive={setPage} user={user} onSignOut={signOut} mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
      <main className="main-area">
        <Header page={currentPage} user={user} onMenu={() => setMobileOpen(true)} onSearch={() => { setPage("people"); window.setTimeout(() => document.querySelector(".search-field input")?.focus(), 0); }} />
        <div className="content-area">
          {loading && !dashboard ? <div className="loading-state"><span className="loader" />Preparing your workspace…</div> : (
            <>
              {currentPage === "overview" && <Overview dashboard={dashboard} employees={userEmployees} user={user} onSelectEmployee={setSelectedEmployee} setPage={setPage} />}
              {currentPage === "people" && <PeoplePage employees={userEmployees} onSelectEmployee={setSelectedEmployee} onAddEmployee={() => setAddEmployee(true)} search={search} setSearch={setSearch} canEdit={canEdit} />}
              {currentPage === "matrix" && <MatrixPage employees={userEmployees} onSelectEmployee={setSelectedEmployee} />}
              {currentPage === "plans" && <PlansPage idps={idps} employees={userEmployees} onSelectIdp={selectIdp} selectedIdp={selectedIdp} idpDetail={idpDetail} goalDrafts={goalDrafts} setGoalDrafts={setGoalDrafts} onSaveGoal={saveGoal} onCreatePlan={() => setAddPlan(true)} canEdit={canEdit} busy={goalBusy} />}
              {currentPage === "reports" && <ReportsPage dashboard={dashboard} evaluations={evaluations} idps={idps} training={training} onDownload={downloadReport} />}
            </>
          )}
        </div>
        <footer className="app-footer"><span>© 2026 SkillSphere</span><span>People first. Growth always.</span><button><CircleHelp size={14} /> Need a hand?</button></footer>
      </main>
      {selectedEmployee && <EmployeeModal key={selectedEmployee.id} employeeId={selectedEmployee.id} token={token} canEdit={canEdit} onClose={() => setSelectedEmployee(null)} onEvaluate={submitEvaluation} onProfileUpdated={updateEmployeeProfile} />}
      {addEmployee && <AddEmployeeModal onClose={() => setAddEmployee(false)} onSubmit={submitEmployee} />}
      {addPlan && <AddPlanModal employees={userEmployees} onClose={() => setAddPlan(false)} onSubmit={submitPlan} />}
      {notice && <div className="toast" role="status"><CheckCircle2 size={17} />{notice}<button className="icon-button" onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={15} /></button></div>}
    </div>
  );
}
