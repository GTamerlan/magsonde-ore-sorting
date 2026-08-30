"""Render the independent MAGSONDE student proposal. No experimental data are generated."""
from pathlib import Path
import json
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "content/experiment-proposal.json").read_text())
OUT = ROOT / "output/pdf/magsonde-experiment-proposal.pdf"
OUT.parent.mkdir(parents=True, exist_ok=True)
FONT = Path("/Users/tamerlan/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/libreoffice-headless/libreoffice/LibreOfficeDev.app/Contents/Resources/fonts/truetype")
for name, filename in [("Body", "DejaVuSans.ttf"), ("BodyBold", "DejaVuSans-Bold.ttf"), ("BodyItalic", "DejaVuSans-Oblique.ttf"), ("Mono", "DejaVuSansMono.ttf")]:
    pdfmetrics.registerFont(TTFont(name, str(FONT / filename)))
pdfmetrics.registerFontFamily("Body", normal="Body", bold="BodyBold", italic="BodyItalic", boldItalic="BodyBold")

INK = colors.HexColor("#14282E")
MUTED = colors.HexColor("#586B72")
TEAL = colors.HexColor("#087E8B")
PALE = colors.HexColor("#EAF4F3")
LINE = colors.HexColor("#CEDAD9")
GOLD = colors.HexColor("#94600B")
WARM = colors.HexColor("#FFF4DD")
WIDTH = 504

STYLES = {
    "body": ParagraphStyle("body", fontName="Body", fontSize=9, leading=12.5, textColor=INK, spaceAfter=6),
    "small": ParagraphStyle("small", fontName="Body", fontSize=7.7, leading=10.6, textColor=MUTED, spaceAfter=5),
    "h1": ParagraphStyle("h1", fontName="BodyBold", fontSize=24, leading=27, textColor=INK, spaceAfter=13),
    "h2": ParagraphStyle("h2", fontName="BodyBold", fontSize=11.7, leading=14.5, textColor=TEAL, spaceBefore=6, spaceAfter=4, keepWithNext=True),
    "eyebrow": ParagraphStyle("eyebrow", fontName="Mono", fontSize=8, leading=12, textColor=TEAL, spaceAfter=10),
    "cover": ParagraphStyle("cover", fontName="BodyBold", fontSize=38, leading=41, textColor=INK, spaceAfter=20),
    "lead": ParagraphStyle("lead", fontName="Body", fontSize=14, leading=20, textColor=MUTED, spaceAfter=18),
    "cell": ParagraphStyle("cell", fontName="Body", fontSize=8, leading=10.7, textColor=INK),
    "th": ParagraphStyle("th", fontName="BodyBold", fontSize=7.5, leading=10.5, textColor=colors.white),
    "formula": ParagraphStyle("formula", fontName="Mono", fontSize=10, leading=16, textColor=INK, spaceAfter=9),
}

story = []

def para(text, style="body"):
    return Paragraph(text, STYLES[style])

def p(text, style="body"):
    story.append(para(text, style))

def h(text):
    p(text, "h2")

def bullet(text):
    story.append(Paragraph("<b>•</b>  " + text, STYLES["body"]))

def callout(title, text, warm=False):
    cell = [para(title, "h2"), para(text)]
    t = Table([[cell]], colWidths=[WIDTH])
    t.setStyle(TableStyle([("BACKGROUND", (0,0),(-1,-1), WARM if warm else PALE), ("BOX",(0,0),(-1,-1),.5,LINE), ("LEFTPADDING",(0,0),(-1,-1),14), ("RIGHTPADDING",(0,0),(-1,-1),14), ("TOPPADDING",(0,0),(-1,-1),2), ("BOTTOMPADDING",(0,0),(-1,-1),9)]))
    story.extend([t, Spacer(1,10)])

def table(headers, rows, widths):
    cells = [[para(escape(str(v)), "th") for v in headers]]
    cells.extend([[para(str(v), "cell") for v in row] for row in rows])
    t = Table(cells, colWidths=widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND",(0,0),(-1,0),INK), ("VALIGN",(0,0),(-1,-1),"TOP"),
        ("LEFTPADDING",(0,0),(-1,-1),9), ("RIGHTPADDING",(0,0),(-1,-1),9),
        ("TOPPADDING",(0,0),(-1,-1),5), ("BOTTOMPADDING",(0,0),(-1,-1),5),
        ("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white, colors.HexColor("#F3F7F6")]),
        ("LINEBELOW",(0,0),(-1,0),.7,TEAL), ("LINEBELOW",(0,1),(-1,-1),.35,LINE),
    ]))
    story.extend([t, Spacer(1,9)])

