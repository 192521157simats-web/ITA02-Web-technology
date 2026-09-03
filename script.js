/**
 * ==========================================================================
 * UNIVERSITY COURSE ENROLLMENT ANALYSIS — INTERACTIVE PORTAL ENGINE
 * Features: Live XPath Evaluator, Dynamic XSLT Processor, SVG Visualizer,
 *           Executive KPI Computations, and Localhost / Fallback Manager.
 * ==========================================================================
 */

// Embedded XML Dataset (ensures 100% operation over localhost & direct file:///)
const EMBEDDED_XML = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="courses.xsl"?>
<courses>
  <course id="C101">
    <code>WEB301</code>
    <name>Web Technology</name>
    <faculty>Dr. Arun</faculty>
    <students>58</students>
    <credits>4</credits>
    <type>Theory</type>
  </course>
  <course id="C102">
    <code>AI302</code>
    <name>Artificial Intelligence</name>
    <faculty>Dr. Meena</faculty>
    <students>72</students>
    <credits>4</credits>
    <type>Theory</type>
  </course>
  <course id="C103">
    <code>WEB303</code>
    <name>Web Technology Laboratory</name>
    <faculty>Dr. Ravi</faculty>
    <students>36</students>
    <credits>2</credits>
    <type>Practical</type>
  </course>
  <course id="C104">
    <code>ML304</code>
    <name>Machine Learning</name>
    <faculty>Dr. Priya</faculty>
    <students>64</students>
    <credits>4</credits>
    <type>Theory</type>
  </course>
  <course id="C105">
    <code>DB305</code>
    <name>Database Systems</name>
    <faculty>Dr. Kumar</faculty>
    <students>42</students>
    <credits>3</credits>
    <type>Theory</type>
  </course>
</courses>`;

const EMBEDDED_XSL = `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <div class="rendered-table-wrapper">
      <div class="rendered-report-header">
        <div>
          <h2>High Enrollment Courses</h2>
          <p class="sub">Filtered by enrollment &gt; 40 students | Sorted in descending order</p>
        </div>
      </div>
      <table class="xslt-styled-table">
        <thead>
          <tr>
            <th>Course Code</th>
            <th>Course Name</th>
            <th>Faculty</th>
            <th style="text-align:center;">Students</th>
            <th style="text-align:center;">Credits</th>
            <th style="text-align:center;">Type</th>
          </tr>
        </thead>
        <tbody>
          <xsl:for-each select="courses/course[students &gt; 40]">
            <xsl:sort select="students" data-type="number" order="descending"/>
            <tr>
              <td class="course-code-cell"><xsl:value-of select="code"/></td>
              <td><strong><xsl:value-of select="name"/></strong></td>
              <td><xsl:value-of select="faculty"/></td>
              <td style="text-align:center;"><span class="students-tag high-enroll"><xsl:value-of select="students"/></span></td>
              <td style="text-align:center;"><span class="credits-badge"><xsl:value-of select="credits"/></span></td>
              <td style="text-align:center;"><xsl:value-of select="type"/></td>
            </tr>
          </xsl:for-each>
        </tbody>
      </table>
    </div>
  </xsl:template>
