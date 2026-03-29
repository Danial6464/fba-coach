import { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';

// ── ONBOARDING DATA ─────────────────────────────────────────
const OB_STEPS = [
  {
    id: 1, type: 'text', key: 'name',
    question: 'Wie heißt du?',
    placeholder: 'Dein Vorname …',
  },
  {
    id: 2, type: 'number', key: 'age',
    question: 'Wie alt bist du?',
    placeholder: 'z.B. 27',
  },
  {
    id: 3, type: 'single', key: 'education',
    question: 'Was ist dein Bildungsstand?',
    options: ['Schüler', 'Ausbildung', 'Student', 'Abgeschlossen', 'Selbststudium'],
  },
  {
    id: 4, type: 'single', key: 'job',
    question: 'Hast du bereits Berufserfahrung?',
    options: ['Nein, Berufseinsteiger', 'Ja, Angestellt', 'Ja, Selbstständig', 'Ja, Unternehmer'],
  },
  {
    id: 5, type: 'multi', key: 'motivation',
    question: 'Warum willst du ein Business aufbauen?',
    options: ['Finanzielle Freiheit', 'Eigener Chef sein', 'Leidenschaft zum Beruf machen', 'Nebeneinkommen', 'Familie absichern', 'Ortsunabhängig arbeiten'],
  },
  {
    id: 6, type: 'single', key: 'time',
    question: 'Wie viel Zeit kannst du pro Woche investieren?',
    options: ['1–5 Std', '5–15 Std', '15–30 Std', 'Vollzeit'],
  },
  {
    id: 7, type: 'single', key: 'capital',
    question: 'Was ist dein verfügbares Startkapital?',
    options: ['Unter €1.000', '€1.000–€5.000', '€5.000–€15.000', 'Über €15.000'],
  },
  {
    id: 8, type: 'single', key: 'experience',
    question: 'Hast du bereits Erfahrung mit Amazon FBA?',
    options: ['Komplett neu', 'Ich habe recherchiert', 'Ich habe schon verkauft', 'Ich bin aktiver Seller'],
  },
  {
    id: 9, type: 'multi', key: 'goal',
    question: 'Was ist dein Ziel in 12 Monaten?',
    options: ['€1.000/Monat passiv', 'Hauptberuf ersetzen', 'Eigene Marke aufbauen', 'Amazon Business verkaufen', 'International expandieren'],
  },
];

// ── FBA STEPS ───────────────────────────────────────────────
const FBA_STEPS = [
  {
    id: 1, title: 'Nische finden', sublabel: 'Marktanalyse',
    description: 'Identifiziere eine profitable Nische, die zu deinem Profil passt.',
    fields: [
      { key: 'budget', label: 'Budget (€)', placeholder: '5000' },
      { key: 'erfahrung', label: 'Erfahrung', placeholder: 'Anfänger / 1 Jahr E-Commerce' },
      { key: 'interessen', label: 'Interessen', placeholder: 'Sport, Haushalt, Outdoor' },
      { key: 'markt', label: 'Zielmarkt', placeholder: 'Deutschland, EU' },
    ],
  },
  {
    id: 2, title: 'Produkt evaluieren', sublabel: 'Produktanalyse',
    description: 'Bewerte Profitabilität, Wettbewerb und Marktchancen.',
    fields: [
      { key: 'produkt', label: 'Produktname', placeholder: 'Bamboo Schneidebrett' },
      { key: 'einkaufspreis', label: 'Einkaufspreis (€)', placeholder: '4.50' },
      { key: 'verkaufspreis', label: 'Verkaufspreis (€)', placeholder: '24.99' },
      { key: 'kategorie', label: 'Kategorie', placeholder: 'Küche & Haushalt' },
    ],
  },
  {
    id: 3, title: 'Supplier & Kalkulation', sublabel: 'Beschaffung',
    description: 'Alibaba-Anfrage und vollständige Unit Economics.',
    fields: [
      { key: 'produkt', label: 'Produkt', placeholder: 'Bamboo Schneidebrett' },
      { key: 'menge', label: 'Bestellmenge', placeholder: '500 Stück' },
      { key: 'cogs', label: 'Ziel-COGS (€)', placeholder: '5.00' },
      { key: 'verkaufspreis', label: 'Verkaufspreis (€)', placeholder: '24.99' },
    ],
  },
  {
    id: 4, title: 'Zertifizierungen', sublabel: 'Compliance',
    description: 'Pflicht-Zertifikate, Kosten und empfohlene Testlabore.',
    fields: [
      { key: 'produkt', label: 'Produktart', placeholder: 'Küchenutensil aus Bambus' },
      { key: 'material', label: 'Material', placeholder: 'Bambus, BPA-frei' },
      { key: 'zielgruppe', label: 'Zielgruppe', placeholder: 'Erwachsene' },
      { key: 'markt', label: 'Markt', placeholder: 'DE / AT / EU' },
    ],
  },
  {
    id: 5, title: 'Listing erstellen', sublabel: 'Copywriting',
    description: 'Titel, Bullets und Beschreibung für maximale Conversion.',
    fields: [
      { key: 'produkt', label: 'Produkt', placeholder: 'Bamboo Schneidebrett Set' },
      { key: 'keywords', label: 'Keywords', placeholder: 'schneidebrett, bambus brett' },
      { key: 'usps', label: 'USPs', placeholder: 'antibakteriell, nachhaltig, 3er Set' },
      { key: 'sprache', label: 'Sprache', placeholder: 'DE oder EN' },
    ],
  },
  {
    id: 6, title: 'Launch & PPC', sublabel: 'Wachstum',
    description: 'Kampagnenstruktur und 30-Tage Launch-Roadmap.',
    fields: [
      { key: 'budget', label: 'Budget (€/Tag)', placeholder: '30' },
      { key: 'produkt', label: 'Produkt', placeholder: 'Bamboo Schneidebrett' },
      { key: 'acos', label: 'Ziel-ACoS (%)', placeholder: '25' },
      { key: 'marktplatz', label: 'Marktplatz', placeholder: 'Amazon.de' },
    ],
  },
];

// ── MILESTONES ───────────────────────────────────────────────
const MILESTONES = [
  {
    id: 'first_niche',
    title: 'Nische gefunden',
    trigger: (product) => product.completedSteps.includes(1),
    unlocks: 'Nischen-Bewertungsmatrix',
    unlockContent: `## Nischen-Bewertungsmatrix\n\nBewerte jede Nische nach diesen 5 Kriterien (je 1–10):\n\n**1. Nachfrage** — Wie groß ist das Suchvolumen? (Helium10: >5.000/Mo = gut)\n**2. Wettbewerb** — Wie viele Seller mit >100 Reviews? (<5 = gut)\n**3. Marge** — Ist ein Preis von 25–60€ realistisch?\n**4. Differenzierung** — Kannst du etwas besser machen?\n**5. Saison** — Läuft das Produkt das ganze Jahr?\n\n**Score ≥35: Nische prüfen. Score ≥40: Weiterverfolgen.**`,
  },
  {
    id: 'product_evaluated',
    title: 'Produkt evaluiert',
    trigger: (product) => product.completedSteps.includes(2),
    unlocks: 'Margin-Optimierungs-Checkliste',
    unlockContent: `## Margin-Optimierung\n\n**Ziel-Marge: min. 30% nach allen Kosten**\n\n- Amazon FBA Fee: ~15–20% vom VK\n- Referral Fee: 8–15% je Kategorie\n- Lagerkosten: ~0,30€/Einheit/Monat\n- Retouren: kalkuliere 5–10%\n\n**Hebel:**\n1. Supplier-Preis um 10% drücken = +5% Marge\n2. Bundle erstellen = höherer VK, gleiche Kosten\n3. Volumen erhöhen = besserer MOQ-Preis`,
  },
  {
    id: 'supplier_found',
    title: 'Supplier kontaktiert',
    trigger: (product) => product.completedSteps.includes(3),
    unlocks: 'Alibaba Follow-up E-Mail Vorlage',
    unlockContent: `## Follow-up E-Mail Vorlage\n\nSubject: Re: [Product Name] — Follow Up on Quote\n\nDear [Supplier Name],\n\nThank you for your initial quote. I am seriously considering moving forward with your company.\n\nBefore I place my first order, I have a few questions:\n\n1. What is your lead time for [quantity] units?\n2. Can you provide 3 references from current Amazon sellers?\n3. What quality certifications do you hold (CE, RoHS, etc.)?\n4. Do you offer a 10% price reduction for orders above [2x MOQ]?\n\nI plan to make a decision within 7 days. A prompt response would be greatly appreciated.\n\nBest regards,\n[Your Name]`,
  },
  {
    id: 'certs_done',
    title: 'Zertifizierungen geklärt',
    trigger: (product) => product.completedSteps.includes(4),
    unlocks: 'Compliance-Checkliste EU/DE',
    unlockContent: `## Compliance-Checkliste\n\n**Pflicht für DE/EU:**\n- [ ] CE-Kennzeichnung (falls zutreffend)\n- [ ] WEEE-Registrierung (Elektrogeräte)\n- [ ] Verpackungsgesetz (LUCID-Registrierung)\n- [ ] Produkthaftpflichtversicherung (min. 2 Mio €)\n- [ ] Responsible Person (EU) für Non-EU Brands\n\n**Empfohlene Testlabore:**\n- TÜV Rheinland\n- SGS Deutschland\n- Bureau Veritas\n- Intertek`,
  },
  {
    id: 'listing_live',
    title: 'Listing erstellt',
    trigger: (product) => product.completedSteps.includes(5),
    unlocks: 'Launch-Checkliste + PPC Starter',
    unlockContent: `## Launch-Checkliste\n\n**Woche 1:**\n- [ ] Vine-Programm aktivieren (15 Units)\n- [ ] Sponsored Products — Auto-Kampagne starten\n- [ ] 5 Freunde/Familie für Early Reviews (ToS konform)\n- [ ] Preis 10% unter Wettbewerb setzen\n\n**PPC Starter-Struktur:**\n- Kampagne 1: Auto (Budget: 20€/Tag)\n- Kampagne 2: Broad Match Hauptkeywords\n- Kampagne 3: Exact Match Top-3-Keywords\n\n**Woche 2–4:**\n- Suchanfragen-Bericht täglich prüfen\n- Negative Keywords aufbauen\n- ACoS-Ziel: erste 4 Wochen bis zu 50% akzeptabel`,
  },
  {
    id: 'launched',
    title: 'Produkt gelauncht',
    trigger: (product) => product.completedSteps.includes(6),
    unlocks: '30-Tage Wachstumsplan',
    unlockContent: `## 30-Tage Wachstumsplan\n\n**Tage 1–7:** Sichtbarkeit aufbauen\n- PPC Ausgaben: aggressiv, ACoS egal\n- Ziel: erste organische Keywords ranken\n\n**Tage 8–14:** Optimierung\n- Schlecht performende Search Terms negieren\n- Top-Keywords in Exact verschieben\n- Review-Rate messen\n\n**Tage 15–21:** Skalierung\n- Budget auf profitable Kampagnen erhöhen\n- A/B Test: Hauptbild testen\n\n**Tage 22–30:** Stabilisierung\n- Break-even ACoS berechnen\n- Nachbestellung planen (Lead Time beachten!)\n- BSR-Entwicklung dokumentieren`,
  },
];

const EMOJIS = ['📦', '🏷️', '🛍️', '🔧', '🌿', '💡', '🎯', '⚡', '🏆', '🔑', '💎', '🚀'];

// ── LOCALSTORAGE HELPERS ─────────────────────────────────────
const LS_KEY = 'fba_coach_data';

function loadData() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveData(data) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  } catch {
    // storage full — ignore
  }
}