def page(kicker, title):
    if story:
        story.append(PageBreak())
    p(kicker.upper(), "eyebrow")
    p(title, "h1")

def header_footer(canvas, doc):
    canvas.saveState()
    w, ht = doc.pagesize
    canvas.setStrokeColor(TEAL)
    canvas.setLineWidth(2)
    canvas.line(54, ht-38, w-54, ht-38)
    canvas.setFont("BodyBold", 7)
    canvas.setFillColor(INK)
    canvas.drawString(54, ht-29, "MAGSONDE / EXPERIMENT PROPOSAL")
    canvas.setFont("Body", 7)
    canvas.setFillColor(MUTED)
    canvas.drawRightString(w-54, ht-29, "PUBLIC PLANNING EDITION / v1.0")
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(.5)
    canvas.line(54, 42, w-54, 42)
    canvas.setFont("Body", 7)
    canvas.drawString(54, 28, "29 AUG 2026  |  PROPOSED WORK, NO EXPERIMENTAL RESULTS")
    canvas.drawRightString(w-54, 28, f"{doc.page:02d}")
    canvas.restoreState()

# 1: executive paper cover.
p("INDEPENDENT STUDENT RESEARCH PROPOSAL", "eyebrow")
story.append(Spacer(1,22))
p("FIRST DATA.<br/>SMALL BUDGET.", "cover")
p("MAGSONDE: a cost-gated first experiment", "lead")
p("A six-week plan for a prospective Yale first-year team, followed by the evidence needed to justify an ore-sorting company.")
table(["INITIAL PARTS PLAN", "TEAM / TIME", "WHAT IS BEING TESTED"], [["$278.37 planned<br/><b>$300 hard cap</b>", "2-4 students<br/>6 weeks, with a mentor", "Controlled Lorentz-driven mechanical response in copper"]], [158,155,191])
h("Abstract")
p("MAGSONDE proposes using magnetically induced currents and acoustic responses to help sort conductive-sulfide-bearing rocks. The component physics is established in other settings, but the supplied concept study reports no MAGSONDE ore-sorting result. This proposal therefore separates a cheap learning experiment from decisive technical validation. The initial project directly drives a copper conductor in a guarded magnetic field, records a phase-sensitive mechanical response, and challenges it with electrical and mechanical controls. A parts budget of approximately $280 is feasible only with approved shared instruments and staff support. It is not a complete instrument purchase price.")
p("Success would justify seeking a supervised induction experiment; it would not establish buried-mineral detection, gold assay, useful ore classification, conveyor throughput, or customer savings. Company-building proceeds through independent rock data, baseline comparisons, paid pilots and repeatable customer value, with explicit stop gates at every stage.")
callout("The first decision", "Do not buy a conveyor, gold samples, a high-energy pulser or a patent package. First secure a mentor and instruments. Spend no more than $50 before that access is confirmed.")
p("Prepared for the MAGSONDE project. This is an independent planning document, not a Yale-sponsored, Yale-approved or peer-reviewed study. No experiment has been run for this paper. All thresholds below are proposed engineering choices. Advanced hardware recipes and potentially patent-sensitive implementation details are intentionally outside this public edition.", "small")

