(function () {
  "function" === typeof window && window.addEventListener("load", boot);

  function boot() {
    if (window.__deskRedirecting) return;
    if (document.getElementById("lp-pair-dashboard")) return;

    var desk = (location.pathname.match(/\/(focus2|wide1|wide2|focus)(?:\/|$)/) || [])[1] || "focus";
    var deskNames = {
      focus: "Desk 1",
      focus2: "Desk 2",
      wide1: "Desk 3",
      wide2: "Desk 4",
    };
    var tf = localStorage.getItem("trendline-tf") || "M15";
    if (!["M5", "M15", "M30", "H1", "H4", "D1"].includes(tf)) tf = "M15";

    var root = document.createElement("div");
    root.id = "lp-pair-dashboard";
    root.innerHTML =
      '<style>' +
      '#lp-pair-dashboard{position:fixed;inset:0;z-index:9999;background:#081827;color:#e8f0f6;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;display:grid;grid-template-columns:260px minmax(420px,1fr) 360px;gap:10px;padding:10px;box-sizing:border-box}' +
      '#lp-pair-dashboard *{box-sizing:border-box}' +
      '#lp-pd-left,#lp-pd-right,#lp-pd-center{background:#0a1a2a;border:1px solid #12304a;border-radius:12px;min-height:0}' +
      '#lp-pd-left,#lp-pd-right{padding:10px;overflow:auto}' +
      '#lp-pd-center{display:grid;grid-template-rows:auto 1fr;overflow:hidden}' +
      '#lp-pd-head{height:48px;padding:8px 10px;border-bottom:1px solid #12304a;display:flex;align-items:center;gap:8px}' +
      '#lp-pd-chart{width:100%;height:100%;min-height:360px}' +
      '#lp-pd-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}' +
      '#lp-pd-tabs button,#lp-pd-left select,#lp-pd-head select{border:1px solid #1b3a55;background:#081827;color:#c9d8e6;border-radius:8px;padding:8px}' +
      '#lp-pd-tabs button.active{background:#123a56;border-color:#d4a853;color:#fff}' +
      '.lp-pd-pair{border:1px solid #12304a;border-radius:8px;margin:0 0 6px;overflow:hidden}' +
      '.lp-pd-pair button.lp-pd-pair-title{width:100%;border:0;background:#0d2235;color:#e8f0f6;padding:8px;text-align:left;display:flex;justify-content:space-between;font-weight:800}' +
      '.lp-pd-signals{padding:5px}' +
      '.lp-pd-signal{width:100%;border:1px solid #1b3a55;border-radius:7px;background:#081827;color:#c9d8e6;margin:3px 0;padding:7px;text-align:left;cursor:pointer}' +
      '.lp-pd-signal.ready{border-color:#3dd68c}.lp-pd-signal.watch{border-color:#e6b84d}.lp-pd-signal.held{border-color:#6d8293}' +
      '.lp-pd-signal strong{display:block;font-size:12px}.lp-pd-signal span{display:block;font-size:10px;margin-top:3px;color:#8b98a5}' +
      '.lp-pd-ticket{border:1px solid #1b3a55;border-radius:9px;margin:6px 0;padding:8px;background:#081827;cursor:pointer}' +
      '.lp-pd-ticket.buy{border-left:4px solid #3dd68c}.lp-pd-ticket.sell{border-left:4px solid #ff5d73}' +
      '.lp-pd-ticket strong{display:block}.lp-pd-ticket small{display:block;color:#8b98a5;margin-top:4px}' +
      '.lp-pd-toast{position:fixed;right:380px;top:68px;z-index:10002;background:#07111f;border:1px solid #d4a853;border-radius:10px;padding:12px 14px;max-width:360px;box-shadow:0 12px 34px rgba(0,0,0,.45);cursor:pointer}' +
      '.lp-pd-empty{color:#8b98a5;font-size:12px;padding:8px 2px}' +
      '@media(max-width:980px){#lp-pair-dashboard{grid-template-columns:220px 1fr}.lp-pd-hide-right{display:none}}' +
      '</style>' +
      '<aside id="lp-pd-left"></aside>' +
      '<main id="lp-pd-center"><div id="lp-pd-head"></div><div id="lp-pd-chart"></div></main>' +
      '<aside id="lp-pd-right"></aside>';
    document.body.appendChild(root);

    var left = root.querySelector("#lp-pd-left");
    var centerHead = root.querySelector("#lp-pd-head");
    var right = root.querySelector("#lp-pd-right");
    var rows = [];
    var seenReady = new Set();
    var seeded = false;
    var nav = "pairs";
    var query = "";

    centerHead.innerHTML =
      '<strong style="margin-right:auto">LiquidityPro ' + deskNames[desk] + '</strong>' +
      '<select id="lp-pd-tf" aria-label="Trendline timeframe">' +
      ["M5", "M15", "M30", "H1", "H4", "D1"].map(function (value) {
        return '<option value="' + value + '"' + (value === tf ? " selected" : "") + ">" +
          (value === "D1" ? "Daily" : value === "H1" ? "1 hour" : value === "H4" ? "4 hour" : value.replace("M", "") + " min") +
          "</option>";
      }).join("") +
      "</select>";
    centerHead.querySelector("#lp-pd-tf").addEventListener("change", function (event) {
      tf = event.target.value;
      localStorage.setItem("trendline-tf", tf);
      refresh();
    });

    function apiUrl(path) {
      return new URL(path, location.href).toString();
    }

    function escapeHtml(value) {
      var div = document.createElement("div");
      div.textContent = value == null ? "" : String(value);
      return div.innerHTML;
    }

    function rowAction(row) {
      var action = String(row.action || "");
      return action === "BUY" || action === "SELL" ? action : "WAIT";
    }

    function signalClass(row) {
      if (row.order_valid && (row.action === "BUY" || row.action === "SELL")) return "ready";
      if (row.gate) return "held";
      return "watch";
    }

    function signalLabel(row) {
      if (row.order_valid && (row.action === "BUY" || row.action === "SELL")) return "READY";
      if (row.gate) return "HELD · " + row.gate;
      return "WATCH";
    }

    function renderLeft() {
      var html =
        '<div id="lp-pd-tabs">' +
        '<button data-nav="desks"' + (nav === "desks" ? ' class="active"' : "") + ">Desks</button>" +
        '<button data-nav="pairs"' + (nav === "pairs" ? ' class="active"' : "") + ">Pairs</button>" +
        "</div>";

      if (nav === "desks") {
        var desks = [
          ["focus", "Desk 1", "XAUUSD, XAGUSD, BTCUSD, USDJPY"],
          ["focus2", "Desk 2", "EURUSD, GBPUSD, XNGUSD, DXY, oil, stocks"],
          ["wide1", "Desk 3", "First half of remaining book"],
          ["wide2", "Desk 4", "Second half of remaining book"],
        ];
        html += desks.map(function (item) {
          var active = item[0] === desk ? "border-color:#d4a853" : "";
          return '<div class="lp-pd-pair" style="' + active + '"><button class="lp-pd-pair-title" data-desk="' + item[0] + '">' +
            escapeHtml(item[1]) + "<span>Open</span></button><div class='lp-pd-signals'><span style='color:#8b98a5;font-size:10px'>" +
            escapeHtml(item[2]) + "</span></div></div>";
        }).join("");
      } else {
        html += '<input id="lp-pd-query" placeholder="Search pair" style="width:100%;border:1px solid #1b3a55;background:#081827;color:#e8f0f6;border-radius:8px;padding:8px;margin-bottom:8px" value="' + escapeHtml(query) + '">';
        var byPair = {};
        for (var i = 0; i < rows.length; i += 1) {
          var id = String(rows[i].instrument_id || "");
          if (!id || (query && id.toUpperCase().indexOf(query.toUpperCase()) === -1)) continue;
          if (!byPair[id]) byPair[id] = [];
          byPair[id].push(rows[i]);
        }
        var ids = Object.keys(byPair).sort(function (a, b) { return a.localeCompare(b); });
        if (!ids.length) {
          html += '<div class="lp-pd-empty">Scanning public pairs…</div>';
        } else {
          html += ids.map(function (pair) {
            var unique = {};
            byPair[pair].forEach(function (row) {
              var key = String(row.style || "") + ":" + String(row.action || "") + ":" + String(row.setup_time || row.candle_time || row.entry || "");
              unique[key] = row;
            });
            var signals = Object.keys(unique).map(function (key) { return unique[key]; });
            var ready = signals.filter(function (row) {
              return row.order_valid && (row.action === "BUY" || row.action === "SELL");
            }).length;
            return '<div class="lp-pd-pair"><button class="lp-pd-pair-title" data-pair="' + escapeHtml(pair) + '">' +
              '<span>' + escapeHtml(pair) + '</span><span>' + ready + " READY · " + signals.length + "</span></button>" +
              '<div class="lp-pd-signals" data-open-pair="' + escapeHtml(pair) + '" style="display:none">' +
              signals.map(function (row) {
                var styleName = String(row.style_label || row.style || "Signal");
                return '<button class="lp-pd-signal ' + signalClass(row) + '" data-symbol="' + escapeHtml(pair) + '" data-style="' + escapeHtml(row.style || "") + '">' +
                  '<strong>' + escapeHtml(styleName) + '</strong><span>' + signalLabel(row) + " · " + rowAction(row) + "</span></button>";
              }).join("") +
              "</div></div>";
          }).join("");
        }
      }
      left.innerHTML = html;

      left.querySelectorAll("[data-nav]").forEach(function (button) {
        button.addEventListener("click", function () {
          nav = button.getAttribute("data-nav");
          renderLeft();
        });
      });
      left.querySelectorAll("[data-desk]").forEach(function (button) {
        button.addEventListener("click", function () {
          var book = button.getAttribute("data-desk");
          var url = location.origin + location.pathname.replace(/\/(focus2|wide1|wide2|focus)(?:\/|$)/, "/" + book + "/");
          location.assign(url);
        });
      });
      var search = left.querySelector("#lp-pd-query");
      if (search) search.addEventListener("input", function () {
        query = search.value;
        renderLeft();
        var next = left.querySelector("#lp-pd-query");
        if (next) { next.focus(); next.selectionStart = next.selectionEnd = next.value.length; }
      });
      left.querySelectorAll("[data-pair]").forEach(function (button) {
        button.addEventListener("click", function () {
          var panel = button.parentElement.querySelector(".lp-pd-signals");
          if (panel) panel.style.display = panel.style.display === "none" ? "block" : "none";
        });
      });
      left.querySelectorAll("[data-symbol]").forEach(function (button) {
        button.addEventListener("click", function () {
          openSignal({
            instrument_id: button.getAttribute("data-symbol"),
            style: button.getAttribute("data-style"),
          });
        });
      });
    }

    function renderRight() {
      var ready = rows.filter(function (row) {
        return row.order_valid && (row.action === "BUY" || row.action === "SELL");
      }).sort(function (a, b) {
        return String(b.setup_time || b.candle_time || "").localeCompare(String(a.setup_time || a.candle_time || ""));
      });
      var best = {};
      ready.forEach(function (row) {
        var key = String(row.instrument_id || "") + ":" + String(row.action || "");
        if (!best[key]) best[key] = row;
      });
      ready = Object.keys(best).map(function (key) { return best[key]; });

      var html = "<h3 style='margin:4px 0 8px'>Ready signals · " + ready.length + "</h3>";
      if (!ready.length) html += '<div class="lp-pd-empty">No fresh trade clears the Ready gates.</div>';
      html += ready.map(function (row) {
        var action = String(row.action || "").toLowerCase();
        return '<div class="lp-pd-ticket ' + action + '" data-symbol="' + escapeHtml(row.instrument_id) + '" data-style="' + escapeHtml(row.style || "") + '">' +
          '<strong>' + escapeHtml(row.instrument_id) + " · " + escapeHtml(row.action) + "</strong>" +
          "<small>" + escapeHtml(row.style_label || row.style || "") + " · Entry " + escapeHtml(row.entry) + " · SL " + escapeHtml(row.stop) + " · TP1 " + escapeHtml(row.tp1) + "</small></div>";
      }).join("");
      right.innerHTML = html;
      right.querySelectorAll("[data-symbol]").forEach(function (ticket) {
        ticket.addEventListener("click", function () {
          openSignal({
            instrument_id: ticket.getAttribute("data-symbol"),
            style: ticket.getAttribute("data-style"),
          });
        });
      });

      if (seeded) {
        ready.forEach(function (row) {
          var id = String(row.style || "") + ":" + String(row.instrument_id || "") + ":" + String(row.action || "") + ":" + String(row.setup_time || row.candle_time || row.entry || "");
          if (seenReady.has(id)) return;
          seenReady.add(id);
          toast(row);
        });
      } else {
        ready.forEach(function (row) {
          var id = String(row.style || "") + ":" + String(row.instrument_id || "") + ":" + String(row.action || "") + ":" + String(row.setup_time || row.candle_time || row.entry || "");
          seenReady.add(id);
        });
        seeded = true;
      }
    }

    function toast(row) {
      var old = document.querySelector(".lp-pd-toast");
      if (old) old.remove();
      var toast = document.createElement("div");
      toast.className = "lp-pd-toast";
      toast.innerHTML = "<strong>" + escapeHtml(row.action) + " " + escapeHtml(row.instrument_id) + "</strong><br>" +
        "<small>" + escapeHtml(row.style_label || row.style || "") + " · Entry " + escapeHtml(row.entry) + " · SL " + escapeHtml(row.stop) + " · TP1 " + escapeHtml(row.tp1) + "</small>";
      toast.addEventListener("click", function () {
        openSignal(row);
        toast.remove();
      });
      document.body.appendChild(toast);
      setTimeout(function () { if (toast.isConnected) toast.remove(); }, 16000);
    }

    async function openSignal(pinned) {
      var symbol = String(pinned.instrument_id || "");
      var style = String(pinned.style || "liquidity");
      if (!symbol) return;
      var timeframe = style === "position" ? "D1" : style === "trendline" ? tf : "M15";
      try {
        var response = await fetch(apiUrl("api/observer/" + encodeURIComponent(symbol) + "?timeframe=" + encodeURIComponent(timeframe) + "&trail=1&style=" + encodeURIComponent(style) + "&tl_tf=" + encodeURIComponent(tf)), { cache: "no-store" });
        if (!response.ok) return;
        var payload = await response.json();
        var chart = document.getElementById("lp-pd-chart");
        if (window.liquidityChart && chart) window.liquidityChart.mount("lp-pd-chart", JSON.stringify(payload));
        centerHead.querySelector("strong").textContent = symbol + " · " + (payload.ticket_style || payload.style_label || style) + " · " + timeframe;
      } catch (_) {}
    }

    async function refresh() {
      try {
        var response = await fetch(apiUrl("api/observer?style=all&trail=1&shadow=0&tl_tf=" + encodeURIComponent(tf) + "&book=" + encodeURIComponent(desk)), { cache: "no-store" });
        if (!response.ok) return;
        var board = await response.json();
        rows = ((board.rows || board.trades || [])).filter(function (row) {
          return row && row.instrument_id && row.action !== "NO_TRADE";
        });
        renderLeft();
        renderRight();
      } catch (_) {}
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", function (event) {
        if (!event.data || event.data.type !== "board-snapshot" || !event.data.board) return;
        if (event.data.board.pair_book && event.data.board.pair_book !== desk) return;
        rows = (event.data.board.rows || event.data.board.trades || []).filter(function (row) {
          return row && row.instrument_id && row.action !== "NO_TRADE";
        });
        renderLeft();
        renderRight();
      });
    }

    refresh();
  }
})();