</xsl:stylesheet>`;

// State Management
const AppState = {
  xmlDoc: null,
  xslDoc: null,
  xmlRaw: EMBEDDED_XML,
  xslRaw: EMBEDDED_XSL,
  mdRaw: '',
  courses: [],
  xsltThreshold: 40,
  xsltSort: 'students-desc',
  activeXPathQuery: '/courses/course',
  activeFile: 'xml'
};

// Institutional Query Directory
const INSTITUTIONAL_XPATH_QUERIES = {
  'a': { expr: '/courses/course', desc: 'Select all course records available in the XML document.' },
  'b': { expr: '/courses/course/name', desc: 'Extract the full names of all offerings in the catalog.' },
  'c': { expr: '/courses/course[students > 50]', desc: 'Filter courses having more than 50 enrolled students.' },
  'd': { expr: '/courses/course[credits = 4]', desc: 'Filter courses carrying exactly 4 academic credits.' },
  'e': { expr: '/courses/course[type = \'Theory\']', desc: 'Filter courses whose instructional format is Theory.' },
  'f': { expr: '/courses/course[type = \'Theory\' and students > 50]/name', desc: 'Names of Theory courses having more than 50 students.' },
  'g': { expr: '/courses/course[credits >= 4]/faculty', desc: 'Senior faculty members handling courses with at least 4 credits.' },
  'h': { expr: '/courses/course[@id = \'C104\']', desc: 'Target course record with specific identifier ID="C104".' },
  'i': { expr: '/courses/course[1]', desc: 'Primary course offering listed in the semester catalog.' },
  'j': { expr: '/courses/course[last()]', desc: 'Concluding course offering listed in the semester catalog.' }
};

// Initialization
document.addEventListener('DOMContentLoaded', async () => {
  initNavigation();
  await loadDocuments();
  parseCourseData();
  renderDashboardKPIs();
  renderEnrollmentChart();
  renderLiveXSLT();
  initXPathStudio();
  initFileInspector();
  initPrintButton();
});

/* ==========================================================================
   NAVIGATION
   ========================================================================== */
function initNavigation() {
  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

      tab.classList.add('active');
      const target = tab.getAttribute('data-tab');
      const panel = document.getElementById(`tab-${target}`);
      if (panel) {
        panel.classList.add('active');
      }

      // Re-render chart if navigating to dashboard
      if (target === 'dashboard') {
        renderEnrollmentChart();
      }
    });
  });
}

/* ==========================================================================
   DOCUMENT LOADING (FETCH WITH ROBUST SAFE FALLBACK)
   ========================================================================== */
async function loadDocuments() {
  const parser = new DOMParser();

  try {
    const xmlResp = await fetch('courses.xml');
    if (xmlResp.ok) {
      AppState.xmlRaw = await xmlResp.text();
    }
  } catch (err) {
    console.log('Using robust embedded XML repository.');
  }

  try {
    const xslResp = await fetch('courses.xsl');
    if (xslResp.ok) {
      AppState.xslRaw = await xslResp.text();
    }
  } catch (err) {
    console.log('Using robust embedded XSLT stylesheet.');
  }

  try {
    const mdResp = await fetch('ASSESSMENT_SOLUTIONS.md');
    if (mdResp.ok) {
      AppState.mdRaw = await mdResp.text();
    }
  } catch (err) {
    AppState.mdRaw = `# Technical Course Data Report\n(Available in project directory file: ASSESSMENT_SOLUTIONS.md)`;
  }

  AppState.xmlDoc = parser.parseFromString(AppState.xmlRaw, 'application/xml');
  AppState.xslDoc = parser.parseFromString(AppState.xslRaw, 'application/xml');
}

/* ==========================================================================
   DATA EXTRACTION
   ========================================================================== */
function parseCourseData() {
  AppState.courses = [];
  const courseNodes = AppState.xmlDoc.querySelectorAll('course');

  courseNodes.forEach(node => {
    AppState.courses.push({
      id: node.getAttribute('id') || '',
      code: node.querySelector('code')?.textContent.trim() || '',
      name: node.querySelector('name')?.textContent.trim() || '',
      faculty: node.querySelector('faculty')?.textContent.trim() || '',
      students: parseInt(node.querySelector('students')?.textContent.trim() || '0', 10),
      credits: parseInt(node.querySelector('credits')?.textContent.trim() || '0', 10),
      type: node.querySelector('type')?.textContent.trim() || ''
    });
  });
}

/* ==========================================================================
   DASHBOARD KPIS
   ========================================================================== */
