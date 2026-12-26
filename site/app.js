/* carea site — one small script for every page.
   Mobile nav, copy buttons, reveal-on-scroll, modes explorer,
   CLI inspector, client-setup tabs. No framework, no tracking. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "✕" : "☰";
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰";
      }
    });
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    var text = btn.getAttribute("data-copy") || "";
    if (!text) return;
    var done = function () {
      var old = btn.textContent;
      btn.textContent = "copied ✓";
      setTimeout(function () { btn.textContent = old; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (err) { /* noop */ }
      ta.remove(); done();
    }
  });

  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };

  /* ---------- modes explorer ---------- */
  var MODES = [
    { id: "clean-room-ui", n: "01", name: "Clean-Room UI Rebuild", skill: "/ca",
      clean: "Tool-level", cat: "clean", status: "verified",
      desc: "Observable-UI study with Craft Anything in --clean-room mode, then a rebuild with original assets and pixel-diff parity checks. The internal code is never opened.",
      seq: ["Capture views & states with /ca", "Extract design-system.md", "Rebuild with original assets", "Pixel-diff against captures"],
      engines: "Craft Anything 0.7.0", lane: "Single lane" },
    { id: "two-team-process", n: "02", name: "Two-Team Clean Room", skill: "/carea",
      clean: "Airlock + Topo (b)", cat: "clean deep", status: "verified",
      desc: "Analyst lane (REA) and builder lane (Craft Anything) run in isolated sessions. Everything crossing between them passes the airlock: linted, schema-validated, human-signed.",
      seq: ["carea init + isolation-check", "Lane A: REA exports evidence bundle", "spec-draft → airlock-lint --strict → human sign-off", "Lane B: fresh session, /ca clean-room build", "parity-report dual-axis verdict"],
      engines: "REA 7.2.0 + CA 0.7.0", lane: "Two lanes, Topology (b)" },
    { id: "deep-verification", n: "03", name: "Deep Investigation / AgentEnv", skill: "/rea",
      clean: "Analysis only", cat: "rea", status: "verified",
      desc: "REA-first static and runtime investigation: binaries, APKs, firmware and JS bundles dissected atomically, every claim tied to an ev_… record, exported as an AgentEnv bundle.",
      seq: ["Inventory & parse the target", "Semantic graph + evidence sealing", "Unknowns tracked as unk_…", "Formal verification of claims", "AgentEnv export"],
      engines: "REA 7.2.0", lane: "Single lane" },
    { id: "private-deep-rebuild", n: "04", name: "Private Deep Rebuild", skill: "/carea",
      clean: "NO · deep_private", cat: "deep", status: "verified",
      desc: "Full internal + API + UI breakdown for private targets you own. Explicitly NOT clean-room: deep_private is set, the banner is mandatory, and airlock 'passed' status is forbidden.",
      seq: ["/rea internal analysis", "/aapi contract extraction", "/ca observable study", "Full breakdown + rebuild plan"],
      engines: "All three engines", lane: "Single lane, fenced" },
    { id: "game-rebuild", n: "05", name: "Game Rebuild Path", skill: "/carea · /ca",
      clean: "Unless game_*", cat: "deep", status: "documented · untested",
      desc: "Game targets: observable play, state machines and UI flow. Craft Anything game extraction tools stay blocked under --clean-room; original art and audio are never copied.",
      seq: ["Observable play sessions", "State-machine mapping", "Original-asset rebuild", "Playthrough parity checks"],
      engines: "CA 0.7.0 + REA 7.2.0", lane: "Documented, not yet run E2E" },
    { id: "android-mobile", n: "06", name: "Android / Mobile App Path", skill: "/carea",
      clean: "Across airlock", cat: "deep", status: "documented · untested",
      desc: "APK analysis with REA (JADX path) plus mobile UI study via Craft Anything adb tooling, with the same airlock handoff discipline as Mode 2.",
      seq: ["APK inventory & decompile triage", "adb UI capture sessions", "Airlock handoff", "Rebuild + device parity"],
      engines: "REA 7.2.0 + CA 0.7.0 (adb)", lane: "Documented, not yet run E2E" }
  ];
  var rowsEl = document.getElementById("mode-rows");
  var inspector = document.getElementById("mode-inspector");
  if (rowsEl && inspector) {
    var filter = "all", query = "", selected = "two-team-process";
    function visible(m) {
      if (filter !== "all" && m.cat.split(" ").indexOf(filter) === -1) return false;
      if (query && (m.id + " " + m.name + " " + m.skill).toLowerCase().indexOf(query) === -1) return false;
      return true;
    }
    function renderInspector(m) {
      inspector.innerHTML =
        '<p class="kicker">Mode ' + m.n + " · " + esc(m.id) + "</p>" +
        "<h3>" + esc(m.name) + "</h3>" +
        '<span class="tag ' + (m.status === "verified" ? "tag--ok" : "tag--warn") + '">' + esc(m.status) + "</span>" +
        '<p style="margin-top:16px">' + esc(m.desc) + "</p>" +
        '<div class="seq"><h4>Sequence</h4><ol>' +
          m.seq.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") +
        "</ol></div>" +
        '<div class="facts">' +
          '<div class="fact"><span>Skill</span><b>' + esc(m.skill) + "</b></div>" +
          '<div class="fact"><span>Clean-room</span><b>' + esc(m.clean) + "</b></div>" +
          '<div class="fact"><span>Engines</span><b>' + esc(m.engines) + "</b></div>" +
          '<div class="fact"><span>Lanes</span><b>' + esc(m.lane) + "</b></div>" +
        "</div>";
    }
    function renderModes() {
      var list = MODES.filter(visible);
      rowsEl.innerHTML = list.map(function (m) {
        return '<tr data-mode="' + m.id + '" class="' + (m.id === selected ? "selected" : "") +
          '" tabindex="0" aria-selected="' + (m.id === selected) + '">' +
          '<td class="idx">' + m.n + "</td>" +
          '<td><div class="name">' + esc(m.name) + '</div><div class="id">' + esc(m.id) + "</div></td>" +
          '<td class="hide-sm"><code>' + esc(m.skill) + "</code></td>" +
          '<td><span class="tag">' + esc(m.clean) + "</span></td></tr>";
      }).join("");
      document.getElementById("modes-empty").hidden = list.length > 0;
      var current = list.filter(function (m) { return m.id === selected; })[0] || list[0];
      if (current) selected = current.id;
      if (current) renderInspector(current);
      rowsEl.querySelectorAll("tr").forEach(function (tr) {
        var pick = function () { selected = tr.getAttribute("data-mode"); renderModes(); };
        tr.addEventListener("click", pick);
        tr.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); }
        });
      });
    }
    document.querySelectorAll("[data-mode-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        filter = btn.getAttribute("data-mode-filter");
        document.querySelectorAll("[data-mode-filter]").forEach(function (b) {
          b.setAttribute("aria-selected", String(b === btn));
        });
        renderModes();
      });
    });
    var search = document.getElementById("modes-search");
    if (search) search.addEventListener("input", function () {
      query = search.value.trim().toLowerCase(); renderModes();
    });
    renderModes();
  }

  /* ---------- CLI inspector ---------- */
  var COMMANDS = [
    { name: "init", tag: "layout", desc: "Scaffold the four-directory workspace (analyst / airlock / builder / evidence) for a chosen mode and topology.",
      example: "carea init ./trial --mode two-team-process --topology b" },
    { name: "doctor", tag: "matrix", desc: "Verify pinned engine versions, check upstream for newer releases, and guide installation of missing engines (Ghidra, Chromium, …).",
      example: "carea doctor" },
    { name: "validate-handoff", tag: "schema", desc: "Validate an analyst → builder handoff against schema 1.1.0 invariants before anything crosses the airlock.",
      example: "carea validate-handoff airlock/handoff.json" },
    { name: "airlock-lint", tag: "scanner", desc: "Heuristic leak scanner: inline code, hex offsets, masked emails, spaced secrets and upstream asset hashes.",
      example: "carea airlock-lint airlock/ --strict" },
    { name: "airlock-sign", tag: "stamp", desc: "Human sign-off gate. Stamps a validated, lint-clean handoff as reviewed — unsigned handoffs cannot pass.",
      example: "carea airlock-sign airlock/handoff.json --confirm-human-review" },
    { name: "isolation-check", tag: "fence", desc: "Inspect filesystem links and host-agent permissions between lanes; prints the exact settings snippet to fix leaks.",
      example: "carea isolation-check ./trial" },
    { name: "spec-draft", tag: "skeleton", desc: "Turn an REA evidence bundle into an IDs-only clean-room spec skeleton for human completion.",
      example: "carea spec-draft analyst-evidence/bundle.json --out airlock/clean-room-spec.md" },
    { name: "parity-report", tag: "merge", desc: "Merge internal, API and observable axes into one honest verdict — partial stays partial.",
      example: "carea parity-report --handoff airlock/carea-handoff.json" },
    { name: "return-feedback", tag: "vectors", desc: "Send structured, leak-checked feedback vectors from the builder lane back to the analyst lane.",
      example: "carea return-feedback --from builder --to analyst" },
    { name: "mcp-profile", tag: "profiles", desc: "Emit ready-to-paste MCP configs: rea-master, aapi, aapi-writes, or carea-master with all three engines.",
      example: "carea mcp-profile carea-master" }
  ];
  var cmdGrid = document.getElementById("cmd-grid");
  var cmdDetail = document.getElementById("cmd-detail");
  if (cmdGrid && cmdDetail) {
    function renderCmd(idx) {
      var c = COMMANDS[idx];
      cmdGrid.querySelectorAll(".cmd-card").forEach(function (el, i) {
        el.classList.toggle("selected", i === idx);
        el.setAttribute("aria-pressed", String(i === idx));
      });
      cmdDetail.innerHTML =
        '<p class="eyebrow" style="margin-bottom:10px"><b>carea ' + esc(c.name) + "</b> · " + esc(c.tag) + "</p>" +
        "<h3>" + esc(c.name) + "</h3><p>" + esc(c.desc) + "</p>" +
        '<div class="code-box" style="margin-top:18px"><div class="code-head"><span>example</span>' +
        '<button class="copy-btn" type="button" data-copy="' + esc(c.example) + '">copy</button></div>' +
        '<pre class="code-pre"><code>$ ' + esc(c.example) + "</code></pre></div>";
    }
    cmdGrid.innerHTML = COMMANDS.map(function (c, i) {
      return '<button class="cmd-card" type="button" data-cmd="' + i + '" aria-pressed="false">' +
        '<span class="row"><code>carea ' + esc(c.name) + '</code><span class="tag">' + esc(c.tag) + "</span></span>" +
        "<p>" + esc(c.desc) + "</p></button>";
    }).join("");
    cmdGrid.querySelectorAll(".cmd-card").forEach(function (el) {
      el.addEventListener("click", function () { renderCmd(Number(el.getAttribute("data-cmd"))); });
    });
    renderCmd(1);
  }

  /* ---------- client setup tabs (docs) ---------- */
  function clientCode(client, caClient, manifest) {
    return {
      title: manifest,
      code: "# register engines without duplicate skills\n" +
        "npx rea-agents@7.2.0 setup --client " + client + " --skill=false --dry-run\n" +
        "npx api-anything@0.12.0 setup --client " + client + " --dry-run\n" +
        "craft-anything-cli setup --client " + caClient + " --clean-room --no-skill --dry-run\n\n" +
        "# carea provides the skill layer: /carea /rea /aapi /ca"
    };
  }
  var CLIENTS = {
    claude: clientCode("claude", "claude_code", "Claude Code — .claude-plugin/plugin.json"),
    codex: clientCode("codex", "codex", "Codex — .codex-plugin/plugin.json"),
    cursor: clientCode("cursor", "cursor", "Cursor — .cursor-plugin/plugin.json")
  };
  var codeEl = document.getElementById("client-setup-code");
  if (codeEl) {
    var titleEl = document.getElementById("client-setup-title");
    var copyEl = document.getElementById("client-setup-copy");
    var showClient = function (key) {
      codeEl.textContent = CLIENTS[key].code;
      titleEl.textContent = CLIENTS[key].title;
      copyEl.setAttribute("data-copy", CLIENTS[key].code);
      document.querySelectorAll("[data-client-tab]").forEach(function (b) {
        b.setAttribute("aria-selected", String(b.getAttribute("data-client-tab") === key));
      });
    };
    document.querySelectorAll("[data-client-tab]").forEach(function (b) {
      b.addEventListener("click", function () { showClient(b.getAttribute("data-client-tab")); });
    });
    showClient("claude");
  }
})();
