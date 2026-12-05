(function () {
  function barsFrom(payload) {
    return (payload.candles || []).map(function (candle) {
      return {
        time: Math.floor(Date.parse(candle.time) / 1000),
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
        volume: candle.volume || 0,
      };
    }).filter(function (bar) { return isFinite(bar.time); });
  }

  function paint(el, payload, fit) {
    var chart = el._lpChart;
    var series = el._lpSeries;
    var volume = el._lpVolume;
    if (!chart) {
      chart = LightweightCharts.createChart(el, {
        layout: { background: { color: "#081827" }, textColor: "#c9d8e6" },
        grid: { vertLines: { color: "#12304a" }, horzLines: { color: "#12304a" } },
        crosshair: { mode: LightweightCharts.CrosshairMode.Normal },
        rightPriceScale: { borderColor: "#1b3a55" },
        timeScale: { borderColor: "#1b3a55", timeVisible: true, secondsVisible: false },
        autoSize: true,
      });
      series = chart.addCandlestickSeries({
        upColor: "#3dd68c",
        downColor: "#ff5d73",
        borderVisible: false,
        wickUpColor: "#3dd68c",
        wickDownColor: "#ff5d73",
      });
      volume = chart.addHistogramSeries({
        priceFormat: { type: "volume" },
        priceScaleId: "volume",
      });
      chart.priceScale("volume").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
      el._lpChart = chart;
      el._lpSeries = series;
      el._lpVolume = volume;
      el._lpLines = [];
      fit = true;
    }
    var bars = barsFrom(payload);
    var sample = bars.length ? Math.abs(bars[bars.length - 1].close) : 1;
    var precision = sample >= 100 ? 2 : sample >= 10 ? 3 : 5;
    series.applyOptions({ priceFormat: { type: "price", precision: precision, minMove: Math.pow(10, -precision) } });
    series.setData(bars);
    volume.setData(bars.map(function (bar) {
      return {
        time: bar.time,
        value: bar.volume || 0,
        color: bar.close >= bar.open ? "rgba(61,214,140,0.35)" : "rgba(255,93,115,0.35)",
      };
    }));
    (el._lpLines || []).forEach(function (priceLine) {
      series.removePriceLine(priceLine);
    });
    el._lpLines = [];
    var minP = Infinity;
    var maxP = -Infinity;
    bars.forEach(function (bar) {
      if (bar.low < minP) minP = bar.low;
      if (bar.high > maxP) maxP = bar.high;
    });
    var pad = Math.max(maxP - minP, 0.0001) * 0.08;
    function tradeLine(price, color, title) {
      if (price === null || price === undefined || !isFinite(price)) return;
      if (price < minP) minP = price;
      if (price > maxP) maxP = price;
      el._lpLines.push(series.createPriceLine({
        price: price,
        color: color,
        lineWidth: 2,
        title: title,
        lineStyle: 0,
        axisLabelVisible: true,
      }));
    }
    function moveLabel(name, price, entry, action) {
      if (entry === null || entry === undefined || !isFinite(entry) || entry === 0 || !isFinite(price)) return name;
      var pct = action === "SELL" ? ((entry - price) / entry) * 100 : ((price - entry) / entry) * 100;
      var word = pct > 0 ? "Win" : pct < 0 ? "Loss" : "";
      return name + " " + word + " " + Math.abs(pct).toFixed(2) + "%";
    }
    var decision = payload.decision || {};
    var levels = decision.levels || {};
    var entryPrice = levels.entry != null ? levels.entry : decision.entry;
    var stopPrice = levels.stop != null ? levels.stop : decision.stop;
    var tp1Price = levels.tp1 != null ? levels.tp1 : decision.tp1;
    var tp2Price = levels.tp2 != null ? levels.tp2 : decision.tp2;
    var tp3Price = levels.tp3 != null ? levels.tp3 : decision.tp3;
    var action = decision.action;
    tradeLine(entryPrice, "#d4a853", "Entry");
    tradeLine(stopPrice, "#ff5d73", moveLabel("SL", stopPrice, entryPrice, action));
    tradeLine(tp1Price, "#3dd68c", moveLabel("TP1", tp1Price, entryPrice, action));
    tradeLine(tp2Price, "#7dcea0", moveLabel("TP2", tp2Price, entryPrice, action));
    tradeLine(tp3Price, "#5dade2", moveLabel("TP3", tp3Price, entryPrice, action));
    series.setMarkers([]);
    series.applyOptions({
      autoscaleInfoProvider: function () {
        return { priceRange: { minValue: minP - pad, maxValue: maxP + pad } };
      },
    });
    if (fit) chart.timeScale().fitContent();
  }

  function mount(elementId, payloadJson) {
    var el = document.getElementById(elementId);
    if (!el || !window.LightweightCharts) return;
    var payload = JSON.parse(payloadJson);
    paint(el, payload, !el._lpChart);
  }

  window.liquidityChart = { mount: mount };
})();