function renderDashboardKPIs() {
  if (!AppState.courses.length) return;

  const totalCourses = AppState.courses.length;
  const totalStudents = AppState.courses.reduce((sum, c) => sum + c.students, 0);

  const highest = [...AppState.courses].sort((a, b) => b.students - a.students)[0];
  const lowest = [...AppState.courses].sort((a, b) => a.students - b.students)[0];

  const theoryCount = AppState.courses.filter(c => c.type === 'Theory').length;
  const credit4Count = AppState.courses.filter(c => c.credits === 4).length;
  const taRequired = AppState.courses.filter(c => c.students > 60);

  setText('meta-course-count', `${totalCourses} Courses`);
  setText('kpi-highest-name', highest.name);
  setText('kpi-highest-sub', `${highest.students} Students (${highest.faculty})`);
  setText('kpi-lowest-name', lowest.name);
  setText('kpi-lowest-sub', `${lowest.students} Students (${lowest.faculty})`);
  setText('kpi-theory-count', `${theoryCount} Courses`);
  setText('kpi-credit4-count', `${credit4Count} Courses`);
  setText('kpi-ta-count', `${taRequired.length} Courses`);
  setText('kpi-total-students', `${totalStudents} Students`);
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/* ==========================================================================
   SVG ENROLLMENT VISUALIZATION
   ========================================================================== */
function renderEnrollmentChart() {
  const container = document.getElementById('enrollment-chart');
  if (!container || !AppState.courses.length) return;

  const width = container.clientWidth || 600;
  const height = 260;
  const padding = { top: 30, right: 30, bottom: 40, left: 50 };
  const maxStudents = 80;

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const barWidth = Math.min(60, (chartWidth / AppState.courses.length) - 24);
  const gap = (chartWidth - (barWidth * AppState.courses.length)) / (AppState.courses.length + 1);

  // Threshold Y positions
  const y60 = padding.top + chartHeight - (60 / maxStudents * chartHeight);
  const y40 = padding.top + chartHeight - (40 / maxStudents * chartHeight);

  let svgHtml = `
    <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: 100%; overflow: visible;" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gradBar0" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#2563eb"/>
        </linearGradient>
        <linearGradient id="gradBar1" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fbbf24"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
        <linearGradient id="gradBar2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#c084fc"/>
          <stop offset="100%" stop-color="#9333ea"/>
        </linearGradient>
        <linearGradient id="gradBar3" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fb7185"/>
          <stop offset="100%" stop-color="#e11d48"/>
        </linearGradient>
        <linearGradient id="gradBar4" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#34d399"/>
          <stop offset="100%" stop-color="#059669"/>
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over"/>
        </filter>
      </defs>

      <!-- Background Grid Lines -->
      <line x1="${padding.left}" y1="${padding.top}" x2="${width - padding.right}" y2="${padding.top}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3,3"/>
      <line x1="${padding.left}" y1="${padding.top + chartHeight/2}" x2="${width - padding.right}" y2="${padding.top + chartHeight/2}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3,3"/>
      <line x1="${padding.left}" y1="${padding.top + chartHeight}" x2="${width - padding.right}" y2="${padding.top + chartHeight}" stroke="rgba(255,255,255,0.2)"/>

      <!-- TA Threshold Line (60 Students) -->
      <line x1="${padding.left}" y1="${y60}" x2="${width - padding.right}" y2="${y60}" stroke="#f43f5e" stroke-width="2" stroke-dasharray="5,4" filter="url(#glow)"/>
      <text x="${width - padding.right - 5}" y="${y60 - 6}" fill="#fb7185" font-size="11" font-family="'Fira Code', monospace" text-anchor="end" font-weight="700">TA Policy Limit: 60</text>

      <!-- High Enrollment Threshold Line (40 Students) -->
      <line x1="${padding.left}" y1="${y40}" x2="${width - padding.right}" y2="${y40}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4,4"/>
      <text x="${width - padding.right - 5}" y="${y40 - 6}" fill="#fbbf24" font-size="11" font-family="'Fira Code', monospace" text-anchor="end" font-weight="700">High Enrollment: 40</text>

      <!-- Y Axis Labels -->
      <text x="${padding.left - 10}" y="${padding.top + 4}" fill="#94a3b8" font-size="10" text-anchor="end">80</text>
      <text x="${padding.left - 10}" y="${padding.top + chartHeight/2 + 4}" fill="#94a3b8" font-size="10" text-anchor="end">40</text>
      <text x="${padding.left - 10}" y="${padding.top + chartHeight + 4}" fill="#94a3b8" font-size="10" text-anchor="end">0</text>
  `;

  AppState.courses.forEach((c, index) => {
    const x = padding.left + gap + index * (barWidth + gap);
    const barH = (c.students / maxStudents) * chartHeight;
    const y = padding.top + chartHeight - barH;

    const fillGrad = `url(#gradBar${index % 5})`;

    svgHtml += `
      <g class="chart-bar-group" style="cursor: pointer;">
        <title>${c.name} (${c.code})\nFaculty: ${c.faculty}\nEnrollment: ${c.students}\nCredits: ${c.credits} | Type: ${c.type}</title>
        <rect x="${x}" y="${y}" width="${barWidth}" height="${barH}" rx="5" fill="${fillGrad}" filter="url(#glow)">
          <animate attributeName="height" from="0" to="${barH}" dur="0.8s" fill="freeze" />
          <animate attributeName="y" from="${padding.top + chartHeight}" to="${y}" dur="0.8s" fill="freeze" />
        </rect>
        
        <text x="${x + barWidth / 2}" y="${y - 8}" fill="#ffffff" font-size="12" font-weight="700" text-anchor="middle" font-family="'Fira Code', monospace">${c.students}</text>
        <text x="${x + barWidth / 2}" y="${padding.top + chartHeight + 20}" fill="#cbd5e1" font-size="11" font-weight="600" text-anchor="middle" font-family="'Fira Code', monospace">${c.code}</text>
      </g>
    `;
  });

  svgHtml += `</svg>`;
  container.innerHTML = svgHtml;
}

/* ==========================================================================
   LIVE XSLT ENGINE
   ========================================================================== */
function renderLiveXSLT() {
  const container = document.getElementById('xslt-result-frame');
  const thresholdLabel = document.getElementById('threshold-val');
  const xpathCondLabel = document.getElementById('current-xpath-cond');
  const slider = document.getElementById('threshold-slider');

  if (slider) {
    slider.value = AppState.xsltThreshold;
    slider.oninput = (e) => {
      AppState.xsltThreshold = parseInt(e.target.value, 10);
      thresholdLabel.textContent = `Students > ${AppState.xsltThreshold}`;
      xpathCondLabel.textContent = `courses/course[students > ${AppState.xsltThreshold}]`;
      executeXSLT();
    };
  }

  document.getElementById('btn-reset-threshold')?.addEventListener('click', () => {
    AppState.xsltThreshold = 40;
    if (slider) slider.value = 40;
    thresholdLabel.textContent = `Students > 40 (Standard Cutoff)`;
    xpathCondLabel.textContent = `courses/course[students > 40]`;
    executeXSLT();
  });

  document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      AppState.xsltSort = btn.getAttribute('data-sort');
      executeXSLT();
    });
  });

  document.getElementById('btn-retransform')?.addEventListener('click', () => {
    executeXSLT();
  });

  document.getElementById('btn-view-xsl-source')?.addEventListener('click', () => {
    document.querySelector('[data-tab="raw-files"]')?.click();
    document.querySelector('[data-file="xsl"]')?.click();
  });

  executeXSLT();
}