# 2: scientific scope.
page("01 / Research question", "What the cheap test can actually tell us")
h("The narrow question")
p("Can a student team reproducibly measure a Lorentz-driven mechanical response, resolve the expected sign/phase reversal when either drive phase or field direction is reversed, and distinguish it from pickup and fixture vibration?")
p("For a straight active conductor segment, the idealized force is <b>F = I L B sin(theta)</b>. This is a teaching-laboratory relationship, not an ore-sorting novelty claim [17]. For example, I = 0.10 A, L = 0.02 m and a <i>measured</i> B = 0.10 T at right angles give 0.0002 N, or 0.2 mN. That calculation predicts force only; it does not predict the receiver voltage or guarantee detectability. Do not substitute a magnet's remanence specification for the actual gap field.")
table(["STAGE", "QUESTION", "CLAIM LIMIT"], [
    ["A / Student demo", "A wired copper span, low-frequency drive and a contact piezo. Can the measurement survive controls?", "Directly injected AC, not DC. Not magnetic induction, ultrasound imaging or rock classification."],
    ["B / Supervised lab", "Can disconnected conductive inclusions produce a repeatable induction-driven acoustic response?", "Controlled synthetic specimens are still not proof on real ore."],
    ["C / Real rocks", "Does the acoustic channel add useful information beyond conventional induction?", "Only mineralogy-specific, independently validated performance can justify a pilot."],
], [102,208,194])
h("Why these are different experiments")
p("MAT-MI literature describes time-varying magnetic excitation inducing currents in a sample within a static field, followed by acoustic reception [2,20]. A low-frequency wired copper span bypasses the hardest steps: inducing adequate current in small disconnected mineral structures, detecting weak acoustic energy through irregular rock, and showing incremental decision value. It is deliberately a training and instrumentation gate.")
h("Hypothesis and alternatives")
p("The working hypothesis is that a phase-sensitive response reverses with either drive polarity or bias polarity and survives refixturing. Competing explanations include direct electromagnetic pickup, magnetic forces on leads, support vibration, sensor mounting changes and thermal drift. Some hardware forces have exactly the same polarity pattern as the desired force. <b>Parity is necessary, not sufficient.</b>")
callout("Do not turn a copper demonstration into a gold claim", "Conductivity is not elemental identity. A successful Stage A says nothing about gold, aluminum, metal grade or whether a rock should be rejected. A negative Stage A result may indicate a poor fixture or receiver; it does not falsify MAGSONDE's ore hypothesis.", warm=True)

# 3: apparatus and safety.
page("02 / Setup and safety", "Borrow the instruments. Guard the experiment.")
p("The budget assumes supervised, approved use of shared equipment in the facility. It does not assume that students may remove instruments from CEID or independently use a research lab. Yale undergraduates are eligible for CEID membership, but orientation, facility rules and project approval still apply [3-5].")
table(["FUNCTION", "REQUIRED BEFORE STARTING"], [
    ["Drive", "A staff-approved low-voltage, current-limited sinusoidal driver. A function generator alone may not safely drive a low-resistance copper span."],
    ["Specimen", "Three independently fabricated copper spans; a small active segment in a guarded magnetic gap. Return leads held outside the gap where practical."],
    ["Receiver", "A piezo contact sensor with an appropriate high-impedance buffer and input protection; a separate fixture-reference measurement."],
    ["Acquisition", "Enough synchronized inputs for receiver, current and fixture reference, plus unchanged generator timing; waveform export, DMM, laptop and shared Hall field probe."],
    ["Mechanics", "Nonmagnetic support, strain relief and mechanically retained magnets. Staff-approved electrical and mechanical layout."],
], [100,404])
callout("Proposed low-energy envelope - not a safety certification", "Request approval for no more than 5 V peak across the device under test and 0.25 A peak through the conductor, with lower limits if staff require them. Start below the approved ceiling. Use current limiting and appropriate protection; verify actual waveforms and heating. The written facility risk assessment, not this paper, authorizes operation.", warm=True)
bullet("De-energize before changing polarity, moving magnets, changing wiring or touching the specimen. Do not increase voltage/current to rescue an undetectable signal.")
bullet("Use retained magnet holders, eye protection and an implant/device safety review. Small neodymium magnets can pinch, shatter or damage sensitive devices [10]. No drilling, grinding or cutting magnets.")
bullet("No mains modification, capacitor-discharge pulser, improvised high-current coil or high-energy switching project. No cutting/grinding real ore, acid digestion, chemical extraction or unknown mineral dust in Stage A.")
bullet("Have staff check grounding and scope connections. Bench scope grounds can short an incorrectly connected circuit. Follow Yale electrical-safety guidance [19].")
p("Setup flow: fixed reference + approved drive → wired copper span in guarded field → protected contact piezo → waveform export. Current and fixture-reference channels are recorded alongside the receiver. This is a functional measurement diagram, not a wiring schematic.", "small")

