from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
from reportlab.lib import colors

OUT = Path("public/interview-resources")
OUT.mkdir(parents=True, exist_ok=True)
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="GuideTitle", parent=styles["Title"], fontSize=22, leading=27, textColor=colors.HexColor("#17324d"), spaceAfter=14))
styles.add(ParagraphStyle(name="GuideH", parent=styles["Heading2"], fontSize=14, leading=18, textColor=colors.HexColor("#0f766e"), spaceBefore=12, spaceAfter=6))
styles.add(ParagraphStyle(name="GuideBody", parent=styles["BodyText"], fontSize=9.5, leading=14, spaceAfter=6))

GUIDES = {
    "ResolveNow_Frontend_Backend_Interview_Guide.pdf": ("ResolveNow Frontend and Backend Interview Guide", [
        ("Project story", ["Problem: citizens need a traceable way to submit complaints and organizations need accountable resolution workflows. Decision: separate citizen, organization, and administrator experiences behind shared design primitives and server authorization. Implementation: feature-based React UI, protected routes, validated forms, API services, maps, Socket.IO updates, Express services, PostgreSQL, Redis, and audit history. Trade-off: more boundaries and state coordination in exchange for clearer ownership and safer changes. Result: a workflow that is explainable from submission through resolution." , "Prepare your exact contribution separately; never claim a feature unless you can point to its source or demo."]),
        ("Frontend questions", ["Explain the complaint journey, role-specific layouts, feature folders, reusable components, protected routing, loading/empty/error states, Redux boundaries, request-loop prevention, form validation, upload progress, map failure handling, socket cleanup, modal focus, reduced motion, responsive layout, and Playwright selectors.", "Strong answer pattern: identify the state machine first, then explain which state belongs in component state, shared context/Redux, URL state, or server cache. Mention cleanup for effects, listeners, sockets, timers, and aborted requests."]),
        ("Backend questions", ["Explain route -> controller -> service -> repository/ORM separation, Zod validation, consistent error envelopes, pagination/filtering, API versioning, JWT access plus rotating refresh tokens, RBAC, object-level authorization, controlled complaint transitions, actor/status history, transactions, row locking, indexes, Redis TTL/invalidation, idempotent notifications, upload validation, Helmet/CORS/rate limits, health/readiness, metrics, request IDs, and restore drills.", "For authorization say: authentication identifies the caller; authorization checks role, ownership, and organization scope on the server for every object read or mutation." ]),
        ("Practice prompts", ["Implement a complaint transition validator, an ownership middleware, a paginated complaints endpoint, a Redis cache wrapper with invalidation, an idempotent notification worker, an upload MIME/size validator, and a Playwright protected-route test."]),
    ]),
    "CodeNLearn_Project_Interview_Guide.pdf": ("CodeNLearn Project Interview Guide", [
        ("Product and architecture", ["Code N Learn is a frontend-first, local-first learning platform for courses, browser coding practice, interview preparation, Study Space, and optional backend accounts/cloud sync. React 18, JavaScript/JSX, Vite, Tailwind, React Router, structured content modules, versioned local storage, Web Workers, Express, Prisma, PostgreSQL, and CI are deliberate boundaries.", "Answer project questions with Problem -> Decision -> Implementation -> Trade-off -> Result. Use actual files, tests, ADRs, and migration names as evidence."]),
        ("Learning and persistence", ["Courses contain modules and lessons in validated data modules. Local progress, notes, bookmarks, review schedules, and mock history use a versioned storage adapter with safe import/export. Optional backend snapshots are authenticated, schema-validated, revision-checked, and ownership-scoped."]),
        ("Coding practice", ["CodeMirror edits code; JavaScript, Python, and TypeScript use isolated browser workers with visible tests, output caps, cancellation, and hard timeouts. Browser workers protect responsiveness but are inspectable and are not secure grading. Server execution uses authenticated execution jobs and a separate fail-closed worker boundary; current jobs report SANDBOX_NOT_CONFIGURED until a verified sandbox runtime exists."]),
        ("Backend evidence", ["Courses/enrollments, assessments, learning summaries, instructor ownership, immutable course versions, execution jobs, auth, refresh tokens, audit logs, rate limits, health/readiness, migrations 0010-0014, and PostgreSQL integration tests are implemented. Cite the relevant route/service/test rather than giving a generic answer."]),
        ("Hard questions", ["What fails first at scale? Browser runtime downloads, worker capacity, database connection pools, queue age, and unbounded output are risks. How would you improve it? Add a verified sandbox, queue quotas, Redis-backed shared limits, observability dashboards, restore drills, and a dedicated Prisma upgrade batch. What is intentionally not claimed? Production deployment and secure server grading until externally verified."]),
    ]),
    "AceUltimateTools_Interview_Guide.pdf": ("AceUltimateTools Interview Guide", [
        ("Product story", ["Explain the user problem, supported file types, and why processing files in the browser improves privacy by avoiding upload of sensitive documents. Be explicit about limitations: browser memory, large-file latency, unsupported formats, and features that require a server."]),
        ("Core topics", ["PDF-Lib for PDF creation/manipulation, JSZip for archive creation/extraction, Mammoth for DOCX-to-HTML/text conversion, client-side state boundaries, offline behavior, corrupted download protection, object URL cleanup, large-file chunking or streaming, worker offloading, and memory-pressure UX."]),
        ("Security and testing", ["Validate file size, extension, MIME/signature, archive paths, and output integrity. Never render unsanitized converted HTML. Test conversions with representative fixtures, malformed files, cancellation, download integrity, and browser memory limits. Explain what must move server-side for shared storage, OCR, collaboration, or trusted processing."]),
    ]),
    "UltimumAI_Electron_Interview_Guide.pdf": ("UltimumAI Electron Interview Guide", [
        ("Process model", ["The renderer owns UI only; the main process owns privileged filesystem, SQLite, window, and provider-session operations. Typed IPC exposes narrow commands, validates payloads, checks authorization, and returns safe results. Remote provider pages are untrusted content and must not receive Node integration or unrestricted IPC."]),
        ("Data and security", ["SQLite access belongs behind a repository and migrations. Backup/restore requires atomic replacement, schema validation, corruption detection, and recovery reporting. Isolate provider sessions, disable executable plugins, use context isolation and a preload bridge, restrict navigation, and protect local files with least privilege."]),
        ("Testing and packaging", ["Test IPC authorization, renderer/main failure paths, migrations, backup restore, provider isolation, offline behavior, and Windows packaging. Discuss auto-update signing, crash diagnostics without secrets, and the trade-off between desktop capabilities and a larger security boundary."]),
    ]),
    "Internship_Behavioral_and_Interview_Playbook.pdf": ("Internship, Behavioral, and Interview Playbook", [
        ("Personal contribution", ["Prepare three precise stories: what you personally built, what changed because of your work, and how you verified it. Separate your work from team or inherited code. Name one file, one test, and one measurable result for each story."]),
        ("STAR stories", ["Prepare stories for a difficult bug, disagreement, deadline, redesign, failed first implementation, security discovery, performance fix, learning a new technology, changing requirements, and a feature you would rebuild. Use Situation -> Task -> Action -> Result -> Learning. Keep each story under two minutes, then offer technical detail."]),
        ("Technical discussion", ["For every project answer: Problem -> Decision -> Implementation -> Trade-off -> Result. If asked about an unimplemented feature, say what exists, what is missing, and the safe next step. Never convert a design document into a claim of production behavior."]),
        ("Questions to ask", ["Ask about architecture boundaries, API documentation/testing, authorization, deployment and migration practice, monitoring/logging, code review, first-three-month success, current technical problems, ownership of decisions, and feature work versus technical debt."]),
    ]),
    "Job_Readiness_System_Design_and_Live_Demo_Guide.pdf": ("Job Readiness, System Design, and Live Demo Guide", [
        ("What hiring managers still evaluate", ["Technical fundamentals, code ownership, debugging method, communication, product understanding, trade-off judgment, testing discipline, security awareness, collaboration, and the ability to finish and explain a feature. A large project does not compensate for vague or exaggerated answers."]),
        ("System design checklist", ["Define users and top flows; write functional and non-functional requirements; sketch clients, API, services, database, cache, queue, workers, and observability; identify trust boundaries; choose indexes and transaction boundaries; estimate traffic and storage; explain failure modes, retries, idempotency, consistency, and a staged deployment plan."]),
        ("CodeNLearn live demo", ["Demo the local-first course flow, a browser coding challenge with timeout/cancel, interview materials, Study Space export/import, connected API authentication, an instructor course workflow, an assessment attempt, learning summary, and an execution job that visibly fails closed. Keep a recorded fallback and a clean disposable database. Do not demo unverified production claims."]),
        ("Evidence pack", ["Prepare a one-page architecture diagram, 90-second project pitch, five STAR stories, three bug write-ups, a test pyramid summary, a security threat model summary, a deployment runbook, and links to the most important files. For each feature record: implemented, tested, deployed, or planned."]),
        ("Missing preparation to finish", ["Practice data structures and algorithms: arrays/strings, hash maps, stacks/queues, trees, graphs, sorting/search, recursion, complexity, and SQL exercises. Practice a 30-minute debugging session and a 45-minute system design session. Rehearse explaining code without reading from slides. Prepare salary, availability, location, and questions for the interviewer."]),
        ("Pass/fail honesty test", ["If asked whether the backend is production-deployed, say no. If asked whether browser workers are secure grading, say no. If asked whether the worker executes code, explain the fail-closed state. Then describe the concrete next design and verification steps."]),
    ]),
}

def footer(canvas, doc):
    canvas.saveState(); canvas.setFont("Helvetica", 8); canvas.setFillColor(colors.grey)
    canvas.drawString(18 * mm, 12 * mm, "Code N Learn - original interview preparation guide")
    canvas.drawRightString(192 * mm, 12 * mm, f"Page {doc.page}"); canvas.restoreState()

for filename, (title, sections) in GUIDES.items():
    doc = SimpleDocTemplate(str(OUT / filename), pagesize=A4, rightMargin=18*mm, leftMargin=18*mm, topMargin=18*mm, bottomMargin=20*mm, title=title, author="Code N Learn")
    story = [Paragraph(title, styles["GuideTitle"]), Paragraph("Original project-focused material generated for interview preparation. Verify every project claim against the actual repository or project evidence.", styles["GuideBody"]), Spacer(1, 4)]
    for heading, bullets in sections:
        story.append(Paragraph(heading, styles["GuideH"]))
        for bullet in bullets:
            story.append(Paragraph("• " + bullet, styles["GuideBody"]))
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
