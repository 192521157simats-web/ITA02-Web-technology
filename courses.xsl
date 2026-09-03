<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" doctype-public="-//W3C//DTD HTML 4.01 Transitional//EN" indent="yes"/>
  
  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>High Enrollment Courses - Workload Report</title>
        <style>
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }
          body {
            font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
            background: radial-gradient(circle at 50% 20%, #162447 0%, #0b132b 100%);
            color: #e0e6ed;
            padding: 40px 20px;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .report-container {
            background: rgba(28, 37, 65, 0.9);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(212, 175, 55, 0.4);
            border-radius: 16px;
            box-shadow: 0 20px 45px rgba(0, 0, 0, 0.6), 0 0 20px rgba(212, 175, 55, 0.15);
            padding: 36px 44px;
            max-width: 960px;
            width: 100%;
          }
          .header-banner {
            border-bottom: 2px solid #d4af37;
            padding-bottom: 20px;
            margin-bottom: 28px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            flex-wrap: wrap;
            gap: 12px;
          }
          .university-title {
            font-size: 13px;
            letter-spacing: 2px;
            text-transform: uppercase;
            color: #d4af37;
            font-weight: 600;
            margin-bottom: 4px;
          }
          h2 {
            color: #f7d070;
            font-size: 28px;
            margin: 0 0 6px 0;
            letter-spacing: 0.5px;
            font-family: 'Georgia', 'Times New Roman', serif;
          }
          .meta-subtitle {
            color: #9baec8;
            font-size: 14px;
            margin: 0;
          }
          .badge {
            background: linear-gradient(135deg, rgba(212, 175, 55, 0.2), rgba(212, 175, 55, 0.05));
            color: #f3c969;
            border: 1px solid #d4af37;
            padding: 6px 16px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.5px;
            text-transform: uppercase;
          }
          .criteria-card {
            background: rgba(11, 19, 43, 0.6);
            border-left: 4px solid #d4af37;
            padding: 12px 18px;
            margin-bottom: 24px;
            border-radius: 0 8px 8px 0;
            font-size: 14px;
            color: #cbd5e1;
            display: flex;
            gap: 20px;
            flex-wrap: wrap;
          }
          .criteria-item strong {
            color: #f3c969;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
            font-size: 15px;
            background: rgba(11, 19, 43, 0.4);
            border-radius: 8px;
            overflow: hidden;
          }
          thead {
            background: linear-gradient(90deg, #0b132b, #1f2a44);
          }
          th {
            color: #f7d070;
            text-align: left;
            padding: 16px 18px;
            border-bottom: 2px solid #d4af37;
            font-weight: 600;
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 1px;
          }
          td {
            padding: 15px 18px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.07);
            color: #e2e8f0;
          }
          tr:last-child td {
            border-bottom: none;
          }
          tr:hover td {
            background-color: rgba(212, 175, 55, 0.07);
          }
          .code-col {
            font-family: 'Consolas', 'Courier New', monospace;
            font-weight: 700;
            color: #64dfdf;
            letter-spacing: 0.5px;
          }
          .course-name {
            font-weight: 600;
            color: #ffffff;
          }
          .faculty-name {
            color: #cbd5e1;
          }
          .students-badge {
            display: inline-block;
            background: rgba(243, 201, 105, 0.2);
            color: #f7d070;
            font-weight: 700;
            padding: 4px 12px;
            border-radius: 20px;
            border: 1px solid rgba(243, 201, 105, 0.4);
            min-width: 42px;
            text-align: center;
          }
          .credits-pill {
            display: inline-block;
            background: rgba(100, 223, 223, 0.15);
            color: #70e000;
            font-weight: 600;
            padding: 4px 12px;
            border-radius: 6px;
            border: 1px solid rgba(112, 224, 0, 0.3);
          }
          .type-pill {
            display: inline-block;
            background: rgba(255, 255, 255, 0.08);
            color: #94a3b8;
            padding: 4px 10px;
            border-radius: 4px;
            font-size: 13px;
          }
          .footer-note {
            margin-top: 30px;
            padding-top: 16px;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            font-size: 13px;
            color: #8892b0;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
          }
        </style>
      </head>
      <body>
        <div class="report-container">
          <div class="university-title">Academic Office • Semester Workload Analytics</div>
          
          <div class="header-banner">
            <div>
              <h2>High Enrollment Courses</h2>
              <p class="meta-subtitle">Automated XSLT Transformation Report from XML Course Database</p>
            </div>
            <span class="badge">Criteria: Students &gt; 40</span>
          </div>

          <div class="criteria-card">
            <div class="criteria-item"><strong>Filter Condition:</strong> XPath <code>courses/course[students &gt; 40]</code></div>
            <div class="criteria-item"><strong>Sort Order:</strong> Enrollment (Descending)</div>
            <div class="criteria-item"><strong>Total Qualified Courses:</strong> 4 of 5</div>
          </div>

          <table>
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
                  <td class="code-col"><xsl:value-of select="code"/></td>
                  <td class="course-name"><xsl:value-of select="name"/></td>
                  <td class="faculty-name"><xsl:value-of select="faculty"/></td>
                  <td style="text-align:center;">
                    <span class="students-badge">
                      <xsl:value-of select="students"/>
                    </span>
                  </td>
                  <td style="text-align:center;">
                    <span class="credits-pill">
                      <xsl:value-of select="credits"/>
                    </span>
                  </td>
                  <td style="text-align:center;">
                    <span class="type-pill">
                      <xsl:value-of select="type"/>
                    </span>
                  </td>
                </tr>
              </xsl:for-each>
            </tbody>
          </table>

          <div class="footer-note">
            <span>Unit IV: Representing Web Data — Assessment I</span>
            <span>Generated via XSLT Transformation</span>
          </div>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
