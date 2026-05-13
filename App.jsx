import { useState } from "react";
import "./App.css";

const SECTIONS = [
  {
    id: 1,
    title: "Morning routine",
    emoji: "🌅",
    tasks: [
      "Check email and Slack for urgent issues",
      "If no urgent matters — log into ShipStation",
    ],
  },
  {
    id: 2,
    title: "ShipStation tasks",
    emoji: "📦",
    tasks: [
      "Review open orders — identify consolidation opportunities",
      "Prioritize overnight shipments requiring immediate attention",
      "Schedule UPS and FedEx pick-ups for 12:00 PM – 3:00 PM",
      "Batch TikTok orders separately from other orders",
      "Sort items by product name and quantities",
      "Review ShipStation address warnings — correct resolvable issues",
      "Notify supervisor in Slack for unresolved address issues",
      "Print shipping labels only after all prior steps are done",
      "Monitor deliveries and freight pick-ups throughout the day",
      "Check for delayed or missed shipments — resolve as they arise",
    ],
  },
  {
    id: 3,
    title: "Inventory management",
    emoji: "🏗️",
    tasks: [
      "Load racks using FEFO — closest expiration date first",
      "Verify product moved from stock to processing has nearest expiration lot",
    ],
  },
  {
    id: 4,
    title: "Amazon & Walmart freight prep",
    emoji: "🚛",
    tasks: [
      "Confirm all boxes on each pallet have individual case labels",
      "Verify pallet labels match case labels — FBA number and destination",
      "Assign and verify correct lot number for the shipment",
      "Double-check pallet configurations before shipping",
    ],
  },
  {
    id: 5,
    title: "Returns handling",
    emoji: "↩️",
    tasks: [
      "Identify reason for each return using mail service info",
      "Process returns in ShipStation, HubSpot, or Shopify as applicable",
      "Maintain accurate return records to track trends",
    ],
  },
  {
    id: 6,
    title: "NetSuite tasks",
    emoji: "💻",
    tasks: [
      "Fulfill orders in NetSuite — verify labels match packing list",
      "Verify items shipped match fulfillment details",
      "Notify supervisor immediately if issues cannot be resolved",
      "Schedule ground carrier pick-ups 12:00 PM – 3:00 PM — verify package counts",
      "If freight required: schedule via Omega TMS",
      "Attach all required paperwork and labels to pallets",
      "Post pick-up details to #freight Slack channel (SO# and fulfillment#)",
      "Reconcile discrepancies between NetSuite records and shipment status",
    ],
  },
  {
    id: 7,
    title: "End-of-day preparation",
    emoji: "🌙",
    tasks: [
      "Pre-pack items scheduled for shipment the following day",
      "Clean and organize workspace",
      "Restock shipping labels, tape, and packaging materials",
    ],
  },
  {
    id: 8,
    title: "Communication & teamwork",
    emoji: "🤝",
    tasks: [
      "Maintain open communication with team via Slack and in person",
      "Assist coworkers as needed throughout the day",
      "Share daily observations and improvement suggestions at team meeting",
    ],
  },
];

