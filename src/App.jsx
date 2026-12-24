import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Clock3,
  CreditCard,
  FileText,
  Filter,
  LayoutDashboard,
  LifeBuoy,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { initialCases } from "./data/mockData";
import { assessCase } from "./engine/assessmentEngine";

const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

// Keep evidence labels consistent with the evidence description in mockData.
function evidenceState(value = "") {
  const text = String(value).toLowerCase();
  if (!text) return "Not recorded";
  if (text.includes("not applicable") || text.includes("not required")) {
    return "Not required";
  }
  if (/(unusable|empty|unreadable|corrupt)/.test(text)) return "Unusable";
  if (/(not uploaded|no .*photo|photo missing|evidence missing|missing;|unavailable|not available)/.test(text)) {
    return "Missing";
  }
  if (/(pending|awaiting|confirmation pending|not yet)/.test(text)) return "Pending";
  return "Available";
}

function EvidenceStatus({ value }) {
  const state = evidenceState(value);
  const className = state === "Available" ? "evidence-ok" : "evidence-pending";
  return <span className={className}>{state}</span>;
}

function customerHistoryCounts(customerCase, allCases = []) {
  // genuine/inconsistent are historical verified outcomes before the current case.
  // The live case status is counted separately, so the queue and history stay aligned.
  const relatedCases = allCases.filter((c) => c.customer === customerCase.customer);
  const genuine = Math.max(0, Number(customerCase.genuine) || 0) +
    relatedCases.filter((c) => c.status === "Genuine").length;
  const inconsistent = Math.max(0, Number(customerCase.inconsistent) || 0) +
    relatedCases.filter((c) => c.status === "Inconsistent").length;
  const pending = relatedCases.filter((c) => c.status === "Pending review").length;
  const requests = genuine + inconsistent + pending;
  return { requests, genuine, inconsistent, pending, investigated: genuine + inconsistent };
}
function Risk({ value }) {
  return (
    <span className={`risk risk-${value.toLowerCase()}`}>{value} risk</span>
  );
}
function Status({ value }) {
  return (
    <span
      className={`status status-${value.toLowerCase().replaceAll(" ", "-")}`}
    >
      {value}
    </span>
  );
}
function Metric({ label, value, sub, icon: Icon, trend }) {
  return (
    <div className="metric">
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-icon">
          <Icon size={17} />
        </span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-sub">
        {trend && (
          <b>
            <ArrowUpRight size={13} />
            {trend}
          </b>
        )}{" "}
        {sub}
      </div>
    </div>
  );
}

