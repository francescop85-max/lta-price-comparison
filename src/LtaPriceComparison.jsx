import { useState, useMemo, Fragment } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────
// inf = Infosapiens (LTA-3, UA23NF088-LTA-3), kiis = KIIS (LTA-1, UA23NF088-LTA-1)
// Unit prices in USD incl. VAT. null = service not offered by KIIS.
// Note: KIIS item 23 (CATI 10–20 min random, 6.36) — verify against signed contract.

const DATA = [
  // ── Preparation of Survey ──────────────────────────────────────────────────
  { id: 1,  cat: "Preparation of Survey",            item: "Preparation of survey – up to 30 min",                      unit: "1 script",        inf: 135.00,  kiis: 207.24  },
  { id: 2,  cat: "Preparation of Survey",            item: "Preparation of survey – 30–60 min",                         unit: "1 script",        inf: 243.00,  kiis: 311.04  },
  { id: 3,  cat: "Preparation of Survey",            item: "Preparation of survey – 60–90 min",                         unit: "1 script",        inf: 324.00,  kiis: 434.84  },
  // ── Survey Translation ─────────────────────────────────────────────────────
  { id: 4,  cat: "Survey Translation",               item: "Survey translation – up to 30 min (Ukr+Rus only)",           unit: "1 script",        inf: 50.00,   kiis: 67.32   },
  { id: 5,  cat: "Survey Translation",               item: "Survey translation – 30–60 min (Ukr+Rus only)",              unit: "1 script",        inf: 100.00,  kiis: 101.04  },
  { id: 6,  cat: "Survey Translation",               item: "Survey translation – 60–90 min (Ukr+Rus only)",              unit: "1 script",        inf: 150.00,  kiis: 134.76  },
  // ── Enumerator Training ────────────────────────────────────────────────────
  { id: 7,  cat: "Enumerator Training",              item: "Enumerator training – Ukrainian, no simultaneous",            unit: "1 training",      inf: 694.00,  kiis: 44.64   },
  { id: 8,  cat: "Enumerator Training",              item: "Enumerator training – Ukr + Eng, simultaneous",              unit: "1 training",      inf: 855.00,  kiis: 122.40  },
  // ── On-site Monitoring ─────────────────────────────────────────────────────
  { id: 9,  cat: "On-site Monitoring (OSM)",         item: "OSM checklist (w/ beneficiary/partner interview) – ≤30 min",  unit: "1 visit",         inf: 68.00,   kiis: 123.64  },
  { id: 10, cat: "On-site Monitoring (OSM)",         item: "OSM checklist (w/ beneficiary/partner interview) – ≤60 min",  unit: "1 visit",         inf: 102.00,  kiis: 154.32  },
  // ── Focus Group Discussion ─────────────────────────────────────────────────
  { id: 11, cat: "Focus Group Discussion (FGD)",     item: "FGD – online",                                                unit: "1 FGD",           inf: 935.00,  kiis: 1260.00 },
  { id: 12, cat: "Focus Group Discussion (FGD)",     item: "FGD – F2F format",                                            unit: "1 FGD",           inf: 1170.00, kiis: 1380.00 },
  { id: 13, cat: "Focus Group Discussion (FGD)",     item: "FGD – summary report (up to 5 FGDs)",                         unit: "1 report",        inf: 500.00,  kiis: 336.00  },
  // ── In-depth Interview ─────────────────────────────────────────────────────
  { id: 14, cat: "In-depth Interview (IDI)",         item: "IDI – online",                                                unit: "1 IDI",           inf: 337.00,  kiis: 525.60  },
  { id: 15, cat: "In-depth Interview (IDI)",         item: "IDI – F2F",                                                   unit: "1 IDI",           inf: 367.00,  kiis: 539.04  },
  { id: 16, cat: "In-depth Interview (IDI)",         item: "IDI – summary report (up to 5 IDIs)",                         unit: "1 report",        inf: 400.00,  kiis: 336.00  },
  // ── Market Monitoring ──────────────────────────────────────────────────────
  { id: 17, cat: "Market Monitoring",                item: "Market monitoring – retailer interview",                      unit: "1 interview",     inf: 28.00,   kiis: 127.08  },
  { id: 18, cat: "Market Monitoring",                item: "Market monitoring – checklist",                               unit: "1 checklist",     inf: 16.00,   kiis: 95.16   },
  // ── F2F Household Survey ───────────────────────────────────────────────────
  { id: 19, cat: "F2F Household Survey",             item: "F2F household survey – up to 30 min",                         unit: "1 interview",     inf: 8.67,    kiis: 15.00   },
  { id: 20, cat: "F2F Household Survey",             item: "F2F household survey – 30–60 min",                            unit: "1 interview",     inf: 17.17,   kiis: 20.40   },
  { id: 21, cat: "F2F Household Survey",             item: "F2F household survey – 60–90 min",                            unit: "1 interview",     inf: 28.45,   kiis: 25.80   },
  // ── CATI – Random Sampling ─────────────────────────────────────────────────
  { id: 22, cat: "CATI – Random Sampling",           item: "CATI – up to 10 min (random)",                                unit: "1 interview",     inf: 2.94,    kiis: 5.88    },
  { id: 23, cat: "CATI – Random Sampling",           item: "CATI – 10–20 min (random)",                                   unit: "1 interview",     inf: 5.11,    kiis: 6.36    },
  { id: 24, cat: "CATI – Random Sampling",           item: "CATI – 20–30 min (random)",                                   unit: "1 interview",     inf: 7.34,    kiis: 8.16    },
  { id: 25, cat: "CATI – Random Sampling",           item: "CATI – 30–40 min (random)",                                   unit: "1 interview",     inf: 12.13,   kiis: 13.44   },
  { id: 26, cat: "CATI – Random Sampling",           item: "CATI – 40–50 min (random)",                                   unit: "1 interview",     inf: 17.14,   kiis: 18.72   },
  // ── CATI – Quota Sampling ──────────────────────────────────────────────────
  { id: 27, cat: "CATI – Quota Sampling",            item: "CATI – up to 10 min (quota)",                                 unit: "1 interview",     inf: 3.04,    kiis: 6.48    },
  { id: 28, cat: "CATI – Quota Sampling",            item: "CATI – 10–20 min (quota)",                                    unit: "1 interview",     inf: 5.29,    kiis: 7.80    },
  { id: 29, cat: "CATI – Quota Sampling",            item: "CATI – 20–30 min (quota)",                                    unit: "1 interview",     inf: 7.62,    kiis: 9.48    },
  { id: 30, cat: "CATI – Quota Sampling",            item: "CATI – 30–40 min (quota)",                                    unit: "1 interview",     inf: 12.50,   kiis: 14.76   },
  { id: 31, cat: "CATI – Quota Sampling",            item: "CATI – 40–50 min (quota)",                                    unit: "1 interview",     inf: 17.60,   kiis: 20.04   },
  // ── Outgoing Call (beneficiary lists) ─────────────────────────────────────
  { id: 32, cat: "Outgoing Call",                    item: "Outgoing call – up to 10 min",                                unit: "1 interview",     inf: 2.90,    kiis: 5.04    },
  { id: 33, cat: "Outgoing Call",                    item: "Outgoing call – 10–20 min",                                   unit: "1 interview",     inf: 4.97,    kiis: 5.52    },
  { id: 34, cat: "Outgoing Call",                    item: "Outgoing call – 20–30 min",                                   unit: "1 interview",     inf: 7.15,    kiis: 6.96    },
  { id: 35, cat: "Outgoing Call",                    item: "Outgoing call – 30–40 min",                                   unit: "1 interview",     inf: 11.85,   kiis: 9.42    },
  { id: 36, cat: "Outgoing Call",                    item: "Outgoing call – 40–50 min",                                   unit: "1 interview",     inf: 16.76,   kiis: 11.88   },
  // ── Analysis Reports ───────────────────────────────────────────────────────
  { id: 37, cat: "Analysis Reports",                 item: "Analysis report – quantitative, ≤20 min questionnaire",      unit: "1 report",        inf: 700.00,  kiis: 866.88  },
  { id: 38, cat: "Analysis Reports",                 item: "Analysis report – quantitative, 20–60 min questionnaire",    unit: "1 report",        inf: 1400.00, kiis: 1360.80 },
  { id: 39, cat: "Analysis Reports",                 item: "Analysis report – qualitative, ≤20 min questionnaire",       unit: "1 report",        inf: 700.00,  kiis: null    },
  { id: 40, cat: "Analysis Reports",                 item: "Analysis report – qualitative, 20–60 min questionnaire",     unit: "1 report",        inf: 1400.00, kiis: null    },
  // ── Translation ────────────────────────────────────────────────────────────
  { id: 41, cat: "Translation",                      item: "Analytical report translation into English",                  unit: "1 page",          inf: 9.80,    kiis: 9.60    },
  { id: 42, cat: "Translation",                      item: "Simultaneous translation",                                    unit: "1 hour",          inf: 93.00,   kiis: 96.96   },
  // ── Time Rates ─────────────────────────────────────────────────────────────
  { id: 43, cat: "Time Rates",                       item: "Senior team member",                                          unit: "1 working hour",  inf: 18.00,   kiis: 13.20   },
  { id: 44, cat: "Time Rates",                       item: "Middle team member",                                          unit: "1 working hour",  inf: 17.00,   kiis: 9.48    },
  { id: 45, cat: "Time Rates",                       item: "Junior team member",                                          unit: "1 working hour",  inf: 10.00,   kiis: 5.40    },
];