function getToday() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function App() {
  const [name, setName] = useState("");
  const [nameSet, setNameSet] = useState(false);
  const [checked, setChecked] = useState({});
  const [copied, setCopied] = useState(false);
  const [reportVisible, setReportVisible] = useState(false);
  const [expandedSections, setExpandedSections] = useState(
    SECTIONS.reduce((acc, s) => ({ ...acc, [s.id]: true }), {})
  );

  const totalTasks = SECTIONS.reduce((a, s) => a + s.tasks.length, 0);
  const completedTasks = Object.values(checked).filter(Boolean).length;
  const progress = Math.round((completedTasks / totalTasks) * 100);

  function toggleTask(sectionId, taskIdx) {
    const key = `${sectionId}-${taskIdx}`;
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleSection(sectionId) {
    setExpandedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  }

  function markSectionDone(sectionId) {
    const section = SECTIONS.find((s) => s.id === sectionId);
    const updates = {};
    section.tasks.forEach((_, i) => {
      updates[`${sectionId}-${i}`] = true;
    });
    setChecked((prev) => ({ ...prev, ...updates }));
  }

  function isSectionComplete(section) {
    return section.tasks.every((_, i) => checked[`${section.id}-${i}`]);
  }

  function getSectionProgress(section) {
    const done = section.tasks.filter((_, i) => checked[`${section.id}-${i}`]).length;
    return { done, total: section.tasks.length };
  }

  function generateReport() {
    const date = getToday();
    const completedSections = SECTIONS.filter(isSectionComplete);
    const incompleteSections = SECTIONS.filter((s) => !isSectionComplete(s));

    let msg = `📋 *Daily Checklist Report — ${date}*\n`;
    msg += `👤 *Team member:* ${name}\n`;
    msg += `📊 *Overall progress:* ${completedTasks}/${totalTasks} tasks (${progress}%)\n\n`;

    if (completedSections.length > 0) {
      msg += `✅ *Completed sections:*\n`;
      completedSections.forEach((s) => {
        msg += `   • ${s.emoji} ${s.title}\n`;
      });
    }

    if (incompleteSections.length > 0) {
      msg += `\n⏳ *In progress / pending:*\n`;
      incompleteSections.forEach((s) => {
        const { done, total } = getSectionProgress(s);
        msg += `   • ${s.emoji} ${s.title} (${done}/${total})\n`;
      });
    }

    msg += `\n_Sent via Daily Checklist App_`;
    return msg;
  }

  function copyReport() {
    navigator.clipboard.writeText(generateReport()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  const allDone = completedTasks === totalTasks;

  if (!nameSet) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <div className="login-icon">☑️</div>
          <h1>Daily Checklist</h1>
          <p>Enter your name so your manager knows who completed each section.</p>
          <input
            type="text"
            placeholder="Your name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && name.trim() && setNameSet(true)}
            className="name-input"
          />
          <button
            onClick={() => name.trim() && setNameSet(true)}
            className={`start-btn ${name.trim() ? "active" : ""}`}
          >
            Start checklist →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Sticky header */}
      <div className="header">
        <div className="header-inner">
          <div className="header-top">
            <span className="date-label">☀️ {getToday()}</span>
            <span className="name-badge">{name}</span>
          </div>
          <div className="progress-row">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="progress-label">{completedTasks}/{totalTasks} tasks</span>
          </div>
        </div>
      </div>

      <div className="content">
        {allDone && (
          <div className="all-done-banner">
            <span className="banner-emoji">🎉</span>
            <div>
              <p className="banner-title">All done, {name}!</p>
              <p className="banner-sub">Generate your report and send it to your manager.</p>
            </div>
          </div>
        )}

        {SECTIONS.map((section) => {
          const { done, total } = getSectionProgress(section);
          const complete = isSectionComplete(section);
          const expanded = expandedSections[section.id];

          return (
            <div key={section.id} className={`section-card ${complete ? "complete" : ""}`}>
              <div className="section-header" onClick={() => toggleSection(section.id)}>
                <span className="section-emoji">{section.emoji}</span>
                <div className="section-meta">
                  <div className="section-title-row">
                    <span className={`section-title ${complete ? "done-text" : ""}`}>
                      {section.id}. {section.title}
                    </span>
                    {complete && <span className="done-badge">Done</span>}
                  </div>
                  <span className="section-count">{done}/{total}</span>
                </div>
                <div className="section-actions">
                  {!complete && (
                    <button
                      className="mark-done-btn"
                      onClick={(e) => { e.stopPropagation(); markSectionDone(section.id); }}
                    >
                      Mark done
                    </button>
                  )}
                  <span className={`chevron ${expanded ? "open" : ""}`}>▾</span>
                </div>
              </div>

              {expanded && (
                <div className="task-list">
                  {section.tasks.map((task, i) => {
                    const key = `${section.id}-${i}`;
                    const isDone = checked[key];
                    return (
                      <div
                        key={i}
                        className="task-row"
                        onClick={() => toggleTask(section.id, i)}
                      >
                        <div className={`checkbox ${isDone ? "checked" : ""}`}>
                          {isDone && <span className="checkmark">✓</span>}
                        </div>
                        <span className={`task-label ${isDone ? "task-done" : ""}`}>
                          {task}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Report section */}
        <div className="report-card">
          <div className="report-header">
            <span className="report-emoji">📨</span>
            <div>
              <p className="report-title">Send report to manager</p>
              <p className="report-sub">Copy and paste into Slack</p>
            </div>
          </div>
          <button className="preview-btn" onClick={() => setReportVisible(!reportVisible)}>
            {reportVisible ? "Hide preview" : "Preview report"}
          </button>
          {reportVisible && (
            <pre className="report-preview">{generateReport()}</pre>
          )}
          <button className="copy-btn" onClick={copyReport}>
            {copied ? "✓ Copied to clipboard!" : "Copy report for Slack"}
          </button>
        </div>
      </div>
    </div>
  );
}
