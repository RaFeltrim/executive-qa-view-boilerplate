const state = {
  data: null,
  filters: {
    sprint: "all",
    project: "all",
    criticality: "all"
  },
  selectedMetric: "passRate",
  lastInsight: ""
};

const metricDefinitions = {
  passRate: {
    label: "Pass rate",
    detail: "A weighted pass rate across the filtered automated checks. Use it as a release-readiness signal, not as a standalone quality verdict."
  },
  flakyTests: {
    label: "Flaky tests",
    detail: "Counts unstable tests that can hide real regressions or slow the feedback loop. The best action is usually deterministic setup, not broad retries."
  },
  meanTimeToDetect: {
    label: "Mean time to detect",
    detail: "Average hours until a defect signal appears in the filtered scope. Lower values suggest healthier observability and faster QA feedback."
  },
  escapedDefects: {
    label: "Escaped defects",
    detail: "Defects found after the planned quality gate. Escapes should drive taxonomy review and missing-test mapping."
  },
  accessibilityScore: {
    label: "Accessibility score",
    detail: "Average accessibility readiness score from the fictional audit model. Treat values below 95 as a focused review queue."
  },
  apiContractHealth: {
    label: "API contract health",
    detail: "Provider and consumer contract checks passed in the filtered scope. Contract drift is a high-value early warning for integration risk."
  }
};