# 4: reproducible method.
page("03 / Preregistered method", "Four states. One unchanged reference.")
p("A sinusoid is AC: here, '+I' and '-I' mean drive phases separated by 180 degrees relative to the same fixed reference. They do not mean changing the sign of a magnitude-only reading. Keep the sensor orientation, leads, support and reference phase unchanged while reversing the drive or guarded field cartridge.")
table(["CURRENT PHASE", "BIAS DIRECTION", "IDEAL FORCE SIGN"], [["+I", "+B", "+"], ["-I", "+B", "-"], ["+I", "-B", "-"], ["-I", "-B", "+"]], [168,168,168])
p("z_oo = (z_++ - z_-+ - z_+- + z_--)/4", "formula")
p("Here z is the signed complex Fourier coefficient (or signed X/Y lock-in output) at the chosen drive frequency. Preserve sign/phase through this calculation; take magnitude only afterward. A fixed generator reference must remain unchanged. Using signed measured current as a reversing reference can cancel the very sign change being tested. Record current separately and check its magnitude and phase [18].")
for title, text in [
    ("1. Practice separately", "Verify receiver response with a gentle mechanical tap while electrical drive is off. Check clipping and pickup. Choose one frequency in a staff-approved low-frequency band, for example 100-1,000 Hz; freeze it before formal data collection. No post-hoc search for the nicest peak."),
    ("2. Freeze the protocol", "Record the frequency, current amplitude, geometry, sensor preload, record length, settling time, sample rate, exclusions and gates. Example acquisition: one-second records after a fixed settling interval, at least 20 samples per drive cycle, with an integer number of cycles."),
    ("3. Acquire balanced blocks", "For each specimen-day, collect eight four-state blocks at the primary current amplitude. Randomize or counterbalance state order and record it; de-energize for every change. Use a separate three-level current sweep to check scaling within the approved envelope."),
    ("4. Repeat independently", "Use three independent copper specimens and reinstall them on a second day. This yields 192 primary driven traces and 48 four-state estimates, nested within only three physical specimens and six installations. It is not n = 192 independent samples."),
    ("5. Preserve everything", "Store raw receiver/current/reference traces, calibration files, photographs, exclusions and an immutable analysis version. Invalid triggers or clipping may be excluded under the frozen rule; failed controls may not be deleted to manufacture a pass."),
]:
    h(title); p(text)

# 5: controls and decision gates.
page("04 / Controls and gates", "Try to disprove your own signal")
table(["CONTROL", "WHAT IT CHALLENGES"], [
    ["Drive off", "Ambient vibration, receiver self-noise and acquisition artifacts."],
    ["Bias removed", "Field dependence; measure residual field and document geometry changes. Do not assume perfect B = 0."],
    ["Matched dummy electrical load", "Electrical pickup with comparable drive current/loading but no active conductor in the gap."],
    ["Receiver mechanically decoupled", "Pickup that survives loss of the intended mechanical path. Preserve cable routing and loading as closely as possible."],
    ["Fixture/reference sensor and lead rerouting", "Forces on leads or supports that share the same odd-odd symmetry. Compare sensors only with sensitivity/transfer differences accounted for."],
    ["Refixture + second day", "Dependence on one lucky contact, mounting resonance or drift."],
], [151,353])
p("Collect eight matched records per applicable control state in every specimen-day session, using the same record length, gain and fixed phase reference. Define each control RMS as sqrt(mean(|z_control|²)) from individual drive-frequency complex coefficients, without mean subtraction or parity cancellation. Do not invent +B/-B labels for a bias-removed control. Document unavoidable geometry or loading changes.")
h("Proposed educational gates - set before the run")
bullet("Either single reversal gives an approximately 180-degree phase change (planning tolerance ±30 degrees); reversing both restores the response. Evaluate phase only when amplitude is resolvable.")
bullet("The primary odd-odd amplitude is at least five times the largest control RMS defined above, using the same receiver chain. This includes coherent systematic pickup, not just random scatter. Bias-removed and decoupled responses are below 20% of active amplitude.")
bullet("Current-sweep data follow force scaling without clipping or unexplained phase changes. All three specimens reproduce on both days. For each specimen, target 2|A_day2 - A_day1|/(A_day2 + A_day1) at most 20%. Report all six installation means and within-installation variability; two installations do not establish a precise repeatability distribution.")
table(["OUTCOME", "ACTION"], [["Pass for training", "Controls and repeatability meet the frozen criteria. Ask a mentor for a supervised induction study; no ore claim."], ["Apparatus-fail", "A confirmed artifact explains the response. Stop spending and repair the measurement approach."], ["Inconclusive", "Sensitivity or controls cannot resolve the criterion. Report a bound/limitation; do not call it a positive or a falsification of MAGSONDE."]], [125,379])
p("These thresholds are deliberately chosen planning targets, not literature-certified performance, a power calculation or proof of commercial readiness. A small student experiment is best treated as an apparatus audit.", "small")