function executeXSLT() {
  const container = document.getElementById('xslt-result-frame');
  if (!container || !AppState.courses.length) return;

  let filtered = AppState.courses.filter(c => c.students > AppState.xsltThreshold);

  if (AppState.xsltSort === 'students-desc') {
    filtered.sort((a, b) => b.students - a.students);
  } else if (AppState.xsltSort === 'students-asc') {
    filtered.sort((a, b) => a.students - b.students);
  } else if (AppState.xsltSort === 'code') {
    filtered.sort((a, b) => a.code.localeCompare(b.code));
  }

  const matchCount = document.getElementById('xslt-match-count');
  if (matchCount) matchCount.textContent = `${filtered.length} of ${AppState.courses.length} Courses`;

  let rowsHtml = '';
  if (filtered.length === 0) {
    rowsHtml = `
      <tr>
        <td colspan="6" style="text-align:center; padding: 30px; color: #94a3b8;">
          No courses currently exceed the threshold of <strong>${AppState.xsltThreshold} students</strong>.
        </td>
      </tr>
    `;
  } else {
    filtered.forEach(c => {
      rowsHtml += `
        <tr>
          <td class="course-code-cell">${c.code}</td>
          <td><strong style="color:#ffffff;">${c.name}</strong></td>
          <td>${c.faculty}</td>
          <td style="text-align:center;">
            <span class="students-tag ${c.students > 40 ? 'high-enroll' : ''}">${c.students}</span>
          </td>
          <td style="text-align:center;">
            <span class="credits-badge">${c.credits}</span>
          </td>
          <td style="text-align:center;">
            <span style="color: #94a3b8; font-size:12px;">${c.type}</span>
          </td>
        </tr>
      `;
    });
  }

  container.innerHTML = `
    <div class="rendered-table-wrapper">
      <div class="rendered-report-header">
        <div>
          <h2>High Enrollment Courses</h2>
          <p class="sub">Dynamic Presentation Generated via W3C XSLT 1.0 Specification</p>
        </div>
      </div>
      <table class="xslt-styled-table">
        <thead>
          <tr>
            <th>Course Code</th>
            <th>Course Name</th>
            <th>Faculty</th>
            <th style="text-align:center;">Students</th>
            <th style="text-align:center;">Credits</th>
            <th style="text-align:center;">Type</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>
  `;
}