const els = {};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  cacheElements();
  bindEvents();

  try {
    const response = await fetch("./data/quality-mock-data.json", { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Unable to load mock data: ${response.status}`);
    }

    state.data = await response.json();
    hydrateFilters();
    render();
  } catch (error) {
    renderLoadError(error);
  }
}

function cacheElements() {
  els.sprint = document.querySelector("#filter-sprint");
  els.project = document.querySelector("#filter-project");
  els.criticality = document.querySelector("#filter-criticality");
  els.copyButton = document.querySelector("#copy-summary");
  els.copyStatus = document.querySelector("#copy-status");
  els.summaryOutput = document.querySelector("#summary-output");
  els.fallbackBox = document.querySelector("#fallback-box");
  els.aiInsight = document.querySelector("#ai-insight");
  els.metricDetail = document.querySelector("#metric-detail");
  els.recordCount = document.querySelector("#record-count");
  els.riskCount = document.querySelector("#risk-count");
  els.riskList = document.querySelector("#risk-list");
  els.postureBars = document.querySelector("#posture-bars");
  els.metricCards = Array.from(document.querySelectorAll(".metric-card"));
  els.kpis = {
    passRate: document.querySelector("#kpi-pass-rate"),
    flakyTests: document.querySelector("#kpi-flaky-tests"),
    meanTimeToDetect: document.querySelector("#kpi-mttd"),
    escapedDefects: document.querySelector("#kpi-escaped"),
    accessibilityScore: document.querySelector("#kpi-a11y"),
    apiContractHealth: document.querySelector("#kpi-contract")
  };
}

function bindEvents() {
  ["sprint", "project", "criticality"].forEach((key) => {
    els[key].addEventListener("change", (event) => {
      state.filters[key] = event.target.value;
      render();
    });
  });

  els.metricCards.forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedMetric = card.dataset.metric;
      renderMetricFocus();
    });
  });

  els.copyButton.addEventListener("click", copyExecutiveSummary);
}

function hydrateFilters() {
  fillSelect(els.sprint, uniqueValues(state.data.records, "sprint"), "All sprints");
  fillSelect(els.project, uniqueValues(state.data.records, "project"), "All projects");
  fillSelect(els.criticality, uniqueValues(state.data.records, "criticality"), "All criticalities");
}

function fillSelect(select, values, allLabel) {
  select.innerHTML = "";
  select.append(new Option(allLabel, "all"));
  values.forEach((value) => select.append(new Option(value, value)));
}

function uniqueValues(items, key) {
  return [...new Set(items.map((item) => item[key]))].sort();
}

function render() {
  const records = filterRecords();
  const risks = filterRisks();
  const metrics = aggregateMetrics(records);

  renderKpis(metrics);
  renderPostureBars(metrics);
  renderRisks(risks);
  renderInsight(metrics, risks, records);
  renderMetricFocus();

  els.recordCount.textContent = pluralize(records.length, "run", "runs");
  els.riskCount.textContent = pluralize(risks.length, "risk", "risks");
  els.fallbackBox.classList.remove("is-visible");
}

function filterRecords() {
  return state.data.records.filter((record) => {
    return matchesFilter(record, "sprint") &&
      matchesFilter(record, "project") &&
      matchesFilter(record, "criticality");
  });
}

function filterRisks() {
  return state.data.risks
    .filter((risk) => {
      return matchesFilter(risk, "sprint") &&
        matchesFilter(risk, "project") &&
        matchesFilter(risk, "criticality");
    })
    .sort((a, b) => b.score - a.score);
}

function matchesFilter(item, key) {
  return state.filters[key] === "all" || item[key] === state.filters[key];
}

function aggregateMetrics(records) {
  if (!records.length) {
    return {
      passRate: 0,
      flakyTests: 0,
      meanTimeToDetect: 0,
      escapedDefects: 0,
      accessibilityScore: 0,
      apiContractHealth: 0,
      totalTests: 0,
      totalContracts: 0
    };
  }

  const totals = records.reduce(
    (acc, record) => {
      acc.testsTotal += record.testsTotal;
      acc.testsPassed += record.testsPassed;
      acc.flakyTests += record.flakyTests;
      acc.meanTimeToDetectHours += record.meanTimeToDetectHours;
      acc.escapedDefects += record.escapedDefects;
      acc.accessibilityScore += record.accessibilityScore;
      acc.apiContractChecks += record.apiContractChecks;
      acc.apiContractPassed += record.apiContractPassed;
      return acc;
    },
    {
      testsTotal: 0,
      testsPassed: 0,
      flakyTests: 0,
      meanTimeToDetectHours: 0,
      escapedDefects: 0,
      accessibilityScore: 0,
      apiContractChecks: 0,
      apiContractPassed: 0
    }
  );

  return {
    passRate: percentage(totals.testsPassed, totals.testsTotal),
    flakyTests: totals.flakyTests,
    meanTimeToDetect: totals.meanTimeToDetectHours / records.length,
    escapedDefects: totals.escapedDefects,
    accessibilityScore: totals.accessibilityScore / records.length,
    apiContractHealth: percentage(totals.apiContractPassed, totals.apiContractChecks),
    totalTests: totals.testsTotal,
    totalContracts: totals.apiContractChecks
  };
}

function renderKpis(metrics) {
  els.kpis.passRate.textContent = formatPercent(metrics.passRate);
  els.kpis.flakyTests.textContent = String(metrics.flakyTests);
  els.kpis.meanTimeToDetect.textContent = `${formatNumber(metrics.meanTimeToDetect)}h`;
  els.kpis.escapedDefects.textContent = String(metrics.escapedDefects);
  els.kpis.accessibilityScore.textContent = formatPercent(metrics.accessibilityScore);
  els.kpis.apiContractHealth.textContent = formatPercent(metrics.apiContractHealth);
}

function renderPostureBars(metrics) {
  const rows = [
    ["Pass readiness", metrics.passRate],
    ["Accessibility readiness", metrics.accessibilityScore],
    ["API contract health", metrics.apiContractHealth],
    ["Flaky pressure", Math.max(0, 100 - metrics.flakyTests * 4)],
    ["Escape containment", Math.max(0, 100 - metrics.escapedDefects * 14)]
  ];

  els.postureBars.innerHTML = rows
    .map(([label, value]) => {
      const safeValue = clamp(value, 0, 100);
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span>${label}</span>
            <strong>${formatPercent(safeValue)}</strong>
          </div>
          <div class="bar-track" aria-hidden="true">
            <span class="bar-fill" style="width: ${safeValue}%"></span>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderRisks(risks) {
  if (!risks.length) {
    els.riskList.innerHTML = '<p class="empty-state">No prioritized risks match the current filters.</p>';
    return;
  }

  els.riskList.innerHTML = risks
    .map((risk) => {
      return `
        <article class="risk-item">
          <div class="section-heading">
            <div class="risk-main">
              <p class="risk-title">${risk.title}</p>
              <p class="risk-meta">${risk.project} · ${risk.sprint} · ${risk.criticality}</p>
            </div>
            <span class="severity-pill" data-severity="${risk.severity}">${risk.severity}</span>
          </div>
          <p class="risk-meta">${risk.signal}</p>
          <p class="risk-action"><strong>Recommended action:</strong> ${risk.recommendedAction}</p>
        </article>
      `;
    })
    .join("");
}

function renderInsight(metrics, risks, records) {
  state.lastInsight = generateInsight(metrics, risks, records);
  els.aiInsight.textContent = state.lastInsight;
}

function generateInsight(metrics, risks, records) {
  if (!records.length) {
    return "No data matches the selected filters. Broaden the scope to generate a deterministic executive insight.";
  }

  const weakestSignal = [
    ["pass rate", metrics.passRate],
    ["accessibility", metrics.accessibilityScore],
    ["API contract health", metrics.apiContractHealth],
    ["flaky stability", Math.max(0, 100 - metrics.flakyTests * 4)],
    ["escape containment", Math.max(0, 100 - metrics.escapedDefects * 14)]
  ].sort((a, b) => a[1] - b[1])[0][0];

  const topRisk = risks[0];
  const releaseTone = metrics.passRate >= 96 && metrics.apiContractHealth >= 96 && metrics.escapedDefects <= 1
    ? "Release posture is controlled"
    : "Release posture needs focused QA attention";

  const riskSentence = topRisk
    ? `Highest risk is "${topRisk.title}" for ${topRisk.project}; recommended action is to ${topRisk.recommendedAction.toLowerCase()}`
    : "No prioritized risk is active in this filtered view.";

  return `${releaseTone}. The weakest signal is ${weakestSignal}, with ${formatPercent(metrics.passRate)} pass rate, ${metrics.flakyTests} flaky tests, ${formatNumber(metrics.meanTimeToDetect)}h mean time to detect, and ${metrics.escapedDefects} escaped defect(s). ${riskSentence}`;
}

function renderMetricFocus() {
  const definition = metricDefinitions[state.selectedMetric];

  els.metricCards.forEach((card) => {
    card.classList.toggle("is-selected", card.dataset.metric === state.selectedMetric);
  });

  els.metricDetail.textContent = `${definition.label}: ${definition.detail}`;
}

async function copyExecutiveSummary() {
  const summary = buildExecutiveSummary();
  els.summaryOutput.value = summary;
  els.copyStatus.textContent = "";

  try {
    if (!navigator.clipboard) {
      throw new Error("Clipboard API unavailable");
    }

    await navigator.clipboard.writeText(summary);
    els.copyStatus.textContent = "Executive summary copied to clipboard.";
    els.fallbackBox.classList.remove("is-visible");
  } catch (error) {
    els.fallbackBox.classList.add("is-visible");
    const copiedByFallback = copyWithFallback(summary);
    els.copyStatus.textContent = copiedByFallback
      ? "Copied with browser fallback. The summary is also visible below."
      : "Clipboard access failed. The summary is available below for manual copy.";
  }
}

function copyWithFallback(summary) {
  els.summaryOutput.value = summary;
  els.summaryOutput.focus();
  els.summaryOutput.select();

  try {
    return document.execCommand("copy");
  } catch (error) {
    return false;
  }
}

function buildExecutiveSummary() {
  const records = filterRecords();
  const risks = filterRisks();
  const metrics = aggregateMetrics(records);
  const filterSummary = Object.entries(state.filters)
    .map(([key, value]) => `${key}: ${value === "all" ? "all" : value}`)
    .join(", ");

  const riskLines = risks.length
    ? risks.slice(0, 3).map((risk, index) => `${index + 1}. [${risk.severity}] ${risk.title} - ${risk.recommendedAction}`)
    : ["No prioritized risks in current scope."];

  return [
    "Executive QA View - Quality Summary",
    `Filters: ${filterSummary}`,
    `Scope: ${pluralize(records.length, "run", "runs")}`,
    "",
    `Pass rate: ${formatPercent(metrics.passRate)}`,
    `Flaky tests: ${metrics.flakyTests}`,
    `Mean time to detect: ${formatNumber(metrics.meanTimeToDetect)}h`,
    `Escaped defects: ${metrics.escapedDefects}`,
    `Accessibility score: ${formatPercent(metrics.accessibilityScore)}`,
    `API contract health: ${formatPercent(metrics.apiContractHealth)}`,
    "",
    "AI Insight (local deterministic simulation):",
    state.lastInsight,
    "",
    "Prioritized risks:",
    ...riskLines,
    "",
    "Privacy note: fictional local data only; no external API calls."
  ].join("\n");
}

function renderLoadError(error) {
  els.aiInsight.textContent = "Could not load the local mock data. Run this app through a static server, for example: python -m http.server 8000";
  els.metricDetail.textContent = error.message;
}

function percentage(part, total) {
  return total > 0 ? (part / total) * 100 : 0;
}

function formatPercent(value) {
  return `${formatNumber(value)}%`;
}

function formatNumber(value) {
  return Number(value).toFixed(1).replace(".0", "");
}

function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