const CATS = ["All", ...[...new Set(DATA.map(d => d.cat))]];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const f$ = v => `$${v.toFixed(2)}`;
const fAbs = v => `$${Math.abs(v).toFixed(2)}`;

// ─── COLOUR TOKENS ───────────────────────────────────────────────────────────
const C = {
  navy:    "#0f2a4a",
  blue:    "#1a5276",
  accent:  "#1f78b4",
  infBlue: "#2e86c1",
  kiisGreen:"#1a7a5e",
  green:   "#1b7a3e",
  red:     "#a93226",
  amber:   "#9a7d0a",
  light:   "#f4f7fb",
  border:  "#d5e0ee",
  text:    "#1c2b3a",
  muted:   "#6b7e94",
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function LTAPriceComparison() {
  const [qtys, setQtys]   = useState({});
  const [cat, setCat]     = useState("All");
  const [showNotes, setShowNotes] = useState(false);

  const getQty = id => {
    const v = parseFloat(qtys[id]);
    return isNaN(v) || v < 0 ? 0 : v;
  };

  const setQty = (id, val) => setQtys(q => ({ ...q, [id]: val }));

  // Filtered & grouped for table
  const visible = cat === "All" ? DATA : DATA.filter(d => d.cat === cat);
  const grouped = useMemo(() => {
    const g = {};
    visible.forEach(r => { (g[r.cat] = g[r.cat] || []).push(r); });
    return g;
  }, [cat]);

  // Grand totals (always over ALL items, not just visible)
  const { infGrand, kiisGrand, hasNA } = useMemo(() => {
    let i = 0, k = 0, na = false;
    DATA.forEach(r => {
      const q = getQty(r.id);
      if (q > 0) {
        i += q * r.inf;
        if (r.kiis !== null) k += q * r.kiis;
        else na = true;
      }
    });
    return { infGrand: i, kiisGrand: k, hasNA: na };
  }, [qtys]);

  const saving = kiisGrand - infGrand;           // positive → KIIS more expensive
  const infWins = saving > 0.005;
  const kiisWins = saving < -0.005;
  const anyQty = infGrand > 0 || kiisGrand > 0;

  // ── Row calculations ──────────────────────────────────────────────────────
  const rowCalc = r => {
    const q   = getQty(r.id);
    const pct = r.kiis !== null ? (r.kiis - r.inf) / r.inf * 100 : null;
    const dif = r.kiis !== null ? r.kiis - r.inf : null;
    return {
      q,
      pct,
      dif,
      infT:  q * r.inf,
      kiisT: r.kiis !== null ? q * r.kiis : null,
      infLow:  r.kiis !== null && r.inf  < r.kiis,
      kiisLow: r.kiis !== null && r.kiis < r.inf,
      bigDiff: pct !== null && Math.abs(pct) >= 50,
    };
  };

  // ── Styles ────────────────────────────────────────────────────────────────
  const s = {
    page:   { fontFamily: "'Georgia', 'Times New Roman', serif", background: C.light, minHeight: "100vh", color: C.text },
    header: { background: `linear-gradient(160deg, ${C.navy} 0%, ${C.blue} 100%)`, color: "#fff", padding: "20px 24px 16px" },
    hTitle: { margin: 0, fontSize: "20px", fontWeight: 700, letterSpacing: "-0.3px" },
    hSub:   { margin: "4px 0 0", fontSize: "12px", opacity: 0.65, fontFamily: "'Arial', sans-serif" },
    badge:  (bg, border) => ({ background: bg, border: `1.5px solid ${border}`, borderRadius: "6px", padding: "8px 14px", textAlign: "center", fontSize: "13px" }),
    cards:  { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", padding: "16px 24px", background: "#fff", borderBottom: `1px solid ${C.border}` },
    card:   (accent) => ({ borderLeft: `4px solid ${accent}`, borderRadius: "6px", padding: "12px 16px", background: "#f0f5fc" }),
    cardLbl:{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.8px", color: C.muted, fontFamily: "Arial, sans-serif" },
    cardVal:{ fontSize: "26px", fontWeight: 700, marginTop: "3px" },
    ctrl:   { background: "#fff", borderBottom: `2px solid ${C.border}`, padding: "10px 24px", display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" },
    btn:    (active) => ({ padding: "4px 10px", fontSize: "11px", borderRadius: "4px", fontFamily: "Arial, sans-serif",
                border: `1px solid ${active ? C.accent : C.border}`, background: active ? C.accent : "#fff",
                color: active ? "#fff" : C.muted, cursor: "pointer", fontWeight: active ? 700 : 400 }),
    th:     (align="left", bg="transparent", w) => ({ padding: "9px 8px", textAlign: align, background: bg,
              borderRight: `1px solid rgba(255,255,255,0.12)`, color: "#fff", fontSize: "12px",
              fontFamily: "Arial, sans-serif", fontWeight: 700, whiteSpace: "nowrap", ...(w ? {width: w} : {}) }),
    catRow: { background: "#dde8f5" },
    td:     (align="left", extra={}) => ({ padding: "7px 8px", textAlign: align, borderRight: `1px solid ${C.border}`, ...extra }),
    inp:    { width: "58px", padding: "4px 6px", border: `1px solid ${C.border}`, borderRadius: "4px",
              textAlign: "center", fontSize: "13px", fontFamily: "Arial, sans-serif", outline: "none", color: C.text },
    foot:   { padding: "14px 24px 20px", background: "#fff", borderTop: `1px solid ${C.border}`,
              fontSize: "11px", color: C.muted, lineHeight: 1.7, fontFamily: "Arial, sans-serif" },
  };

  // ── Summary card ──────────────────────────────────────────────────────────
  const SummaryCard = ({ label, value, accent, winner, naWarn }) => (
    <div style={{ ...s.card(accent) }}>
      <div style={s.cardLbl}>{label}</div>
      <div style={{ ...s.cardVal, color: accent }}>{f$(value)}</div>
      {winner && <div style={{ fontSize: "11px", color: C.green, fontWeight: 700, marginTop: "2px", fontFamily: "Arial, sans-serif" }}>✓ Lower overall cost</div>}
      {naWarn && <div style={{ fontSize: "10px", color: C.amber, marginTop: "2px", fontFamily: "Arial, sans-serif" }}>⚠ Excl. items not offered by KIIS</div>}
    </div>
  );

  return (
    <div style={s.page}>
      {/* ── HEADER ───────────────────────────────────────────────────────── */}
      <div style={s.header}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
          <div>
            <div style={{ fontSize: "10px", letterSpacing: "2px", opacity: 0.55, marginBottom: "6px", fontFamily: "Arial, sans-serif" }}>
              UA23NF088 · LTA PRICE COMPARISON TOOL
            </div>
            <h1 style={s.hTitle}>Infosapiens (LTA-3) vs. KIIS (LTA-1)</h1>
            <p style={s.hSub}>Unit prices in USD incl. VAT · Enter quantities to compute and compare vendor totals</p>
          </div>
          <div style={{ display: "flex", gap: "10px", flexShrink: 0 }}>
            <div style={s.badge("rgba(31,120,180,0.25)", "#4fc3f7")}>
              <div style={{ fontWeight: 700, fontSize: "14px" }}>Infosapiens</div>
              <div style={{ fontSize: "10px", opacity: 0.75 }}>LTA-3</div>
            </div>
            <div style={s.badge("rgba(26,122,94,0.25)", "#4db6ac")}>
              <div style={{ fontWeight: 700, fontSize: "14px" }}>KIIS</div>
              <div style={{ fontSize: "10px", opacity: 0.75 }}>LTA-1</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── SUMMARY CARDS ────────────────────────────────────────────────── */}
      <div style={s.cards}>
        <SummaryCard label="Infosapiens Total (LTA-3)" value={infGrand} accent={C.infBlue}
          winner={anyQty && infWins} />
        <SummaryCard label="KIIS Total (LTA-1)" value={kiisGrand} accent={C.kiisGreen}
          winner={anyQty && kiisWins} naWarn={hasNA} />
        <div style={{ ...s.card(anyQty ? (infWins ? C.infBlue : kiisWins ? C.kiisGreen : C.muted) : C.muted) }}>
          <div style={s.cardLbl}>Cost Differential (KIIS minus Infosapiens)</div>
          {!anyQty
            ? <div style={{ fontSize: "13px", color: C.muted, marginTop: "10px", fontFamily: "Arial, sans-serif" }}>Enter quantities above to compare totals</div>
            : <>
                <div style={{ ...s.cardVal, color: infWins ? C.infBlue : kiisWins ? C.kiisGreen : C.muted }}>
                  {saving > 0 ? "+" : saving < 0 ? "−" : ""}{fAbs(saving)}
                </div>
                <div style={{ fontSize: "11px", color: C.text, marginTop: "2px", fontFamily: "Arial, sans-serif" }}>
                  {infWins  ? `Infosapiens is cheaper by ${(Math.abs(saving) / kiisGrand * 100).toFixed(1)}%`
                  : kiisWins ? `KIIS is cheaper by ${(Math.abs(saving) / infGrand * 100).toFixed(1)}%`
                  : "Equal cost"}
                </div>
              </>
          }
        </div>
      </div>

      {/* ── CONTROLS ─────────────────────────────────────────────────────── */}
      <div style={s.ctrl}>
        <span style={{ fontSize: "12px", fontWeight: 700, color: C.muted, fontFamily: "Arial, sans-serif", marginRight: "4px" }}>Category:</span>
        {CATS.map(c => (
          <button key={c} style={s.btn(cat === c)} onClick={() => setCat(c)}>{c}</button>
        ))}
        <label style={{ marginLeft: "auto", fontSize: "12px", color: C.muted, display: "flex", alignItems: "center", gap: "5px", cursor: "pointer", fontFamily: "Arial, sans-serif" }}>
          <input type="checkbox" checked={showNotes} onChange={e => setShowNotes(e.target.checked)} />
          Show item descriptions
        </label>
        <button onClick={() => setQtys({})} style={{ ...s.btn(false), marginLeft: "8px" }}>Reset all</button>
      </div>

      {/* ── TABLE ────────────────────────────────────────────────────────── */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
          <thead>
            <tr style={{ background: C.navy, position: "sticky", top: 0, zIndex: 2 }}>
              <th style={s.th("center", C.navy, "36px")}>#</th>
              <th style={s.th("left",   C.navy)}>Service Item</th>
              <th style={s.th("center", C.navy, "80px")}>Unit</th>
              <th style={s.th("center", C.navy, "66px")}>Qty</th>
              <th style={s.th("right", "#173d6b", "108px")}>
                Infosapiens<br/><span style={{fontSize:"10px", fontWeight:400, opacity:0.7}}>Unit price</span>
              </th>
              <th style={s.th("right", "#0f3d2e", "108px")}>
                KIIS<br/><span style={{fontSize:"10px", fontWeight:400, opacity:0.7}}>Unit price</span>
              </th>
              <th style={s.th("right", "#2a2a2a", "88px")}>
                % Diff<br/><span style={{fontSize:"10px", fontWeight:400, opacity:0.7}}>KIIS vs Inf.</span>
              </th>
              <th style={s.th("right", "#2a2a2a", "96px")}>
                USD Diff<br/><span style={{fontSize:"10px", fontWeight:400, opacity:0.7}}>KIIS vs Inf.</span>
              </th>
              <th style={s.th("right", "#173d6b", "108px")}>
                Total — Inf.<br/><span style={{fontSize:"10px", fontWeight:400, opacity:0.7}}>Qty × price</span>
              </th>
              <th style={{ ...s.th("right", "#0f3d2e", "108px"), borderRight: "none" }}>
                Total — KIIS<br/><span style={{fontSize:"10px", fontWeight:400, opacity:0.7}}>Qty × price</span>
              </th>
            </tr>
          </thead>

          <tbody>
            {Object.entries(grouped).map(([catName, rows]) => (
              <Fragment key={catName}>
                {/* Category header row */}
                <tr style={s.catRow}>
                  <td colSpan={10} style={{ padding: "5px 10px", fontWeight: 700, fontSize: "11px", color: C.blue,
                    textTransform: "uppercase", letterSpacing: "1px", fontFamily: "Arial, sans-serif",
                    borderBottom: `1px solid ${C.border}` }}>
                    {catName}
                  </td>
                </tr>

                {rows.map((r, i) => {
                  const { q, pct, dif, infT, kiisT, infLow, kiisLow, bigDiff } = rowCalc(r);
                  const even = i % 2 === 0;
                  const rowBg = even ? "#ffffff" : "#f7f9fc";

                  const pctColor = pct === null ? C.amber : pct < 0 ? C.green : pct > 0 ? C.red : C.muted;
                  const difColor = dif === null ? C.amber : dif < 0 ? C.green : dif > 0 ? C.red : C.muted;

                  return (
                    <tr key={r.id} style={{ background: rowBg, borderBottom: `1px solid ${C.border}` }}>
                      {/* # */}
                      <td style={{ ...s.td("center"), color: C.muted, fontSize: "11px", fontFamily: "Arial, sans-serif" }}>{r.id}</td>

                      {/* Item name */}
                      <td style={s.td("left")}>
                        <span style={{ fontWeight: 500 }}>{r.item}</span>
                        {bigDiff && r.kiis !== null && (
                          <span title="Price difference ≥50% — verify scope/deliverable before ordering"
                            style={{ marginLeft: "6px", fontSize: "11px", color: C.amber }}>⚠</span>
                        )}
                        {showNotes && r.kiis === null && (
                          <div style={{ fontSize: "11px", color: C.amber, marginTop: "2px", fontFamily: "Arial, sans-serif" }}>
                            Not offered by KIIS (n/a for qualitative data)
                          </div>
                        )}
                      </td>

                      {/* Unit */}
                      <td style={{ ...s.td("center"), color: C.muted, fontSize: "11px", fontFamily: "Arial, sans-serif" }}>{r.unit}</td>

                      {/* Qty input */}
                      <td style={s.td("center")}>
                        <input
                          type="number" min="0" step="1"
                          value={qtys[r.id] ?? ""}
                          placeholder="0"
                          onChange={e => setQty(r.id, e.target.value)}
                          style={s.inp}
                        />
                      </td>

                      {/* Infosapiens unit price */}
                      <td style={{ ...s.td("right"), background: infLow ? "#e8f5e9" : "transparent",
                          fontWeight: infLow ? 700 : 400, color: infLow ? C.green : C.text }}>
                        {f$(r.inf)} {infLow && <span style={{fontSize:"10px"}}>✓</span>}
                      </td>

                      {/* KIIS unit price */}
                      <td style={{ ...s.td("right"),
                          background: r.kiis === null ? "#fffde7" : kiisLow ? "#e8f5e9" : "transparent",
                          fontWeight: kiisLow ? 700 : 400,
                          color: r.kiis === null ? C.amber : kiisLow ? C.green : C.text }}>
                        {r.kiis !== null ? f$(r.kiis) : "N/A ²"} {kiisLow && <span style={{fontSize:"10px"}}>✓</span>}
                      </td>

                      {/* % Diff */}
                      <td style={{ ...s.td("right"), color: pctColor, fontWeight: 600,
                          fontFamily: "Arial, sans-serif", fontSize: "12px",
                          background: bigDiff ? "#fff8e1" : "transparent" }}>
                        {pct !== null
                          ? <>{pct >= 0 ? "+" : "−"}{Math.abs(pct).toFixed(1)}%<br/>
                              <span style={{fontSize:"10px", fontWeight:400, color: C.muted}}>
                                {pct < 0 ? "KIIS lower" : pct > 0 ? "KIIS higher" : "Equal"}
                              </span></>
                          : <span style={{color: C.amber}}>—</span>}
                      </td>

                      {/* USD Diff */}
                      <td style={{ ...s.td("right"), color: difColor, fontWeight: 600, fontFamily: "Arial, sans-serif", fontSize: "12px" }}>
                        {dif !== null
                          ? <>{dif >= 0 ? "+" : "−"}{fAbs(dif)}</>
                          : <span style={{color: C.amber}}>—</span>}
                      </td>

                      {/* Total Infosapiens */}
                      <td style={{ ...s.td("right"), color: q > 0 ? C.infBlue : "#ccc",
                          fontWeight: q > 0 ? 700 : 400, fontFamily: "Arial, sans-serif" }}>
                        {q > 0 ? f$(infT) : "—"}
                      </td>

                      {/* Total KIIS */}
                      <td style={{ ...s.td("right"), borderRight: "none",
                          color: q > 0 && kiisT !== null ? C.kiisGreen : "#ccc",
                          fontWeight: q > 0 && kiisT !== null ? 700 : 400, fontFamily: "Arial, sans-serif" }}>
                        {q > 0 ? (kiisT !== null ? f$(kiisT) : <span style={{color: C.amber}}>N/A ²</span>) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </Fragment>
            ))}
          </tbody>

          {/* ── TOTALS FOOTER ROW ──────────────────────────────────────────── */}
          <tfoot>
            <tr style={{ background: C.navy, color: "#fff", fontFamily: "Arial, sans-serif", fontWeight: 700 }}>
              <td colSpan={8} style={{ padding: "10px 10px", textAlign: "right", fontSize: "12px", letterSpacing: "0.5px", textTransform: "uppercase" }}>
                Grand Total (all quantities entered)
              </td>
              <td style={{ padding: "10px 8px", textAlign: "right", fontSize: "15px", background: "rgba(79,195,247,0.2)", borderLeft: `1px solid rgba(255,255,255,0.12)` }}>
                {f$(infGrand)}
              </td>
              <td style={{ padding: "10px 8px", textAlign: "right", fontSize: "15px", background: "rgba(77,182,172,0.2)" }}>
                {f$(kiisGrand)}
                {hasNA && <sup style={{fontSize:"9px", opacity:0.7}}>*</sup>}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* ── FOOTNOTES ────────────────────────────────────────────────────── */}
      <div style={s.foot}>
        <strong style={{ color: C.text }}>Notes &amp; Disclaimers</strong><br />
        <sup>1</sup> <strong>% Diff / USD Diff</strong>: expressed as KIIS minus Infosapiens. Positive (+) = KIIS more expensive; negative (−) = KIIS cheaper. ✓ marks the lower-priced vendor per line item. ⚠ flags items with ≥50% price difference — verify the scope and deliverable specification before ordering.<br />
        <sup>2</sup> <strong>N/A (KIIS, items 39–40)</strong>: KIIS does not offer qualitative data analysis reports; per vendor's price list, simple frequency-table analysis is not applicable to qualitative data.<br />
        <sup>3</sup> <strong>VAT (KIIS)</strong>: KIIS has been exempt from VAT since 01 April 2022 for the duration of martial law in Ukraine; prices will increase once martial law ends.<br />
        <sup>4</sup> <strong>Payment currency (Infosapiens)</strong>: Payment will be made by WFP in UAH at UN Operational Rates of Exchange (treasury.un.org/operationalrates) on the date of payment.<br />
        <sup>5</sup> <strong>Verification</strong>: All prices sourced from Annex III Price Lists of the respective LTA agreements. Always verify against the original signed contracts before placing orders. Item 23 (CATI 10–20 min random, KIIS $6.36) should be confirmed against the LTA-1 original document.
      </div>
    </div>
  );
}