# 6: transparent budget.
page("05 / Budget", "$278.37 planned. $300 ceiling.")
p("USD price anchors checked 29 August 2026. Prices, availability, tax and shipping can change. Candidate parts are not an approved design or a purchasing instruction; obtain staff sign-off first. Buy only the first necessary subset and reuse facility stock where permitted.")
rows = []
for item in DATA["budget"]:
    basis = item["basis"] + (f" [{item['source']}]" if item.get("source") else "")
    rows.append([escape(item["item"]), f"${item['amount']:.2f}", escape(basis)])
table(["ITEM", "CASH", "BASIS"], rows, [156,62,286])
table(["TOTAL", "SPENDING RULE"], [["<b>$278.37</b> (about $280)", "<b>Hard cap: $300.</b> If access or approved parts cost more, stop and revise the proposal."]], [156,348])
h("Shared instruments are a condition, not a free entitlement")
p("Required: synchronized acquisition, function generator, suitable current-limited driver/supply, DMM, Hall field probe, waveform export, soldering access, laptop and staff time. Availability and project eligibility are unconfirmed. The low cash figure excludes their economic value.")
p("Also excluded: student labor, certified calibration, assays/mineralogy, ore purchase/shipping, industrial sensors, conveyor/ejector, field travel, insurance, incorporation, legal advice and patent filings. No claim is made that a complete MAGSONDE system can be built for $300.", "small")

# 7: execution plan.
page("06 / Six-week execution", "A first-year-sized plan")
p("Suggested team: two to four students working roughly four to six hours each per week, plus scheduled mentor review. This is a planning allowance, not an obligation or a promised completion time. Schedule experiments only within approved facility access.")
for row in DATA["weeks"]:
    h(f"Week {row['week']}: {row['title']}")
    p(escape(row["text"]) + " <b>Deliverable:</b> " + escape(row["deliverable"]) + ".")
h("Roles that keep the result credible")
table(["ROLE", "RESPONSIBILITY"], [["Hardware / safety lead", "Keeps approved limits, setup record and shutdown checklist."], ["Acquisition lead", "Runs state schedule, raw-data exports and controls."], ["Analysis lead", "Freezes features and gates; retains every exclusion and negative result."], ["Customer / project lead", "Tracks costs, access, partner questions and IP review. Roles may be combined."]], [154,350])
callout("Tomorrow's five actions", "1. Ask CEID and a mentor about project eligibility. 2. Confirm instruments in writing. 3. Book orientation. 4. Bring this paper for safety and method review. 5. Start five non-confidential customer conversations. Do not order the full parts list first.")

