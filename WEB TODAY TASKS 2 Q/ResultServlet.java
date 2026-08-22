import java.io.IOException;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.List;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

/**
 * ResultServlet
 * --------------
 * Accepts a student's Name, Register Number, and marks for three subjects
 * (submitted via POST from index.html), validates the input, computes
 * Total / Average / Highest / Pass-Fail, and writes the result page
 * directly to the response using PrintWriter.
 *
 * Concurrency note:
 * A servlet container creates ONE instance of this servlet and reuses it
 * to service MANY concurrent requests on separate threads. Because of
 * that, this class deliberately declares NO instance (member) fields to
 * hold request data such as the student's name or marks. Every value
 * read from the request is stored in a local variable inside doPost(),
 * which lives on that thread's own stack frame — so two students
 * submitting the form at the same moment can never see or overwrite
 * each other's data.
 */
public class ResultServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    /** Minimum mark (out of 100) required in a subject to be considered a pass. */
    private static final int PASS_MARK = 35; // constant only — not request-specific state

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        // ---- 1. Read parameters (all local variables — request-scoped) ----
        String studentName = request.getParameter("studentName");
        String regNumber   = request.getParameter("regNumber");
        String mark1Raw     = request.getParameter("mark1");
        String mark2Raw     = request.getParameter("mark2");
        String mark3Raw     = request.getParameter("mark3");

        List<String> errors = new ArrayList<String>();

        // ---- 2. Validate presence of text fields ----
        if (isBlank(studentName)) {
            errors.add("Name is required.");
        }
        if (isBlank(regNumber)) {
            errors.add("Register Number is required.");
        }

        // ---- 3. Validate each mark: present, numeric, and within 0-100 ----
        Integer mark1 = validateMark(mark1Raw, "Subject 1", errors);
        Integer mark2 = validateMark(mark2Raw, "Subject 2", errors);
        Integer mark3 = validateMark(mark3Raw, "Subject 3", errors);

        response.setContentType("text/html;charset=UTF-8");
        PrintWriter out = response.getWriter();

        // ---- 4. If validation failed, render the error page and stop ----
        if (!errors.isEmpty()) {
            writeErrorPage(out, errors);
            return;
        }

        // ---- 5. All valid — perform calculations using local variables ----
        int total   = mark1 + mark2 + mark3;
        double average = total / 3.0;
        int highest = Math.max(mark1, Math.max(mark2, mark3));
        boolean pass = (mark1 >= PASS_MARK) && (mark2 >= PASS_MARK) && (mark3 >= PASS_MARK);

        writeResultPage(out, studentName, regNumber, mark1, mark2, mark3,
                total, average, highest, pass);
    }

    /**
     * Validates a single mark parameter: must be present, a valid integer,
     * and within the inclusive range 0-100. Any failure appends a
     * human-readable message to {@code errors} and the method returns null.
     */
    private Integer validateMark(String raw, String label, List<String> errors) {
        if (isBlank(raw)) {
            errors.add(label + " marks are required.");
            return null;
        }
        int value;
        try {
            value = Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            errors.add(label + " marks must be a whole number.");
            return null;
        }
        if (value < 0 || value > 100) {
            errors.add(label + " marks must be between 0 and 100 (got " + value + ").");
            return null;
        }
        return value;
    }

    private boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    /** Writes the validation-error page, styled consistently with style.css. */
    private void writeErrorPage(PrintWriter out, List<String> errors) {
        out.println("<!DOCTYPE html>");
        out.println("<html lang='en'><head><meta charset='UTF-8'>");
        out.println("<title>Result Processing - Validation Error</title>");
        out.println("<link rel='stylesheet' href='style.css'></head><body>");
        out.println("<div class='page-wrap'>");
        out.println("<header class='app-header'>");
        out.println("<p class='kicker'>Department of Examinations</p>");
        out.println("<h1>Submission Could Not Be Processed</h1>");
        out.println("<div class='ornament'><span class='ornament-line'></span>"
                + "<span class='ornament-diamond'>&#10022;</span>"
                + "<span class='ornament-line'></span></div>");
        out.println("</header>");
        out.println("<main class='single-col'>");
        out.println("<div class='result-card-outer'>");
        out.println("<div class='error-box'>");
        out.println("<h3>Please correct the following:</h3><ul>");
        for (String message : errors) {
            out.println("<li>" + escape(message) + "</li>");
        }
        out.println("</ul></div>");
        out.println("<a class='back-link' href='index.html'>&larr; Back to the form</a>");
        out.println("</div></main>");
        out.println("<footer class='app-footer'><span class='ornament-diamond small'>&#10022;</span>"
                + "Servlet architecture &middot; doPost() &middot; Request validation</footer>");
        out.println("</div></body></html>");
    }

    /** Writes the successful result page, styled consistently with style.css. */
    private void writeResultPage(PrintWriter out, String name, String regNo,
            int m1, int m2, int m3, int total, double average, int highest, boolean pass) {

        out.println("<!DOCTYPE html>");
        out.println("<html lang='en'><head><meta charset='UTF-8'>");
        out.println("<title>Student Result</title>");
        out.println("<link rel='stylesheet' href='style.css'></head><body>");
        out.println("<div class='page-wrap'>");
        out.println("<header class='app-header'>");
        out.println("<p class='kicker'>Department of Examinations</p>");
        out.println("<h1>Generated Result</h1>");
        out.println("<div class='ornament'><span class='ornament-line'></span>"
                + "<span class='ornament-diamond'>&#10022;</span>"
                + "<span class='ornament-line'></span></div>");
        out.println("<p class='subtitle'>Computed by ResultServlet.doPost() from the submitted form data</p>");
        out.println("</header>");
        out.println("<main class='single-col'>");
        out.println("<div class='result-card-outer'>");
        out.println("<h2>Student Summary</h2>");
        out.println("<div class='result-summary'>");
        out.println("<h3>" + escape(name) + "</h3>");
        out.println(row("Register Number", escape(regNo)));
        out.println(row("Subject 1 Marks", String.valueOf(m1)));
        out.println(row("Subject 2 Marks", String.valueOf(m2)));
        out.println(row("Subject 3 Marks", String.valueOf(m3)));
        out.println(row("Total", String.valueOf(total) + " / 300"));
        out.println(row("Average", String.format("%.2f", average)));
        out.println(row("Highest Mark", String.valueOf(highest)));
        out.println("<div class='result-row'><span class='label'>Result</span>"
                + "<span class='value'><span class='status-pill "
                + (pass ? "status-pass'>PASS" : "status-fail'>FAIL")
                + "</span></span></div>");
        out.println("</div>");
        out.println("<a class='back-link' href='index.html'>&larr; Submit another student</a>");
        out.println("</div></main>");
        out.println("<footer class='app-footer'><span class='ornament-diamond small'>&#10022;</span>"
                + "Servlet architecture &middot; doPost() &middot; Request validation</footer>");
        out.println("</div></body></html>");
    }

    private String row(String label, String value) {
        return "<div class='result-row'><span class='label'>" + label
                + "</span><span class='value'>" + value + "</span></div>";
    }

    /** Minimal HTML-escaping for values echoed back from user input. */
    private String escape(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                 .replace("\"", "&quot;");
    }
}