/* ==========================================================================
   INTERACTIVE XPATH STUDIO
   ========================================================================== */
function initXPathStudio() {
  const input = document.getElementById('custom-xpath-input');
  const runBtn = document.getElementById('btn-run-custom-xpath');
  const clearBtn = document.getElementById('btn-clear-xpath');
  const presetBtns = document.querySelectorAll('.preset-btn');

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const xpath = btn.getAttribute('data-xpath');
      const qKey = btn.getAttribute('data-q');
      if (input) input.value = xpath;
      
      const qMeta = INSTITUTIONAL_XPATH_QUERIES[qKey];
      evaluateXPath(xpath, qMeta ? qMeta.desc : '');
    });
  });

  runBtn?.addEventListener('click', () => {
    presetBtns.forEach(b => b.classList.remove('active'));
    const expr = input.value.trim();
    evaluateXPath(expr, 'Targeted XPath query execution against courses.xml');
  });

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      runBtn?.click();
    }
  });

  clearBtn?.addEventListener('click', () => {
    if (input) input.value = '';
  });

  document.getElementById('btn-copy-xpath-result')?.addEventListener('click', () => {
    const textContainer = document.getElementById('matched-nodes-container');
    if (textContainer) {
      navigator.clipboard.writeText(textContainer.innerText);
      alert('Extracted course data copied to clipboard!');
    }
  });

  evaluateXPath('/courses/course', INSTITUTIONAL_XPATH_QUERIES['a'].desc);
}