export default function App() {
  const [cases, setCases] = useState(() => {
    try {
      const saved = localStorage.getItem("refundguard-cases-v4");
      return saved ? JSON.parse(saved) : initialCases;
    } catch {
      return initialCases;
    }
  });
  const [page, setPage] = useState("Overview");
  const [selectedId, setSelectedId] = useState("RG-2048");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All cases");
  const [assessment, setAssessment] = useState(false);
  const [toast, setToast] = useState("");
  const [outcome, setOutcome] = useState("");
  const [showOverrides, setShowOverrides] = useState(false);
  useEffect(() => {
    localStorage.setItem("refundguard-cases-v4", JSON.stringify(cases));
  }, [cases]);
  const selected = cases.find((c) => c.id === selectedId) || cases[0];
  const historyCounts = customerHistoryCounts(selected || {}, cases);
  const result = useMemo(() => assessCase(selected), [selected]);
  const pendingCases = cases.filter((c) => c.status === "Pending review");
  const pendingCount = pendingCases.length;
  const pendingCustomerCount = new Set(pendingCases.map((c) => c.customer)).size;
  // Only unresolved requests appear in the Refund Queue.
  const needsAttention = pendingCases.filter((c) => c.risk !== "Low");
  const underReviewValue = pendingCases.reduce((sum, c) => sum + c.amount, 0);
  const visible = pendingCases.filter(
    (c) =>
      (filter === "All cases" ||
        (filter === "Needs attention" && c.risk !== "Low")) &&
      `${c.id} ${c.customer} ${c.product} ${c.reason}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };
  const openCase = (c) => {
    setSelectedId(c.id);
    setAssessment(false);
    setOutcome("");
    setPage("Case details");
  };

  const updateStatus = (requestedStatus, note = "", followAI = false) => {
    // Evidence requests and escalations remain Pending. Only a verified merchant
    // decision moves a request into Genuine or Inconsistent.
    let category = "Pending review";
    if (["Resolved", "Genuine"].includes(requestedStatus)) category = "Genuine";
    if (["Declined", "Inconsistent"].includes(requestedStatus)) category = "Inconsistent";

    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== selected.id) return c;
        return {
          ...c,
          status: category,
          decision: requestedStatus,
          decisionNote: note,
          decisionAt: new Date().toISOString(),
          ...(followAI
            ? {
                resolution: result.resolutionLabel,
                costOwner: result.costOwner,
                recommendationFollowed: true,
              }
            : {}),
        };
      }),
    );

    setShowOverrides(false);
    notify(`Case ${selected.id} recorded as ${category === "Pending review" ? "Pending" : category}`);
  };

  const nav = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Refund queue", icon: ClipboardList },
    { name: "Case details", icon: FileText },
    { name: "Outcomes", icon: CheckCircle2 },
  ];
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={21} />
          </div>
          <div>
            <strong>refundguard</strong>
            <small>MERCHANT CONSOLE</small>
          </div>
        </div>
        <div className="workspace">
          <div className="workspace-logo">V</div>
          <div>
            <b>VoltEdge Store</b>
            <small>Growth workspace</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {nav.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "active" : ""}`}
              onClick={() => setPage(name)}
            >
              <Icon size={17} />
              {name}
              {name === "Refund queue" && (
                <span className="nav-count">{pendingCount}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <LifeBuoy size={17} />
            </div>
            <b>Need a hand?</b>
            <p>Explore how RefundGuard helps your team review claims.</p>
            <button
              onClick={() => notify("Help centre is a demo placeholder.")}
            >
              Visit help centre <ChevronRight size={13} />
            </button>
          </div>
          <div className="profile">
            <div className="avatar">PS</div>
            <div>
              <b>Priya Sharma</b>
              <small>Operations admin</small>
            </div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            VoltEdge Store <ChevronRight size={14} /> <b>{page}</b>
          </div>
          <div className="top-actions">
            <span className="demo-pill">
              <span /> DEMO ENVIRONMENT
            </span>
            <button
              className="icon-button"
              onClick={() => notify("You are all caught up.")}
            >
              <Bell size={18} />
              <i />
            </button>
            <div className="top-avatar">PS</div>
          </div>
        </header>
        {page === "Overview" && (
          <div className="content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">WEDNESDAY, 23 DECEMBER 2026</div>
                <h1>
                  Good morning, Priya <span>✦</span>
                </h1>
                <p>
                  Here's what's happening with your refund operations today.
                </p>
              </div>
              <button
                className="primary"
                onClick={() => setPage("Refund queue")}
              >
                View refund queue <ChevronRight size={16} />
              </button>
            </div>
            <div className="metrics">
              <Metric
                label="Refund requests"
                value={cases.length}
                sub="In this demo workspace"
                icon={ClipboardList}
              />
              <Metric
                label="Pending review"
                value={pendingCount}
                sub={`Across ${pendingCustomerCount} customers`}
                icon={Clock3}
              />
              <Metric
                label="Value under review"
                value={money(underReviewValue)}
                sub="Awaiting merchant action"
                icon={CreditCard}
              />
              <Metric
                label="Needs attention"
                value={needsAttention.length}
                sub="Review recommended"
                icon={AlertCircle}
              />
            </div>
            <div className="overview-grid">
              <section className="panel queue-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Refunds needing attention</h2>
                    <p>Cases where additional review may help</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => setPage("Refund queue")}
                  >
                    View all <ChevronRight size={14} />
                  </button>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>CUSTOMER</th>
                        <th>CLAIM</th>
                        <th>AMOUNT</th>
                        <th>ASSESSMENT</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {needsAttention.map((c) => (
                        <tr key={c.id} onClick={() => openCase(c)}>
                          <td>
                            <div className="person">
                              <span className="person-avatar">
                                {c.initials}
                              </span>
                              <span>
                                <b>{c.customer}</b>
                                <small>{c.id}</small>
                              </span>
                            </div>
                          </td>
                          <td>
                            {c.reason}
                            <small className="cell-sub">{c.product}</small>
                          </td>
                          <td className="amount">{money(c.amount)}</td>
                          <td>
                            <Risk value={c.risk} />
                          </td>
                          <td>
                            <ChevronRight size={16} className="muted" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
              <section className="panel insight-panel">
                <div className="insight-head">
                  <div className="ai-icon">
                    <Sparkles size={17} />
                  </div>
                  <div>
                    <h2>RefundGuard insight</h2>
                    <p>Based on your sample refund activity</p>
                  </div>
                </div>
                <div className="insight-highlight">
                  {needsAttention.length} cases{" "}
                  <span>may benefit from additional review.</span>
                </div>
                <p className="insight-copy">
                  Refund frequency is one signal, not proof of misuse. Review
                  claim context and supporting evidence before deciding.
                </p>
                <button
                  className="secondary full"
                  onClick={() => setPage("Refund queue")}
                >
                  Review flagged cases <ChevronRight size={15} />
                </button>
                <div className="insight-foot">
                  <ShieldCheck size={14} /> Merchant approval is always required
                </div>
              </section>
            </div>
            <section className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent activity</h2>
                  <p>Latest updates across your refund queue</p>
                </div>
                <button
                  className="text-button"
                  onClick={() => setPage("Outcomes")}
                >
                  See outcomes <ChevronRight size={14} />
                </button>
              </div>
              <div className="activity-row">
                <span className="activity-dot green">
                  <Check size={13} />
                </span>
                <div>
                  <b>Refund evidence reviewed</b>
                  <small>Mira Kapoor · RG-2045</small>
                </div>
                <time>Yesterday, 3:20 PM</time>
              </div>
              <div className="activity-row">
                <span className="activity-dot amber">
                  <FileText size={13} />
                </span>
                <div>
                  <b>Additional evidence requested</b>
                  <small>Kabir Sethi · RG-2046</small>
                </div>
                <time>Yesterday, 5:46 PM</time>
              </div>
            </section>
          </div>
        )}
        {page === "Refund queue" && (
          <div className="content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">CASE MANAGEMENT</div>
                <h1>Refund queue</h1>
                <p>Review incoming claims and decide what needs attention.</p>
              </div>
              <button
                className="secondary"
                onClick={() => notify("Export is not enabled in this demo.")}
              >
                {" "}
                <FileText size={15} /> Export queue
              </button>
            </div>
            <div className="panel queue-full">
              <div className="queue-toolbar">
                <div className="search-box">
                  <Search size={16} />
                  <input
                    placeholder="Search customer, case or product"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <div className="filter-wrap">
                  <Filter size={15} />
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option>All cases</option>
                    <option>Needs attention</option>
                  </select>
                </div>
                <span className="result-count">{visible.length} pending requests</span>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>CASE / CUSTOMER</th>
                      <th>CLAIM REASON</th>
                      <th>REQUESTED</th>
                      <th>DATE</th>
                      <th>RISK</th>
                      <th>STATUS</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((c) => (
                      <tr key={c.id} onClick={() => openCase(c)}>
                        <td>
                          <div className="person">
                            <span className="person-avatar">{c.initials}</span>
                            <span>
                              <b>{c.customer}</b>
                              <small>{c.id}</small>
                            </span>
                          </div>
                        </td>
                        <td>
                          {c.reason}
                          <small className="cell-sub">{c.product}</small>
                        </td>
                        <td className="amount">{money(c.amount)}</td>
                        <td>{c.date}</td>
                        <td>
                          <Risk value={c.risk} />
                        </td>
                        <td>
                          <Status value={c.status} />
                        </td>
                        <td>
                          <ChevronRight size={16} className="muted" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {visible.length === 0 && (
                  <div className="empty">No cases match your search.</div>
                )}
              </div>
            </div>
          </div>
        )}
        {page === "Case details" && (
          <div className="content">
            <button
              className="back-link"
              onClick={() => setPage("Refund queue")}
            >
              ← Back to refund queue
            </button>
            <div className="case-title">
              <div>
                <div className="eyebrow">{selected.id} · REFUND REQUEST</div>
                <h1>{selected.customer}</h1>
                <p>
                  {selected.email} <span className="bullet">·</span> Submitted{" "}
                  {selected.date}
                </p>
              </div>
              <Status value={selected.status} />
            </div>
            <div className="case-layout">
              <div className="case-main">
                <section className="panel request-card">
                  <div className="panel-heading">
                    <div>
                      <h2>Refund request</h2>
                      <p>Customer-submitted claim details</p>
                    </div>
                    <Risk value={selected.risk} />
                  </div>
                  <div className="request-amount">
                    {money(selected.amount)}
                    <small>Requested refund amount</small>
                  </div>
                  <div className="detail-grid">
                    <div>
                      <label>CLAIM REASON</label>
                      <b>{selected.reason}</b>
                    </div>
                    <div>
                      <label>PRODUCT</label>
                      <b>{selected.product}</b>
                    </div>
                    <div>
                      <label>ORDER ID</label>
                      <b>{selected.orderId}</b>
                    </div>
                    <div>
                      <label>PAYMENT</label>
                      <b>{selected.payment}</b>
                    </div>
                  </div>
                  <div className="claim-note">
                    <label>CUSTOMER'S MESSAGE</label>
                    <p>“{selected.customerMessage || selected.customerQuote || "Customer message not added to this sample case."}”</p>
                  </div>
                </section>
                <section className="panel customer-card">
                  <div className="panel-heading">
                    <div>
                      <h2>Customer history</h2>
                      <p>Context from previous orders and refund requests</p>
                    </div>
                    <span className="source-tag">SAMPLE DATA</span>
                  </div>
                  <div className="history-stats">
                    <div>
                      <b>{selected.orders}</b>
                      <small>Orders</small>
                    </div>
                    <div>
                      <b>{historyCounts.requests}</b>
                      <small>Refund requests</small>
                    </div>
                    <div>
                      <b>{historyCounts.genuine}</b>
                      <small>Verified genuine</small>
                    </div>
                    <div>
                      <b>{historyCounts.inconsistent}</b>
                      <small>Inconsistent</small>
                    </div>
                  </div>
                  
                </section>
                <section className="panel fulfilment-card">
                  <div className="panel-heading">
                    <div>
                      <h2>Order & fulfilment</h2>
                      <p>Available fulfilment evidence</p>
                    </div>
                  </div>
                  <div className="fulfilment-line">
                    <span className="fulfilment-icon">
                      <CreditCard size={16} />
                    </span>
                    <div>
                      <b>Payment captured</b>
                      <small>{selected.payment}</small>
                    </div>
                    <span className="evidence-ok">Recorded</span>
                  </div>
                  <div className="fulfilment-line">
                    <span className="fulfilment-icon">
                      <Activity size={16} />
                    </span>
                    <div>
                      <b>Delivery status</b>
                      <small>{selected.delivered}</small>
                    </div>
                    <EvidenceStatus value={selected.delivered} />
                  </div>
                  <div className="fulfilment-line">
                    <span className="fulfilment-icon">
                      <FileText size={16} />
                    </span>
                    <div>
                      <b>Customer evidence</b>
                      <small>{selected.customerEvidence || selected.evidence || "No customer evidence details recorded"}</small>
                    </div>
                    <EvidenceStatus value={selected.customerEvidence || selected.evidence} />
                  </div>
                  <div className="fulfilment-line">
                    <span className="fulfilment-icon">
                      <FileText size={16} />
                    </span>
                    <div>
                      <b>Fulfilment-centre evidence</b>
                      <small>{selected.fcEvidence || "No fulfilment-centre evidence details recorded"}</small>
                    </div>
                    <EvidenceStatus value={selected.fcEvidence} />
                  </div>
                  <div className="claim-note">
                    <label>EVIDENCE COMPARISON</label>
                    <p>{selected.evidenceMatch || "No comparison has been recorded."}</p>
                  </div>
                </section>
              </div>
              <aside className="case-side">
                <section className="panel assessment-card">
                  <div className="ai-heading">
                    <div className="ai-icon">
                      <Sparkles size={17} />
                    </div>
                    <div>
                      <h2>RefundGuard AI</h2>
                      <p>Contextual claim assessment</p>
                    </div>
                  </div>
                  {!assessment ? (
                    <>
                      <div className="assessment-intro">
                        <b>Ready to assess this request?</b>
                        <p>
                          Review available customer, order and fulfilment
                          signals to identify what needs attention.
                        </p>
                      </div>
                      <button
                        className="primary full"
                        onClick={() => setAssessment(true)}
                      >
                        <Sparkles size={15} /> Run AI assessment
                      </button>
                      <div className="assessment-disclaimer">
                        <ShieldCheck size={14} /> Assessment supports the
                        merchant. It does not approve or reject refunds.
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="assessment-result">
                        <div className="result-label">REVIEW PRIORITY</div>
                        <Risk value={result.risk} />
                        <h3>{result.recommendation}</h3>
                        <p>{result.rationale}</p>
                      </div>
                      <div className="signals">
                        <label>ASSESSMENT SIGNALS</label>
                        {result.signals.map((s, i) => (
                          <div className="signal" key={i}>
                            <span className={`signal-icon ${s.type}`}>
                              {s.type === "positive" ? (
                                <CheckCircle2 size={14} />
                              ) : s.type === "missing" ? (
                                <CircleHelp size={14} />
                              ) : (
                                <AlertCircle size={14} />
                              )}
                            </span>
                            <div>
                              <b>{s.title}</b>
                              <p>{s.detail}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="recommended-action">
                        <div className="result-label">
                          RECOMMENDED MERCHANT ACTION
                        </div>
                        <h3>{result.actionTitle}</h3>
                        <p>{result.actionDetail}</p>

                        <div className="resolution-summary">
                          <b>{result.resolutionLabel}</b>
                          <p>Cost responsibility: {result.costOwner}</p>
                        </div>

                        <button
                          className="primary full"
                          onClick={() =>
                            updateStatus(
                              result.actionStatus,
                              `Followed RefundGuard recommendation: ${result.actionTitle}`,
                              true,
                            )
                          }
                        >
                          {result.actionButton}
                          <ChevronRight size={15} />
                        </button>
                      </div>
                      <div className="assessment-disclaimer">
                        <ShieldCheck size={14} /> RefundGuard recommends one
                        next step. The merchant remains the final
                        decision-maker.
                      </div>
                    </>
                  )}
                </section>
                {assessment && (
                  <section className="panel decision-card">
                    <h2>Merchant decision</h2>
                    <p>
                      Follow the recommendation or record an independent
                      decision.
                    </p>
                    <button
                      className="secondary full"
                      onClick={() => setShowOverrides((v) => !v)}
                    >
                      {showOverrides
                        ? "Hide other actions"
                        : "Make a different decision"}{" "}
                      <ChevronDown size={15} />
                    </button>
                    {showOverrides && (
                      <div className="override-actions">
                        <button
                          className="decision-option"
                          onClick={() =>
                            updateStatus(
                              "Resolved",
                              "Merchant approved refund, overriding AI recommendation.",
                            )
                          }
                        >
                          <span className="decision-icon green">
                            <CheckCircle2 size={16} />
                          </span>
                          <span>
                            <b>Approve refund</b>
                            <small>Approve under your refund policy</small>
                          </span>
                          <ChevronRight size={15} />
                        </button>
                        <button
                          className="decision-option"
                          onClick={() =>
                            updateStatus(
                              "Declined",
                              "Merchant declined the claim after independent review.",
                            )
                          }
                        >
                          <span className="decision-icon red">
                            <X size={16} />
                          </span>
                          <span>
                            <b>Mark inconsistent & deny</b>
                            <small>
                              Use only when investigation verifies the claim is inconsistent
                            </small>
                          </span>
                          <ChevronRight size={15} />
                        </button>
                        <button
                          className="decision-option"
                          onClick={() =>
                            updateStatus(
                              "Manual investigation",
                              "Merchant escalated for independent review.",
                            )
                          }
                        >
                          <span className="decision-icon blue">
                            <Users size={16} />
                          </span>
                          <span>
                            <b>Escalate for review</b>
                            <small>Send to an authorised reviewer</small>
                          </span>
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    )}
                  </section>
                )}
              </aside>
            </div>
          </div>
        )}
        {page === "Outcomes" && (
          <div className="content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">MERCHANT FEEDBACK</div>
                <h1>Review outcomes</h1>
                <p>
                  Record what happened so future assessments can be evaluated
                  against verified outcomes.
                </p>
              </div>
            </div>
            <div className="panel outcomes-panel">
              <div className="panel-heading">
                <div>
                  <h2>Case outcomes</h2>
                  <p>Each request is classified as Genuine, Inconsistent or Pending</p>
                </div>
                <span className="source-tag">SYNTHETIC DATA</span>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>CASE</th>
                      <th>CUSTOMER</th>
                      <th>CLAIM</th>
                      <th>AMOUNT</th>
                      <th>STATUS</th>
                      <th>MERCHANT DECISION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cases.map((c) => (
                      <tr key={c.id}>
                        <td className="case-id">{c.id}</td>
                        <td>{c.customer}</td>
                        <td>{c.reason}</td>
                        <td className="amount">{money(c.amount)}</td>
                        <td>
                          <Status value={c.status} />
                        </td>
                        <td>
                          {c.decision ? (
                            <span className="outcome-good">
                              <CheckCircle2 size={14} /> {c.decision}
                            </span>
                          ) : (
                            <button
                              className="text-button"
                              onClick={() => openCase(c)}
                            >
                              Review case <ChevronRight size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="outcome-note">
                <ShieldCheck size={16} />
                <span>
                  <b>Three clear outcomes.</b> Genuine and Inconsistent are recorded only after merchant verification. Evidence requests and escalations remain Pending and stay in the Refund Queue.
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
      {toast && (
        <div className="toast">
          <CheckCircle2 size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}