function generateId() {
  return Date.now().toString() + Math.random().toString(36).slice(2, 7);
}

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function formatDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatDateShort(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
}

function getMonthLabel(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  return d.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
}

function daysSince(isoDate) {
  if (!isoDate) return 0;
  const diff = Date.now() - new Date(isoDate).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function getWeekNumber(date) {
  const d = new Date(date);
  const start = new Date(d.getFullYear(), 0, 1);
  return Math.ceil((((d - start) / 86400000) + start.getDay() + 1) / 7);
}

function checkMilestonesForProduct(product) {
  const newMilestones = [];
  for (const m of MILESTONES) {
    if (!product.milestonesUnlocked.includes(m.id) && m.trigger(product)) {
      newMilestones.push(m);
    }
  }
  return newMilestones;
}

// ── ONBOARDING ───────────────────────────────────────────────
function Onboarding({ onComplete }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [inputVal, setInputVal] = useState('');
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);
  const inputRef = useRef(null);

  const step = OB_STEPS[idx];
  const isLast = idx === OB_STEPS.length - 1;
  const progress = ((idx) / OB_STEPS.length) * 100;

  useEffect(() => {
    setInputVal(answers[step?.key] || '');
    if (step?.type === 'text' || step?.type === 'number') {
      setTimeout(() => inputRef.current?.focus(), 350);
    }
  }, [idx]);

  const canProceed = () => {
    if (!step) return false;
    if (step.type === 'text') return inputVal.trim().length > 0;
    if (step.type === 'number') return inputVal.trim().length > 0;
    if (step.type === 'single') return !!answers[step.key];
    if (step.type === 'multi') return (answers[step.key] || []).length > 0;
    return false;
  };

  const next = () => {
    if (!canProceed()) return;
    const newAnswers = { ...answers };
    if (step.type === 'text' || step.type === 'number') {
      newAnswers[step.key] = inputVal.trim();
    }
    setAnswers(newAnswers);

    if (isLast) {
      setDone(true);
      return;
    }

    setExiting(true);
    setTimeout(() => {
      setIdx(i => i + 1);
      setExiting(false);
    }, 280);
  };

  const back = () => {
    if (idx === 0) return;
    setExiting(true);
    setTimeout(() => {
      setIdx(i => i - 1);
      setExiting(false);
    }, 280);
  };

  const selectSingle = (key, val) => {
    setAnswers(p => ({ ...p, [key]: val }));
  };

  const toggleMulti = (key, val) => {
    setAnswers(p => {
      const cur = p[key] || [];
      const nxt = cur.includes(val) ? cur.filter(v => v !== val) : [...cur, val];
      return { ...p, [key]: nxt };
    });
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') next();
  };

  if (done) {
    return (
      <div className="ob-wrap" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="ob-progress"><div className="ob-progress-fill" style={{ width: '100%' }} /></div>
        <div className="ob-complete">
          <div className="ob-step-label" style={{ textAlign: 'center', marginBottom: 24 }}>Bereit</div>
          <div className="ob-complete-name">
            Perfekt, {answers.name || 'du'}.<br />
            <span style={{ color: 'var(--gold)' }}>Dein FBA Coach wartet.</span>
          </div>
          <div className="ob-complete-sub">
            Basierend auf deinem Profil begleite ich dich Schritt für Schritt zum erfolgreichen Amazon Business.
          </div>
          <button className="ob-cta" onClick={() => onComplete(answers)}>
            Coach starten →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ob-wrap">
      <div className="ob-progress">
        <div className="ob-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {idx > 0 && (
        <button className="ob-back" onClick={back}>
          ← Zurück
        </button>
      )}

      <div className="ob-slide-wrap">
        <div className={`ob-slide${exiting ? ' exit' : ''}`}>
          <div className="ob-step-label">Schritt {idx + 1} von {OB_STEPS.length}</div>
          <div className="ob-question">{step.question}</div>

          {(step.type === 'text' || step.type === 'number') && (
            <input
              ref={inputRef}
              className="ob-text-input"
              type={step.type === 'number' ? 'number' : 'text'}
              placeholder={step.placeholder}
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={handleKey}
            />
          )}

          {step.type === 'single' && (
            <div className="ob-cards">
              {step.options.map(opt => (
                <button
                  key={opt}
                  className={`ob-card${answers[step.key] === opt ? ' selected' : ''}`}
                  onClick={() => { selectSingle(step.key, opt); }}
                >{opt}</button>
              ))}
            </div>
          )}

          {step.type === 'multi' && (
            <>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16, letterSpacing: '0.02em' }}>
                Mehrfachauswahl möglich
              </div>
              <div className="ob-cards">
                {step.options.map(opt => (
                  <button
                    key={opt}
                    className={`ob-card${(answers[step.key] || []).includes(opt) ? ' selected' : ''}`}
                    onClick={() => toggleMulti(step.key, opt)}
                  >{opt}</button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="ob-bottom">
        <button className="ob-btn" onClick={next} disabled={!canProceed()}>
          {isLast ? 'Abschließen →' : 'Weiter →'}
        </button>
      </div>
    </div>
  );
}

// ── NEW PRODUCT MODAL ────────────────────────────────────────
function NewProductModal({ onClose, onCreate }) {
  const [selectedEmoji, setSelectedEmoji] = useState('📦');
  const [name, setName] = useState('');

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate({ emoji: selectedEmoji, name: name.trim() });
  };

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-title">Neues Produkt</div>
        <div className="emoji-picker">
          {EMOJIS.map(em => (
            <button
              key={em}
              className={`emoji-option${selectedEmoji === em ? ' selected' : ''}`}
              onClick={() => setSelectedEmoji(em)}
            >{em}</button>
          ))}
        </div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label className="field-label">Produktname</label>
          <input
            className="field-input"
            type="text"
            placeholder="z.B. Bamboo Schneidebrett Set"
            value={name}
            autoFocus
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
          />
        </div>
        <div className="modal-actions">
          <button className="skip-btn" onClick={onClose}>Abbrechen</button>
          <button
            className="ob-btn"
            onClick={handleCreate}
            disabled={!name.trim()}
            style={{ padding: '9px 24px', fontSize: 13 }}
          >Erstellen</button>
        </div>
      </div>
    </div>
  );
}

