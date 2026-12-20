/* Public research replay. Core files are public assets. The review workflow
   controls when this run consults its fourth region, not access to the data. */
(() => {
  "use strict";
  const root = new URL("./study/", document.currentScript?.src || document.baseURI);
  const sessions = new Map();
  const cores = new Map();
  let ready;
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const copy = data => JSON.parse(JSON.stringify(data));
  const compact = data => JSON.parse(JSON.stringify(data, (key, value) => key === "cells" ? undefined : value));
  const hex = bytes => Array.from(bytes, x => x.toString(16).padStart(2, "0")).join("");
  const now = () => new Date().toISOString();
  const percent = x => (100 * x).toFixed(1) + "%";
  const sign = (x, n = 2) => (x > 0 ? "+" : "") + x.toFixed(n);
  const name = pair => pair.replace("_", " × ");
  const sort = a => [...a].sort((x, y) => x - y);
  const median = a => sort(a)[1];
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const sd = a => {
    const center = mean(a);
    return Math.sqrt(mean(a.map(v => (v - center) ** 2)));
  };
  const route = {
    audit: "audit", rank: "audit", support: "audit", grid: "audit",
    budget: "compare", phenotype: "compare", runtime: "compare", compare: "compare",
    method: "explain", explain: "explain", features: "explain", neuron: "explain",
    sources: "sources", refuse: "refuse"
  };

  async function load(path, checksum) {
    const resp = await fetch(new URL(path, root));
    if (!resp.ok) throw new Error("Study asset unavailable. Reload this page and try again.");
    const buffer = await resp.arrayBuffer();
    if (checksum) {
      if (!globalThis.crypto?.subtle) throw new Error("Use HTTPS or localhost to verify study files.");
      const actual = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", buffer)));
      if (actual !== checksum) throw new Error("Core file failed its checksum. Analysis stopped.");
    }
    return JSON.parse(new TextDecoder().decode(buffer));
  }

  function study() {
    if (!ready) {
      ready = load("catalog.json").then(v => {
        if (v.schema !== 1 || v.catalog.patients.length !== 35 || v.catalog.pairs.length !== 21 ||
            v.source !== "416cc3926a7a900ce3b22a33be699535ca35ae85fca4585a8ba5dad6d7f3c677") {
          throw new Error("Unexpected study release.");
        }
        return v;
      }).catch(err => { ready = null; throw err; });
    }
    return ready;
  }

  function core(s, pid, id) {
    if (!own(s.coreHashes, id) || !/^\d{1,2}_[AB]$/.test(id)) throw new Error("Unknown tissue core.");
    if (!cores.has(id)) {
      const task = load("cores/" + id + ".json", s.coreHashes[id]).then(c => {
        if (c.core !== id || c.patient !== pid || !c.cells.length || Object.keys(c.rows).length !== 21) {
          throw new Error("Inconsistent core metadata.");
        }
        return c;
      }).catch(err => { cores.delete(id); throw err; });
      cores.set(id, task);
    }
    return cores.get(id);
  }

  function validate(s, request) {
    const patient = s.catalog.patients.find(p => p.id === request.patient);
    if (!patient || !patient.cores.includes(request.hidden) || !s.catalog.pairs.some(p => p.id === request.pair)) {
      throw new Error("Choose a patient, listed pair and core from the same patient.");
    }
    const ids = patient.cores.filter(id => id !== request.hidden);
    if (new Set(ids).size !== 3 || ids.length !== 3) throw new Error("Exactly three visible cores required.");
    return ids;
  }

  function display(c, pair) {
    const {n, O, E, L5, L20, local, gridE, L} = c.rows[pair];
    return {id: c.core, n, O, E, L5, L20, local, gridE, score: L, cells: c.cells};
  }

  function decide(rows) {
    const votes = rows.map(r => r.L);
    const positive = median(votes) > 0;
    const reasons = [];
    if (rows.some(r => r.E < 5)) reasons.push("fewer than 5 expected edges in a visible core");
    if (Math.min(...votes) <= 0 && Math.max(...votes) >= 0) reasons.push("the three 10-neighbor signs are split or tied");
    for (const k of [5, 20]) {
      if (rows.filter(r => positive ? r["L" + k] > 0 : r["L" + k] < 0).length < 2) {
        reasons.push("no supporting majority at " + k + " neighbors");
      }
    }
    return {
      decision: reasons.length ? "defer" : "report",
      direction: positive ? "enriched" : "depleted",
      reason: reasons.length ? "Review required because " + reasons.join(", ") + "." :
        "All three signs agree. Every core has at least 5 expected edges and both alternate scales support the same direction."
    };
  }

  // Recompute both regressions from three visible inputs, using only the
  // coefficients and scaling statistics learned without this patient.
  function infer(fold, rows, pair) {
    if (rows.length !== 3) throw new Error("Inference requires three visible cores.");
    const [a,b] = pair.split("_");
    const col = key => rows.map(r => r[key]);
    const E = sort(col("E").map(Math.log1p));
    const A = rows.map(r => r.na / r.n), B = rows.map(r => r.nb / r.n);
    const L = col("L"), S = col("local");
    const fields = {
      [pair]: 1, small: E[0], middle: E[1], large: E[2],
      "same type": Number(a === b), "median share A": median(A), "median share B": median(B),
      "log min expected": E[0], "log median expected": E[1],
      "SD share A": sd(A), "SD share B": sd(B),
      "median L": median(L), "mean L": mean(L), "SD of L": sd(L),
      "positive count": L.filter(v => v > 0).length, "minimum L": Math.min(...L), "maximum L": Math.max(...L),
      "median local L": median(S), "local SD": sd(S),
      "5-neighbor median": median(col("L5")), "20-neighbor median": median(col("L20"))
    };
    const terms = {};
    function logistic(model, keep = false) {
      let logit = model.bias;
      for (const [key, [mu, sigma, weight]] of Object.entries(model.weights)) {
        const contribution = ((fields[key] ?? 0) - mu) * weight / sigma;
        logit += contribution;
        if (keep) terms[key] = contribution;
      }
      if (!Number.isFinite(logit)) throw new Error("Invalid model score.");
      return 1 / (1 + Math.exp(-logit));
    }
    const probability = logistic(fold.fusion, true);
    const qc = logistic(fold.qc);
    return {
      probability, qc, joint: qc * Math.max(probability, 1 - probability), terms, intercept: fold.fusion.bias,
      direction: probability >= 0.5 ? "enriched" : "depleted",
      decision: probability >= 0.8 || probability <= 0.2 ? "report" : "defer"
    };
  }

  function describeCohort(s, topic) {
    const {scores, budget, phenotype: ph, models: m, runtime: r} = s.summary;
    if (topic === "phenotype") {
      return `Across ${s.catalog.patients.length} held-out patients, the combined model reached AUROC ${ph.combined.toFixed(3)} using four cores, compared with ${ph.composition.toFixed(3)} for composition alone. With two cores, AUROC was ${ph.two.toFixed(3)}. Changing which two were chosen changed the predicted class for ${ph.changes}/35 patients. Deliberate sampling limits generalization.`;
    }
    if (topic === "runtime") {
      return `The original training run on ${r.device} took ${r.wall_s.toFixed(2)} s for the neural stage (35 folds × 5 seeds) with ${r.peak_tensor_mib.toFixed(1)} MiB peak allocated tensors. Median CPU tree time was ${r.tree_us_per_84.toFixed(1)} µs per 84 predictions. These measurements cover different stages and describe the original machine.`;
    }
    if (topic === "neuron") {
      return `Across scorable tests, disabling the five most influential of 24 final hidden units changed enrichment estimates by ${percent(m.off5.mean_shift)} on average in absolute terms, compared with ${percent(m.low5.mean_shift)} for the bottom five. Accuracy changed from ${percent(m.teacher.accuracy)} to ${percent(m.off5.accuracy)}. This probes the model only.`;
    }
    if (topic === "budget") {
      const {joint_8: j, fusion_8: f, base_8: b, joint_minus_base_8: diff} = budget;
      const ci = diff.ci.map(x => sign(x * 100, 1)).join(" to ");
      return `With eight slots per held-out core, ranking by checkability × sign confidence yielded ${j.correct}/${j.issued} correct, verifiable forecasts. Sign confidence alone yielded ${f.correct}. A pair-only joint baseline yielded ${b.correct}. The difference from this baseline remains uncertain (95% patient bootstrap interval ${ci} percentage points).`;
    }
    const {vote: v, gate: g, fusion_80: f} = scores;
    return `The fixed rule agreed on ${g.correct}/${g.checked} scorable reports (${percent(g.accuracy)} agreement at ${percent(g.coverage)} coverage), compared with ${percent(v.accuracy)} for always voting. Exploratory fusion reached ${percent(f.accuracy)} at ${percent(f.coverage)} coverage. We could not check ${f.requested - f.checked} of its ${f.requested} reports.`;
  }

  function describeVisible(topic, request, visible, rows, decision, second, s) {
    const prefix = request.patient + " · " + name(request.pair) + " · ";
    if (topic === "rank") {
      return `Review these eight pairs first for ${request.patient} with ${request.hidden} held out. The ranking multiplies estimated checkability by sign confidence. The maps still show ${name(request.pair)}.`;
    }
    if (topic === "support") {
      const evidence = rows.map((r, i) => visible[i].core + "  " + r.O + " observed / " + r.E.toFixed(2) + " expected").join("\n");
      return prefix + "Neighbor links at k = 10\n" + evidence + "\n" + decision.reason;
    }
    const changed = (r) => r.E >= 5 && r.gridE >= 5 && r.L * r.local < 0;
    if (topic === "grid") {
      const evidence = rows.map((r, i) => {
        const support = r.E < 5 || r.gridE < 5 ? " · low support" : changed(r) ? " · sign reversal" : "";
        return visible[i].core + "  " + sign(r.L, 3) + " → " + sign(r.local, 3) + support;
      });
      return prefix + "Whole-core → local scores\n" + evidence.join("\n") +
        "\nThe local calculation preserves counts in each of 16 tiles. This is a sensitivity check for coarse tissue structure.";
    }
    if (topic === "features") {
      const strongest = Object.entries(second.terms).sort((a,b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0,3)
        .map(([k,v]) => name(k) + " (" + sign(v) + ")").join(", ");
      return prefix + `Fusion estimates ${percent(second.probability)} for enrichment. The largest log-odds contributions relative to training means are ${strongest}. Positive values favor enrichment. Correlated inputs can share credit.`;
    }
    if (topic === "explain" || topic === "method") {
      return prefix + "Score = log₂[(observed + 0.5)/(expected + 0.5)]. A positive score means more neighbor links than expected under random labeling. " +
        decision.reason + " A separate depth-three tree matches " + percent(s.summary.models.student.teacher_agreement) + " of teacher signs across scorable cases.";
    }
    const flips = visible.filter((_, i) => changed(rows[i])).map(c => c.core);
    const result = decision.decision === "defer" ? "Hold this claim. " + decision.reason :
      "The visible cores predict " + decision.direction + " proximity in " + request.hidden + ". Proximity alone cannot establish signaling.";
    return prefix + result + (flips.length ? " The direction reverses under a local background in " + flips.join(", ") + "." : "");
  }

  async function ask(input, topic, engine = "Browser rules") {
    if (!input || typeof input.question !== "string" || !input.question.trim() || input.question.trim().length > 300) {
      throw new Error("Enter a question of at most 300 characters.");
    }
    const request = {question: input.question.trim(), patient: input.patient, pair: input.pair, hidden: input.hidden, use_llm: Boolean(input.use_llm)};
    const {patient, pair, hidden} = request;
    const start = performance.now();
    const s = await study();
    const ids = validate(s, request);
    if (typeof topic !== "string" || !own(route, topic)) topic = "refuse";
    const intent = route[topic];
    const trace = [];
    function log(tool, detail) {
      trace.push({tool, detail, ms: Math.round((performance.now() - start) * 100) / 100});
    }
    let answer, audit = null;
    log("Route question", engine + " · " + topic + " · " + patient + " · " + name(pair));
    if (intent === "refuse") {
      answer = "I can audit the selected cell pair, compare models, explain the rule or show published sources. I cannot provide medical advice, change data or authorize a reveal.";
      log("Scope check", "Stopped before loading regions or evaluating models.");
    } else if (intent === "sources") {
      answer = `The maps use ${s.catalog.n_cells.toLocaleString("en-US")} CODEX-derived cell coordinates from ${s.catalog.patients.length} patients with colorectal cancer after excluding debris. The selected sampling design limits generalization. ${s.catalog.attribution}`;
      log("Verify data release", "Mendeley Data v1 · SHA-256 " + s.source);
    } else if (intent === "compare" || topic === "neuron") {
      log("Compare study results", "Cohort summaries · " + topic + " · selected patient excluded from its own training fold.");
      answer = describeCohort(s, topic);
    } else {
      log("Plan", "Read three visible regions → check support and spatial scale → apply the patient-excluded models.");
      const visible = await Promise.all(ids.map(id => core(s, patient, id)));
      log("Verify files", "SHA-256 checked · " + ids.join(", "));
      const rows = visible.map(c => c.rows[pair]);
      const decision = decide(rows);
      log("Check expected links", "At k = 10, expected links are " + rows.map(r => r.E.toFixed(2)).join(", ") + ". Minimum required per core is 5.");
      log("Check scale", "k = 5, 10 and 20. " + decision.reason);
      log("Check local background", "Whole-core → 4 × 4 grid scores · " +
        rows.map((r,i) => ids[i] + " " + sign(r.L,3) + " → " + sign(r.local,3)).join(" · "));
      const second = {...infer(s.linear[patient], rows, pair), ...s.comparisons[hidden][pair]};
      log("Evaluate models", "Live logistic models exclude " + patient + " from fitting. Joint estimate " +
        second.joint.toFixed(3) + ". Pair prior and student estimates are saved out-of-fold comparisons.");
      if (intent === "audit") {
        audit = {patient, pair, hidden, ...decision, second, cores: visible.map(c => display(c, pair))};
        if (topic === "rank") {
          audit.ranked = s.catalog.pairs.map(({id}) => ({
            pair: id, joint: infer(s.linear[patient], visible.map(c => c.rows[id]), id).joint
          })).sort((a,b) => b.joint - a.joint).slice(0,8);
          log("Rank 21 pairs", "Estimated checkability × confidence in the more likely direction. The eight highest estimates are shown.");
        }
        log("Await human review", "Review must be explicit to score the held-out core in this run.");
      }
      answer = describeVisible(topic, request, visible, rows, decision, second, s);
    }
    const run = hex(crypto.getRandomValues(new Uint8Array(16)));
    const result = {run, intent, engine, answer, trace, audit};
    sessions.set(run, {
      schema: 1, runtime: "browser-v1", created: now(), bundle: s.bundle, files: s.files,
      source: s.source, policy: s.policy, agent: s.agent, topic, request, result: compact(result),
      evidence: s.catalog.sources.map(x => x.url), status: audit ? "pending" : "closed"
    });
    return copy(result);
  }

  function find(run) {
    if (!sessions.has(run)) throw new Error("Unknown run in this tab.");
    return sessions.get(run);
  }

  async function review({run, action, note = ""}) {
    const entry = find(run);
    if (entry.status !== "pending") throw new Error("Only pending spatial audits can be reviewed once.");
    if (!["reveal","reject"].includes(action) || typeof note !== "string" || note.trim().length > 280) {
      throw new Error("Use reveal or reject with up to 280 characters of feedback.");
    }
    entry.status = "reviewing";
    try {
      const audit = entry.result.audit;
      let displayed = null;
      let answer = "Rejected. The fourth region remains concealed in this run. Change the selection to start a corrected audit.";
      if (action === "reveal") {
        const s = await study();
        const c = await core(s, audit.patient, audit.hidden);
        const r = c.rows[audit.pair];
        displayed = display(c, audit.pair);
        if (r.E < 5 || r.L === 0) {
          answer = `Unscorable. Expected edges = ${r.E.toFixed(2)}. A check needs at least 5 and a nonzero score. No success credited.`;
        } else {
          const actual = r.L > 0 ? "enriched" : "depleted";
          const outcome = actual === audit.direction ? "agreed" : "disagreed";
          const result = audit.decision === "defer" ? "The agent deferred. A forced vote would have " + outcome + "." :
            "The forecast " + outcome + " with the fourth core.";
          answer = `${c.core} was ${actual} (score ${sign(r.L,3)}). ${result}`;
        }
      }
      const reviewed = now();
      const payload = {core: displayed, answer, trace: [{tool: "Human review", detail: action + " · " + reviewed}]};
      Object.assign(entry, {status: action, reviewed, note: note.trim(), review: compact(payload)});
      return copy(payload);
    } catch (error) {
      entry.status = "pending";
      throw error;
    }
  }

  // A second tool may inspect only the same three public inputs or a cohort summary.
  async function supplement(run, topic) {
    const entry = find(run);
    if (entry.result.intent === "refuse") throw new Error("No tool for this request.");
    const s = await study();
    if (["phenotype","budget","neuron","runtime","compare"].includes(topic)) return describeCohort(s,topic);
    if (!["grid","support","features","explain"].includes(topic)) throw new Error("Unknown evidence tool.");
    const r = entry.request;
    const visible = await Promise.all(validate(s,r).map(id => core(s,r.patient,id)));
    const rows = visible.map(c => c.rows[r.pair]);
    return describeVisible(topic,r,visible,rows,decide(rows),infer(s.linear[r.patient],rows,r.pair),s);
  }

  async function visibleInputs(request,pairs){
    const s=await study();
    const ids=validate(s,request);
    const fields=await Promise.all(ids.map(id=>core(s,request.patient,id)));
    if(pairs.length!==15 || new Set(pairs).size!==15 || !pairs.every(p=>own(fields[0].rows,p)&&!p.includes("Mac")))throw Error("Invalid common panel.");
    return {ids,observations:pairs.map(p=>fields.map(c=>{
      const {E,L,local}=c.rows[p];
      return [E,L,local];
    }))};
  }
  window.FourthStudy = Object.freeze({
    visibleInputs,
    catalog: async () => copy((await study()).catalog),
    ask, review, supplement, record: run => copy(find(run)),
    history: () => [...sessions.values()].reverse().map(copy)
  });
})();
