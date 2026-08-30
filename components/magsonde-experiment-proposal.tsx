import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, Download, FlaskConical, ShieldCheck, X } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import proposal from '@/content/experiment-proposal.json';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const paperUrl = `${basePath}/magsonde-experiment-proposal.pdf`;

function Source({ id }: { id: number }) {
  const source = proposal.sources.find((item) => item.id === id);
  return source ? <a className="ep-source" href={source.url} target="_blank" rel="noreferrer" aria-label={`Source ${id}: ${source.title}`}>[{id}]</a> : null;
}

function SectionHeading({ number, label, title, intro }: { number: string; label: string; title: string; intro?: string }) {
  return <header className="ep-section-heading"><span>{number} / {label}</span><h2>{title}</h2>{intro ? <p>{intro}</p> : null}</header>;
}

export function MagsondeExperimentProposal() {
  return (
    <main className="ep-shell" id="proposal-top">
      <a className="ep-skip" href="#experiment">Skip to the experiment</a>
      <header className="ep-topbar">
        <a className="ep-brand" href={`${basePath}/`}><span aria-hidden="true">M</span> MAGSONDE</a>
        <nav aria-label="MAGSONDE pages">
          <a href={`${basePath}/`}>Full story</a>
          <a href={`${basePath}/presentation/`}>Presentation</a>
          <a href={`${basePath}/experiment-proposal/`} aria-current="page">Experiment Proposal</a>
        </nav>
        <a className="ep-top-download" href={paperUrl} download><Download size={15} /> PAPER</a>
      </header>

      <section className="ep-hero">
        <div className="ep-hero-copy">
          <div className="ep-kicker"><span className="ep-status-dot" /> PROPOSED WORK / NO RESULTS YET</div>
          <h1>FIRST DATA.<br /><em>SMALL BUDGET.</em></h1>
          <p>A practical first experiment for a Yale first-year team. Learn to trust a signal, then earn the next step toward a real ore-sorting company.</p>
          <div className="ep-actions">
            <a className="ep-primary" href={paperUrl} download><Download size={17} /> Download the 12-page paper</a>
            <a className="ep-text-link" href="#experiment">See the experiment <ArrowDown size={15} /></a>
          </div>
          <small>Independent proposal. Not Yale-sponsored or approved. Mentor and facility approval required.</small>
        </div>
        <aside className="ep-decision-card" aria-label="Initial project at a glance">
          <div className="ep-card-label"><FlaskConical size={17} /> THE FIRST GATE</div>
          <div className="ep-cost"><span>ABOUT</span><strong>$280</strong><span>INCREMENTAL PARTS</span></div>
          <div className="ep-card-facts"><span><b>$300</b> hard cap</span><span><b>6 weeks</b> proposed plan</span><span><b>2–4</b> students + mentor</span></div>
          <p>Only if you can use approved shared instruments. This is a controlled copper experiment—not a $300 ore sorter.</p>
          <a href="#budget">See every dollar <ArrowRight size={15} /></a>
        </aside>
      </section>

      <nav className="ep-section-nav" aria-label="Proposal sections">
        <a href="#experiment">01 / Experiment</a><a href="#protocol">02 / Method</a><a href="#budget">03 / Budget</a><a href="#schedule">04 / Six weeks</a><a href="#company">05 / Company</a><a href="#yale">06 / Yale & IP</a>
      </nav>

      <section className="ep-section" id="experiment">
        <SectionHeading number="01" label="THE RIGHT FIRST QUESTION" title="Can we measure a real effect—and rule out a fake one?" intro="Pass a small, controlled measurement test before spending on the difficult ore-sensing problem." />
        <div className="ep-scope-grid">
          <article className="ep-scope-card ep-positive"><span><Check size={18} /> THIS EXPERIMENT</span><h3>A wired copper span.<br />A guarded magnet.<br />A measured vibration.</h3><p>Drive a small current through copper, detect the mechanical response, and reverse current and magnetic-field directions. Check whether the signal follows the expected force and survives the controls. <Source id={17} /></p></article>
          <article className="ep-scope-card"><span><X size={18} /> NOT PROVEN BY THIS</span><h3>Gold detection.<br />Buried sulfides.<br />Ore-sorting performance.</h3><p>The cheap demo uses directly injected AC—not DC or magnetic induction. Actual MAGSONDE needs induced currents inside disconnected mineral structures and useful acoustic information beyond an ordinary induction sensor. <Source id={2} /><Source id={20} /></p></article>
        </div>
        <div className="ep-test-flow" aria-label="Functional measurement flow">
          <div><b>01</b><strong>Fixed reference</strong><span>Approved low-voltage drive</span></div><ArrowRight aria-hidden="true" />
          <div><b>02</b><strong>Copper + field</strong><span>Guarded, repeatable fixture</span></div><ArrowRight aria-hidden="true" />
          <div><b>03</b><strong>Contact sensor</strong><span>Protected piezo receiver</span></div><ArrowRight aria-hidden="true" />
          <div><b>04</b><strong>Raw data + controls</strong><span>Borrowed scope and analysis</span></div>
        </div>
        <aside className="ep-caution"><ShieldCheck size={23} /><div><strong>Low cost does not mean unsupervised.</strong><p>Ask staff to approve the entire setup. Proposed ceilings are 5 V peak and 0.25 A peak, not a safety certification. No high-energy pulser, mains modification, magnet machining or ore dust. Stop if the approved setup cannot resolve the signal. <Source id={10} /><Source id={19} /></p></div></aside>
      </section>

      <section className="ep-section ep-section-shaded" id="protocol">
        <SectionHeading number="02" label="THE CONTROLLED TEST" title="Four states. One unchanged reference." intro="A signal changing sign is useful evidence. It is not enough on its own: wires and fixtures can imitate it." />
        <div className="ep-protocol-grid">
          <div className="ep-parity-panel">
            <div className="ep-parity-head"><span>CURRENT / FIELD</span><span>EXPECTED FORCE</span></div>
            {[['+I', '+B', '+'], ['−I', '+B', '−'], ['+I', '−B', '−'], ['−I', '−B', '+']].map(([current, field, sign], index) => <div className="ep-parity-row" key={index}><span>{current} <i>/</i> {field}</span><strong className={sign === '+' ? 'positive' : 'negative'}>{sign}</strong></div>)}
            <p>Keep signed phase information until after the four-state calculation. Reversing the current must not also reverse your measurement reference. <Source id={18} /></p>
          </div>
          <ol className="ep-method-list">
            <li><b>Calibrate, then freeze.</b><span>Choose the frequency and analysis during a separate practice run. Record geometry, current, timing, exclusions and thresholds before collecting formal data.</span></li>
            <li><b>Measure all four states.</b><span>Three copper specimens, two installation days and eight four-state blocks per session. That is 192 traces—not 192 independent samples.</span></li>
            <li><b>Challenge the result.</b><span>Drive off, field removed, matched electrical dummy, mechanically decoupled receiver, fixture reference and altered lead routing.</span></li>
            <li><b>Keep the negative results.</b><span>Check phase, current scaling and refixture repeatability. Pass-for-training, apparatus-fail and inconclusive are all legitimate outcomes.</span></li>
          </ol>
        </div>
        <div className="ep-gates">
          <article><span>PHASE</span><strong>180° ± 30°</strong><p>Planning tolerance for either single reversal, only when the response is resolvable.</p></article>
          <article><span>CONTROL SEPARATION</span><strong>5×</strong><p>Over the largest RMS individual control coefficient, before mean subtraction or parity cancellation. Proposed, not certified.</p></article>
          <article><span>REPEATABILITY</span><strong>3 specimens / 2 days</strong><p>Repeat after complete reinstallation. The paper defines controls and limitations.</p></article>
        </div>
        <p className="ep-fineprint">A failed cheap apparatus does not falsify MAGSONDE. A successful one does not validate ore sorting. These are educational engineering gates, not statistical-power or investment claims.</p>
      </section>

      <section className="ep-section" id="budget">
        <SectionHeading number="03" label="TRANSPARENT CASH PLAN" title="$278.37 planned. $300 ceiling." intro="Buy access to learning, not a miniature industrial sorter. Confirm the shared instruments before placing an order." />
        <div className="ep-budget-layout">
          <div className="ep-budget-table">
            <Table>
              <TableHeader><TableRow><TableHead>Item</TableHead><TableHead>USD</TableHead></TableRow></TableHeader>
              <TableBody>{proposal.budget.map((item) => <TableRow key={item.item}><TableCell><strong>{item.item}</strong><small>{item.basis} {typeof item.source === 'number' ? <Source id={item.source} /> : null}</small></TableCell><TableCell>${item.amount.toFixed(2)}</TableCell></TableRow>)}</TableBody>
            </Table>
            <div className="ep-budget-total"><span>PLANNED TOTAL</span><strong>${proposal.budgetTotal.toFixed(2)}</strong></div>
          </div>
          <aside className="ep-borrow-card"><span>SHARED / NOT INCLUDED IN CASH TOTAL</span><h3>Borrow these first.</h3><ul>{proposal.borrowed.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul><p>Availability is unconfirmed. “Shared” means approved facility use, not permission to take equipment away.</p><p>No assays, ore shipping, labor, conveyor, field pilot, legal fees or patent costs are included. Prices checked {proposal.date}; allowances are not supplier quotes.</p><a className="ep-text-link" href="https://ceid.yale.edu/membership" target="_blank" rel="noreferrer">Start with CEID <ArrowUpRight size={15} /></a></aside>
        </div>
      </section>

      <section className="ep-section ep-section-shaded" id="schedule">
        <SectionHeading number="04" label="A FIRST-YEAR-SIZED PLAN" title="Six weeks. Six concrete deliverables." intro="Suggested commitment: 2–4 students, roughly 4–6 hours each per week, with mentor review and approved facility access." />
        <div className="ep-week-grid">{proposal.weeks.map((week) => <article key={week.week}><span>WEEK {week.week}</span><h3>{week.title}</h3><p>{week.text}</p><div><Check size={15} /><strong>{week.deliverable}</strong></div></article>)}</div>
        <div className="ep-download-strip"><BookOpen size={26} /><div><strong>Bring the paper to your mentor.</strong><span>Full protocol, decision gates, safety scope, costs and references.</span></div><a className="ep-primary" href={paperUrl} download>Download PDF <Download size={16} /></a><a className="ep-text-link" href={`${basePath}/magsonde-experiment-run-sheet.csv`} download>Blank run sheet <Download size={15} /></a></div>
      </section>

      <section className="ep-section" id="company">
        <SectionHeading number="05" label="FROM EXPERIMENT TO COMPANY" title="Make the evidence valuable first." intro="There is no honest shortcut to a large valuation. Build a sequence of results that makes customers—and eventually investors—willing to commit." />
        <div className="ep-milestones">{proposal.milestones.map((milestone) => <article key={milestone.stage}><div className="ep-milestone-index">{milestone.stage}</div><div><span>{milestone.window}</span><h3>{milestone.title}</h3><p>{milestone.evidence}</p><strong>NEXT GATE <ArrowRight size={13} /> {milestone.next}</strong></div></article>)}</div>
        <div className="ep-commercial-grid">
          <article><span>THE REAL TECHNICAL GATE</span><h3>Beat induction on real rocks.</h3><p>After a supervised induction study, use assayed rocks and blinded comparisons. Keep every repeat and fragment of one parent rock in the same data partition. Judge recovery, rejection and uncertainty—not just a headline accuracy number.</p><p>The original study’s <b>$15k–$35k</b> incremental lab estimate assumes suitable shared equipment. It is a later, separately funded study, not part of the $300 demo. Get a new quote. <Source id={1} /></p></article>
          <article><span>THE BUSINESS GATE</span><h3>Prove savings after metal loss.</h3><p>Annual customer benefit = avoided processing cost + added recovered-metal contribution − lost-metal value − added operating, maintenance and downtime cost. Do not double count downstream processing savings.</p><p>A useful first product may be a narrow sensing module or paid testing service integrated with an established sorter. Earn a paid pilot, a second customer and a credible service plan before scaling. <Source id={15} /><Source id={16} /></p></article>
        </div>
        <aside className="ep-caution"><FlaskConical size={23} /><div><strong>Do not finance the conveyor before the signal.</strong><p>About 80 exploratory rocks are not a power guarantee: a 20% holdout leaves only 16. Use that pilot to design a larger independent confirmation study. If the acoustic channel adds no useful value, stop or simplify.</p></div></aside>
      </section>

      <section className="ep-section ep-section-shaded" id="yale">
        <SectionHeading number="06" label="ACCESS, FUNDING & IP" title="Use Yale’s resources carefully." intro="Ask for specific access and advice. Membership, funding, ownership and institutional endorsement are not automatic." />
        <div className="ep-resource-grid">
          <article><span>BUILD</span><h3>CEID + a mentor</h3><p>Undergraduates can become members. Complete orientation, confirm instrument availability and have staff review the complete setup and externally purchased components.</p><a href="https://ceid.yale.edu/membership" target="_blank" rel="noreferrer">Membership & orientation <ArrowUpRight size={15} /></a></article>
          <article><span>FUND</span><h3>Ask Tsai CITY</h3><p>Exploration: up to $500 per academic year. Milestone: up to $2,000 per academic year. Current pages say applications begin October 2, 2026 and exclude research costs. Ask whether prototype or customer-discovery expenses qualify.</p><a href="https://city.yale.edu/funding/student-exploration-fund" target="_blank" rel="noreferrer">Check current eligibility <ArrowUpRight size={15} /></a></article>
          <article><span>PROTECT OPTIONS</span><h3>Talk to Yale Ventures</h3><p>Record what is already public and when it was disclosed. Ask about ownership, funding obligations and patent strategy before posting new enabling details. A public website can affect patent rights.</p><a href="https://ventures.yale.edu/yale-technologies/frequently-asked-questions" target="_blank" rel="noreferrer">Disclosure & IP guidance <ArrowUpRight size={15} /></a></article>
        </div>
        <div className="ep-next-actions"><span>START TOMORROW</span><h3>Find a mentor. Confirm the instruments.<br />Spend no more than $50 until then.</h3><p>This public planning edition uses established teaching physics and high-level gates. It is not a safety approval, patent opinion, investment recommendation or promise of company value.</p></div>
      </section>

      <section className="ep-section ep-references" id="sources">
        <SectionHeading number="07" label="CHECKABLE SOURCES" title="Read the evidence behind the plan." />
        <ol>{proposal.sources.map((source) => <li key={source.id}><span>[{source.id}]</span><div><a href={source.url} target="_blank" rel="noreferrer">{source.title} <ArrowUpRight size={12} /></a><p>{source.note}</p></div></li>)}</ol>
      </section>
      <footer className="ep-footer"><a href={`${basePath}/`}>MAGSONDE</a><span>EXPERIMENT PROPOSAL / {proposal.date} / v{proposal.version}</span><a href={paperUrl} download>Download paper <Download size={14} /></a></footer>
    </main>
  );
}