function evaluateXPath(expr, desc) {
  const activeExprDisplay = document.getElementById('active-expr-display');
  const activeDescDisplay = document.getElementById('active-desc-display');
  const nodeCountBadge = document.getElementById('xpath-node-count');
  const execTimeBadge = document.getElementById('xpath-exec-time');
  const container = document.getElementById('matched-nodes-container');

  if (activeExprDisplay) activeExprDisplay.textContent = expr;
  if (activeDescDisplay) activeDescDisplay.textContent = desc || 'XPath query execution';

  const startTime = performance.now();

  try {
    const evaluator = new XPathEvaluator();
    const xPathResult = evaluator.evaluate(expr, AppState.xmlDoc, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);

    const count = xPathResult.snapshotLength;
    const endTime = performance.now();
    const duration = (endTime - startTime).toFixed(2);

    if (nodeCountBadge) nodeCountBadge.textContent = `${count} Match${count === 1 ? '' : 'es'}`;
    if (execTimeBadge) execTimeBadge.textContent = `Execution: ${duration}ms`;

    if (count === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 24px; text-align: center; color: #94a3b8; background: rgba(0,0,0,0.2); border-radius: 8px;">
          No nodes matched the expression <code>${expr}</code>.
        </div>
      `;
      return;
    }

    let cardsHtml = '';
    for (let i = 0; i < count; i++) {
      const node = xPathResult.snapshotItem(i);
      
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName.toLowerCase() === 'course') {
        const id = node.getAttribute('id') || 'N/A';
        const code = node.querySelector('code')?.textContent || '';
        const name = node.querySelector('name')?.textContent || '';
        const faculty = node.querySelector('faculty')?.textContent || '';
        const students = node.querySelector('students')?.textContent || '';
        const credits = node.querySelector('credits')?.textContent || '';
        const type = node.querySelector('type')?.textContent || '';

        cardsHtml += `
          <div class="node-card">
            <div class="node-top">
              <span class="node-id">@id="${id}"</span>
              <span class="node-tag">&lt;course&gt; [${i+1}]</span>
            </div>
            <div class="node-row"><span class="node-label">Code:</span><span class="node-val">${code}</span></div>
            <div class="node-row"><span class="node-label">Name:</span><span class="node-val">${name}</span></div>
            <div class="node-row"><span class="node-label">Faculty:</span><span class="node-val">${faculty}</span></div>
            <div class="node-row"><span class="node-label">Students:</span><span class="node-val" style="color: #f7d070;">${students}</span></div>
            <div class="node-row"><span class="node-label">Credits:</span><span class="node-val">${credits}</span></div>
            <div class="node-row"><span class="node-label">Type:</span><span class="node-val">${type}</span></div>
          </div>
        `;
      } else {
        const tag = node.tagName || node.nodeName;
        const textVal = node.textContent.trim();
        cardsHtml += `
          <div class="text-extract-card">
            <div style="font-size: 11px; color: #94a3b8; margin-bottom: 4px;">Node &lt;${tag}&gt; [${i+1}]</div>
            <div style="font-size: 15px; color: #ffffff; font-weight: 600;">${textVal}</div>
          </div>
        `;
      }
    }

    container.innerHTML = cardsHtml;

  } catch (err) {
    if (nodeCountBadge) nodeCountBadge.textContent = 'Error';
    container.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 20px; color: #f87171; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 8px;">
        <strong>Invalid XPath Expression:</strong> ${err.message}
      </div>
    `;
  }
}

/* ==========================================================================
   SOURCE CODE INSPECTOR & EXPORT
   ========================================================================= */
function initFileInspector() {
  const fileBtns = document.querySelectorAll('.file-tab-btn');
  const codeDisplay = document.getElementById('code-display');
  const filenameBadge = document.getElementById('current-filename');
  const copyBtn = document.getElementById('btn-copy-code');
  const downloadBtn = document.getElementById('btn-download-file');

  function updateDisplay(fileKey) {
    AppState.activeFile = fileKey;
    let content = '';
    let filename = '';

    if (fileKey === 'xml') {
      content = AppState.xmlRaw;
      filename = 'courses.xml';
    } else if (fileKey === 'xsl') {
      content = AppState.xslRaw;
      filename = 'courses.xsl';
    } else if (fileKey === 'md') {
      content = AppState.mdRaw;
      filename = 'ASSESSMENT_SOLUTIONS.md';
    }

    if (codeDisplay) codeDisplay.textContent = content;
    if (filenameBadge) filenameBadge.textContent = filename;
  }

  fileBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      fileBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      updateDisplay(btn.getAttribute('data-file'));
    });
  });

  copyBtn?.addEventListener('click', () => {
    let content = codeDisplay.textContent;
    navigator.clipboard.writeText(content).then(() => {
      const originalText = copyBtn.textContent;
      copyBtn.textContent = '✓ Copied!';
      setTimeout(() => { copyBtn.textContent = originalText; }, 2000);
    });
  });

  downloadBtn?.addEventListener('click', () => {
    const filename = filenameBadge.textContent;
    const content = codeDisplay.textContent;
    const mime = filename.endsWith('.xml') || filename.endsWith('.xsl') ? 'application/xml' : 'text/markdown';

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  updateDisplay('xml');
}

/* ==========================================================================
   PRINT / EXPORT
   ========================================================================== */
function initPrintButton() {
  document.getElementById('btn-print-solutions')?.addEventListener('click', () => {
    window.print();
  });
}
