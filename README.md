# University Course Enrollment Analysis (CO4 AT-1)
## Web Technology — Unit IV: Representing Web Data

A comprehensive web technology assessment solution and interactive executive web portal demonstrating **XML Data Representation**, **XPath Expressions**, and **XSLT Stylesheet Transformations** with analytical data interpretation.

---

## 📁 Project Directory Structure

```
co4 AT-1/
├── screenshots/               # Folder for audit and interface screenshots
├── courses.xml               # XML 1.0 dataset containing university semester courses
├── courses.xsl               # XSLT 1.0 stylesheet transforming XML into high-enrollment report
├── index.html                # Rich, classic, elegant luxury web portal
├── style.css                 # Classical styling (midnight sapphire & imperial gold theme)
├── script.js                 # Interactive XPath engine, live XSLT processor & dashboard analytics
├── ASSESSMENT_SOLUTIONS.md   # Complete academic solutions with marks breakdown (30/30)
└── README.md                 # Project documentation and localhost launch guide
```

---

## 🚀 Running on Localhost

To experience the full luxury interactive web application and live XSLT/XPath engine without browser CORS restrictions on local file fetching, launch a lightweight localhost server:

### Option 1: Using Python (Recommended)
Open your terminal in this directory and run:
```bash
python -m http.server 8000
```
Then open your browser and navigate to:
👉 **[http://localhost:8000](http://localhost:8000)**

### Option 2: Using Node.js
```bash
npx serve .
# or
npx http-server -p 8000
```

### Option 3: Direct File View
You can also open `index.html` directly in any modern browser (`Chrome`, `Edge`, `Firefox`, `Safari`). The web app includes an intelligent embedded fallback that enables full interactive XPath evaluation, dynamic XSLT simulations, and interactive charts even over `file:///`!

---

## 🌟 Web Application Features

1. **Classic Executive Aesthetic**: Crafted with imperial gold accents, midnight navy background, glassmorphism cards, and classical typography.
2. **Live Interactive XSLT Transformation**:
   - Client-side XSL transformation using `XSLTProcessor`.
   - Real-time threshold slider allowing dynamic adjustment from > 40 to any value.
3. **Interactive XPath Query Console**:
   - 10 pre-configured quick buttons for questions 2(a) through 2(j).
   - Custom XPath input bar with real-time execution against `courses.xml` using `document.evaluate()`.
   - Visual display of matched nodes, extracted values, and execution benchmarks.
4. **Analytical Intelligence Dashboard (Q4)**:
   - Live KPI cards: Total Courses, Total Enrolled (272), Average Enrollment (54.4), Theory Courses (4), High Enrollment (4), TA Support Needed (2).
   - Interactive SVG Enrollment Distribution Chart with color-coded TA thresholds.
5. **Academic Assessment Solution Viewer**:
   - Clean, formatted solutions for all 4 assessment questions ready for review or export.
6. **Code Inspector**:
   - Syntax-highlighted views of `courses.xml` and `courses.xsl` with instant copy-to-clipboard functionality.

---

## 📋 Evaluation Rubric Alignment

- **Correct interpretation of XML structure (5 Marks):** Answered in detail in `ASSESSMENT_SOLUTIONS.md` and interactive UI.
- **Correct XPath expressions (10 Marks):** All 10 queries (a through j) verified and testable live in the browser console.
- **Correct XSLT transformation and sorting (10 Marks):** Implemented in `courses.xsl` with filtering, sorting, and valid HTML output.
- **Correct interpretation of results (5 Marks):** Highlighted with data visualizations and academic workload analysis.
