(function(){
  "use strict";
  var STORAGE_KEY = "calculadora-cdb-instalavel-v1";
  var MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  var MESES_CURTO = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
  var brl = new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});

  function $(id){ return document.getElementById(id); }
  function fmt(v){ return brl.format(isFinite(v) ? v : 0); }
  function parseNum(s){
    if (typeof s === "number") return s;
    s = String(s || "").replace(/[R$\s%]/g,"");
    if (!s) return NaN;
    if (s.indexOf(",") > -1) s = s.replace(/\./g,"").replace(",",".");
    return parseFloat(s);
  }
  function fmtNumInput(v){
    return String(v).replace(".",",");
  }
  function monthKey(d){ return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0"); }
  function parseMonth(k){
    var p = String(k||"").split("-");
    if (p.length !== 2) return null;
    var y = parseInt(p[0],10), m = parseInt(p[1],10);
    if (!y || m < 1 || m > 12) return null;
    return {y:y, m:m-1};
  }
  function monthLabel(k){
    var p = parseMonth(k); if (!p) return k;
    return MESES[p.m] + " de " + p.y;
  }
  function monthShort(k){
    var p = parseMonth(k); if (!p) return k;
    return MESES_CURTO[p.m] + "/" + String(p.y).slice(2);
  }
  function addMonths(p, n){
    var t = p.y*12 + p.m + n;
    return {y: Math.floor(t/12), m: t % 12};
  }
  function keyOf(p){ return p.y + "-" + String(p.m+1).padStart(2,"0"); }
  function daysInMonth(y,m){ return new Date(y, m+1, 0).getDate(); }
  function dateKey(d){
    return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
  }
  function parseDateKey(k){
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(k || ""));
    if (!m) return null;
    var y = parseInt(m[1],10), mo = parseInt(m[2],10), d = parseInt(m[3],10);
    var date = new Date(y, mo-1, d);
    if (date.getFullYear() !== y || date.getMonth() !== mo-1 || date.getDate() !== d) return null;
    date.setHours(0,0,0,0);
    return date;
  }
  function entryDateKey(e){
    if (e && parseDateKey(e.date)) return e.date;
    if (e && parseMonth(e.month)) return e.month + "-01";
    return null;
  }
  function entryDate(e){
    var k = entryDateKey(e);
    return k ? parseDateKey(k) : null;
  }
  function normalizeEntry(e, i, prefix){
    if (!e || !isFinite(Number(e.amount)) || Number(e.amount) <= 0) return null;
    var dk = entryDateKey(e);
    if (!dk) return null;
    return {
      id: String(e.id || ((prefix || "saved") + i)),
      date: dk,
      month: dk.slice(0,7),
      amount: Number(e.amount),
      note: String(e.note || "").slice(0,80)
    };
  }
  function dateLongLabel(d){
    return d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear();
  }
  var IOF_RATES = [0.96,0.93,0.90,0.86,0.83,0.80,0.76,0.73,0.70,0.66,
                   0.63,0.60,0.56,0.53,0.50,0.46,0.43,0.40,0.36,0.33,
                   0.30,0.26,0.23,0.20,0.16,0.13,0.10,0.06,0.03];
  function iofRate(days){
    if (days >= 30) return 0;
    return IOF_RATES[Math.max(1, days) - 1];
  }
  function irRate(days){
    if (days <= 180) return 0.225;
    if (days <= 360) return 0.20;
    if (days <= 720) return 0.175;
    return 0.15;
  }
  function esc(s){
    return String(s||"").replace(/[&<>"']/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }

  /* ---------------- estado ---------------- */
  var state = {
    entries: [],
    withdrawals: [],
    settings: { mode:"cdi", pctCdi:100, cdi:13.65, annual:13.65 },
    simulation: { monthlyAmount: 500, months: 12 }
  };
  var storageOk = true;
  function load(){
    try{
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw){
        var data = JSON.parse(raw);
        if (data && Array.isArray(data.entries)){
          state.entries = data.entries.map(function(e, i){
            return normalizeEntry(e, i, "saved");
          }).filter(function(e){ return !!e; });
        }
        if (data && Array.isArray(data.withdrawals)){
          state.withdrawals = data.withdrawals.map(function(w, i){
            return normalizeEntry(w, i, "saved-w");
          }).filter(function(w){ return !!w; });
        }
        if (data && data.simulation){
          var simAmount = Number(data.simulation.monthlyAmount);
          var simMonths = parseInt(data.simulation.months, 10);
          state.simulation = {
            monthlyAmount: isFinite(simAmount) && simAmount >= 0 ? simAmount : 500,
            months: [6,12,24,36,60].indexOf(simMonths) > -1 ? simMonths : 12
          };
        }
        if (data && data.settings){
          state.settings = Object.assign(state.settings, data.settings);
          ["pctCdi","cdi","annual"].forEach(function(k){
            var v = Number(state.settings[k]);
            state.settings[k] = isFinite(v) && v >= 0 ? v : 0;
          });
          if (state.settings.mode !== "annual") state.settings.mode = "cdi";
        }
      }
    }catch(e){ storageOk = false; }
  }
  function save(){
    try{
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageOk = true;
    }catch(e){ storageOk = false; }
    $("savedNote").textContent = storageOk
      ? "Guardados neste aparelho, para você continuar lançando mês a mês."
      : "Este navegador não permitiu guardar os dados aqui — exporte um backup para não perder os lançamentos.";
  }

  /* ---------------- cálculo ---------------- */
  function annualRate(){
    var s = state.settings;
    var r = s.mode === "cdi" ? (s.cdi * s.pctCdi / 100) : s.annual;
    return Math.max(0, r || 0) / 100;
  }
  function simulate(){
    var today = new Date(); today.setHours(0,0,0,0);
    var curKey = monthKey(today);
    var entries = state.entries.slice().sort(function(a,b){
      var da = entryDateKey(a), db = entryDateKey(b);
      return da < db ? -1 : da > db ? 1 : 0;
    });
    var result = { rows:[], current:null, curKey:curKey, entries:entries };
    if (!entries.length) return result;

    var annual = annualRate();
    var monthly = Math.pow(1 + annual, 1/12) - 1;
    var first = parseMonth(entryDateKey(entries[0]).slice(0,7));
    var last = parseMonth(entryDateKey(entries[entries.length-1]).slice(0,7));
    var cur = parseMonth(curKey);
    var start = (first.y*12+first.m) < (cur.y*12+cur.m) ? first : cur;
    var end = (last.y*12+last.m) > (cur.y*12+cur.m) ? last : cur;

    var totalMonths = (end.y*12+end.m) - (start.y*12+start.m) + 1;
    for (var i = 0; i < totalMonths; i++){
      var p = addMonths(start, i), k = keyOf(p);
      var evalDate = k === curKey ? today : new Date(p.y, p.m, daysInMonth(p.y, p.m));
      var snap = snapshotAt(evalDate, entries, monthly, state.withdrawals);
      var aporteMes = 0, resgateMes = 0;
      entries.forEach(function(e){
        if (entryDateKey(e).slice(0,7) === k && entryDate(e) <= evalDate) aporteMes += e.amount;
      });
      state.withdrawals.forEach(function(w){
        if (entryDateKey(w).slice(0,7) === k && entryDate(w) <= evalDate) resgateMes += w.amount;
      });
      var row = {
        month:k, aporte:aporteMes, resgate:resgateMes, contributed:snap.contributed,
        withdrawn:snap.withdrawn, invested:snap.invested, gross:snap.gross,
        profit:snap.gross - snap.invested, iof:snap.iof, tax:snap.tax, net:snap.net,
        future: k > curKey
      };
      result.rows.push(row);
      if (k === curKey) result.current = row;
    }
    if (!result.current){
      result.current = { month:curKey, aporte:0, resgate:0, contributed:0, withdrawn:0, invested:0, gross:0, profit:0, iof:0, tax:0, net:0 };
    }
    return result;
  }

  function addDays(d, n){
    var t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    t.setHours(0,0,0,0);
    return t;
  }
  function dateLabel(d){
    return d.getDate() + " de " + MESES_CURTO[d.getMonth()] + " de " + d.getFullYear();
  }
  function addMonthsClamped(date, n){
    var p = addMonths({y:date.getFullYear(), m:date.getMonth()}, n);
    var day = Math.min(date.getDate(), daysInMonth(p.y, p.m));
    return new Date(p.y, p.m, day);
  }
  function elapsedMonths(start, date){
    var full = (date.getFullYear()*12 + date.getMonth()) - (start.getFullYear()*12 + start.getMonth());
    var anniversary = addMonthsClamped(start, full);
    if (anniversary > date){
      full -= 1;
      anniversary = addMonthsClamped(start, full);
    }
    var next = addMonthsClamped(start, full + 1);
    var span = Math.round((next - anniversary) / 86400000);
    var elapsed = Math.round((date - anniversary) / 86400000) + 1;
    return full + elapsed / span;
  }
  function lotFactor(start, date, monthly){
    return Math.pow(1 + monthly, elapsedMonths(start, date));
  }
  function sortedByDate(list){
    return list.slice().sort(function(a,b){
      var da = entryDateKey(a), db = entryDateKey(b);
      return da < db ? -1 : da > db ? 1 : 0;
    });
  }
  function processWithdrawals(entries, withdrawals, monthly, upToDate){
    var lots = sortedByDate(entries).map(function(e){
      return { entry:e, date:entryDate(e), remaining:e.amount };
    });
    var details = [];
    var valid = true;
    sortedByDate(withdrawals || []).forEach(function(w){
      var wDate = entryDate(w);
      if (!wDate || (upToDate && wDate > upToDate)) return;
      var available = 0;
      lots.forEach(function(lot){
        if (lot.date <= wDate && lot.remaining > 0){
          available += lot.remaining * lotFactor(lot.date, wDate, monthly);
        }
      });
      var detail = {
        id:w.id, date:entryDateKey(w), gross:w.amount, principal:0, profit:0,
        iof:0, tax:0, net:w.amount, available:available,
        invalid: w.amount > available + 0.005
      };
      if (detail.invalid) valid = false;
      var toRedeem = Math.min(w.amount, available);
      for (var i = 0; i < lots.length && toRedeem > 0.0000001; i++){
        var lot = lots[i];
        if (lot.date > wDate || lot.remaining <= 0) continue;
        var lotGross = lot.remaining * lotFactor(lot.date, wDate, monthly);
        if (lotGross <= 0) continue;
        var take = Math.min(lotGross, toRedeem);
        var principal = lot.remaining * (take / lotGross);
        var profit = Math.max(0, take - principal);
        var days = Math.max(0, Math.round((wDate - lot.date) / 86400000));
        var lotIof = profit * iofRate(days);
        var lotTax = Math.max(0, profit - lotIof) * irRate(days);
        detail.principal += principal;
        detail.profit += profit;
        detail.iof += lotIof;
        detail.tax += lotTax;
        lot.remaining = Math.max(0, lot.remaining - principal);
        toRedeem -= take;
      }
      detail.net = detail.gross - detail.iof - detail.tax;
      details.push(detail);
    });
    return { lots:lots, details:details, valid:valid };
  }
  function withdrawalsAreValid(entries, withdrawals, monthly){
    return processWithdrawals(entries, withdrawals, monthly, null).valid;
  }
  function snapshotAt(date, entries, monthly, withdrawals){
    var processed = processWithdrawals(entries, withdrawals || [], monthly, date);
    var snap = { contributed:0, withdrawn:0, withdrawnNet:0, invested:0, gross:0, iof:0, tax:0, net:0 };
    entries.forEach(function(e){
      if (entryDate(e) <= date) snap.contributed += e.amount;
    });
    processed.details.forEach(function(d){
      snap.withdrawn += d.gross;
      snap.withdrawnNet += d.net;
    });
    processed.lots.forEach(function(lot){
      if (lot.date > date || lot.remaining <= 0) return;
      var balance = lot.remaining * lotFactor(lot.date, date, monthly);
      var days = Math.max(0, Math.round((date - lot.date) / 86400000));
      var profit = Math.max(0, balance - lot.remaining);
      var lotIof = profit * iofRate(days);
      snap.invested += lot.remaining;
      snap.gross += balance;
      snap.iof += lotIof;
      snap.tax += Math.max(0, profit - lotIof) * irRate(days);
    });
    snap.net = snap.gross - snap.iof - snap.tax;
    return snap;
  }
  function dailyRows(entries, annual, withdrawals){
    var today = new Date(); today.setHours(0,0,0,0);
    var monthly = Math.pow(1 + annual, 1/12) - 1;
    var started = entries.filter(function(e){
      var d = entryDate(e);
      return d && d <= today;
    });
    if (!started.length) return [];
    var firstDate = entryDate(sortedByDate(started)[0]);
    var start = addDays(today, -29);
    if (firstDate > start) start = firstDate;
    var rows = [];
    var prev = snapshotAt(addDays(start, -1), entries, monthly, withdrawals);
    for (var d = start; d <= today; d = addDays(d, 1)){
      var snap = snapshotAt(d, entries, monthly, withdrawals);
      var aporte = 0, resgate = 0, resgateNet = 0, resgateIof = 0, resgateTax = 0;
      entries.forEach(function(e){
        if (entryDateKey(e) === dateKey(d)) aporte += e.amount;
      });
      processWithdrawals(entries, withdrawals || [], monthly, d).details.forEach(function(detail){
        if (detail.date === dateKey(d)){
          resgate += detail.gross;
          resgateNet += detail.net;
          resgateIof += detail.iof;
          resgateTax += detail.tax;
        }
      });
      rows.push({
        date: new Date(d),
        aporte: aporte,
        resgate: resgate,
        resgateNet: resgateNet,
        grossYield: snap.gross - prev.gross - aporte + resgate,
        iofDay: snap.iof - prev.iof + resgateIof,
        taxDay: snap.tax - prev.tax + resgateTax,
        netYield: snap.net - prev.net - aporte + resgateNet,
        net: snap.net,
        today: d.getTime() === today.getTime()
      });
      prev = snap;
    }
    return rows;
  }
  function simulationProjection(months, annual){
    var today = new Date(); today.setHours(0,0,0,0);
    var monthly = Math.pow(1 + annual, 1/12) - 1;
    var amount = Math.max(0, Number(state.simulation.monthlyAmount) || 0);
    var simEntries = [];
    var firstMonth = addMonths({y:today.getFullYear(), m:today.getMonth()}, 1);
    for (var i = 0; i < months; i++){
      var p = addMonths(firstMonth, i);
      var d = new Date(p.y, p.m, 1);
      simEntries.push({ id:"sim-" + i, date:dateKey(d), month:dateKey(d).slice(0,7), amount:amount, note:"" });
    }
    var lastP = addMonths(firstMonth, months - 1);
    var evalDate = new Date(lastP.y, lastP.m, daysInMonth(lastP.y, lastP.m));
    var snap = snapshotAt(evalDate, state.entries.concat(simEntries), monthly, state.withdrawals);
    snap.evalDate = evalDate;
    snap.months = months;
    snap.simulatedTotal = amount * months;
    snap.netYield = snap.net - snap.contributed;
    return snap;
  }
  function fmtSigned(v){
    return (v > 0 ? "+" : "") + fmt(v);
  }
  function taxDayCell(label, v){
    var back = v < -0.004;
    return '<div><span class="k">' + label + '</span><span class="v' + (back ? ' back' : '') + '">' +
      fmt(v) + (back ? ' (voltou)' : '') + '</span></div>';
  }

  /* ---------------- renderização ---------------- */
  var editingId = null;

  function renderChart(rows){
    var box = $("chart");
    if (!rows.length){
      box.innerHTML = '<p class="chart-empty">O gráfico aparece aqui depois do primeiro aporte.</p>';
      return;
    }
    var W = 720, H = 240, padL = 8, padR = 8, padT = 26, padB = 30;
    var max = 0;
    rows.forEach(function(r){ max = Math.max(max, r.net, r.invested); });
    if (max <= 0) max = 1;
    var iw = W - padL - padR, ih = H - padT - padB;
    var slot = iw / rows.length;
    var bw = Math.max(3, Math.min(42, slot * 0.58));
    var parts = [];
    parts.push('<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Gráfico da evolução do saldo líquido e do total investido" class="chart-svg">');
    parts.push('<text x="' + padL + '" y="16" font-size="15" fill="var(--muted)">' + esc(fmt(max)) + '</text>');
    parts.push('<line x1="' + padL + '" y1="' + (padT+ih) + '" x2="' + (W-padR) + '" y2="' + (padT+ih) + '" stroke="var(--line)" stroke-width="1.5"/>');
    rows.forEach(function(r, idx){
      var cx = padL + slot*idx + slot/2;
      var hNet = ih * r.net / max;
      parts.push('<rect x="' + (cx-bw/2).toFixed(1) + '" y="' + (padT+ih-hNet).toFixed(1) +
        '" width="' + bw.toFixed(1) + '" height="' + Math.max(2,hNet).toFixed(1) +
        '" rx="4" fill="' + (r.future ? '#8fb8dd' : '#0b5cad') + '"><title>' +
        esc(monthLabel(r.month)) + ': ' + esc(fmt(r.net)) + '</title></rect>');
    });
    var pts = rows.map(function(r, idx){
      var cx = padL + slot*idx + slot/2;
      var y = padT + ih - ih * r.invested / max;
      return cx.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
    if (rows.length > 1){
      parts.push('<polyline points="' + pts + '" fill="none" stroke="#8a97a5" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>');
    }
    rows.forEach(function(r, idx){
      var cx = padL + slot*idx + slot/2;
      var y = padT + ih - ih * r.invested / max;
      parts.push('<circle cx="' + cx.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4" fill="#8a97a5"/>');
    });
    var labelIdx = rows.length === 1 ? [0] : (rows.length <= 8 ? rows.map(function(_,i){return i;}) : [0, Math.floor((rows.length-1)/2), rows.length-1]);
    labelIdx.forEach(function(idx){
      var cx = padL + slot*idx + slot/2;
      var anchor = idx === 0 ? "start" : (idx === rows.length-1 ? "end" : "middle");
      var x = idx === 0 ? padL : (idx === rows.length-1 ? W-padR : cx);
      parts.push('<text x="' + x.toFixed(1) + '" y="' + (H-8) + '" font-size="14" text-anchor="' + anchor + '" fill="var(--muted)">' + esc(monthShort(rows[idx].month)) + '</text>');
    });
    parts.push('</svg>');
    box.innerHTML = parts.join("");
  }

  function render(){
    var sim = simulate();
    var cur = sim.current || {contributed:0,withdrawn:0,invested:0,gross:0,profit:0,iof:0,tax:0,net:0};
    var annual = annualRate();
    var monthly = Math.pow(1+annual, 1/12) - 1;
    var days = dailyRows(sim.entries, annual, state.withdrawals);
    var todayRow = days.length ? days[days.length-1] : null;

    $("netBalance").textContent = fmt(cur.net);
    var n = state.entries.length;
    $("heroSub").textContent = n
      ? "Você já aplicou " + fmt(cur.contributed) +
        (cur.withdrawn > 0 ? ", resgatou " + fmt(cur.withdrawn) + " (bruto)" : "") +
        " e o rendimento líquido estimado do que continua aplicado é de " + fmt(cur.net - cur.invested) + "."
      : "Registre seu primeiro aporte abaixo para começar a acompanhar o crescimento dia a dia e mês a mês.";
    $("rateChip").textContent = "Taxa efetiva: " + (annual*100).toFixed(2).replace(".",",") + "% ao ano" +
      (state.settings.mode === "cdi" ? " (" + fmtNumInput(state.settings.pctCdi) + "% do CDI)" : "");

    $("stContributed").textContent = fmt(cur.contributed);
    $("stCount").textContent = n === 0 ? "nenhum aporte" : (n === 1 ? "1 aporte lançado" : n + " aportes lançados");
    $("stWithdrawn").textContent = fmt(cur.withdrawn);
    var nw = state.withdrawals.length;
    $("stWithdrawnCount").textContent = nw === 0 ? "nenhum resgate" : (nw === 1 ? "1 resgate lançado" : nw + " resgates lançados");
    $("stInvested").textContent = fmt(cur.invested);
    $("stGross").textContent = fmt(cur.gross);
    $("stProfit").textContent = fmt(cur.profit);
    $("stProfitPct").textContent = cur.invested > 0
      ? "+" + (cur.profit/cur.invested*100).toFixed(2).replace(".",",") + "% sobre o investido restante"
      : "—";
    $("stIof").textContent = fmt(cur.iof);
    $("stTax").textContent = fmt(cur.tax);
    $("stNet").textContent = fmt(cur.net);

    $("yDay").textContent = fmt(todayRow ? todayRow.netYield : 0);
    $("yDayGross").textContent = "bruto de hoje: " + fmt(todayRow ? todayRow.grossYield : 0);
    $("yMonth").textContent = fmt(cur.gross * monthly);
    $("yYear").textContent = fmt(cur.gross * annual);

    var dailyList = $("dailyList");
    if (!days.length){
      dailyList.innerHTML = '<div class="empty"><strong>Nenhum dia ainda</strong>Assim que você lançar o primeiro aporte, o rendimento de cada dia aparece aqui, já descontando IOF e IR.</div>';
    } else {
      dailyList.innerHTML = days.slice().reverse().map(function(r){
        return '<div class="daily-row' + (r.today ? ' today' : '') + '">' +
          '<div class="daily-head"><span class="d">' + esc(dateLabel(r.date)) +
            (r.today ? '<span class="tag">hoje</span>' : '') +
          '</span><span class="net-yield">' + fmtSigned(r.netYield) + ' líquido</span></div>' +
          (r.aporte ?  '<div class="daily-aporte">Aporte de ' + fmt(r.aporte) + ' neste dia (não conta como rendimento)</div>' : '') +
          (r.resgate ? '<div class="daily-aporte">Resgate de ' + fmt(r.resgate) + ' neste dia (líquido recebido: ' + fmt(r.resgateNet) + '; não conta como rendimento negativo)</div>' : '') +
          '<div class="daily-cells">' +
            '<div><span class="k">Rendimento bruto</span><span class="v">' + fmt(r.grossYield) + '</span></div>' +
            taxDayCell("Desconto de IOF", r.iofDay) +
            taxDayCell("Desconto de IR", r.taxDay) +
            '<div><span class="k">Saldo líquido</span><span class="v">' + fmt(r.net) + '</span></div>' +
          '</div></div>';
      }).join("");
    }

    var projection = simulationProjection(state.simulation.months, annual);
    $("simDateLabel").textContent = "Projeção ao fim de " + monthLabel(monthKey(projection.evalDate)) +
      ", com " + state.simulation.months + " aportes mensais simulados de " + fmt(state.simulation.monthlyAmount) +
      " (total simulado: " + fmt(projection.simulatedTotal) + "). Não altera os lançamentos reais.";
    $("simContributed").textContent = fmt(projection.contributed);
    $("simGross").textContent = fmt(projection.gross);
    $("simIof").textContent = fmt(projection.iof);
    $("simTax").textContent = fmt(projection.tax);
    $("simNet").textContent = fmt(projection.net);
    $("simNetYield").textContent = fmtSigned(projection.netYield);
    $("simMilestones").innerHTML = [6,12,24,60].map(function(m){
      var ms = simulationProjection(m, annual);
      var label = m === 6 ? "6 meses" : m === 12 ? "1 ano" : m === 24 ? "2 anos" : "5 anos";
      return '<div class="sim-milestone"><div class="when">' + label + '</div>' +
        '<div class="net">' + fmt(ms.net) + ' líquido</div>' +
        '<div class="detail">ao fim de ' + esc(monthLabel(monthKey(ms.evalDate))) +
        '<br />total aportado: ' + fmt(ms.contributed) +
        '<br />rendimento líquido: ' + fmtSigned(ms.netYield) +
        '<br />bruto: ' + fmt(ms.gross) + ' · IOF: ' + fmt(ms.iof) + ' · IR: ' + fmt(ms.tax) + '</div></div>';
    }).join("");

    $("rateResult").innerHTML = "Rende <strong>" + (annual*100).toFixed(2).replace(".",",") + "% ao ano</strong>, ou seja, cerca de <strong>" +
      (monthly*100).toFixed(2).replace(".",",") + "% ao mês</strong> antes do IOF e do IR.";

    renderChart(sim.rows);

    var evo = $("evoList");
    if (!sim.rows.length){
      evo.innerHTML = '<div class="empty"><strong>Nenhum mês ainda</strong>Assim que você lançar o primeiro aporte, a evolução aparece aqui.</div>';
    } else {
      evo.innerHTML = sim.rows.slice().reverse().map(function(r){
        var isNow = r.month === sim.curKey;
        return '<div class="evo-row' + (isNow ? ' now' : '') + '">' +
          '<div class="evo-head"><span class="m">' + esc(monthLabel(r.month)) +
            (isNow ? '<span class="tag">mês atual</span>' : '') +
            (r.future ? '<span class="tag">previsto</span>' : '') +
          '</span><span class="net">' + fmt(r.net) + '</span></div>' +
          '<div class="evo-cells">' +
            '<div><span class="k">Aporte do mês</span><span class="v">' + (r.aporte ? fmt(r.aporte) : "—") + '</span></div>' +
            '<div><span class="k">Resgate do mês</span><span class="v">' + (r.resgate ? fmt(r.resgate) : "—") + '</span></div>' +
            '<div><span class="k">Investido restante</span><span class="v">' + fmt(r.invested) + '</span></div>' +
            '<div><span class="k">Saldo bruto</span><span class="v">' + fmt(r.gross) + '</span></div>' +
            '<div><span class="k">IOF estimado</span><span class="v">' + fmt(r.iof) + '</span></div>' +
            '<div><span class="k">IR estimado</span><span class="v">' + fmt(r.tax) + '</span></div>' +
          '</div></div>';
      }).join("");
    }

    var list = $("entryList");
    $("clearBtn").classList.toggle("hidden", n === 0 && state.withdrawals.length === 0);
    if (!n){
      list.innerHTML = '<div class="empty"><strong>Nenhum aporte lançado</strong>Use o formulário “Novo aporte” para registrar o primeiro.</div>';
    } else {
      list.innerHTML = sim.entries.slice().reverse().map(function(e){
        return '<div class="entry" data-id="' + esc(e.id) + '">' +
          '<div class="info"><div class="amt">' + fmt(e.amount) + '</div>' +
          '<div class="meta">' + esc(dateLongLabel(entryDate(e))) + (e.note ? " · " + esc(e.note) : "") + '</div></div>' +
          '<button type="button" class="icon-btn" data-action="edit">Editar</button>' +
          '<button type="button" class="icon-btn danger" data-action="delete">Excluir</button>' +
        '</div>';
      }).join("");
    }
    var wList = $("withdrawalList");
    if (!state.withdrawals.length){
      wList.innerHTML = '<div class="empty"><strong>Nenhum resgate lançado</strong>Use o formulário “Novo resgate” se você retirar algum valor do CDB.</div>';
    } else {
      var monthlyRate = Math.pow(1 + annual, 1/12) - 1;
      var details = {};
      processWithdrawals(state.entries, state.withdrawals, monthlyRate, null).details.forEach(function(d){
        details[d.id] = d;
      });
      wList.innerHTML = sortedByDate(state.withdrawals).reverse().map(function(w){
        var d = details[w.id] || {iof:0, tax:0, net:w.amount};
        return '<div class="entry withdrawal" data-id="' + esc(w.id) + '">' +
          '<div class="info"><div class="amt">' + fmt(w.amount) + ' resgatado</div>' +
          '<div class="meta">' + esc(dateLongLabel(entryDate(w))) + (w.note ? " · " + esc(w.note) : "") + '</div>' +
          '<div class="tax-detail">IOF: ' + fmt(d.iof) + ' · IR: ' + fmt(d.tax) +
          ' · líquido recebido: <strong>' + fmt(d.net) + '</strong></div></div>' +
          '<button type="button" class="icon-btn" data-action="edit">Editar</button>' +
          '<button type="button" class="icon-btn danger" data-action="delete">Excluir</button>' +
        '</div>';
      }).join("");
    }
  }

  function showMsg(id, text){
    var el = $(id);
    el.textContent = text || "";
    el.classList.toggle("show", !!text);
  }
  function resetForm(){
    editingId = null;
    $("formTitle").textContent = "Novo aporte";
    $("submitBtn").textContent = "Adicionar aporte";
    $("cancelEditBtn").classList.add("hidden");
    $("fDate").value = dateKey(new Date());
    $("fAmount").value = "";
    $("fNote").value = "";
    showMsg("formError","");
  }
  $("entryForm").addEventListener("submit", function(ev){
    ev.preventDefault();
    showMsg("formOk","");
    var date = $("fDate").value;
    var amount = parseNum($("fAmount").value);
    var note = $("fNote").value.trim();
    if (!parseDateKey(date)){ showMsg("formError","Escolha a data exata do aporte."); return; }
    if (!isFinite(amount) || amount <= 0){ showMsg("formError","Digite um valor maior que zero."); return; }
    var proposedEntries;
    if (editingId){
      proposedEntries = state.entries.map(function(e){
        return e.id === editingId ? {id:e.id, date:date, month:date.slice(0,7), amount:amount, note:note} : e;
      });
    } else {
      proposedEntries = state.entries.concat([{
        id: Date.now().toString(36) + Math.random().toString(36).slice(2,7),
        date: date, month: date.slice(0,7), amount: amount, note: note
      }]);
    }
    var monthlyNow = Math.pow(1 + annualRate(), 1/12) - 1;
    if (!withdrawalsAreValid(proposedEntries, state.withdrawals, monthlyNow)){
      showMsg("formError","Essa alteração deixaria algum resgate maior que o saldo disponível na data dele. Ajuste o resgate primeiro.");
      return;
    }
    showMsg("formError","");
    state.entries = proposedEntries;
    showMsg("formOk", editingId
      ? "Aporte atualizado com a data exata."
      : "Aporte lançado. Ele já entrou no saldo e no rendimento dia a dia.");
    save(); resetForm(); render();
    setTimeout(function(){ showMsg("formOk",""); }, 4000);
  });
  $("cancelEditBtn").addEventListener("click", function(){ resetForm(); showMsg("formOk",""); });
  $("fAmount").addEventListener("blur", function(){
    var v = parseNum(this.value);
    if (isFinite(v) && v > 0){
      this.value = v.toLocaleString("pt-BR",{minimumFractionDigits:2, maximumFractionDigits:2});
    }
  });

  $("entryList").addEventListener("click", function(ev){
    var btn = ev.target.closest("button[data-action]");
    if (!btn) return;
    var row = btn.closest(".entry");
    var id = row && row.getAttribute("data-id");
    var entry = state.entries.filter(function(e){ return e.id === id; })[0];
    if (!entry) return;
    if (btn.getAttribute("data-action") === "edit"){
      editingId = id;
      $("formTitle").textContent = "Editar aporte";
      $("submitBtn").textContent = "Salvar alteração";
      $("cancelEditBtn").classList.remove("hidden");
      $("fDate").value = entryDateKey(entry);
      $("fAmount").value = entry.amount.toLocaleString("pt-BR",{minimumFractionDigits:2, maximumFractionDigits:2});
      $("fNote").value = entry.note || "";
      showMsg("formError",""); showMsg("formOk","");
      $("formCard").scrollIntoView({behavior:"smooth", block:"start"});
      $("fAmount").focus();
    } else {
      if (btn.classList.contains("confirm")){
        var remainingEntries = state.entries.filter(function(e){ return e.id !== id; });
        var monthlyDel = Math.pow(1 + annualRate(), 1/12) - 1;
        if (!withdrawalsAreValid(remainingEntries, state.withdrawals, monthlyDel)){
          showMsg("formError","Não dá para excluir esse aporte porque algum resgate ficaria maior que o saldo disponível. Exclua ou ajuste o resgate primeiro.");
          $("formCard").scrollIntoView({behavior:"smooth", block:"start"});
          return;
        }
        state.entries = remainingEntries;
        if (editingId === id) resetForm();
        save(); render();
      } else {
        btn.classList.add("confirm");
        btn.textContent = "Confirmar?";
        setTimeout(function(){
          if (btn.isConnected){ btn.classList.remove("confirm"); btn.textContent = "Excluir"; }
        }, 3500);
      }
    }
  });

  var editingWithdrawalId = null;
  function resetWithdrawalForm(){
    editingWithdrawalId = null;
    $("withdrawalFormTitle").textContent = "Novo resgate";
    $("withdrawalSubmitBtn").textContent = "Registrar resgate";
    $("cancelWithdrawalEditBtn").classList.add("hidden");
    $("fWithdrawalDate").value = dateKey(new Date());
    $("fWithdrawalAmount").value = "";
    $("fWithdrawalNote").value = "";
    showMsg("withdrawalFormError","");
  }
  $("withdrawalForm").addEventListener("submit", function(ev){
    ev.preventDefault();
    showMsg("withdrawalFormOk","");
    var date = $("fWithdrawalDate").value;
    var amount = parseNum($("fWithdrawalAmount").value);
    var note = $("fWithdrawalNote").value.trim();
    if (!parseDateKey(date)){ showMsg("withdrawalFormError","Escolha a data exata do resgate."); return; }
    if (!isFinite(amount) || amount <= 0){ showMsg("withdrawalFormError","Digite um valor maior que zero."); return; }
    var monthlyW = Math.pow(1 + annualRate(), 1/12) - 1;
    var others = state.withdrawals.filter(function(w){ return w.id !== editingWithdrawalId; });
    var available = snapshotAt(parseDateKey(date), state.entries, monthlyW,
      others.filter(function(w){ return entryDate(w) <= parseDateKey(date); })).gross;
    if (amount > available + 0.005){
      showMsg("withdrawalFormError","Resgate maior que o saldo disponível nessa data. Na data escolhida, o saldo bruto disponível é de " + fmt(available) + ".");
      return;
    }
    var proposedWithdrawals;
    if (editingWithdrawalId){
      proposedWithdrawals = state.withdrawals.map(function(w){
        return w.id === editingWithdrawalId ? {id:w.id, date:date, month:date.slice(0,7), amount:amount, note:note} : w;
      });
    } else {
      proposedWithdrawals = state.withdrawals.concat([{
        id: "w" + Date.now().toString(36) + Math.random().toString(36).slice(2,7),
        date: date, month: date.slice(0,7), amount: amount, note: note
      }]);
    }
    if (!withdrawalsAreValid(state.entries, proposedWithdrawals, monthlyW)){
      showMsg("withdrawalFormError","Esse resgate deixaria outro resgate maior que o saldo disponível na data dele. Ajuste os resgates e tente de novo.");
      return;
    }
    showMsg("withdrawalFormError","");
    state.withdrawals = proposedWithdrawals;
    save(); resetWithdrawalForm(); render();
    var detail = processWithdrawals(state.entries, state.withdrawals, monthlyW, null).details
      .filter(function(d){ return d.date === date && Math.abs(d.gross - amount) < 0.005; })[0];
    showMsg("withdrawalFormOk", detail
      ? "Resgate registrado. Líquido recebido: " + fmt(detail.net) + " (IOF de " + fmt(detail.iof) + " e IR de " + fmt(detail.tax) + ")."
      : "Resgate registrado.");
    setTimeout(function(){ showMsg("withdrawalFormOk",""); }, 6000);
  });
  $("cancelWithdrawalEditBtn").addEventListener("click", function(){ resetWithdrawalForm(); showMsg("withdrawalFormOk",""); });
  $("fWithdrawalAmount").addEventListener("blur", function(){
    var v = parseNum(this.value);
    if (isFinite(v) && v > 0){
      this.value = v.toLocaleString("pt-BR",{minimumFractionDigits:2, maximumFractionDigits:2});
    }
  });
  $("withdrawalList").addEventListener("click", function(ev){
    var btn = ev.target.closest("button[data-action]");
    if (!btn) return;
    var row = btn.closest(".entry");
    var id = row && row.getAttribute("data-id");
    var withdrawal = state.withdrawals.filter(function(w){ return w.id === id; })[0];
    if (!withdrawal) return;
    if (btn.getAttribute("data-action") === "edit"){
      editingWithdrawalId = id;
      $("withdrawalFormTitle").textContent = "Editar resgate";
      $("withdrawalSubmitBtn").textContent = "Salvar alteração";
      $("cancelWithdrawalEditBtn").classList.remove("hidden");
      $("fWithdrawalDate").value = entryDateKey(withdrawal);
      $("fWithdrawalAmount").value = withdrawal.amount.toLocaleString("pt-BR",{minimumFractionDigits:2, maximumFractionDigits:2});
      $("fWithdrawalNote").value = withdrawal.note || "";
      showMsg("withdrawalFormError",""); showMsg("withdrawalFormOk","");
      $("withdrawalFormCard").scrollIntoView({behavior:"smooth", block:"start"});
      $("fWithdrawalAmount").focus();
    } else if (btn.classList.contains("confirm")){
      state.withdrawals = state.withdrawals.filter(function(w){ return w.id !== id; });
      if (editingWithdrawalId === id) resetWithdrawalForm();
      save(); render();
    } else {
      btn.classList.add("confirm");
      btn.textContent = "Confirmar?";
      setTimeout(function(){
        if (btn.isConnected){ btn.classList.remove("confirm"); btn.textContent = "Excluir"; }
      }, 3500);
    }
  });

  function syncSimulationInputs(){
    $("fSimAmount").value = state.simulation.monthlyAmount
      ? state.simulation.monthlyAmount.toLocaleString("pt-BR",{minimumFractionDigits:2, maximumFractionDigits:2})
      : "";
    $("fSimMonths").value = String(state.simulation.months);
  }
  $("fSimAmount").addEventListener("input", function(){
    var v = parseNum(this.value);
    state.simulation.monthlyAmount = isFinite(v) && v >= 0 ? v : 0;
    save(); render();
  });
  $("fSimAmount").addEventListener("blur", function(){ syncSimulationInputs(); });
  $("fSimMonths").addEventListener("change", function(){
    var months = parseInt(this.value, 10);
    if ([6,12,24,36,60].indexOf(months) > -1){
      state.simulation.months = months;
      save(); render();
    }
  });

  $("clearBtn").addEventListener("click", function(){
    if (this.classList.contains("confirm")){
      state.entries = [];
      state.withdrawals = [];
      resetForm(); resetWithdrawalForm(); save(); render();
      this.classList.remove("confirm");
      this.textContent = "Apagar todos os lançamentos";
      showMsg("backupOk","Todos os lançamentos foram apagados.");
    } else {
      this.classList.add("confirm");
      this.style.background = "var(--danger)";
      this.style.color = "#fff";
      this.textContent = "Confirmar exclusão de tudo?";
      var self = this;
      setTimeout(function(){
        self.classList.remove("confirm");
        self.style.background = ""; self.style.color = "var(--danger)";
        self.textContent = "Apagar todos os lançamentos";
      }, 4000);
    }
  });

  function syncRateInputs(){
    var s = state.settings;
    $("modeCdi").setAttribute("aria-pressed", s.mode === "cdi" ? "true" : "false");
    $("modeAnnual").setAttribute("aria-pressed", s.mode === "annual" ? "true" : "false");
    $("cdiFields").classList.toggle("hidden", s.mode !== "cdi");
    $("annualFields").classList.toggle("hidden", s.mode !== "annual");
    $("fPctCdi").value = fmtNumInput(s.pctCdi);
    $("fCdi").value = fmtNumInput(s.cdi);
    $("fAnnual").value = fmtNumInput(s.annual);
  }
  function setMode(mode){
    state.settings.mode = mode;
    save(); syncRateInputs(); render();
  }
  $("modeCdi").addEventListener("click", function(){ setMode("cdi"); });
  $("modeAnnual").addEventListener("click", function(){ setMode("annual"); });
  [["fPctCdi","pctCdi"],["fCdi","cdi"],["fAnnual","annual"]].forEach(function(pair){
    $(pair[0]).addEventListener("input", function(){
      var v = parseNum(this.value);
      if (isFinite(v) && v >= 0){
        state.settings[pair[1]] = v;
        save(); render();
      }
    });
    $(pair[0]).addEventListener("blur", function(){ syncRateInputs(); });
  });

  $("exportBtn").addEventListener("click", function(){
    showMsg("backupError",""); showMsg("backupOk","");
    var payload = {
      app: "calculadora-cdb", version: 3,
      exportedAt: new Date().toISOString(),
      entries: state.entries, withdrawals: state.withdrawals,
      settings: state.settings, simulation: state.simulation
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], {type:"application/json"});
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "backup-calculadora-cdb.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    showMsg("backupOk","Backup gerado com aportes, resgates, datas exatas e a simulação. Guarde esse arquivo em um lugar seguro.");
  });
  $("importBtn").addEventListener("click", function(){ $("importFile").click(); });
  $("importFile").addEventListener("change", function(){
    var file = this.files && this.files[0];
    this.value = "";
    if (!file) return;
    showMsg("backupError",""); showMsg("backupOk","");
    var reader = new FileReader();
    reader.onload = function(){
      try{
        var data = JSON.parse(String(reader.result));
        if (!data || !Array.isArray(data.entries)) throw new Error("formato");
        if (data.withdrawals !== undefined && !Array.isArray(data.withdrawals)) throw new Error("formato");
        var stamp = Date.now().toString(36);
        var entries = data.entries.map(function(e, i){
          return normalizeEntry(e, i, "imp" + stamp + "-");
        });
        var withdrawals = (data.withdrawals || []).map(function(w, i){
          return normalizeEntry(w, i, "imp-w" + stamp + "-");
        });
        if (entries.indexOf(null) > -1 || withdrawals.indexOf(null) > -1) throw new Error("formato");
        var newSettings = Object.assign({}, state.settings, data.settings || {});
        ["pctCdi","cdi","annual"].forEach(function(k){
          var v = Number(newSettings[k]);
          newSettings[k] = isFinite(v) && v >= 0 ? v : 0;
        });
        if (newSettings.mode !== "annual") newSettings.mode = "cdi";
        var newSimulation = Object.assign({}, state.simulation);
        if (data.simulation){
          var simAmount = Number(data.simulation.monthlyAmount);
          var simMonths = parseInt(data.simulation.months, 10);
          if (isFinite(simAmount) && simAmount >= 0) newSimulation.monthlyAmount = simAmount;
          if ([6,12,24,36,60].indexOf(simMonths) > -1) newSimulation.months = simMonths;
        }
        var annualImp = Math.max(0, (newSettings.mode === "cdi"
          ? newSettings.cdi * newSettings.pctCdi / 100 : newSettings.annual) || 0) / 100;
        var monthlyImp = Math.pow(1 + annualImp, 1/12) - 1;
        if (!withdrawalsAreValid(entries, withdrawals, monthlyImp)) throw new Error("resgates");
        state.entries = entries;
        state.withdrawals = withdrawals;
        state.settings = newSettings;
        state.simulation = newSimulation;
        resetForm(); resetWithdrawalForm(); save(); syncRateInputs(); syncSimulationInputs(); render();
        showMsg("backupOk","Backup importado: " + entries.length + (entries.length === 1 ? " aporte" : " aportes") +
          " e " + withdrawals.length + (withdrawals.length === 1 ? " resgate." : " resgates."));
      }catch(e){
        showMsg("backupError","Não consegui ler esse arquivo. Confira se ele é o backup exportado por esta calculadora.");
      }
    };
    reader.readAsText(file);
  });

  var deferredPrompt = null;
  function isStandalone(){
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }
  function refreshInstallUI(){
    var show = !!deferredPrompt && !isStandalone();
    $("installBtnTop").classList.toggle("hidden", !show);
    $("installBtn").classList.toggle("hidden", !show);
    $("installStatus").textContent = isStandalone()
      ? "A calculadora já está instalada neste aparelho."
      : "Para instalar pelo Chrome, toque nos três pontinhos e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”.";
  }
  function refreshNet(){
    var online = navigator.onLine !== false;
    $("netText").textContent = online ? "Online" : "Offline — usando os dados do aparelho";
    $("netChip").classList.toggle("off", !online);
  }
  window.addEventListener("online", refreshNet);
  window.addEventListener("offline", refreshNet);
  window.addEventListener("beforeinstallprompt", function(ev){
    ev.preventDefault();
    deferredPrompt = ev;
    refreshInstallUI();
  });
  window.addEventListener("appinstalled", function(){
    deferredPrompt = null;
    refreshInstallUI();
  });
  function promptInstall(){
    if (!deferredPrompt) return;
    deferredPrompt["prompt"]();
    deferredPrompt.userChoice.then(function(){
      deferredPrompt = null;
      refreshInstallUI();
    }).catch(function(){});
  }
  $("installBtnTop").addEventListener("click", promptInstall);
  $("installBtn").addEventListener("click", promptInstall);

  if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)){
    window.addEventListener("load", function(){
      navigator.serviceWorker.register("sw.js").catch(function(){
        });
    });
  }

  load();
  resetForm();
  resetWithdrawalForm();
  syncRateInputs();
  syncSimulationInputs();
  save();
  render();
  refreshInstallUI();
  refreshNet();
})();