// ── WEEKLY CHECKIN ───────────────────────────────────────────
function WeeklyCheckin({ profile, product, onComplete, onDismiss }) {
  const [answers, setAnswers] = useState({ done: '', blocked: '', goal: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const week = getWeekNumber(new Date());

  const submit = async () => {
    if (!answers.done.trim() || !answers.blocked.trim() || !answers.goal.trim()) {
      setError('Bitte alle Felder ausfüllen.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('http://localhost:8000/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profile?.name || 'Unbekannt',
          done: answers.done,
          blocked: answers.blocked,
          goal: answers.goal,
          product_name: product.name,
          current_stage: `Schritt ${product.currentStep} von 6`,
        }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.detail || `Fehler ${res.status}`);
      }
      const { result } = await res.json();
      onComplete({ answers, aiResponse: result });
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <div className="checkin-card">
      <div className="checkin-card-header">
        <div className="checkin-title">◈ Business Pulse — KW {week}</div>
        <button className="skip-btn" onClick={onDismiss}>Überspringen</button>
      </div>
      <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>
        Wie war deine Woche, {profile?.name || 'du'}?
      </div>
      <div className="checkin-fields">
        <div className="checkin-field">
          <label>Was hast du erledigt?</label>
          <textarea
            className="checkin-textarea"
            value={answers.done}
            onChange={e => setAnswers(p => ({ ...p, done: e.target.value }))}
            placeholder="Abgeschlossene Aufgaben…"
          />
        </div>
        <div className="checkin-field">
          <label>Was hat dich aufgehalten?</label>
          <textarea
            className="checkin-textarea"
            value={answers.blocked}
            onChange={e => setAnswers(p => ({ ...p, blocked: e.target.value }))}
            placeholder="Hindernisse…"
          />
        </div>
        <div className="checkin-field">
          <label>Dein Ziel diese Woche?</label>
          <textarea
            className="checkin-textarea"
            value={answers.goal}
            onChange={e => setAnswers(p => ({ ...p, goal: e.target.value }))}
            placeholder="Fokus für die Woche…"
          />
        </div>
      </div>
      {error && <div className="field-error" style={{ marginBottom: 10 }}>⚠ {error}</div>}
      <div className="checkin-actions">
        <button
          className="ob-btn"
          onClick={submit}
          disabled={loading}
          style={{ padding: '8px 24px', fontSize: 12 }}
        >
          {loading ? <span><span className="spinner" style={{ marginRight: 6 }}>◌</span>Analysiere…</span> : 'Analysieren'}
        </button>
      </div>
    </div>
  );
}

// ── TIMELINE ENTRY ───────────────────────────────────────────
function TimelineEntry({ entry }) {
  const [expanded, setExpanded] = useState(false);

  const dotClass = entry.type === 'step_complete' ? 'gold'
    : entry.type === 'milestone' ? 'star'
    : entry.type === 'checkin' ? 'cyan'
    : '';

  const entryClass = entry.type === 'milestone' ? 'timeline-entry milestone'
    : entry.type === 'checkin' ? 'timeline-entry checkin-entry'
    : 'timeline-entry';

  const hasDetail = !!(entry.content);

  return (
    <div className={entryClass} onClick={() => hasDetail && setExpanded(e => !e)}>
      <div className={`entry-dot ${dotClass}`}>
        {entry.type === 'milestone' ? '✦' : ''}
      </div>
      <div className="entry-body">
        <div className="entry-date">{formatDateShort(entry.date)}</div>
        <div className="entry-title">{entry.title}</div>
        {!expanded && entry.content && (
          <div className="entry-preview">{entry.content.replace(/[#*`]/g, '').slice(0, 120)}{entry.content.length > 120 ? '…' : ''}</div>
        )}
        {expanded && entry.content && (
          <div className="entry-expanded">
            {entry.type === 'milestone' ? (
              <div className="milestone-unlock">
                <div className="milestone-unlock-title">Freigeschaltet: {entry.unlocks}</div>
                <ReactMarkdown>{entry.content}</ReactMarkdown>
              </div>
            ) : (
              <ReactMarkdown>{entry.content}</ReactMarkdown>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── SNAPSHOT MODAL ───────────────────────────────────────────
function SnapshotModal({ product, onClose }) {
  const completedCount = product.completedSteps.length;
  const currentStepData = FBA_STEPS.find(s => s.id === product.currentStep) || FBA_STEPS[0];
  const daysActive = daysSince(product.startDate);

  const completedLines = FBA_STEPS.map(s => {
    const done = product.completedSteps.includes(s.id);
    const date = product.journal
      .filter(e => e.type === 'step_complete' && e.stepId === s.id)
      .map(e => e.date)[0];
    const dateStr = date ? ` (${formatDateShort(date)})` : '';
    return done ? `✓ ${s.title}${dateStr}` : `◯ ${s.title} — ${s.id === product.currentStep ? 'in Arbeit' : 'ausstehend'}`;
  }).join('\n');

  const thisWeekEntries = product.journal.filter(e => {
    const diff = daysSince(e.date);
    return diff <= 7;
  }).length;

  const lastActivity = product.journal.length > 0
    ? product.journal.slice().sort((a, b) => b.date.localeCompare(a.date))[0].date
    : product.startDate;

  const nextStep = FBA_STEPS.find(s => s.id > product.currentStep) || null;

  const snapshot = `── Business Snapshot ────────────────────────
Produkt: ${product.emoji} ${product.name}
Stand: Schritt ${product.currentStep} von 6 — ${currentStepData.title}
Gestartet: ${formatDate(product.startDate)}  ·  Aktiv seit: ${daysActive} Tage

Abgeschlossene Phasen:
${completedLines}

Journal-Einträge diese Woche: ${thisWeekEntries}
Letzte Aktivität: ${formatDate(lastActivity)}

Nächster Schritt: ${nextStep ? nextStep.title + ' — ' + nextStep.description : 'Alle Schritte abgeschlossen 🎉'}
─────────────────────────────────────────────`;

  const copy = () => {
    navigator.clipboard.writeText(snapshot).catch(() => {});
  };

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ width: 560 }}>
        <div className="modal-title">Business Snapshot</div>
        <div className="snapshot-content">{snapshot}</div>
        <div className="modal-actions">
          <button className="skip-btn" onClick={onClose}>Schließen</button>
          <button className="ob-btn" onClick={copy} style={{ padding: '9px 24px', fontSize: 13 }}>Kopieren</button>
        </div>
      </div>
    </div>
  );
}

// ── COMPARISON VIEW ──────────────────────────────────────────
function ComparisonView({ products, onSelectProduct }) {
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: 6 }}>
          Produkt-Vergleich
        </div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 500, color: 'var(--text)', letterSpacing: '-0.3px' }}>
          Alle Produkte im Überblick
        </div>
      </div>
      <div className="comparison-grid">
        {products.map(product => {
          const daysActive = daysSince(product.startDate);
          const lastEntry = product.journal.length > 0
            ? product.journal.slice().sort((a, b) => b.date.localeCompare(a.date))[0]
            : null;
          return (
            <div key={product.id} className="comparison-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <span style={{ fontSize: 28 }}>{product.emoji}</span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text)' }}>{product.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                    Gestartet {formatDateShort(product.startDate)} · {daysActive} Tage aktiv
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 5, marginBottom: 14 }}>
                {FBA_STEPS.map(s => (
                  <div
                    key={s.id}
                    className={`step-dot${product.completedSteps.includes(s.id) ? ' done' : s.id === product.currentStep ? ' active' : ''}`}
                    title={s.title}
                  />
                ))}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>
                {product.completedSteps.length} von 6 Schritten abgeschlossen
              </div>
              {lastEntry && (
                <div style={{ fontSize: 11, color: 'var(--dimmed)', marginBottom: 12 }}>
                  Letzte Aktivität: {formatDateShort(lastEntry.date)}
                </div>
              )}
              <button
                className="action-btn primary"
                style={{ width: '100%', textAlign: 'center', marginTop: 8 }}
                onClick={() => onSelectProduct(product.id)}
              >
                Coach starten →
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── JOURNAL ──────────────────────────────────────────────────
function Journal({ profile, data, onSaveData, onStartCoach, onLogout, theme, onToggleTheme, onEditProfile }) {
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showSnapshot, setShowSnapshot] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [checkinDue, setCheckinDue] = useState(false);
  const [checkinDismissed, setCheckinDismissed] = useState(false);
  const [noteText, setNoteText] = useState('');

  const products = data.products || [];
  const selectedProduct = products.find(p => p.id === selectedProductId) || null;

  // Auto-select first product if none selected
  useEffect(() => {
    if (!selectedProductId && products.length > 0) {
      setSelectedProductId(products[0].id);
    }
  }, [products.length]);

  // Check if checkin is due
  useEffect(() => {
    if (!selectedProduct) return;
    const checkins = (data.weeklyCheckins || []).filter(c => c.productId === selectedProduct.id);
    if (checkins.length === 0) {
      setCheckinDue(true);
      return;
    }
    const last = checkins.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
    const days = daysSince(last.date);
    setCheckinDue(days >= 6);
    setCheckinDismissed(false);
  }, [selectedProductId, data.weeklyCheckins]);

  const handleCreateProduct = ({ emoji, name }) => {
    const newProduct = {
      id: generateId(),
      name,
      emoji,
      startDate: todayISO(),
      currentStep: 1,
      completedSteps: [],
      fieldValues: {},
      results: {},
      journal: [],
      milestonesUnlocked: [],
      conversations: {},
    };
    const newData = { ...data, products: [...(data.products || []), newProduct] };
    onSaveData(newData);
    setSelectedProductId(newProduct.id);
    setShowNewModal(false);
  };

  const handleCheckinComplete = ({ answers, aiResponse }) => {
    const checkinEntry = {
      id: generateId(),
      date: todayISO(),
      productId: selectedProduct.id,
      answers,
      aiResponse,
    };
    const journalEntry = {
      date: todayISO(),
      type: 'checkin',
      title: `Wöchentliches Check-in — KW ${getWeekNumber(new Date())}`,
      content: `**Erledigt:** ${answers.done}\n\n**Hindernis:** ${answers.blocked}\n\n**Ziel:** ${answers.goal}\n\n---\n\n**Coach-Feedback:**\n\n${aiResponse}`,
    };
    const updatedProducts = data.products.map(p =>
      p.id === selectedProduct.id
        ? { ...p, journal: [journalEntry, ...p.journal] }
        : p
    );
    const newData = {
      ...data,
      products: updatedProducts,
      weeklyCheckins: [...(data.weeklyCheckins || []), checkinEntry],
    };
    onSaveData(newData);
    setCheckinDue(false);
    setCheckinDismissed(false);
  };

  const handleAddTask = (text) => {
    if (!selectedProduct) return;
    const newTask = { id: generateId(), text, done: false, stepId: selectedProduct.currentStep, createdAt: new Date().toISOString() };
    const updatedProducts = data.products.map(p =>
      p.id === selectedProduct.id ? { ...p, tasks: [...(p.tasks || []), newTask] } : p
    );
    onSaveData({ ...data, products: updatedProducts });
  };

  const handleToggleTask = (taskId) => {
    if (!selectedProduct) return;
    const updatedProducts = data.products.map(p =>
      p.id === selectedProduct.id
        ? { ...p, tasks: (p.tasks || []).map(t => t.id === taskId ? { ...t, done: !t.done } : t) }
        : p
    );
    onSaveData({ ...data, products: updatedProducts });
  };

  const handleDeleteTask = (taskId) => {
    if (!selectedProduct) return;
    const updatedProducts = data.products.map(p =>
      p.id === selectedProduct.id
        ? { ...p, tasks: (p.tasks || []).filter(t => t.id !== taskId) }
        : p
    );
    onSaveData({ ...data, products: updatedProducts });
  };

  const handleAddNote = () => {
    if (!noteText.trim() || !selectedProduct) return;
    const entry = {
      date: todayISO(),
      type: 'note',
      title: 'Notiz',
      content: noteText.trim(),
    };
    const updatedProducts = data.products.map(p =>
      p.id === selectedProduct.id
        ? { ...p, journal: [entry, ...p.journal] }
        : p
    );
    onSaveData({ ...data, products: updatedProducts });
    setNoteText('');
  };

  // Group journal entries by month
  const groupedJournal = () => {
    if (!selectedProduct) return [];
    const entries = selectedProduct.journal.slice().sort((a, b) => b.date.localeCompare(a.date));
    const groups = [];
    let currentMonth = null;
    for (const entry of entries) {
      const month = getMonthLabel(entry.date);
      if (month !== currentMonth) {
        currentMonth = month;
        groups.push({ month, entries: [] });
      }
      groups[groups.length - 1].entries.push(entry);
    }
    return groups;
  };

  return (
    <div className="journal-wrap">
      {/* SIDEBAR */}
      <div className="journal-sidebar">
        <div className="journal-sidebar-header">Produkte</div>
        <button className="new-product-btn" onClick={() => setShowNewModal(true)}>
          + Neues Produkt
        </button>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {products.map(p => (
            <div
              key={p.id}
              className={`product-item${selectedProductId === p.id ? ' active' : ''}`}
              onClick={() => { setSelectedProductId(p.id); setShowComparison(false); }}
            >
              <span className="product-emoji">{p.emoji}</span>
              <div style={{ minWidth: 0 }}>
                <div className="product-name">{p.name}</div>
                <div className="product-step-badge">Schritt {p.currentStep} / 6</div>
              </div>
            </div>
          ))}
        </div>
        {products.length >= 2 && (
          <div style={{ padding: '12px 12px 16px' }}>
            <button
              className="action-btn"
              style={{ width: '100%', textAlign: 'center', fontSize: 11 }}
              onClick={() => setShowComparison(true)}
            >
              Vergleich ansehen
            </button>
          </div>
        )}
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {onToggleTheme && (
              <button className="theme-toggle" onClick={onToggleTheme} title="Design wechseln">
                {theme === 'dark' ? '☀' : '☾'}
              </button>
            )}
            {onEditProfile && (
              <button onClick={onEditProfile} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 10, color: 'var(--dimmed)', fontFamily: "'DM Sans', sans-serif",
                letterSpacing: '0.06em', textTransform: 'uppercase', transition: 'color 0.2s', padding: 0,
              }}
              onMouseOver={e => e.currentTarget.style.color = 'var(--gold)'}
              onMouseOut={e => e.currentTarget.style.color = 'var(--dimmed)'}
              >Profil</button>
            )}
          </div>
          {onLogout && (
            <button onClick={onLogout} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 10, color: 'var(--dimmed)', fontFamily: "'DM Sans', sans-serif",
              letterSpacing: '0.06em', textTransform: 'uppercase', transition: 'color 0.2s', padding: 0,
            }}
            onMouseOver={e => e.currentTarget.style.color = '#F87171'}
            onMouseOut={e => e.currentTarget.style.color = 'var(--dimmed)'}
            >Abmelden</button>
          )}
        </div>
      </div>

      {/* MAIN */}
      <div className="journal-main">
        {showComparison ? (
          <ComparisonView
            products={products}
            onSelectProduct={(id) => { setSelectedProductId(id); setShowComparison(false); onStartCoach(id); }}
          />
        ) : !selectedProduct ? (
          <div className="journal-empty">
            <div className="journal-empty-title">Dein erstes Produkt wartet.</div>
            <div className="journal-empty-sub">
              Erstelle ein Produkt und beginne deine FBA-Reise. Jeder Schritt wird hier gespeichert.
            </div>
            <button className="ob-cta" style={{ marginTop: 8 }} onClick={() => setShowNewModal(true)}>
              Produkt erstellen
            </button>
          </div>
        ) : (
          <>
            {/* Product Header */}
            <div className="product-header">
              <div className="product-header-left">
                <span className="product-big-emoji">{selectedProduct.emoji}</span>
                <div>
                  <div className="product-title">{selectedProduct.name}</div>
                  <div className="product-meta">
                    Gestartet {formatDate(selectedProduct.startDate)} · {daysSince(selectedProduct.startDate)} Tage aktiv
                  </div>
                </div>
              </div>
              <div className="product-header-actions">
                <button className="action-btn" onClick={() => setShowDashboard(d => !d)}>
                  {showDashboard ? 'Journal' : 'Dashboard'}
                </button>
                <button className="action-btn" onClick={() => setShowSnapshot(true)}>
                  Snapshot
                </button>
                <button className="action-btn primary" onClick={() => onStartCoach(selectedProduct.id)}>
                  Coach starten →
                </button>
              </div>
            </div>

            {/* Step Progress */}
            <div className="step-progress">
              {FBA_STEPS.map(s => (
                <div
                  key={s.id}
                  className={`step-dot${selectedProduct.completedSteps.includes(s.id) ? ' done' : s.id === selectedProduct.currentStep ? ' active' : ''}`}
                  title={s.title}
                />
              ))}
              <span style={{ fontSize: 11, color: 'var(--muted)', marginLeft: 8 }}>
                {selectedProduct.completedSteps.length} / 6 abgeschlossen
              </span>
            </div>

            {showDashboard ? (
              <Dashboard
                product={selectedProduct}
                profile={profile}
                onStartCoach={() => onStartCoach(selectedProduct.id)}
              />
            ) : (
              <>
                {/* Weekly Checkin Card */}
                {checkinDue && !checkinDismissed && (
                  <WeeklyCheckin
                    profile={profile}
                    product={selectedProduct}
                    onComplete={handleCheckinComplete}
                    onDismiss={() => setCheckinDismissed(true)}
                  />
                )}

                {/* Tasks */}
                <div style={{ marginBottom: 28 }}>
                  <TaskList
                    tasks={selectedProduct.tasks || []}
                    onAdd={handleAddTask}
                    onToggle={handleToggleTask}
                    onDelete={handleDeleteTask}
                  />
                </div>

                {/* Timeline */}
                <div className="timeline">
                  {selectedProduct.journal.length === 0 ? (
                    <div style={{ color: 'var(--muted)', fontSize: 13, padding: '16px 0' }}>
                      Noch keine Einträge. Starte den Coach um loszulegen.
                    </div>
                  ) : (
                    groupedJournal().map(group => (
                      <div key={group.month}>
                        <div className="timeline-month">{group.month}</div>
                        {group.entries.map((entry, i) => (
                          <TimelineEntry key={i} entry={entry} />
                        ))}
                      </div>
                    ))
                  )}
                </div>

                {/* Add Note */}
                <div className="add-note">
                  <textarea
                    className="note-textarea"
                    placeholder="Notiz hinzufügen…"
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                  />
                  {noteText.trim() && (
                    <button className="note-save-btn" onClick={handleAddNote}>
                      Speichern
                    </button>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      {showNewModal && (
        <NewProductModal
          onClose={() => setShowNewModal(false)}
          onCreate={handleCreateProduct}
        />
      )}
      {showSnapshot && selectedProduct && (
        <SnapshotModal
          product={selectedProduct}
          onClose={() => setShowSnapshot(false)}
        />
      )}
    </div>
  );
}

// ── TASK LIST ────────────────────────────────────────────────
function TaskList({ tasks = [], onAdd, onToggle, onDelete, title = 'Aufgaben', compact = false }) {
  const [input, setInput] = useState('');
  const pending = tasks.filter(t => !t.done);
  const done = tasks.filter(t => t.done);

  const handleAdd = () => {
    if (!input.trim()) return;
    onAdd(input.trim());
    setInput('');
  };

  return (
    <div>
      {!compact && (
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: 12 }}>
          {title} {pending.length > 0 && <span style={{ color: 'var(--gold)' }}>· {pending.length} offen</span>}
        </div>
      )}
      <div className="task-list">
        {pending.map(t => (
          <div key={t.id} className="task-item" onClick={() => onToggle(t.id)}>
            <div className="task-check" />
            <span className="task-text">{t.text}</span>
            <button className="task-del" onClick={e => { e.stopPropagation(); onDelete(t.id); }}>×</button>
          </div>
        ))}
        {done.map(t => (
          <div key={t.id} className="task-item done" onClick={() => onToggle(t.id)}>
            <div className="task-check checked">✓</div>
            <span className="task-text">{t.text}</span>
            <button className="task-del" onClick={e => { e.stopPropagation(); onDelete(t.id); }}>×</button>
          </div>
        ))}
      </div>
      <div className="task-add-row">
        <input
          className="task-input"
          placeholder="Aufgabe hinzufügen…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
        />
        <button className="task-add-btn" onClick={handleAdd}>+ Add</button>
      </div>
    </div>
  );
}

// ── PROFILE EDIT MODAL ────────────────────────────────────────
function ProfileEditModal({ profile, onSave, onClose }) {
  const [values, setValues] = useState({
    name: profile?.name || '',
    age: profile?.age || '',
    capital: profile?.capital || '',
    experience: profile?.experience || '',
    time: profile?.time || '',
  });

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ width: 480 }}>
        <div className="modal-title">Profil bearbeiten</div>
        {[
          { key: 'name', label: 'Name' },
          { key: 'age', label: 'Alter' },
          { key: 'capital', label: 'Startkapital' },
          { key: 'experience', label: 'FBA-Erfahrung' },
          { key: 'time', label: 'Zeit pro Woche' },
        ].map(f => (
          <div key={f.key} className="profile-field-row">
            <div className="profile-field-label">{f.label}</div>
            <input
              className="profile-field-input"
              value={values[f.key]}
              onChange={e => setValues(p => ({ ...p, [f.key]: e.target.value }))}
            />
          </div>
        ))}
        <div className="modal-actions">
          <button className="skip-btn" onClick={onClose}>Abbrechen</button>
          <button className="ob-btn" onClick={() => { onSave({ ...profile, ...values }); onClose(); }} style={{ padding: '9px 24px', fontSize: 13 }}>
            Speichern
          </button>
        </div>
      </div>
    </div>
  );
}

// ── DASHBOARD ────────────────────────────────────────────────
function Dashboard({ product, profile, onStartCoach }) {
  const completedCount = product.completedSteps.length;
  const daysActive = daysSince(product.startDate);
  const tasks = product.tasks || [];
  const pendingTasks = tasks.filter(t => !t.done).length;
  const convCount = Object.values(product.conversations || {}).reduce((sum, msgs) => sum + msgs.filter(m => m.role === 'user').length, 0);
  const currentStepData = FBA_STEPS.find(s => s.id === product.currentStep) || FBA_STEPS[0];

  return (
    <div style={{ animation: 'fadeUp 0.3s ease' }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: 6 }}>Dashboard</div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 500, color: 'var(--text)' }}>
          {product.emoji} {product.name}
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="kpi-card">
          <div className="kpi-label">Phasen</div>
          <div className="kpi-value">{completedCount}<span style={{ fontSize: 16, color: 'var(--muted)' }}>/6</span></div>
          <div className="kpi-sub">abgeschlossen</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Aktiv seit</div>
          <div className="kpi-value">{daysActive}</div>
          <div className="kpi-sub">Tage</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Gespräche</div>
          <div className="kpi-value">{convCount}</div>
          <div className="kpi-sub">Nachrichten gesamt</div>
        </div>
      </div>

      <div className="dashboard-steps-row">
        {FBA_STEPS.map(s => {
          const done = product.completedSteps.includes(s.id);
          const active = s.id === product.currentStep;
          return (
            <div key={s.id} className={`step-progress-card${done ? ' done' : active ? ' active' : ''}`}>
              <div className="step-progress-num">{done ? '✓' : s.id}</div>
              <div className="step-progress-label">{s.title}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="kpi-card">
          <div className="kpi-label" style={{ marginBottom: 16 }}>Aktueller Fokus</div>
          <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500, marginBottom: 4 }}>
            Phase {product.currentStep}: {currentStepData.title}
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16, lineHeight: 1.5 }}>
            {currentStepData.description}
          </div>
          <button className="action-btn primary" onClick={onStartCoach} style={{ fontSize: 12 }}>
            Coach starten →
          </button>
        </div>
        <div className="kpi-card">
          <div className="kpi-label" style={{ marginBottom: 16 }}>
            Offene Aufgaben {pendingTasks > 0 && <span style={{ color: 'var(--gold)' }}>({pendingTasks})</span>}
          </div>
          {tasks.filter(t => !t.done).slice(0, 4).map(t => (
            <div key={t.id} style={{ fontSize: 12, color: 'var(--muted)', padding: '4px 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <span style={{ color: 'var(--dimmed)' }}>·</span> {t.text}
            </div>
          ))}
          {tasks.filter(t => !t.done).length === 0 && (
            <div style={{ fontSize: 12, color: 'var(--dimmed)' }}>Keine offenen Aufgaben.</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── TIME FORMATTER ───────────────────────────────────────────
function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

// ── COACH ────────────────────────────────────────────────────
function Coach({ profile, product, onBack, onStepComplete, onSaveConversations, onSaveStepNotes, onSaveTasks, onLogout, theme, onToggleTheme }) {
  const [currentStep, setCurrentStep] = useState(product?.currentStep || 1);
  const [completedSteps, setCompletedSteps] = useState(new Set(product?.completedSteps || []));
  const [conversations, setConversations] = useState(product?.conversations || {});
  const [stepNotes, setStepNotes] = useState(product?.stepNotes || {});
  const [tasks, setTasks] = useState(product?.tasks || []);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [readyToComplete, setReadyToComplete] = useState({});
  const [model, setModel] = useState('sonnet');
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'notes' | 'tasks'
  const scrollRef = useRef(null);

  const step = FBA_STEPS.find(s => s.id === currentStep);
  const progress = (completedSteps.size / 6) * 100;
  const initial = profile?.name ? profile.name.charAt(0).toUpperCase() : '?';
  const conv = conversations[currentStep] || [];
  const userMessageCount = conv.filter(m => m.role === 'user').length;

  // Load opener when entering a step with no conversation
  useEffect(() => {
    if (!conversations[currentStep] || conversations[currentStep].length === 0) {
      fetch(`http://localhost:8000/step-opener/${currentStep}`)
        .then(r => r.json())
        .then(data => {
          setConversations(prev => ({
            ...prev,
            [currentStep]: [{
              role: 'assistant',
              content: data.opener,
              timestamp: new Date().toISOString(),
            }],
          }));
        })
        .catch(() => {});
    }
  }, [currentStep]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversations, loading]);

  // Save conversations to parent whenever they change
  useEffect(() => {
    if (onSaveConversations) onSaveConversations(conversations);
  }, [conversations]);

  useEffect(() => {
    if (onSaveStepNotes) onSaveStepNotes(stepNotes);
  }, [stepNotes]);

  useEffect(() => {
    if (onSaveTasks) onSaveTasks(tasks);
  }, [tasks]);

  const sendMessage = async () => {
    if (!inputText.trim() || loading) return;

    const userMsg = { role: 'user', content: inputText.trim(), timestamp: new Date().toISOString() };
    const currentConv = conversations[currentStep] || [];
    const newConv = [...currentConv, userMsg];

    setConversations(prev => ({ ...prev, [currentStep]: newConv }));
    setInputText('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          step: currentStep,
          messages: newConv.map(m => ({ role: m.role, content: m.content })),
          product_name: product?.name || '',
          profile: profile || {},
          model_id: model === 'haiku' ? 'claude-haiku-4-5-20251001' : 'claude-sonnet-4-20250514',
        }),
      });

      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.detail || `Fehler ${res.status}`);
      }

      const data = await res.json();
      const assistantMsg = { role: 'assistant', content: data.result, timestamp: new Date().toISOString() };

      setConversations(prev => ({
        ...prev,
        [currentStep]: [...newConv, assistantMsg],
      }));

      if (data.ready_to_complete) {
        setReadyToComplete(prev => ({ ...prev, [currentStep]: true }));
      }
    } catch (e) {
      const errMsg = { role: 'assistant', content: `Fehler: ${e.message}`, timestamp: new Date().toISOString() };
      setConversations(prev => ({
        ...prev,
        [currentStep]: [...newConv, errMsg],
      }));
    }

    setLoading(false);
  };

  const addTask = (text) => {
    setTasks(prev => [...prev, { id: generateId(), text, done: false, stepId: currentStep, createdAt: new Date().toISOString() }]);
  };
  const toggleTask = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = (id) => setTasks(prev => prev.filter(t => t.id !== id));

  const exportConversation = () => {
    const conv = conversations[currentStep] || [];
    const step = FBA_STEPS.find(s => s.id === currentStep);
    const lines = [
      `FBA Coach — Gesprächsprotokoll`,
      `Produkt: ${product?.emoji || ''} ${product?.name || ''}`,
      `Phase ${currentStep}: ${step?.title || ''}`,
      `Exportiert: ${new Date().toLocaleDateString('de-DE')}`,
      `${'─'.repeat(50)}`,
      '',
      ...conv.map(m => {
        const who = m.role === 'assistant' ? 'The FBA Architect' : (profile?.name || 'Du');
        const time = formatTime(m.timestamp);
        return `[${time}] ${who}:\n${m.content}\n`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain; charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fba-coach-phase${currentStep}-${product?.name?.replace(/\s+/g, '-') || 'export'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const completeStep = () => {
    const currentConv = conversations[currentStep] || [];
    const lastAssistantMsg = [...currentConv].reverse().find(m => m.role === 'assistant');
    const summary = lastAssistantMsg?.content || 'Schritt abgeschlossen.';

    setCompletedSteps(prev => new Set([...prev, currentStep]));

    if (onStepComplete) {
      onStepComplete(currentStep, summary, {});
    }
  };

  const goTo = (id) => {
    const locked = id > 1 && !completedSteps.has(id - 1) && id !== currentStep;
    if (locked) return;
    setCurrentStep(id);
  };

  return (
    <div className="coach-wrap">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-user">
          {onBack && (
            <button
              onClick={onBack}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--muted)', fontSize: 12, fontFamily: "'DM Sans', sans-serif",
                letterSpacing: '0.02em', padding: '0 0 12px 0', display: 'block',
                transition: 'color 0.2s', textAlign: 'left',
              }}
              onMouseOver={e => e.currentTarget.style.color = 'var(--gold)'}
              onMouseOut={e => e.currentTarget.style.color = 'var(--muted)'}
            >
              ← Journal
            </button>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="avatar">{initial}</div>
            <div>
              <div className="user-name">{profile?.name || 'Anonym'}</div>
              <div className="user-sub">
                {product ? `${product.emoji} ${product.name}` : 'FBA Coach · Pro'}
              </div>
            </div>
          </div>
        </div>

        <div className="sidebar-progress">
          <div className="progress-label">
            <span>Fortschritt</span>
            <span style={{ color: 'var(--gold)' }}>{completedSteps.size} / 6</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <nav className="sidebar-nav">
          {FBA_STEPS.map(s => {
            const done = completedSteps.has(s.id);
            const active = currentStep === s.id;
            const locked = s.id > 1 && !completedSteps.has(s.id - 1) && !active;
            return (
              <button
                key={s.id}
                className={`step-btn${active ? ' active' : ''}${done ? ' done' : ''}${locked ? ' locked' : ''}`}
                onClick={() => goTo(s.id)}
                disabled={locked}
              >
                <div className="step-num">
                  {done ? '✓' : locked ? '·' : s.id}
                </div>
                <div>
                  <div className="step-title">{s.title}</div>
                  <div style={{ fontSize: 10, color: 'var(--dimmed)', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {s.sublabel}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <div style={{ fontSize: 9, color: 'var(--dimmed)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Modus</div>
            <div className="model-toggle">
              <button className={`model-btn${model === 'sonnet' ? ' active' : ''}`} onClick={() => setModel('sonnet')}>Tief</button>
              <button className={`model-btn${model === 'haiku' ? ' active' : ''}`} onClick={() => setModel('haiku')}>Schnell</button>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {onToggleTheme && (
              <button className="theme-toggle" onClick={onToggleTheme} title="Design wechseln">
                {theme === 'dark' ? '☀' : '☾'}
              </button>
            )}
            {onLogout && (
              <button onClick={onLogout} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 10, color: 'var(--dimmed)', fontFamily: "'DM Sans', sans-serif",
                letterSpacing: '0.06em', textTransform: 'uppercase', transition: 'color 0.2s',
                padding: 0,
              }}
              onMouseOver={e => e.currentTarget.style.color = '#F87171'}
              onMouseOut={e => e.currentTarget.style.color = 'var(--dimmed)'}
              >Abmelden</button>
            )}
          </div>
        </div>
      </aside>

      {/* MAIN — conversation */}
      <main className="main-conversation">
        {/* Step header */}
        <div style={{ padding: '20px 40px 0', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div className="step-eyebrow">Phase {currentStep} von 6 — {step.sublabel}</div>
              <h1 className="step-headline" style={{ fontSize: 22, marginBottom: 2 }}>{step.title}</h1>
              <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>{step.description}</p>
            </div>
            <button className="export-btn" onClick={exportConversation} style={{ marginTop: 4, flexShrink: 0 }}>
              ↓ Exportieren
            </button>
          </div>
          {/* Tab bar */}
          <div style={{ display: 'flex', gap: 0 }}>
            {[
              { id: 'chat', label: 'Gespräch' },
              { id: 'notes', label: 'Notizen' },
              { id: 'tasks', label: `Aufgaben${tasks.filter(t => t.stepId === currentStep && !t.done).length > 0 ? ` (${tasks.filter(t => t.stepId === currentStep && !t.done).length})` : ''}` },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '8px 20px', border: 'none', background: 'none', cursor: 'pointer',
                  fontSize: 12, fontFamily: "'DM Sans', sans-serif", fontWeight: 600,
                  letterSpacing: '0.04em',
                  color: activeTab === tab.id ? 'var(--gold)' : 'var(--muted)',
                  borderBottom: activeTab === tab.id ? '2px solid var(--gold)' : '2px solid transparent',
                  transition: 'all 0.15s', marginBottom: '-1px',
                }}
              >{tab.label}</button>
            ))}
          </div>
        </div>

        {/* TAB: CHAT */}
        {activeTab === 'chat' && (
          <>
            <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '24px 40px' }}>
              {conv.map((msg, i) => (
                <div key={i} style={{
                  marginBottom: 24, display: 'flex', flexDirection: 'column',
                  alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                }}>
                  {msg.role === 'assistant' && (
                    <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>
                      The FBA Architect
                    </div>
                  )}
                  <div style={{
                    maxWidth: '75%',
                    padding: msg.role === 'assistant' ? '0' : '12px 16px',
                    background: msg.role === 'user' ? 'var(--bg-card)' : 'transparent',
                    border: msg.role === 'user' ? '1px solid var(--border)' : 'none',
                    fontSize: 14, color: msg.role === 'assistant' ? 'var(--text)' : 'var(--muted)',
                    lineHeight: 1.75,
                    fontFamily: msg.role === 'assistant' ? "'Playfair Display', serif" : "'DM Sans', sans-serif",
                  }}>
                    <div className="result-body" style={{ fontFamily: 'inherit', fontSize: 'inherit', color: 'inherit', lineHeight: 'inherit' }}>
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--dimmed)', marginTop: 4 }}>{formatTime(msg.timestamp)}</div>
                </div>
              ))}
              {loading && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                  <span style={{ color: 'var(--gold)', fontSize: 10, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' }}>The FBA Architect</span>
                  <span style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                    <span className="typing-dot" />
                    <span className="typing-dot" style={{ animationDelay: '0.15s' }} />
                    <span className="typing-dot" style={{ animationDelay: '0.3s' }} />
                  </span>
                </div>
              )}
            </div>

            {/* Ready banner */}
            {readyToComplete[currentStep] && !completedSteps.has(currentStep) && (
              <div style={{
                margin: '0 40px 8px', padding: '14px 20px',
                background: 'rgba(196,135,90,0.08)', border: '1px solid rgba(196,135,90,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0,
              }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--gold)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 3 }}>Phase abgeschlossen</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>The FBA Architect hat diese Phase als vollständig bewertet.</div>
                </div>
                <button onClick={completeStep} style={{
                  padding: '9px 24px', background: 'var(--gold)', border: 'none',
                  color: '#080B10', fontSize: 12, fontWeight: 700,
                  fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
                  letterSpacing: '0.06em', whiteSpace: 'nowrap', marginLeft: 16,
                }}>Abschließen →</button>
              </div>
            )}

            {/* Input */}
            {!completedSteps.has(currentStep) ? (
              <div style={{ padding: '14px 40px 20px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
                  <textarea
                    value={inputText}
                    onChange={e => setInputText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                    placeholder="Deine Antwort… (Enter senden, Shift+Enter Zeilenumbruch)"
                    style={{
                      flex: 1, background: 'none', border: 'none',
                      borderBottom: '1px solid var(--dimmed)',
                      padding: '8px 0', fontSize: 14, color: 'var(--text)',
                      fontFamily: "'DM Sans', sans-serif", resize: 'none',
                      outline: 'none', minHeight: 44, maxHeight: 120,
                      caretColor: 'var(--gold)', lineHeight: 1.6, transition: 'border-color 0.2s',
                    }}
                    onFocus={e => e.target.style.borderBottomColor = 'var(--gold)'}
                    onBlur={e => e.target.style.borderBottomColor = 'var(--dimmed)'}
                    rows={2} disabled={loading}
                  />
                  <button onClick={sendMessage} disabled={loading || !inputText.trim()} style={{
                    padding: '10px 20px', background: 'none', border: '1px solid var(--border)',
                    color: inputText.trim() ? 'var(--gold)' : 'var(--dimmed)',
                    borderColor: inputText.trim() ? 'rgba(196,135,90,0.4)' : 'var(--border)',
                    fontFamily: "'DM Sans', sans-serif", fontSize: 13,
                    cursor: inputText.trim() ? 'pointer' : 'not-allowed', transition: 'all 0.15s',
                  }}>Senden</button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 8 }}>
                  <div style={{ fontSize: 10, color: 'var(--dimmed)' }}>
                    {userMessageCount} {userMessageCount === 1 ? 'Austausch' : 'Austausche'}
                  </div>
                  {userMessageCount > 0 && !readyToComplete[currentStep] && (
                    <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} style={{
                          width: 18, height: 3,
                          background: i < Math.min(Math.floor(userMessageCount / 2.4), 5)
                            ? 'rgba(196,135,90,0.6)' : 'rgba(196,135,90,0.12)',
                          transition: 'background 0.3s',
                        }} />
                      ))}
                      <span style={{ fontSize: 9, color: 'var(--dimmed)', marginLeft: 4, letterSpacing: '0.06em' }}>TIEFE</span>
                    </div>
                  )}
                </div>
              </div>
            ) : currentStep < 6 ? (
              <div style={{ padding: '16px 40px 24px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
                <button className="next-btn" style={{ marginTop: 0 }} onClick={() => goTo(currentStep + 1)}>
                  Weiter — Phase {currentStep + 1}: {FBA_STEPS[currentStep]?.title} →
                </button>
              </div>
            ) : (
              <div style={{ padding: '16px 40px 24px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
                <div style={{ fontSize: 13, color: 'var(--gold)', letterSpacing: '0.04em' }}>
                  Alle 6 Phasen abgeschlossen. Dein Launch-Plan ist bereit.
                </div>
              </div>
            )}
          </>
        )}

        {/* TAB: NOTES */}
        {activeTab === 'notes' && (
          <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
            {/* Left: textarea */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 28px', borderRight: '1px solid var(--border)' }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 12 }}>
                Notizen — Phase {currentStep}
              </div>
              <textarea
                style={{
                  flex: 1, background: 'transparent', border: 'none',
                  padding: 0, fontSize: 14, color: 'var(--text)',
                  fontFamily: "'DM Sans', sans-serif", resize: 'none',
                  outline: 'none', lineHeight: 1.8, caretColor: 'var(--gold)',
                }}
                placeholder={`Was hast du in dieser Phase gelernt?\n\nWelche Entscheidungen wurden getroffen?\n\nWelche offenen Fragen bleiben?\n\nNächste konkrete Schritte…`}
                value={stepNotes[currentStep] || ''}
                onChange={e => setStepNotes(prev => ({ ...prev, [currentStep]: e.target.value }))}
              />
              <div style={{ fontSize: 10, color: 'var(--dimmed)', marginTop: 8, textAlign: 'right' }}>
                {(stepNotes[currentStep] || '').length} Zeichen · auto-gespeichert
              </div>
            </div>
            {/* Right: context panel */}
            <div style={{ width: 300, flexShrink: 0, padding: '24px 24px', overflowY: 'auto', background: 'var(--bg-deep)' }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 16 }}>
                Gesprächs-Highlights
              </div>
              {conv.filter(m => m.role === 'assistant').slice(-4).map((m, i) => (
                <div key={i} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text)', lineHeight: 1.6 }}>
                    {m.content.replace(/[#*`]/g, '').slice(0, 180)}{m.content.length > 180 ? '…' : ''}
                  </div>
                  <div style={{ fontSize: 9, color: 'var(--dimmed)', marginTop: 4 }}>{formatTime(m.timestamp)}</div>
                </div>
              ))}
              {conv.filter(m => m.role === 'assistant').length === 0 && (
                <div style={{ fontSize: 12, color: 'var(--dimmed)', lineHeight: 1.6 }}>
                  Starte das Gespräch — die wichtigsten Antworten erscheinen hier als Referenz.
                </div>
              )}
              <div style={{ marginTop: 24 }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 12 }}>
                  Notiztipps
                </div>
                {['Haupterkenntnis dieser Phase', 'Offene Fragen an Supplier / Berater', 'Zahlen & Daten die ich noch brauche', 'Entscheidung getroffen?', 'Nächster konkreter Schritt'].map((tip, i) => (
                  <div key={i} style={{ fontSize: 11, color: 'var(--dimmed)', padding: '5px 0', display: 'flex', gap: 8, cursor: 'pointer' }}
                    onClick={() => setStepNotes(prev => ({ ...prev, [currentStep]: (prev[currentStep] || '') + (prev[currentStep] ? '\n\n' : '') + `**${tip}:**\n` }))}>
                    <span style={{ color: 'var(--gold)', flexShrink: 0 }}>+</span> {tip}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: TASKS */}
        {activeTab === 'tasks' && (
          <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
            {/* Left: task list */}
            <div style={{ flex: 1, padding: '24px 28px', overflowY: 'auto', borderRight: '1px solid var(--border)' }}>
              <TaskList
                tasks={tasks.filter(t => t.stepId === currentStep)}
                onAdd={addTask}
                onToggle={toggleTask}
                onDelete={deleteTask}
                title={`Phase ${currentStep} — ${step.title}`}
              />
            </div>
            {/* Right: overview of all steps */}
            <div style={{ width: 300, flexShrink: 0, padding: '24px', overflowY: 'auto', background: 'var(--bg-deep)' }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 16 }}>
                Alle Phasen
              </div>
              {FBA_STEPS.map(s => {
                const stepTasks = tasks.filter(t => t.stepId === s.id);
                const open = stepTasks.filter(t => !t.done).length;
                const done = stepTasks.filter(t => t.done).length;
                const isActive = s.id === currentStep;
                return (
                  <div key={s.id} style={{
                    padding: '10px 12px', marginBottom: 6,
                    background: isActive ? 'var(--bg-card)' : 'transparent',
                    border: isActive ? '1px solid var(--border)' : '1px solid transparent',
                    cursor: 'pointer',
                  }} onClick={() => setCurrentStep(s.id)}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ fontSize: 12, color: isActive ? 'var(--text)' : 'var(--muted)', fontWeight: isActive ? 600 : 400 }}>
                        {s.id}. {s.title}
                      </div>
                      {stepTasks.length > 0 && (
                        <div style={{ fontSize: 10, color: open > 0 ? 'var(--gold)' : 'var(--dimmed)' }}>
                          {open > 0 ? `${open} offen` : `${done} ✓`}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div style={{ marginTop: 20, padding: '12px', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Gesamt</div>
                <div style={{ fontSize: 22, fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}>
                  {tasks.filter(t => !t.done).length}
                  <span style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 4 }}>offen</span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--dimmed)', marginTop: 2 }}>{tasks.filter(t => t.done).length} erledigt</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ── ROOT ─────────────────────────────────────────────────────
export default function App() {
  const [phase, setPhase] = useState('onboarding');
  const [profile, setProfile] = useState(null);
  const [activeProductId, setActiveProductId] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('fba_theme') || 'dark');
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [data, setData] = useState(() => {
    const saved = loadData();
    return saved || { profile: null, products: [], weeklyCheckins: [], snapshots: [] };
  });

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('fba_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  // On mount: check if we have a saved profile → welcome back screen
  useEffect(() => {
    const saved = loadData();
    if (saved?.profile) {
      setProfile(saved.profile);
      setData(saved);
      setPhase('welcome');
    }
  }, []);

  const handleLogout = () => {
    if (!window.confirm('Wirklich abmelden? Alle lokalen Daten werden gelöscht.')) return;
    localStorage.removeItem(LS_KEY);
    setProfile(null);
    setData({ profile: null, products: [], weeklyCheckins: [], snapshots: [] });
    setActiveProductId(null);
    setPhase('onboarding');
  };

  const handleSaveData = useCallback((newData) => {
    setData(newData);
    saveData(newData);
  }, []);

  const handleOnboardingComplete = (answers) => {
    const newData = {
      profile: answers,
      products: [],
      weeklyCheckins: [],
      snapshots: [],
    };
    setProfile(answers);
    handleSaveData(newData);
    setPhase('journal');
  };

  const handleStartCoach = (productId) => {
    setActiveProductId(productId);
    setPhase('coach');
  };

  const handleBackToJournal = () => {
    setPhase('journal');
    setActiveProductId(null);
  };

  const handleStepComplete = (stepId, result) => {
    const today = todayISO();
    const stepData = FBA_STEPS.find(s => s.id === stepId);

    setData(prev => {
      const updatedProducts = prev.products.map(p => {
        if (p.id !== activeProductId) return p;

        const newCompletedSteps = p.completedSteps.includes(stepId)
          ? p.completedSteps
          : [...p.completedSteps, stepId];

        const newCurrentStep = stepId >= p.currentStep
          ? Math.min(stepId + 1, 6)
          : p.currentStep;

        const journalEntry = {
          date: today,
          type: 'step_complete',
          stepId,
          title: `Schritt ${stepId} abgeschlossen — ${stepData?.title || ''}`,
          content: result,
        };

        // Check milestones
        const updatedProduct = {
          ...p,
          completedSteps: newCompletedSteps,
          currentStep: newCurrentStep,
          results: { ...p.results, [stepId]: result },
          journal: [journalEntry, ...p.journal],
          milestonesUnlocked: p.milestonesUnlocked,
        };

        const newMilestones = checkMilestonesForProduct(updatedProduct);
        const milestoneEntries = newMilestones.map(m => ({
          date: today,
          type: 'milestone',
          title: `✦ ${m.title}`,
          content: m.unlockContent,
          unlocks: m.unlocks,
        }));

        return {
          ...updatedProduct,
          milestonesUnlocked: [...updatedProduct.milestonesUnlocked, ...newMilestones.map(m => m.id)],
          journal: [...milestoneEntries, journalEntry, ...p.journal],
        };
      });

      const newData = { ...prev, products: updatedProducts };
      saveData(newData);
      return newData;
    });
  };

  const handleSaveConversations = useCallback((conversations) => {
    setData(prev => {
      const updated = prev.products.map(p => p.id !== activeProductId ? p : { ...p, conversations });
      const newData = { ...prev, products: updated };
      saveData(newData);
      return newData;
    });
  }, [activeProductId]);

  const handleSaveStepNotes = useCallback((stepNotes) => {
    setData(prev => {
      const updated = prev.products.map(p => p.id !== activeProductId ? p : { ...p, stepNotes });
      const newData = { ...prev, products: updated };
      saveData(newData);
      return newData;
    });
  }, [activeProductId]);

  const handleSaveTasks = useCallback((tasks) => {
    setData(prev => {
      const updated = prev.products.map(p => p.id !== activeProductId ? p : { ...p, tasks });
      const newData = { ...prev, products: updated };
      saveData(newData);
      return newData;
    });
  }, [activeProductId]);

  const handleSaveProfile = (updatedProfile) => {
    setProfile(updatedProfile);
    const newData = { ...data, profile: updatedProfile };
    handleSaveData(newData);
  };

  if (phase === 'onboarding') {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (phase === 'welcome') {
    const p = profile || data.profile;
    return (
      <div style={{
        position: 'fixed', inset: 0, background: 'var(--bg-deep)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        animation: 'fadeUp 0.4s ease forwards',
      }}>
        <div style={{ textAlign: 'center', maxWidth: 440 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%', margin: '0 auto 24px',
            background: 'rgba(196,135,90,0.12)', border: '1px solid rgba(196,135,90,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Playfair Display', serif", fontSize: 28, color: 'var(--gold)',
          }}>{p?.name?.charAt(0)?.toUpperCase() || '?'}</div>
          <div style={{
            fontSize: 11, fontWeight: 600, color: 'var(--gold)',
            textTransform: 'uppercase', letterSpacing: '0.18em', marginBottom: 14,
          }}>Willkommen zurück</div>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 36, fontWeight: 500, color: 'var(--text)',
            margin: '0 0 12px', letterSpacing: '-0.5px',
          }}>{p?.name || 'Hey'}</h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 40, lineHeight: 1.6 }}>
            Dein FBA Journal wartet auf dich.
          </p>
          <button className="ob-cta" style={{ width: '100%', marginBottom: 12 }}
            onClick={() => setPhase('journal')}>
            Journal öffnen →
          </button>
          <button
            onClick={handleLogout}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 12, color: 'var(--muted)', fontFamily: "'DM Sans', sans-serif",
              letterSpacing: '0.04em', transition: 'color 0.2s',
            }}
            onMouseOver={e => e.currentTarget.style.color = '#F87171'}
            onMouseOut={e => e.currentTarget.style.color = 'var(--muted)'}
          >
            Abmelden & Daten löschen
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'journal') {
    return (
      <>
        <Journal
          profile={profile || data.profile}
          data={data}
          onSaveData={handleSaveData}
          onStartCoach={handleStartCoach}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={toggleTheme}
          onEditProfile={() => setShowProfileEdit(true)}
        />
        {showProfileEdit && (
          <ProfileEditModal
            profile={profile || data.profile}
            onSave={handleSaveProfile}
            onClose={() => setShowProfileEdit(false)}
          />
        )}
      </>
    );
  }

  // phase === 'coach'
  const activeProduct = data.products.find(p => p.id === activeProductId) || null;
  return (
    <Coach
      profile={profile || data.profile}
      product={activeProduct}
      onBack={handleBackToJournal}
      onStepComplete={handleStepComplete}
      onSaveConversations={handleSaveConversations}
      onSaveStepNotes={handleSaveStepNotes}
      onSaveTasks={handleSaveTasks}
      onLogout={handleLogout}
      theme={theme}
      onToggleTheme={toggleTheme}
    />
  );
}