# 8: the real technical validation.
page("07 / Escalation beyond the demo", "The experiment that could justify a company")
h("Stage B: genuine induction, only in an appropriate lab")
p("Secure a faculty-led laboratory with appropriate excitation, magnetic guarding, protected receivers, synchronized acquisition and approved operating procedures. Start with disconnected conductive positive controls and insulating blanks; then use known inclusions in synthetic blocks with controlled size and depth. Measure ordinary induction on the same specimens. Separate contact-coupled sensing from any future noncontact goal. This public document does not provide a high-energy pulser or magnet-assembly recipe.")
h("Stage C: blinded, independently characterized rocks")
p("The supplied study proposes about 60-80 real rocks, with whole-rock assay and mineralogical challenges, as an early feasibility set [1]. Treat that as exploratory: a 20% holdout from 80 rocks contains only 16 specimens and cannot support narrow performance claims. Use a pilot to estimate variability and plan a larger independent confirmation study with a statistician and the intended mine partner.")
bullet("Agree on one ore domain, particle-size range and process/reject definition before sampling. Include barren host, target sulfides, pyrite, magnetic phases and graphite where relevant; do not train only on easy metal versus empty blocks.")
bullet("Blind assay labels from the signal analyst. Keep all orientations, wet/dry repeats and fragments from the same parent rock in one partition. Hold out geological batches/domains where possible.")
bullet("Compare mass/shape-only, induction-only, acoustic-only and joint models on the same held-out rocks. Use site recovery-versus-rejection curves, uncertainty and incremental economic value, not AUC alone.")
bullet("Repeat refixturing and day tests; retain fixture references, current traces, polarity/null controls and assay provenance. The acoustic channel must add value beyond the cheaper induction baseline.")
callout("The honest later-stage budget", "The original concept study estimates $15,000-$35,000 incremental for a credible contact-coupled real-rock study with suitable university pulser/digitizer/magnet access, or $35,000-$80,000 when more hardware must be bought [1]. These are the source study's unquoted planning estimates, not current supplier bids. Obtain a new scoped quote; do not describe them as included in the $300 demo.", warm=True)
p("The source study's proposed targets include median SNR at least 10 dB, repeat CV at most 15%, held-out AUC at least 0.85 and incremental value beyond induction. They are hypotheses to preregister and refine, not validated thresholds. Require confidence intervals and a fresh confirmation set before investment decisions. Failure to add useful information is a reason to stop or simplify the product.")

# 9: company milestones.
page("08 / Company roadmap", "Make the evidence valuable first")
p("A company becomes valuable when it can repeatedly solve a costly customer problem better than alternatives, with defensible delivery economics. A dramatic demo, an attractive website or a broad patent idea does not establish that. No valuation, financing outcome or commercial success is promised here.")
for row in DATA["milestones"]:
    h(f"{row['stage']} / {row['title']}")
    p("<b>Timing:</b> " + escape(row["window"]) + ". <b>Evidence:</b> " + escape(row["evidence"]) + " <b>Next gate:</b> " + escape(row["next"]))
h("Interview plan: 15-25 conversations, no product pitch required")
p("Speak with metallurgists, plant operators, sorting OEMs/integrators, assay laboratories and procurement staff. Ask about one recent sorting decision: feed size, ore variability, acceptable valuable-metal loss, current sensor limitations, downtime tolerance, test logistics and who approves a pilot. Ask for data or representative samples only through agreed permissions. Customer discovery is a recognized commercialization-risk reduction activity [15].")
callout("A sensible first business model", "If the data justify it, begin as a mineralogy-specific sensing/decision module integrated with an established sorter or a narrowly scoped paid testing service. Avoid designing the entire conveyor, ejector and service network at once. A paid pilot should define acceptance tests, safety responsibility, data rights, liability and what happens if it fails.")
p("Potential defensibility must be earned: reproducible field data, reliable calibration, integration know-how, service capability and appropriately reviewed IP. Do not presume that applying known physics to ore sorting creates a broad patent monopoly. Industry testing typically progresses from controlled testing toward dynamic and full-capacity conditions [16].", "small")

