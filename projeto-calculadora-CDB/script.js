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
  // IOF sobre o rendimento, por dias decorridos de cada aporte:
  // dia 1 = 96%, caindo até 3% no dia 29; 30 dias ou mais = 0%.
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
    settings: { mode:"cdi", pctCdi:100, cdi:13.65, annual:13.65 }
  };
  var storageOk = true;
  function load(){
    try{
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw){
        var data = JSON.parse(raw);
        if (data && Array.isArray(data.entries)){
          state.entries = data.entries.filter(function(e){
            return e && parseMonth(e.month) && isFinite(Number(e.amount)) && Number(e.amount) > 0;
          }).map(function(e, i){
            return {
              id: String(e.id || ("saved" + i)),
              month: e.month,
              amount: Number(e.amount),
              note: String(e.note || "").slice(0,80)
            };
          });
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
      return a.month < b.month ? -1 : a.month > b.month ? 1 : 0;
    });
    var result = { rows:[], current:null, curKey:curKey, entries:entries };
    if (!entries.length) return result;

    var annual = annualRate();
    var monthly = Math.pow(1 + annual, 1/12) - 1;
    var first = parseMonth(entries[0].month);
    var last = parseMonth(entries[entries.length-1].month);
    var cur = parseMonth(curKey);
    // Inclui o mês atual mesmo se o primeiro aporte for futuro,
    // para o saldo atual nunca ficar sem linha de cálculo.
    var start = (first.y*12+first.m) < (cur.y*12+cur.m) ? first : cur;
    var end = (last.y*12+last.m) > (cur.y*12+cur.m) ? last : cur;

    var byMonth = {};
    entries.forEach(function(e){ (byMonth[e.month] = byMonth[e.month] || []).push(e); });

    var lots = [], invested = 0;
    var totalMonths = (end.y*12+end.m) - (start.y*12+start.m) + 1;
    for (var i = 0; i < totalMonths; i++){
      var p = addMonths(start, i), k = keyOf(p);
      var aporteMes = 0;
      (byMonth[k] || []).forEach(function(e){
        lots.push({ date:new Date(p.y, p.m, 1), principal:e.amount, balance:e.amount });
        invested += e.amount; aporteMes += e.amount;
      });
      var fraction = 1, evalDate;
      if (k === curKey){
        fraction = today.getDate() / daysInMonth(p.y, p.m);
        evalDate = today;
      } else {
        evalDate = new Date(p.y, p.m, daysInMonth(p.y, p.m));
      }
      var factor = Math.pow(1 + monthly, fraction);
      var gross = 0, iof = 0, tax = 0;
      lots.forEach(function(lot){
        lot.balance *= factor;
        gross += lot.balance;
        var days = Math.max(0, Math.round((evalDate - lot.date) / 86400000));
        var lotProfit = Math.max(0, lot.balance - lot.principal);
        var lotIof = lotProfit * iofRate(days);
        iof += lotIof;
        // IR incide sobre o rendimento já descontado o IOF.
        tax += Math.max(0, lotProfit - lotIof) * irRate(days);
      });
      var row = {
        month:k, aporte:aporteMes, invested:invested, gross:gross,
        profit:gross - invested, iof:iof, tax:tax, net:gross - iof - tax,
        future: k > curKey
      };
      result.rows.push(row);
      if (k === curKey) result.current = row;
    }
    if (!result.current){
      result.current = { month:curKey, aporte:0, invested:0, gross:0, profit:0, iof:0, tax:0, net:0 };
    }
    return result;
  }

  /* ---------------- rendimento dia a dia ----------------
     Para cada data, estima o saldo como se o resgate fosse naquele dia:
     saldo bruto por lote, IOF total e IR total (sobre o rendimento sem IOF).
     O rendimento de um dia é a variação em relação ao dia anterior,
     excluindo aportes novos (aporte não é rendimento). Assim vale sempre:
     bruto do dia − IOF do dia − IR do dia = líquido do dia. */
  function addDays(d, n){
    var t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    t.setHours(0,0,0,0);
    return t;
  }
  function dateLabel(d){
    return d.getDate() + " de " + MESES_CURTO[d.getMonth()] + " de " + d.getFullYear();
  }
  function snapshotAt(date, entries, monthly){
    var snap = { invested:0, gross:0, iof:0, tax:0, net:0 };
    entries.forEach(function(e){
      var p = parseMonth(e.month);
      var lotDate = new Date(p.y, p.m, 1);
      if (lotDate > date) return;
      // Mesma convenção da evolução mensal: meses inteiros já passados
      // mais a fração do mês da data (dia ÷ dias do mês). No dia de hoje,
      // isso reproduz exatamente o saldo atual do topo/resumo.
      var months = (date.getFullYear()*12 + date.getMonth()) - (p.y*12 + p.m)
        + date.getDate() / daysInMonth(date.getFullYear(), date.getMonth());
      var balance = e.amount * Math.pow(1 + monthly, months);
      var days = Math.max(0, Math.round((date - lotDate) / 86400000));
      var profit = Math.max(0, balance - e.amount);
      var lotIof = profit * iofRate(days);
      snap.invested += e.amount;
      snap.gross += balance;
      snap.iof += lotIof;
      snap.tax += Math.max(0, profit - lotIof) * irRate(days);
    });
    snap.net = snap.gross - snap.iof - snap.tax;
    return snap;
  }
  function dailyRows(entries, annual){
    var today = new Date(); today.setHours(0,0,0,0);
    var monthly = Math.pow(1 + annual, 1/12) - 1;
    var started = entries.filter(function(e){
      var p = parseMonth(e.month);
      return new Date(p.y, p.m, 1) <= today;
    });
    if (!started.length) return [];
    var firstP = parseMonth(started[0].month);
    var firstDate = new Date(firstP.y, firstP.m, 1);
    var start = addDays(today, -29);
    if (firstDate > start) start = firstDate;
    var rows = [];
    var prev = snapshotAt(addDays(start, -1), entries, monthly);
    for (var d = start; d <= today; d = addDays(d, 1)){
      var snap = snapshotAt(d, entries, monthly);
      var aporte = 0;
      entries.forEach(function(e){
        var p = parseMonth(e.month);
        if (p.y === d.getFullYear() && p.m === d.getMonth() && d.getDate() === 1) aporte += e.amount;
      });
      rows.push({
        date: new Date(d),
        aporte: aporte,
        grossYield: snap.gross - prev.gross - aporte,
        iofDay: snap.iof - prev.iof,
        taxDay: snap.tax - prev.tax,
        netYield: snap.net - prev.net - aporte,
        net: snap.net,
        today: d.getTime() === today.getTime()
      });
      prev = snap;
    }
    return rows;
  }
  function fmtSigned(v){
    return (v > 0 ? "+" : "") + fmt(v);
  }
  function taxDayCell(label, v){
    // Desconto negativo = alíquota caiu e parte do imposto estimado voltou.
    var back = v < -0.004;
    return '<div><span class="k">' + label + '</span><span class="v' + (back ? ' back' : '') + '">' +
      fmt(v) + (back ? ' (voltou)' : '') + '</span></div>';
  }

  /* ---------------- render ---------------- */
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
    // linha do topo (valor máximo)
    parts.push('<text x="' + padL + '" y="16" font-size="15" fill="var(--muted)">' + esc(fmt(max)) + '</text>');
    parts.push('<line x1="' + padL + '" y1="' + (padT+ih) + '" x2="' + (W-padR) + '" y2="' + (padT+ih) + '" stroke="var(--line)" stroke-width="1.5"/>');
    rows.forEach(function(r, idx){
      var cx = padL + slot*idx + slot/2;
      var hNet = ih * r.net / max;
      parts.push('<rect x="' + (cx-bw/2).toFixed(1) + '" y="' + (padT+ih-hNet).toFixed(1) +
        '" width="' + bw.toFixed(1) + '" height="' + Math.max(2,hNet).toFixed(1) +
        '" rx="4" fill="' + (r.future ? '#94c9b8' : '#0b7a5c') + '"><title>' +
        esc(monthLabel(r.month)) + ': ' + esc(fmt(r.net)) + '</title></rect>');
    });
    // linha do total investido
    var pts = rows.map(function(r, idx){
      var cx = padL + slot*idx + slot/2;
      var y = padT + ih - ih * r.invested / max;
      return cx.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
    if (rows.length > 1){
      parts.push('<polyline points="' + pts + '" fill="none" stroke="#84cc16" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>');
    }
    rows.forEach(function(r, idx){
      var cx = padL + slot*idx + slot/2;
      var y = padT + ih - ih * r.invested / max;
      parts.push('<circle cx="' + cx.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4" fill="#84cc16"/>');
    });
    // rótulos: primeiro, meio (se couber) e último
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
    var cur = sim.current || {invested:0,gross:0,profit:0,iof:0,tax:0,net:0};
    var annual = annualRate();
    var monthly = Math.pow(1+annual, 1/12) - 1;
    var days = dailyRows(sim.entries, annual);
    var todayRow = days.length ? days[days.length-1] : null;

    $("netBalance").textContent = fmt(cur.net);
    var n = state.entries.length;
    $("heroSub").textContent = n
      ? "Você já aplicou " + fmt(cur.invested) + " e o rendimento líquido estimado é de " + fmt(cur.net - cur.invested) + "."
      : "Registre seu primeiro aporte abaixo para começar a acompanhar o crescimento mês a mês.";
    $("rateChip").textContent = "Taxa efetiva: " + (annual*100).toFixed(2).replace(".",",") + "% ao ano" +
      (state.settings.mode === "cdi" ? " (" + fmtNumInput(state.settings.pctCdi) + "% do CDI)" : "");

    $("stInvested").textContent = fmt(cur.invested);
    $("stCount").textContent = n === 0 ? "nenhum aporte" : (n === 1 ? "1 aporte lançado" : n + " aportes lançados");
    $("stGross").textContent = fmt(cur.gross);
    $("stProfit").textContent = fmt(cur.profit);
    $("stProfitPct").textContent = cur.invested > 0
      ? "+" + (cur.profit/cur.invested*100).toFixed(2).replace(".",",") + "% sobre o investido"
      : "—";
    $("stIof").textContent = fmt(cur.iof);
    $("stTax").textContent = fmt(cur.tax);
    $("stNet").textContent = fmt(cur.net);

    // Por dia: líquido de hoje (já sem IOF/IR), com o bruto como detalhe.
    $("yDay").textContent = fmt(todayRow ? todayRow.netYield : 0);
    $("yDayGross").textContent = "bruto de hoje: " + fmt(todayRow ? todayRow.grossYield : 0);
    $("yMonth").textContent = fmt(cur.gross * monthly);
    $("yYear").textContent = fmt(cur.gross * annual);

    // rendimento dia a dia (mais recente primeiro)
    var dailyList = $("dailyList");
    if (!days.length){
      dailyList.innerHTML = '<div class="empty"><strong>Nenhum dia ainda</strong>Assim que você lançar o primeiro aporte, o rendimento de cada dia aparece aqui, já descontando IOF e IR.</div>';
    } else {
      dailyList.innerHTML = days.slice().reverse().map(function(r){
        return '<div class="daily-row' + (r.today ? ' today' : '') + '">' +
          '<div class="daily-head"><span class="d">' + esc(dateLabel(r.date)) +
            (r.today ? '<span class="tag">hoje</span>' : '') +
          '</span><span class="net-yield">' + fmtSigned(r.netYield) + ' líquido</span></div>' +
          (r.aporte ? '<div class="daily-aporte">Aporte de ' + fmt(r.aporte) + ' neste dia (não conta como rendimento).</div>' : '') +
          '<div class="daily-cells">' +
            '<div><span class="k">Rendimento bruto do dia</span><span class="v">' + fmt(r.grossYield) + '</span></div>' +
            taxDayCell("Desconto de IOF do dia", r.iofDay) +
            taxDayCell("Desconto de IR do dia", r.taxDay) +
            '<div><span class="k">Saldo líquido ao fim do dia</span><span class="v">' + fmt(r.net) + '</span></div>' +
          '</div></div>';
      }).join("");
    }

    $("rateResult").innerHTML = "Rende <strong>" + (annual*100).toFixed(2).replace(".",",") + "% ao ano</strong>, ou seja, cerca de <strong>" +
      (monthly*100).toFixed(2).replace(".",",") + "% ao mês</strong> antes de IOF e IR.";

    renderChart(sim.rows);

    // evolução (mais recente primeiro)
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
            '<div><span class="k">Total investido</span><span class="v">' + fmt(r.invested) + '</span></div>' +
            '<div><span class="k">Saldo bruto</span><span class="v">' + fmt(r.gross) + '</span></div>' +
            '<div><span class="k">IOF estimado</span><span class="v">' + fmt(r.iof) + '</span></div>' +
            '<div><span class="k">IR estimado</span><span class="v">' + fmt(r.tax) + '</span></div>' +
          '</div></div>';
      }).join("");
    }

    // lançamentos (mais recente primeiro)
    var list = $("entryList");
    $("clearBtn").classList.toggle("hidden", n === 0);
    if (!n){
      list.innerHTML = '<div class="empty"><strong>Nenhum aporte lançado</strong>Use o formulário “Novo aporte” para registrar o primeiro.</div>';
    } else {
      list.innerHTML = sim.entries.slice().reverse().map(function(e){
        return '<div class="entry" data-id="' + esc(e.id) + '">' +
          '<div class="info"><div class="amt">' + fmt(e.amount) + '</div>' +
          '<div class="meta">' + esc(monthLabel(e.month)) + (e.note ? " · " + esc(e.note) : "") + '</div></div>' +
          '<button type="button" class="icon-btn" data-action="edit">Editar</button>' +
          '<button type="button" class="icon-btn danger" data-action="delete">Excluir</button>' +
        '</div>';
      }).join("");
    }
  }

  /* ---------------- formulário ---------------- */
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
    $("fMonth").value = monthKey(new Date());
    $("fAmount").value = "";
    $("fNote").value = "";
    showMsg("formError","");
  }
  $("entryForm").addEventListener("submit", function(ev){
    ev.preventDefault();
    showMsg("formOk","");
    var month = $("fMonth").value;
    var amount = parseNum($("fAmount").value);
    var note = $("fNote").value.trim();
    if (!parseMonth(month)){ showMsg("formError","Escolha o mês do aporte."); return; }
    if (!isFinite(amount) || amount <= 0){ showMsg("formError","Digite um valor maior que zero, por exemplo 1.000,00."); return; }
    showMsg("formError","");
    if (editingId){
      state.entries = state.entries.map(function(e){
        return e.id === editingId ? {id:e.id, month:month, amount:amount, note:note} : e;
      });
      showMsg("formOk","Aporte atualizado e guardado neste aparelho.");
    } else {
      state.entries.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2,7),
        month: month, amount: amount, note: note
      });
      showMsg("formOk","Aporte de " + fmt(amount) + " lançado em " + monthLabel(month) + ".");
    }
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
      $("fMonth").value = entry.month;
      $("fAmount").value = entry.amount.toLocaleString("pt-BR",{minimumFractionDigits:2, maximumFractionDigits:2});
      $("fNote").value = entry.note || "";
      showMsg("formError",""); showMsg("formOk","");
      $("formCard").scrollIntoView({behavior:"smooth", block:"start"});
      $("fAmount").focus();
    } else {
      if (btn.classList.contains("confirm")){
        state.entries = state.entries.filter(function(e){ return e.id !== id; });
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

  $("clearBtn").addEventListener("click", function(){
    if (this.classList.contains("confirm")){
      state.entries = [];
      resetForm(); save(); render();
      this.classList.remove("confirm");
      this.textContent = "Apagar todos os lançamentos";
      showMsg("backupOk","Todos os lançamentos foram apagados deste aparelho.");
    } else {
      this.classList.add("confirm");
      this.style.background = "var(--danger)";
      this.style.color = "#fff";
      this.textContent = "Tem certeza? Toque de novo para apagar tudo";
      var self = this;
      setTimeout(function(){
        self.classList.remove("confirm");
        self.style.background = ""; self.style.color = "var(--danger)";
        self.textContent = "Apagar todos os lançamentos";
      }, 4000);
    }
  });

  /* ---------------- taxa ---------------- */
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

  /* ---------------- backup ---------------- */
  $("exportBtn").addEventListener("click", function(){
    showMsg("backupError",""); showMsg("backupOk","");
    var payload = {
      app: "calculadora-cdb", version: 1,
      exportedAt: new Date().toISOString(),
      entries: state.entries, settings: state.settings
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], {type:"application/json"});
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "backup-calculadora-cdb.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    showMsg("backupOk","Backup gerado. Guarde o arquivo em um lugar seguro.");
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
        var entries = data.entries.filter(function(e){
          return e && parseMonth(e.month) && isFinite(Number(e.amount)) && Number(e.amount) > 0;
        }).map(function(e, i){
          return {
            id: String(e.id || ("imp" + i + Date.now().toString(36))),
            month: e.month, amount: Number(e.amount), note: String(e.note || "").slice(0,80)
          };
        });
        state.entries = entries;
        if (data.settings) state.settings = Object.assign(state.settings, data.settings);
        resetForm(); save(); syncRateInputs(); render();
        showMsg("backupOk","Backup importado: " + entries.length + (entries.length === 1 ? " aporte restaurado." : " aportes restaurados."));
      }catch(e){
        showMsg("backupError","Esse arquivo não é um backup válido da Calculadora CDB.");
      }
    };
    reader.readAsText(file);
  });

  /* ---------------- instalação (PWA) ---------------- */
  var deferredPrompt = null;
  function isStandalone(){
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }
  function refreshInstallUI(){
    var installed = isStandalone();
    var canPrompt = !!deferredPrompt && !installed;
    $("installBtn").classList.toggle("hidden", !canPrompt);
    $("installBtnTop").classList.toggle("hidden", !canPrompt);
    var status = $("installStatus");
    if (installed){
      status.textContent = "✓ Aplicativo instalado. Os lançamentos ficam guardados neste aparelho.";
      status.classList.add("done");
    } else if (canPrompt){
      status.textContent = "Você já pode instalar: toque em “Instalar aplicativo” abaixo.";
      status.classList.add("done");
    } else if (window.location.protocol === "file:"){
      status.textContent = "Você abriu o arquivo local. Assim ela funciona, mas não instala. Para instalar, abra o endereço do GitHub Pages no Chrome.";
      status.classList.remove("done");
    } else {
      status.textContent = "Para instalar pelo Chrome, toque nos três pontinhos e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”.";
      status.classList.add("done");
    }
  }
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
    if (!deferredPrompt){
      $("installCard").scrollIntoView({behavior:"smooth", block:"start"});
      return;
    }
    // Abre a janela de instalação do navegador (beforeinstallprompt).
    deferredPrompt["prompt"]();
    deferredPrompt.userChoice.then(function(){
      deferredPrompt = null;
      refreshInstallUI();
    }).catch(function(){});
  }
  $("installBtn").addEventListener("click", promptInstall);
  $("installBtnTop").addEventListener("click", promptInstall);


  /* ---------------- service worker (offline) ---------------- */
  if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)){
    window.addEventListener("load", function(){
      navigator.serviceWorker.register("sw.js").catch(function(){
        /* Sem service worker a calculadora continua funcionando online. */
      });
    });
  }

  /* ---------------- online/offline ---------------- */
  function refreshNet(){
    var online = navigator.onLine;
    $("netText").textContent = online ? "Online" : "Offline — usando os dados do aparelho";
    $("netChip").classList.toggle("off", !online);
  }
  window.addEventListener("online", refreshNet);
  window.addEventListener("offline", refreshNet);

  /* ---------------- início ---------------- */
  load();
  resetForm();
  syncRateInputs();
  save();
  render();
  refreshInstallUI();
  refreshNet();
})();
