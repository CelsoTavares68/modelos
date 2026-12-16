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
  function normalizeTicker(t){
    var s = String(t || "").trim().toUpperCase().replace(/\.SA$/, "");
    return /^[A-Z0-9]{4,12}$/.test(s) ? s : "";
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
      note: String(e.note || "").slice(0,80),
      ticker: normalizeTicker(e.ticker)
    };
  }
  function sanitizeQuotes(raw){
    var out = {};
    if (!raw || typeof raw !== "object") return out;
    Object.keys(raw).forEach(function(t){
      var ticker = normalizeTicker(t);
      var q = raw[t];
      if (!ticker || !q || typeof q !== "object" || !q.prices) return;
      var prices = {};
      Object.keys(q.prices).forEach(function(dk){
        var v = Number(q.prices[dk]);
        if (parseDateKey(dk) && isFinite(v) && v > 0) prices[dk] = v;
      });
      if (Object.keys(prices).length){
        out[ticker] = {
          prices: prices,
          source: String(q.source || "").slice(0,60),
          updatedAt: String(q.updatedAt || "")
        };
      }
    });
    return out;
  }
  // Taxas automáticas do Banco Central (SGS, sem chave): CDI
  // anualizado (série 4389), meta Selic (432) e TR do período mensal
  // vigente (226). O cache fica guardado nos dados/backup.
  function sanitizeRatesCache(raw){
    if (!raw || typeof raw !== "object") return null;
    var cdi = Number(raw.cdi), selic = Number(raw.selic), tr = Number(raw.tr);
    if (!isFinite(cdi) || cdi <= 0 || cdi > 50) return null;
    if (!isFinite(selic) || selic <= 0 || selic > 50) return null;
    if (!isFinite(tr) || tr < -1 || tr > 5) return null;
    return {
      cdi: cdi, cdiDate: String(raw.cdiDate || ""),
      selic: selic, selicDate: String(raw.selicDate || ""),
      tr: tr, trDate: String(raw.trDate || ""), trEndDate: String(raw.trEndDate || ""),
      poupancaMonthly: poupancaFromSelicTr(selic, tr).monthly,
      updatedAt: String(raw.updatedAt || "")
    };
  }
  // Regra da poupança: Selic meta acima de 8,5% ao ano rende 0,5% ao
  // mês + TR; em 8,5% ou menos, 70% da Selic (mensalizada) + TR.
  // As parcelas se compõem: (1 + base) x (1 + TR) - 1.
  function poupancaFromSelicTr(selic, tr){
    var base = selic > 8.5 ? 0.5
      : (Math.pow(1 + selic/100, 1/12) - 1) * 100 * 0.7;
    var monthly = ((1 + base/100) * (1 + tr/100) - 1) * 100;
    return { base: base, monthly: monthly };
  }
  function fmtPct(v, dec){
    return (isFinite(v) ? v : 0).toFixed(dec === undefined ? 2 : dec).replace(".", ",");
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
    settings: { mode:"cdi", pctCdi:100, cdi:13.65, annual:13.65,
                poupancaMonthly:0.67, lciPctCdi:90, defaultTicker:"PETR4",
                autoRates:true, ratesCache:null },
    simulation: { monthlyAmount: 500, months: 12 },
    quotes: {},
    dedupV15: false
  };
  var storageOk = true;
  var loadFailed = false;
  // Remove registros repetidos: mesmo id sempre; e, uma única vez na
  // v1.5, aportes idênticos (data+valor+nota+ação) gerados quando a tela
  // abria zerada e o aporte era lançado de novo. Depois da limpeza,
  // aportes iguais legítimos voltam a ser aceitos normalmente.
  function dedupeEntries(list, exact){
    var seen = {}, out = [];
    list.forEach(function(e){
      var k = exact ? [e.date, e.amount, e.note || "", e.ticker || ""].join("|") : e.id;
      if (seen[k]) return;
      seen[k] = true; out.push(e);
    });
    return out;
  }
  function load(){
    try{
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw){
        var data = JSON.parse(raw);
        if (data && Array.isArray(data.entries)){
          state.entries = data.entries.map(function(e, i){
            return normalizeEntry(e, i, "saved");
          }).filter(function(e){ return !!e; });
          state.entries = dedupeEntries(state.entries, false);
          if (!data.dedupV15) state.entries = dedupeEntries(state.entries, true);
          state.dedupV15 = true;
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
          var pm = Number(state.settings.poupancaMonthly);
          state.settings.poupancaMonthly = isFinite(pm) && pm >= 0 ? pm : 0.67;
          var lp = Number(state.settings.lciPctCdi);
          state.settings.lciPctCdi = isFinite(lp) && lp >= 0 ? lp : 90;
          state.settings.defaultTicker = normalizeTicker(state.settings.defaultTicker) || "PETR4";
          if (state.settings.mode !== "annual") state.settings.mode = "cdi";
          state.settings.autoRates = state.settings.autoRates !== false;
          state.settings.ratesCache = sanitizeRatesCache(state.settings.ratesCache);
          if (state.settings.autoRates && state.settings.ratesCache){
            state.settings.cdi = state.settings.ratesCache.cdi;
            state.settings.poupancaMonthly = state.settings.ratesCache.poupancaMonthly;
          }
        }
        if (data && data.quotes) state.quotes = sanitizeQuotes(data.quotes);
      }
    }catch(e){ storageOk = false; loadFailed = true; }
  }
  // Mantém o cache de cotações enxuto (só desde um pouco antes do
  // primeiro aporte) para ele nunca impedir salvar os lançamentos.
  function pruneQuotes(){
    var oldest = null;
    state.entries.forEach(function(e){ var d = entryDate(e); if (d && (!oldest || d < oldest)) oldest = d; });
    var cutoff = oldest ? new Date(oldest.getTime() - 60*86400000) : new Date(Date.now() - 400*86400000);
    var ck = dateKey(cutoff);
    Object.keys(state.quotes).forEach(function(t){
      var prices = state.quotes[t].prices;
      Object.keys(prices).forEach(function(dk){ if (dk < ck) delete prices[dk]; });
    });
  }
  function save(){
    try{
      pruneQuotes();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      // Confere relendo: só considera guardado se os lançamentos voltarem.
      var back = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!back || !Array.isArray(back.entries) ||
          back.entries.length !== state.entries.length ||
          !Array.isArray(back.withdrawals) ||
          back.withdrawals.length !== state.withdrawals.length){
        throw new Error("readback");
      }
      storageOk = true;
      loadFailed = false;
    }catch(e){
      // Se o cache de cotações estourou o espaço, tenta de novo sem ele:
      // os lançamentos são o que não pode deixar de salvar.
      try{
        var semQuotes = Object.assign({}, state, { quotes:{} });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(semQuotes));
        var back2 = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        if (!back2 || !Array.isArray(back2.entries) ||
            back2.entries.length !== state.entries.length) throw new Error("readback");
        state.quotes = {};
        storageOk = true;
        loadFailed = false;
      }catch(e2){ storageOk = false; }
    }
    var note = $("savedNote");
    note.textContent = storageOk
      ? "Guardados neste aparelho, para você continuar lançando mês a mês."
      : "ATENÇÃO: não foi possível guardar os dados aqui — exporte um backup agora para não perder os lançamentos.";
    note.style.color = storageOk ? "" : "#b00020";
    note.style.fontWeight = storageOk ? "" : "700";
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


  /* ---------------- comparativo: poupança, LCI e ações ---------------- */
  function poupancaMonthlyRate(){
    var v = Number(state.settings.poupancaMonthly);
    return (isFinite(v) && v >= 0 ? v : 0.67) / 100;
  }
  function lciMonthlyRate(){
    var cdi = Number(state.settings.cdi) || 0;
    var pct = Number(state.settings.lciPctCdi);
    var annual = Math.max(0, cdi * (isFinite(pct) && pct >= 0 ? pct : 90) / 100) / 100;
    return Math.pow(1 + annual, 1/12) - 1;
  }
  // Carteira de renda fixa sem imposto (poupança/LCI): mesmos aportes e
  // resgates, resgate baixa os lotes mais antigos primeiro (FIFO).
  function fixedSnapshotAt(date, entries, monthly, withdrawals){
    var lots = sortedByDate(entries).map(function(e){
      return { date:entryDate(e), remaining:e.amount };
    });
    sortedByDate(withdrawals || []).forEach(function(w){
      var wDate = entryDate(w);
      if (!wDate || wDate > date) return;
      var toRedeem = w.amount;
      for (var i = 0; i < lots.length && toRedeem > 0.0000001; i++){
        var lot = lots[i];
        if (lot.date > wDate || lot.remaining <= 0) continue;
        var lotGross = lot.remaining * lotFactor(lot.date, wDate, monthly);
        if (lotGross <= 0) continue;
        var take = Math.min(lotGross, toRedeem);
        lot.remaining = Math.max(0, lot.remaining - lot.remaining * (take / lotGross));
        toRedeem -= take;
      }
    });
    var snap = { balance:0, invested:0 };
    lots.forEach(function(lot){
      if (lot.date > date || lot.remaining <= 0) return;
      snap.invested += lot.remaining;
      snap.balance += lot.remaining * lotFactor(lot.date, date, monthly);
    });
    snap.profit = snap.balance - snap.invested;
    return snap;
  }
  function entryTicker(e){
    return normalizeTicker(e && e.ticker) || normalizeTicker(state.settings.defaultTicker) || "PETR4";
  }
  function neededTickers(){
    var seen = {}, out = [];
    state.entries.forEach(function(e){
      var t = entryTicker(e);
      if (!seen[t]){ seen[t] = true; out.push(t); }
    });
    if (!out.length) out.push(normalizeTicker(state.settings.defaultTicker) || "PETR4");
    return out;
  }
  function priceOn(ticker, date){
    var q = state.quotes[ticker];
    if (!q || !q.prices) return null;
    var dk = dateKey(date), best = null, bestKey = "";
    Object.keys(q.prices).forEach(function(k){
      if (k <= dk && k > bestKey){ bestKey = k; best = q.prices[k]; }
    });
    return best ? { price:best, date:bestKey } : null;
  }
  function lastQuoteInfo(ticker){
    var q = state.quotes[ticker];
    if (!q || !q.prices) return null;
    var keys = Object.keys(q.prices).sort();
    if (!keys.length) return null;
    var k = keys[keys.length-1];
    return { price:q.prices[k], date:k, source:q.source || "", updatedAt:q.updatedAt || "" };
  }
  // Carteira de ações: cada aporte compra a ação escolhida no fechamento
  // do dia (quantidade fracionária, para comparação); resgate vende o
  // mesmo valor em ações na data, baixando os lotes mais antigos (FIFO).
  function stockSnapshotAt(date, entries, withdrawals){
    var events = [];
    (entries || []).forEach(function(e){ events.push({ kind:"aporte", item:e, date:entryDate(e) }); });
    (withdrawals || []).forEach(function(w){ events.push({ kind:"resgate", item:w, date:entryDate(w) }); });
    events = events.filter(function(ev){ return ev.date && ev.date <= date; })
      .sort(function(a,b){
        if (a.date - b.date !== 0) return a.date - b.date;
        return a.kind === b.kind ? 0 : (a.kind === "aporte" ? -1 : 1);
      });
    var lots = [], missing = {};
    events.forEach(function(ev){
      if (ev.kind === "aporte"){
        var ticker = entryTicker(ev.item);
        var p = priceOn(ticker, ev.date);
        if (!p){ missing[ticker] = true; return; }
        lots.push({ ticker:ticker, date:ev.date, qty:ev.item.amount / p.price, cost:ev.item.amount });
      } else {
        var toSell = ev.item.amount;
        for (var i = 0; i < lots.length && toSell > 0.0000001; i++){
          var lot = lots[i];
          if (lot.qty <= 0) continue;
          var pw = priceOn(lot.ticker, ev.date);
          if (!pw){ missing[lot.ticker] = true; continue; }
          var value = lot.qty * pw.price;
          var take = Math.min(value, toSell);
          var qtyOut = take / pw.price;
          lot.cost = Math.max(0, lot.cost - lot.cost * (qtyOut / lot.qty));
          lot.qty = Math.max(0, lot.qty - qtyOut);
          toSell -= take;
        }
        if (toSell > 0.01) missing["resgate"] = true;
      }
    });
    var snap = { balance:0, invested:0, lots:lots, missing:Object.keys(missing), complete:true };
    lots.forEach(function(lot){
      if (lot.qty <= 0) return;
      snap.invested += lot.cost;
      var p = priceOn(lot.ticker, date);
      if (!p){ snap.complete = false; if (snap.missing.indexOf(lot.ticker) < 0) snap.missing.push(lot.ticker); return; }
      snap.balance += lot.qty * p.price;
    });
    if (snap.missing.length) snap.complete = false;
    snap.profit = snap.balance - snap.invested;
    return snap;
  }
  function stockSummaryByTicker(snap){
    var by = {};
    snap.lots.forEach(function(lot){
      if (lot.qty <= 0) return;
      if (!by[lot.ticker]) by[lot.ticker] = { ticker:lot.ticker, qty:0, cost:0 };
      by[lot.ticker].qty += lot.qty;
      by[lot.ticker].cost += lot.cost;
    });
    return Object.keys(by).sort().map(function(t){
      var s = by[t], info = lastQuoteInfo(t);
      s.avgPrice = s.qty > 0 ? s.cost / s.qty : 0;
      s.price = info ? info.price : null;
      s.priceDate = info ? info.date : "";
      s.value = info ? s.qty * info.price : null;
      s.result = info ? s.value - s.cost : null;
      return s;
    });
  }

  /* -------- cotações automáticas (sem chave, com cache no aparelho) -------- */
  var quoteLoading = false;
  var quoteStatusText = "";
  function mergePrices(ticker, prices, source){
    if (!prices || !Object.keys(prices).length) return false;
    var q = state.quotes[ticker] || { prices:{}, source:"", updatedAt:"" };
    Object.keys(prices).forEach(function(k){ q.prices[k] = prices[k]; });
    q.source = source;
    q.updatedAt = new Date().toISOString();
    state.quotes[ticker] = q;
    return true;
  }
  function fetchJson(url){
    return fetch(url, { headers:{ "Accept":"application/json" } }).then(function(r){
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }
  function oldestEntryDate(){
    var ds = state.entries.map(entryDate).filter(function(d){ return !!d; })
      .sort(function(a,b){ return a - b; });
    return ds.length ? ds[0] : new Date();
  }
  // No site (GitHub Pages) não há ponte nativa: brapi sem chave libera
  // alguns tickers com histórico, Dados B3 devolve os últimos 30 pregões
  // de qualquer ticker e a B3 devolve o preço atual — tudo com CORS e
  // sem chave. O que vier é mesclado no cache guardado no aparelho.
  function fetchTickerWeb(ticker){
    var got = false;
    var days = Math.max(0, Math.round((new Date() - oldestEntryDate()) / 86400000));
    var range = days <= 25 ? "1mo" : days <= 80 ? "3mo" : days <= 170 ? "6mo"
      : days <= 350 ? "1y" : days <= 700 ? "2y" : days <= 1800 ? "5y" : "max";
    return fetchJson("https://brapi.dev/api/quote/" + ticker + "?range=" + range + "&interval=1d")
      .then(function(d){
        var r = d && d.results && d.results[0];
        var hist = (r && r.historicalDataPrice) || [];
        var prices = {};
        hist.forEach(function(h){
          if (h && h.date && h.close > 0){
            prices[new Date(h.date * 1000).toISOString().slice(0,10)] = h.close;
          }
        });
        if (mergePrices(ticker, prices, "brapi")) got = true;
      }).catch(function(){})
      .then(function(){
        return fetchJson("https://dadosb3.com/empresas/" + ticker + "/precos")
          .then(function(d){
            var prices = {};
            ((d && d.serie) || []).forEach(function(s){
              if (s && s.data && s.fechamento > 0) prices[s.data] = s.fechamento;
            });
            if (mergePrices(ticker, prices, "Dados B3 (COTAHIST)")) got = true;
          }).catch(function(){});
      })
      .then(function(){
        return fetchJson("https://cotacao.b3.com.br/mds/api/v1/instrumentQuotation/" + ticker)
          .then(function(d){
            var t = d && d.Trad && d.Trad[0] && d.Trad[0].scty && d.Trad[0].scty.SctyQtn;
            if (t && t.curPrc > 0){
              var prices = {}; prices[dateKey(new Date())] = t.curPrc;
              if (mergePrices(ticker, prices, "B3")) got = true;
            }
          }).catch(function(){});
      })
      .then(function(){ return got; });
  }
  var quoteCallbacks = {}, quoteCallbackSeq = 0;
  window.__gestaoQuoteCallback = function(id, json){
    var cb = quoteCallbacks[id];
    delete quoteCallbacks[id];
    if (cb) cb(json);
  };
  function fetchTickerNative(ticker){
    // Windows: ponte do programa (Electron). APK: ponte Android.
    // As duas buscam o histórico completo no Yahoo Finance fora do
    // navegador, sem chave nenhuma.
    if (window.GestaoCotacoes && window.GestaoCotacoes.buscar){
      return window.GestaoCotacoes.buscar(ticker).then(function(res){
        var data = typeof res === "string" ? JSON.parse(res) : res;
        return !!(data && mergePrices(ticker, data.prices, data.source || "Yahoo Finance"));
      });
    }
    if (window.AndroidBridge && window.AndroidBridge.fetchQuote){
      return new Promise(function(resolve){
        var id = "q" + (++quoteCallbackSeq);
        quoteCallbacks[id] = function(json){
          try{
            var data = JSON.parse(json);
            resolve(!!(data && mergePrices(ticker, data.prices, data.source || "Yahoo Finance")));
          }catch(e){ resolve(false); }
        };
        try{ window.AndroidBridge.fetchQuote(ticker, id); }
        catch(e){ delete quoteCallbacks[id]; resolve(false); }
        setTimeout(function(){
          if (quoteCallbacks[id]){ delete quoteCallbacks[id]; resolve(false); }
        }, 30000);
      });
    }
    return null;
  }
  function updateQuotes(manual){
    if (quoteLoading) return Promise.resolve(false);
    var tickers = neededTickers();
    quoteLoading = true;
    quoteStatusText = "Atualizando cotações de " + tickers.join(", ") + "…";
    renderCompareStatus();
    var failures = [];
    var chain = Promise.resolve();
    tickers.forEach(function(ticker){
      chain = chain.then(function(){
        var native = fetchTickerNative(ticker);
        var p = native ? native.catch(function(){ return false; })
                       : fetchTickerWeb(ticker);
        return p.then(function(ok){
          if (!ok && native) return fetchTickerWeb(ticker);
          return ok;
        }).then(function(ok){
          if (!ok && !lastQuoteInfo(ticker)) failures.push(ticker);
        }).catch(function(){
          if (!lastQuoteInfo(ticker)) failures.push(ticker);
        });
      });
    });
    return chain.then(function(){
      quoteLoading = false;
      save();
      var infos = tickers.map(lastQuoteInfo).filter(function(i){ return !!i; });
      var lastDate = infos.length
        ? infos.map(function(i){ return i.date; }).sort().pop() : "";
      if (failures.length){
        quoteStatusText = "Não consegui cotação de " + failures.join(", ") +
          " (confira o código da ação e a internet). CDB, poupança e LCI continuam calculando; as ações mostram o último valor conhecido" +
          (lastDate ? ", de " + lastDate.split("-").reverse().join("/") : "") + ".";
      } else {
        quoteStatusText = "Cotações guardadas neste aparelho" +
          (lastDate ? " — último fechamento de " + lastDate.split("-").reverse().join("/") : "") +
          ". Sem internet, o comparativo usa esses valores.";
      }
      render();
      return !failures.length;
    });
  }
  function quotesStale(){
    return neededTickers().some(function(t){
      var info = lastQuoteInfo(t);
      if (!info) return true;
      var q = state.quotes[t];
      var age = Date.now() - Date.parse(q.updatedAt || 0);
      return !isFinite(age) || age > 6 * 3600 * 1000;
    });
  }
  /* -------- taxas automáticas do Banco Central (SGS, sem chave) -------- */
  var ratesLoading = false;
  var ratesStatusText = "";
  function ratesStale(){
    var c = state.settings.ratesCache;
    if (!c) return true;
    var age = Date.now() - Date.parse(c.updatedAt || 0);
    return !isFinite(age) || age > 24 * 3600 * 1000;
  }
  function applyRatesCache(){
    var c = state.settings.ratesCache;
    if (!c || !state.settings.autoRates) return;
    state.settings.cdi = c.cdi;
    state.settings.poupancaMonthly = c.poupancaMonthly;
  }
  function sgsUrl(codigo){
    return "https://api.bcb.gov.br/dados/serie/bcdata.sgs." + codigo +
      "/dados/ultimos/1?formato=json";
  }
  function sgsLast(data){
    if (!Array.isArray(data) || !data.length) return null;
    var item = data[data.length - 1];
    var v = parseFloat(String(item.valor).replace(",", "."));
    if (!isFinite(v)) return null;
    return { valor:v, data:String(item.data || ""), dataFim:String(item.dataFim || "") };
  }
  function updateRates(manual){
    if (ratesLoading) return Promise.resolve(false);
    if (!manual && (!state.settings.autoRates || !ratesStale())){
      renderRatesStatus();
      return Promise.resolve(false);
    }
    ratesLoading = true;
    ratesStatusText = "Buscando CDI, Selic e TR no Banco Central…";
    renderRatesStatus();
    return Promise.all([
      fetchJson(sgsUrl(4389)),  // CDI anualizado (% ao ano)
      fetchJson(sgsUrl(432)),   // meta Selic (% ao ano)
      fetchJson(sgsUrl(226))    // TR do período mensal vigente (% ao mês)
    ]).then(function(res){
      var cdi = sgsLast(res[0]), selic = sgsLast(res[1]), tr = sgsLast(res[2]);
      var cache = sanitizeRatesCache({
        cdi: cdi && cdi.valor, cdiDate: cdi && cdi.data,
        selic: selic && selic.valor, selicDate: selic && selic.data,
        tr: tr && tr.valor, trDate: tr && tr.data, trEndDate: tr && tr.dataFim,
        updatedAt: new Date().toISOString()
      });
      if (!cache) throw new Error("taxas inválidas");
      state.settings.ratesCache = cache;
      applyRatesCache();
      ratesLoading = false;
      ratesStatusText = "";
      save(); syncRateInputs(); syncCompareInputs(); render();
      return true;
    }).catch(function(){
      ratesLoading = false;
      var c = state.settings.ratesCache;
      ratesStatusText = c
        ? "Sem internet para atualizar as taxas agora — valem as últimas guardadas neste aparelho, de " +
          new Date(c.updatedAt).toLocaleDateString("pt-BR") + ": CDI " + fmtPct(c.cdi) +
          "% ao ano, Selic " + fmtPct(c.selic) + "% ao ano e TR " + fmtPct(c.tr, 4) + "% ao mês."
        : "Sem internet para buscar as taxas do Banco Central agora — valem os valores dos campos (CDI " +
          fmtPct(state.settings.cdi) + "% ao ano e poupança " +
          fmtPct(state.settings.poupancaMonthly) + "% ao mês). Toque em “Atualizar taxas” quando tiver internet.";
      renderRatesStatus();
      return false;
    });
  }
  function renderRatesStatus(){
    var el = $("ratesStatus");
    var btn = $("updateRatesBtn");
    var toggle = $("autoRatesToggle");
    if (toggle) toggle.checked = !!state.settings.autoRates;
    if (btn) btn.disabled = ratesLoading;
    if (!el) return;
    if (ratesStatusText){ el.textContent = ratesStatusText; return; }
    var c = state.settings.ratesCache;
    if (!state.settings.autoRates){
      el.textContent = "Taxas automáticas desligadas: o CDI e a poupança valem como você editou na mão. " +
        "Para voltar ao automático, ligue o interruptor ou toque em “Atualizar taxas”.";
      return;
    }
    if (!c){
      el.textContent = "CDI, Selic e TR são buscados no Banco Central e guardados neste aparelho. " +
        "Sem internet na primeira abertura, valem os valores dos campos.";
      return;
    }
    var conta = poupancaFromSelicTr(c.selic, c.tr);
    var baseTxt = c.selic > 8.5 ? "0,50%"
      : "70% da Selic (" + fmtPct(conta.base) + "%)";
    el.textContent = "Taxas do Banco Central atualizadas em " +
      new Date(c.updatedAt).toLocaleDateString("pt-BR") + ": CDI " + fmtPct(c.cdi) +
      "% ao ano" + (c.cdiDate ? " (" + c.cdiDate + ")" : "") + ", Selic " + fmtPct(c.selic) +
      "% ao ano e TR " + fmtPct(c.tr, 4) + "% ao mês. Poupança: " + baseTxt +
      " + TR " + fmtPct(c.tr) + "% = " + fmtPct(conta.monthly) + "% ao mês. " +
      "As taxas atuais valem para o cálculo inteiro.";
  }
  function renderCompareStatus(){
    renderRatesStatus();
    var el = $("quoteStatus");
    if (el && quoteStatusText) el.textContent = quoteStatusText;
    var btn = $("updateQuotesBtn");
    if (btn) btn.disabled = quoteLoading;
  }
  function compareCell(label, balance, invested, complete, extra){
    var profit = balance - invested;
    var pct = invested > 0 ? (profit / invested * 100) : 0;
    return { label:label, balance:balance, invested:invested, profit:profit, pct:pct,
             complete:complete !== false, extra:extra || "" };
  }
  function renderCompare(cur, simEntries){
    var today = new Date(); today.setHours(0,0,0,0);
    var poup = fixedSnapshotAt(today, state.entries, poupancaMonthlyRate(), state.withdrawals);
    var lci = fixedSnapshotAt(today, state.entries, lciMonthlyRate(), state.withdrawals);
    var stocks = stockSnapshotAt(today, state.entries, state.withdrawals);
    var cells = [
      compareCell("CDB (líquido)", cur.net, cur.invested, true,
        "IOF " + fmt(cur.iof) + " · IR " + fmt(cur.tax)),
      compareCell("Poupança", poup.balance, poup.invested, true,
        fmtPct(state.settings.poupancaMonthly) + "% ao mês, sem imposto"),
      compareCell("LCI", lci.balance, lci.invested, true,
        fmtNumInput(state.settings.lciPctCdi) + "% do CDI, sem IR"),
      compareCell("Ações", stocks.balance, stocks.invested, stocks.complete,
        stocks.complete ? "pelo fechamento mais recente guardado"
                        : "sem cotação de " + stocks.missing.join(", ") + " — atualize as cotações")
    ];
    var best = -1, bestVal = -Infinity;
    if (state.entries.length){
      cells.forEach(function(c, i){
        if (c.complete && c.balance > bestVal){ bestVal = c.balance; best = i; }
      });
    }
    $("compareGrid").innerHTML = cells.map(function(c, i){
      var cls = c.profit >= 0 ? "pos" : "neg";
      return '<div class="compare-cell' + (i === best ? ' best' : '') + '">' +
        '<div class="k">' + esc(c.label) + (i === best ? '<span class="best-tag">maior saldo</span>' : '') + '</div>' +
        '<div class="v">' + (c.complete || c.balance > 0 ? fmt(c.balance) : "—") + '</div>' +
        '<div class="detail">rendimento: <span class="' + cls + '">' + fmtSigned(c.profit) +
        (c.invested > 0 ? ' (' + (c.pct >= 0 ? "+" : "") + c.pct.toFixed(2).replace(".",",") + '%)' : '') +
        '</span><br />investido restante: ' + fmt(c.invested) +
        (c.extra ? '<br />' + esc(c.extra) : '') + '</div></div>';
    }).join("");

    var summary = stockSummaryByTicker(stocks);
    $("stockSummary").innerHTML = summary.length ? summary.map(function(s){
      if (s.price === null){
        return '<div class="stock-row"><strong>' + esc(s.ticker) + '</strong>: ' +
          s.qty.toFixed(4).replace(".",",") + ' ações · preço médio ' + fmt(s.avgPrice) +
          ' · sem cotação guardada — toque em “Atualizar cotações”.</div>';
      }
      var cls = s.result >= 0 ? "pos" : "neg";
      return '<div class="stock-row"><strong>' + esc(s.ticker) + '</strong>: ' +
        s.qty.toFixed(4).replace(".",",") + ' ações · preço médio ' + fmt(s.avgPrice) +
        ' · preço atual ' + fmt(s.price) + ' (' + esc(s.priceDate.split("-").reverse().join("/")) + ')' +
        ' · vale ' + fmt(s.value) + ' · resultado <span class="' + cls + '">' + fmtSigned(s.result) + '</span></div>';
    }).join("") : "";

    // Dia a dia das quatro carteiras (últimos 30 dias).
    var dailyBox = $("compareDaily");
    var started = state.entries.filter(function(e){
      var d = entryDate(e); return d && d <= today;
    });
    if (!started.length){
      dailyBox.innerHTML = '<div class="empty"><strong>Nenhum dia ainda</strong>Assim que você lançar o primeiro aporte, o saldo dia a dia das quatro carteiras aparece aqui.</div>';
    } else {
      var annual = annualRate();
      var monthlyCdb = Math.pow(1 + annual, 1/12) - 1;
      var firstDate = entryDate(sortedByDate(started)[0]);
      var start = addDays(today, -29);
      if (firstDate > start) start = firstDate;
      var rows = [], prev = null;
      var cdbDailyVar = {};
      dailyRows(state.entries, annual, state.withdrawals).forEach(function(r){
        cdbDailyVar[dateKey(r.date)] = r.netYield;
      });
      for (var d = addDays(start, -1); d <= today; d = addDays(d, 1)){
        var aporteDia = 0, resgateDia = 0;
        state.entries.forEach(function(e){ if (entryDateKey(e) === dateKey(d)) aporteDia += e.amount; });
        state.withdrawals.forEach(function(w){ if (entryDateKey(w) === dateKey(d)) resgateDia += w.amount; });
        var row = {
          date:new Date(d), aporte:aporteDia, resgate:resgateDia,
          cdb:snapshotAt(d, state.entries, monthlyCdb, state.withdrawals).net,
          poup:fixedSnapshotAt(d, state.entries, poupancaMonthlyRate(), state.withdrawals).balance,
          lci:fixedSnapshotAt(d, state.entries, lciMonthlyRate(), state.withdrawals).balance,
          stocks:stockSnapshotAt(d, state.entries, state.withdrawals)
        };
        if (d >= start){
          ["poup","lci"].forEach(function(k){
            row[k + "Var"] = prev ? row[k] - prev[k] - aporteDia + resgateDia : 0;
          });
          row.cdbVar = cdbDailyVar[dateKey(d)] || 0;
          row.stocksVar = prev ? row.stocks.balance - prev.stocks.balance - aporteDia + resgateDia : 0;
          rows.push(row);
        }
        prev = row;
      }
      function varCell(v){
        var cls = v > 0.004 ? "pos" : (v < -0.004 ? "neg" : "");
        return '<span class="var ' + cls + '">' + fmtSigned(v) + '</span>';
      }
      dailyBox.innerHTML = '<table class="compare-table"><thead><tr>' +
        '<th>Data</th><th>CDB</th><th>Poupança</th><th>LCI</th><th>Ações</th></tr></thead><tbody>' +
        rows.slice().reverse().map(function(r){
          var isToday = r.date.getTime() === today.getTime();
          return '<tr' + (isToday ? ' class="today"' : '') + '><td>' + esc(dateLabel(r.date)) +
            (r.aporte ? '<span class="var">aporte ' + fmt(r.aporte) + '</span>' : '') +
            (r.resgate ? '<span class="var">resgate ' + fmt(r.resgate) + '</span>' : '') + '</td>' +
            '<td>' + fmt(r.cdb) + varCell(r.cdbVar) + '</td>' +
            '<td>' + fmt(r.poup) + varCell(r.poupVar) + '</td>' +
            '<td>' + fmt(r.lci) + varCell(r.lciVar) + '</td>' +
            '<td>' + (r.stocks.complete || r.stocks.balance > 0 ? fmt(r.stocks.balance) : "—") +
              varCell(r.stocksVar) + '</td></tr>';
        }).join("") + '</tbody></table>';
    }
    renderCompareStatus();
    return { poup:poup, lci:lci, stocks:stocks };
  }
  function renderSimCompare(projection){
    var box = $("simCompare");
    if (!box) return;
    var months = state.simulation.months;
    var amount = Math.max(0, Number(state.simulation.monthlyAmount) || 0);
    var today = new Date(); today.setHours(0,0,0,0);
    var simEntries = [];
    var firstMonth = addMonths({y:today.getFullYear(), m:today.getMonth()}, 1);
    for (var i = 0; i < months; i++){
      var p = addMonths(firstMonth, i);
      var d = new Date(p.y, p.m, 1);
      simEntries.push({ id:"sim-" + i, date:dateKey(d), month:dateKey(d).slice(0,7), amount:amount, note:"", ticker:"" });
    }
    var all = state.entries.concat(simEntries);
    var poup = fixedSnapshotAt(projection.evalDate, all, poupancaMonthlyRate(), state.withdrawals);
    var lci = fixedSnapshotAt(projection.evalDate, all, lciMonthlyRate(), state.withdrawals);
    var stocks = stockSnapshotAt(today, state.entries, state.withdrawals);
    var stocksProjected = stocks.complete
      ? stocks.balance + amount * months : null;
    var cells = [
      { label:"CDB (líquido)", value:projection.net, detail:"rendimento líquido " + fmtSigned(projection.netYield) },
      { label:"Poupança", value:poup.balance, detail:"rendimento " + fmtSigned(poup.balance - projection.contributed) + ", sem imposto" },
      { label:"LCI", value:lci.balance, detail:"rendimento " + fmtSigned(lci.balance - projection.contributed) + ", sem IR" },
      { label:"Ações", value:stocksProjected,
        detail:stocksProjected === null
          ? "sem projeção — depende da cotação"
          : "aportes futuros ao preço de hoje, sem prever alta ou queda" }
    ];
    box.innerHTML = cells.map(function(c){
      return '<div class="compare-cell"><div class="k">' + esc(c.label) + '</div>' +
        '<div class="v">' + (c.value === null ? "—" : fmt(c.value)) + '</div>' +
        '<div class="detail">' + esc(c.detail) + '</div></div>';
    }).join("");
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

    renderCompare(cur);
    var projection = simulationProjection(state.simulation.months, annual);
    renderSimCompare(projection);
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
          '<div class="meta">' + esc(dateLongLabel(entryDate(e))) + " · ação: " + esc(entryTicker(e)) + (e.note ? " · " + esc(e.note) : "") + '</div></div>' +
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
    var lastTicker = state.entries.length
      ? entryTicker(sortedByDate(state.entries)[state.entries.length-1])
      : (normalizeTicker(state.settings.defaultTicker) || "PETR4");
    $("fTicker").value = lastTicker;
    showMsg("formError","");
  }
  $("entryForm").addEventListener("submit", function(ev){
    ev.preventDefault();
    showMsg("formOk","");
    var date = $("fDate").value;
    var amount = parseNum($("fAmount").value);
    var note = $("fNote").value.trim();
    var ticker = normalizeTicker($("fTicker").value);
    if (!parseDateKey(date)){ showMsg("formError","Escolha a data exata do aporte."); return; }
    if (!isFinite(amount) || amount <= 0){ showMsg("formError","Digite um valor maior que zero."); return; }
    if (!ticker){ showMsg("formError","Escolha a ação para comparação, por exemplo PETR4."); $("fTicker").focus(); return; }
    var proposedEntries;
    if (editingId){
      proposedEntries = state.entries.map(function(e){
        return e.id === editingId ? {id:e.id, date:date, month:date.slice(0,7), amount:amount, note:note, ticker:ticker} : e;
      });
    } else {
      proposedEntries = state.entries.concat([{
        id: Date.now().toString(36) + Math.random().toString(36).slice(2,7),
        date: date, month: date.slice(0,7), amount: amount, note: note, ticker: ticker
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
    if (quotesStale()) updateQuotes(false);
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
      $("fTicker").value = entryTicker(entry);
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
    $("fCdi").value = fmtPct(s.cdi);
    $("fAnnual").value = fmtNumInput(s.annual);
  }
  function setMode(mode){
    state.settings.mode = mode;
    save(); syncRateInputs(); render();
  }
  $("modeCdi").addEventListener("click", function(){ setMode("cdi"); });
  $("modeAnnual").addEventListener("click", function(){ setMode("annual"); });
  [["fPctCdi","pctCdi"],["fAnnual","annual"]].forEach(function(pair){
    $(pair[0]).addEventListener("input", function(){
      var v = parseNum(this.value);
      if (isFinite(v) && v >= 0){
        state.settings[pair[1]] = v;
        save(); render();
      }
    });
    $(pair[0]).addEventListener("blur", function(){ syncRateInputs(); });
  });

  $("fCdi").addEventListener("input", function(){
    var v = parseNum(this.value);
    if (isFinite(v) && v >= 0){
      state.settings.cdi = v;
      if (state.settings.autoRates){
        state.settings.autoRates = false;
        ratesStatusText = "";
      }
      save(); render();
    }
  });
  $("fCdi").addEventListener("blur", function(){ syncRateInputs(); });

  $("exportBtn").addEventListener("click", function(){
    showMsg("backupError",""); showMsg("backupOk","");
    var payload = {
      app: "gestao-de-carteiras", version: 5,
      exportedAt: new Date().toISOString(),
      entries: state.entries, withdrawals: state.withdrawals,
      settings: state.settings, simulation: state.simulation,
      quotes: state.quotes, dedupV15: true
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], {type:"application/json"});
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "backup-gestao-de-carteiras.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    showMsg("backupOk","Backup gerado com aportes, resgates, datas exatas, taxas, ações escolhidas e cotações guardadas. Guarde esse arquivo em um lugar seguro.");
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
        entries = dedupeEntries(entries, false);
        if (!data.dedupV15) entries = dedupeEntries(entries, true);
        var newSettings = Object.assign({}, state.settings, data.settings || {});
        ["pctCdi","cdi","annual"].forEach(function(k){
          var v = Number(newSettings[k]);
          newSettings[k] = isFinite(v) && v >= 0 ? v : 0;
        });
        if (newSettings.mode !== "annual") newSettings.mode = "cdi";
        var pmImp = Number(newSettings.poupancaMonthly);
        newSettings.poupancaMonthly = isFinite(pmImp) && pmImp >= 0 ? pmImp : 0.67;
        var lpImp = Number(newSettings.lciPctCdi);
        newSettings.lciPctCdi = isFinite(lpImp) && lpImp >= 0 ? lpImp : 90;
        newSettings.defaultTicker = normalizeTicker(newSettings.defaultTicker) || "PETR4";
        newSettings.autoRates = newSettings.autoRates !== false;
        newSettings.ratesCache = sanitizeRatesCache(newSettings.ratesCache);
        if (newSettings.autoRates && newSettings.ratesCache){
          newSettings.cdi = newSettings.ratesCache.cdi;
          newSettings.poupancaMonthly = newSettings.ratesCache.poupancaMonthly;
        }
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
        state.dedupV15 = true;
        state.settings = newSettings;
        state.simulation = newSimulation;
        if (data.quotes) state.quotes = sanitizeQuotes(data.quotes);
        resetForm(); resetWithdrawalForm(); save(); syncRateInputs(); syncSimulationInputs(); syncCompareInputs(); render();
        if (quotesStale()) updateQuotes(false);
        updateRates(false);
        showMsg("backupOk","Backup importado: " + entries.length + (entries.length === 1 ? " aporte" : " aportes") +
          " e " + withdrawals.length + (withdrawals.length === 1 ? " resgate." : " resgates."));
      }catch(e){
        showMsg("backupError","Não consegui ler esse arquivo. Confira se ele é o backup exportado pela Gestão de Carteiras (ou pela antiga Calculadora CDB).");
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
      ? "A Gestão de Carteiras já está instalada neste aparelho."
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

  function syncCompareInputs(){
    $("fPoupanca").value = fmtPct(state.settings.poupancaMonthly);
    $("fLci").value = fmtNumInput(state.settings.lciPctCdi);
    $("fDefaultTicker").value = state.settings.defaultTicker;
    var toggle = $("autoRatesToggle");
    if (toggle) toggle.checked = !!state.settings.autoRates;
  }
  [["fLci","lciPctCdi"]].forEach(function(pair){
    $(pair[0]).addEventListener("input", function(){
      var v = parseNum(this.value);
      if (isFinite(v) && v >= 0){
        state.settings[pair[1]] = v;
        save(); render();
      }
    });
    $(pair[0]).addEventListener("blur", function(){ syncCompareInputs(); });
  });
  $("fDefaultTicker").addEventListener("change", function(){
    var t = normalizeTicker(this.value);
    if (t){
      state.settings.defaultTicker = t;
      save(); render();
      if (quotesStale()) updateQuotes(false);
    }
    syncCompareInputs();
  });
  $("updateQuotesBtn").addEventListener("click", function(){ updateQuotes(true); });
  $("fPoupanca").addEventListener("input", function(){
    var v = parseNum(this.value);
    if (isFinite(v) && v >= 0){
      state.settings.poupancaMonthly = v;
      if (state.settings.autoRates){
        state.settings.autoRates = false;
        ratesStatusText = "";
      }
      save(); render();
    }
  });
  $("fPoupanca").addEventListener("blur", function(){ syncCompareInputs(); });
  $("autoRatesToggle").addEventListener("change", function(){
    state.settings.autoRates = !!this.checked;
    ratesStatusText = "";
    if (state.settings.autoRates){
      applyRatesCache();
      save(); syncRateInputs(); syncCompareInputs(); render();
      updateRates(false);
    } else {
      save(); render();
    }
  });
  $("updateRatesBtn").addEventListener("click", function(){
    state.settings.autoRates = true;
    ratesStatusText = "";
    save(); syncCompareInputs();
    updateRates(true);
  });

  load();
  resetForm();
  resetWithdrawalForm();
  syncRateInputs();
  syncSimulationInputs();
  syncCompareInputs();
  if (!loadFailed) save();
  render();
  refreshInstallUI();
  refreshNet();
  if (state.entries.length && quotesStale()) updateQuotes(false);
  updateRates(false);
})();