# 10: economics and IP.
page("09 / Commercial discipline", "Customer savings are not company valuation")
p("Use customer-specific measurements and avoid double counting. An illustrative annual model is:")
p("Benefit = avoided processing cost + incremental recovered-metal contribution - lost-metal value - added operating, maintenance and downtime cost. Here, metal contribution excludes the downstream processing costs credited separately as avoided costs; otherwise savings would be counted twice.")
table(["ILLUSTRATIVE INPUT - NOT A MARKET FORECAST", "VALUE"], [["Annual feed / early rejection", "1,000,000 t / 20%"], ["Avoidable downstream cost per rejected tonne", "$6/t"], ["Gross avoided cost", "$1,200,000/year"], ["Recoverable-metal contribution before sorting", "$40,000,000/year"], ["Added annual operating/maintenance/downtime allowance", "$100,000/year"]], [362,142])
table(["LOSS OF RECOVERABLE-METAL CONTRIBUTION", "NET ANNUAL BENEFIT"], [["0.5% = $200,000", "$900,000"], ["1.0% = $400,000", "$700,000"], ["3.0% = $1,200,000", "-$100,000"]], [310,194])
p("In the middle case, a hypothetical $500,000 installed project cost would have simple payback of about 0.71 years before financing, taxes and other omitted effects. Neither price nor performance is a forecast. A mine-specific mass/metal balance, changing recoveries and a qualified economic review are required. The example shows why small metal losses can overwhelm apparent waste-rejection savings.", "small")
h("Protect options before publishing further")
p("This public paper describes established teaching physics and high-level validation gates, but public disclosure can still affect rights. The existing MAGSONDE site is already public. Record what was posted and when; ask Yale Ventures or qualified patent counsel to assess prior and proposed disclosures before releasing new enabling technical detail. Do not assume removing a webpage reverses a disclosure [14].")
p("Yale's student patent policy has specific ownership exceptions, including sponsored work, certain employment/contracts and significant university resources. Common student shops and innovation centers are distinguished from significant-resource use, but the actual facts require review [13]. Agree on contributor records, future company ownership, data rights and any laboratory license obligations before external commitments. This paper is not legal, investment or fundraising advice.")
h("Yale support: ask, do not assume")
p("Tsai CITY lists a Student Exploration Fund up to $500 per academic year and a Milestone Fund up to $2,000 per academic year. As checked, both program pages say applications begin 2 October 2026 and exclude research costs. Ask whether prototype/customer-discovery expenses qualify; seek faculty/department support for laboratory research. Grants, facility access and endorsement are not guaranteed [11,12].")

# 11: data contract + references 1-10.
page("10 / Reproducibility pack", "What to hand your mentor")
p("A useful result package contains the frozen protocol, safety approval, bill of materials with actual receipts, raw traces, calibration, all controls, analysis version, exclusions, uncertainty and a one-page decision. An honest null result is a valid deliverable.")
table(["RUN-SHEET FIELD", "RECORD"], [["Identity", "specimen_id, parent_id, installation_id, date, operator, state order"], ["Drive and field", "frequency_hz, current_peak_a, voltage_peak_v, I sign, B sign, measured field if available"], ["Mechanical state", "mounting photo, sensor ID/orientation, fixture ID, lead routing, temperature observation"], ["Acquisition", "sample_rate, record_length, fixed reference ID, raw file paths, clipping/trigger flags"], ["Analysis", "signed X/Y or complex z, z_oo, matched-control RMS, exclusion reason, code version"], ["Decision", "pass-for-training / apparatus-fail / inconclusive; explicit untested claims"]], [137,367])
h("Before you press Run")
bullet("All people and facilities are approved; instruments are available; limits and shutdown procedure are understood.")
bullet("One primary frequency/feature and gates are frozen; every state and control has a place in the run sheet.")
bullet("Public-disclosure and ownership questions are recorded; no unapproved high-energy or ore-processing work is included.")
h("References / scientific and institutional basis")
p("Links below were checked or reviewed on 29 August 2026. Vendor prices and program rules should be rechecked before action. The source invention study is a proposal, not independent empirical evidence.", "small")
for src in DATA["sources"][:5]:
    p(f"<b>[{src['id']}] {escape(src['title'])}.</b> {escape(src['note'])}<br/><link href='{escape(src['url'])}' color='#087E8B'>{escape(src['url'])}</link>", "small")

# 12: remaining references.
page("11 / References", "Sources and price anchors")
for src in DATA["sources"][5:]:
    p(f"<b>[{src['id']}] {escape(src['title'])}.</b> {escape(src['note'])}<br/><link href='{escape(src['url'])}' color='#087E8B'>{escape(src['url'])}</link>", "small")
story.append(Spacer(1,6))
callout("The investment thesis remains conditional", "A cheap, well-controlled first experiment earns the right to ask the next question. Only independent ore evidence and repeatable customer economics can earn the right to build the company.")

doc = SimpleDocTemplate(str(OUT), pagesize=(612,792), rightMargin=54, leftMargin=54, topMargin=58, bottomMargin=52, title=DATA["title"], author="MAGSONDE project - independent planning edition", subject=DATA["subtitle"])
doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)
print(OUT)
