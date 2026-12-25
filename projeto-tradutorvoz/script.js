const $ = id => document.getElementById(id);
const statusLabel=$('statusLabel');
const historyPanel=$('historyPanel'), toggleHistory=$('toggleHistory'), historyList=$('historyList');
const IDIOMAS=[['pt-BR','Português (Brasil)'],['pt-PT','Português (Portugal)'],['en-US','Inglês (USA)'],['en-GB','Inglês (Reino Unido)'],['es-ES','Espanhol (España)'],['es-MX','Espanhol (México)'],['fr-FR','Francês (France)'],['de-DE','Alemão (Deutsch)'],['it-IT','Italiano (Italia)'],['zh-CN','Chinês (Mandarin)'],['ja-JP','Japonês (日本語)'],['ko-KR','Coreano (한국어)'],['ru-RU','Russo (Русский)'],['uk-UA','Ucraniano (Українська)'],['ar-SA','Árabe (العربية)'],['hi-IN','Hindi (हिन्दी)'],['nl-NL','Holandês (Nederlands)'],['pl-PL','Polonês (Polski)'],['tr-TR','Turco (Türkçe)'],['sv-SE','Sueco (Svenska)'],['da-DK','Dinamarquês (Dansk)'],['fi-FI','Finlandês (Suomi)'],['nb-NO','Norueguês (Norsk)'],['el-GR','Grego (Ελληνικά)'],['cs-CZ','Tcheco (Čeština)'],['ro-RO','Romeno (Română)'],['hu-HU','Húngaro (Magyar)'],['vi-VN','Vietnamita (Tiếng Việt)'],['th-TH','Tailandês (ไทย)'],['id-ID','Indonésio (Bahasa)'],['he-IL','Hebraico (עברית)'],['ht-HT','Crioulo Haitiano (Kreyòl)']];
function encherSelect(sel, valor){ IDIOMAS.forEach(([v,n])=>{ const o=document.createElement('option'); o.value=v; o.textContent=n; sel.appendChild(o); }); sel.value=valor; }
const lados={
  cima:{fala:$('langFalaCima'),ouve:$('langOuveCima'),texto:$('textCima'),trad:$('textCimaTrad'),btn:$('btnCima'),ouvir:$('btnOuvirCima'),input:$('inputCima'),digitar:$('btnDigitarCima'),ultima:''},
  baixo:{fala:$('langFalaBaixo'),ouve:$('langOuveBaixo'),texto:$('textBaixo'),trad:$('textBaixoTrad'),btn:$('btnBaixo'),ouvir:$('btnOuvirBaixo'),input:$('inputBaixo'),digitar:$('btnDigitarBaixo'),ultima:''}
};
encherSelect(lados.cima.fala,'en-US'); encherSelect(lados.cima.ouve,'pt-BR');
encherSelect(lados.baixo.fala,'pt-BR'); encherSelect(lados.baixo.ouve,'en-US');
// Os dois lados ficam espelhados: o que um fala, o outro ouve.
let sincronizando=false;
function espelhar(origem, destino){
  if(sincronizando) return; sincronizando=true;
  destino.fala.value=origem.ouve.value;
  destino.ouve.value=origem.fala.value;
  sincronizando=false;
}
lados.cima.fala.onchange=lados.cima.ouve.onchange=()=>{ espelhar(lados.cima,lados.baixo); aplicarModoAudioVideo(); };
lados.baixo.fala.onchange=()=>{ espelhar(lados.baixo,lados.cima); if(sala.codigo) enviarPresenca(); depoisDaFila(); };
function idiomaBase(codigo){ return String(codigo||'').split('-')[0].toLowerCase(); }
function mesmoIdioma(){
  // Voz original so se TODOS na sala falarem o mesmo idioma.
  if(typeof sala==='undefined' || !sala.participantes || sala.participantes.size<2) return false;
  const meu=idiomaBase(lados.baixo.fala.value);
  for(const part of sala.participantes.values()) if(idiomaBase(part.idioma)!==meu) return false;
  return true;
}
// Legenda da outra pessoa: so aparece com a sala conectada.
const CHAVE='tradutor_historico', CHAVE_TEMA='tradutor_tema';
let historico=[];
try{ historico=JSON.parse(localStorage.getItem(CHAVE)||'[]'); if(!Array.isArray(historico)) historico=[]; }catch(e){ historico=[]; }


if(localStorage.getItem(CHAVE_TEMA)==='escuro') document.body.classList.add('dark');
$('themeToggle').onclick=()=>{ document.body.classList.toggle('dark'); localStorage.setItem(CHAVE_TEMA, document.body.classList.contains('dark')?'escuro':'claro'); };

function salvar(){ try{ localStorage.setItem(CHAVE, JSON.stringify(historico)); }catch(e){} }
function desenharHistorico(){
  historyList.innerHTML='';
  if(!historico.length){ const d=document.createElement('div'); d.className='history-item'; d.textContent='Nenhuma conversa ainda.'; historyList.appendChild(d); return; }
  historico.forEach(item=>{
    const div=document.createElement('div'); div.className='history-item';
    const small=document.createElement('small'); small.textContent=item.hora+' - Idioma: '+item.lang;
    div.append(small, document.createElement('br'));
    const b1=document.createElement('b'); b1.textContent='Orig: '; div.append(b1, document.createTextNode(item.original), document.createElement('br'));
    const b2=document.createElement('b'); b2.textContent='Trad: '; div.append(b2, document.createTextNode(item.traduzido));
    historyList.appendChild(div);
  });
}
desenharHistorico();

function falar(texto, lang){
  if(!texto) return;
  if(window.AndroidTradutor && AndroidTradutor.falar){ AndroidTradutor.falar(texto, lang); return; }
  if(!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(texto); u.lang=lang;
  const voz=speechSynthesis.getVoices().find(v=>v.lang && v.lang.toLowerCase().startsWith(lang.slice(0,2).toLowerCase()));
  if(voz) u.voice=voz;
  speechSynthesis.speak(u);
}
if(window.speechSynthesis) speechSynthesis.getVoices();

async function traduzir(texto, de, para){
  const sl=de.split('-')[0], tl=para.split('-')[0];
  // Rota principal gratuita; se falhar, tenta a MyMemory original conferindo a cota.
  try{
    const url='https://translate.googleapis.com/translate_a/single?client=gtx&sl='+encodeURIComponent(sl)+'&tl='+encodeURIComponent(tl)+'&dt=t&q='+encodeURIComponent(texto);
    const res=await fetch(url); if(!res.ok) throw new Error('http '+res.status);
    const data=await res.json();
    const t=(data[0]||[]).map(p=>p[0]||'').join('').trim();
    if(t) return t;
    throw new Error('vazio');
  }catch(e){
    // Segunda rota gratuita (mesmo tradutor, outro endereco).
    try{
      const url2='https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl='+encodeURIComponent(sl)+'&tl='+encodeURIComponent(tl)+'&q='+encodeURIComponent(texto);
      const res2=await fetch(url2); if(!res2.ok) throw new Error('http '+res2.status);
      const data2=await res2.json();
      const t2=Array.isArray(data2) ? String(data2[0]||'').trim() : '';
      if(t2) return t2;
      throw new Error('vazio');
    }catch(e2){ /* cai para a MyMemory */ }
    const url='https://api.mymemory.translated.net/get?q='+encodeURIComponent(texto)+'&langpair='+sl+'|'+tl;
    const res=await fetch(url); const data=await res.json();
    const t=data && data.responseData && data.responseData.translatedText;
    if(!t || data.responseStatus===429 || /MYMEMORY WARNING/i.test(t)) throw new Error('limite');
    return t;
  }
}

async function processarTexto(texto, fromLang, toLang, displayOriginal, displayTranslated, voiceLang, lado, opcoes){
  texto=(texto||'').trim();
  if(!texto){ statusLabel.textContent='⚠️ Fale ou digite alguma coisa primeiro.'; return; }
  if(opcoes && opcoes.remoto && !sala.conectada){ statusLabel.textContent='⚠️ A sala desconectou, então não enviei a tradução. Toque em Reconectar, espere a outra pessoa entrar e fale de novo.'; return; }
  displayOriginal.textContent=texto;
  if(opcoes && opcoes.remoto){
    historico.unshift({hora:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), lang:fromLang, original:texto, traduzido:'— cada um ouve no seu idioma —'});
    salvar(); desenharHistorico();
    if(opcoes.aoTraduzir) opcoes.aoTraduzir(texto, texto);
    liberarVez();
    return;
  }
  statusLabel.textContent='⏳ Traduzindo...';
  try{
    const traduzido=await traduzir(texto, fromLang, toLang);
    displayTranslated.textContent=traduzido;
    if(lado) lado.ultima=traduzido;
    historico.unshift({hora:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), lang:fromLang, original:texto, traduzido});
    salvar(); desenharHistorico();
    if(opcoes && opcoes.aoTraduzir) opcoes.aoTraduzir(texto, traduzido);
    if(!opcoes || opcoes.falarLocal!==false) falar(traduzido, voiceLang);
    statusLabel.textContent='✅ Pronto!';
  }catch(e){
    statusLabel.textContent = navigator.onLine===false
      ? '❌ Sem internet: a tradução precisa de conexão. O histórico continua aqui.'
      : '❌ Não consegui traduzir agora. Confira a internet e tente de novo.';
  }
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let ouvindo=false;
let pendenteNativo=null;
let micVideoSuspenso=null;
let reconhecimentoAtual=null;
let timerOuvindo=null;
let timerPronto=null;
const esperar=ms=>new Promise(resolve=>setTimeout(resolve,ms));

// Com o video ligado, apenas desligar a trilha (enabled=false) NAO libera
// o microfone: a captura do WebRTC continua segurando o aparelho e o
// reconhecimento de voz ouve silencio / responde ocupado. Por isso a
// trilha de audio do video e PARADA de verdade antes de ouvir. Em
// idiomas diferentes ela nao volta (video so imagem, so traducao).
async function suspenderMicVideo(){
  if(micVideoSuspenso) return true;
  const stream=(typeof sala!=='undefined' && sala) ? sala.streamLocal : null;
  const mic=stream && stream.getAudioTracks()[0];
  if(!mic) return false;
  const senders=[];
  try{
    sala.chamadas.forEach(chamada=>{
      const pc=chamada.peerConnection;
      if(pc){ const sd=pc.getSenders().find(x=>x.track===mic) || pc.getSenders().find(x=>x.track && x.track.kind==='audio') || pc.getSenders().find(x=>!x.track); if(sd) senders.push(sd); }
    });
  }catch(e){}
  micVideoSuspenso={stream, senders, estavaLigado:mic.enabled};
  try{ mic.enabled=false; }catch(e){}
  try{ stream.removeTrack(mic); }catch(e){}
  try{ mic.stop(); }catch(e){}
  // Tempo para o Android/navegador soltar o microfone antes de ouvir.
  await esperar(450);
  return true;
}
async function restaurarMicVideo(){
  const estado=micVideoSuspenso;
  if(!estado) return;
  micVideoSuspenso=null;
  // Se o video foi desligado enquanto ouvia, nao reabre microfone nenhum.
  if(!sala.videoLigado || sala.streamLocal!==estado.stream || !mesmoIdioma() || !souFalante()) return;
  try{
    const novoStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    const novoMic=novoStream.getAudioTracks()[0];
    if(!novoMic) throw new Error('sem-microfone');
    novoMic.enabled=estado.estavaLigado;
    estado.stream.addTrack(novoMic);
    for(const sd of (estado.senders||[])){ if(sd.replaceTrack){ try{ await sd.replaceTrack(novoMic); }catch(e){} } }
    const local=$('videoLocal'); if(local) local.srcObject=estado.stream;
  }catch(e){
    const aviso=$('videoAviso');
    if(aviso) aviso.textContent='🎤 A voz original não voltou na chamada. Desligue e ligue o vídeo para conversar direto.';
  }
  atualizarBotoesVideo();
}
async function concluirEscuta(texto, erro){
  const p=pendenteNativo;
  if(!p || p.concluido) return;
  p.concluido=true;
  pendenteNativo=null;
  ouvindo=false;
  reconhecimentoAtual=null;
  if(timerOuvindo){ clearTimeout(timerOuvindo); timerOuvindo=null; }
  if(timerPronto){ clearTimeout(timerPronto); timerPronto=null; }
  if(p.botao){ p.botao.classList.remove('recording'); p.botao.setAttribute('aria-pressed','false'); } atualizarBotaoFala();
  await restaurarMicVideo();
  texto=(texto||'').trim();
  if(texto){
    processarTexto(texto,p.fromLang,p.toLang,p.displayOriginal,p.displayTranslated,p.voiceLang,p.lado,p.opcoes);
  }else{
    liberarVez();
    statusLabel.textContent=erro || '⚠️ Não ouvi nada. Aperte 🎤 FALAR, espere aparecer “Pode falar agora” e fale perto do aparelho.';
  }
}
function cancelarEscuta(){
  if(window.AndroidTradutor && AndroidTradutor.cancelarOuvir){
    try{ AndroidTradutor.cancelarOuvir(); }catch(e){}
  }
  if(reconhecimentoAtual){
    try{ reconhecimentoAtual.abort(); }catch(e){}
  }
  concluirEscuta('', '🎤 Escuta cancelada. Aperte 🎤 FALAR quando quiser falar.');
}
function pararEscuta(){
  const p=pendenteNativo;
  if(!p || p.concluido || p.parando) return;
  p.parando=true;
  if(p.botao) p.botao.textContent='⏳ Traduzindo...';
  statusLabel.textContent='⏳ Parei de ouvir. Traduzindo e enviando...';
  if(timerPronto){ clearTimeout(timerPronto); timerPronto=null; }
  // Se o reconhecedor nao devolver a frase, avisa em vez de travar.
  timerPronto=setTimeout(()=>{
    if(pendenteNativo!==p || p.concluido) return;
    if(window.AndroidTradutor && AndroidTradutor.cancelarOuvir){
      try{ AndroidTradutor.cancelarOuvir(); }catch(e){}
    }
    if(reconhecimentoAtual){ try{ reconhecimentoAtual.abort(); }catch(e){} }
    concluirEscuta('', '⚠️ Parei de ouvir, mas não consegui pegar a frase. Toque em 🎤 FALAR e tente de novo.');
  },6000);
  if(window.AndroidTradutor && AndroidTradutor.pararOuvir){
    try{ AndroidTradutor.pararOuvir(); return; }catch(e){}
  }
  if(reconhecimentoAtual){
    try{ reconhecimentoAtual.stop(); return; }catch(e){}
  }
  concluirEscuta('', '⚠️ Não consegui parar e traduzir agora. Toque em 🎤 FALAR e tente de novo.');
}
window.__tradutorIniciando=function(){
  if(pendenteNativo) statusLabel.textContent='🎙️ Abrindo o microfone... um instante.';
};
window.__tradutorAguardandoPermissao=function(){
  if(pendenteNativo) statusLabel.textContent='🎙️ Permita o microfone na tela do Android para eu ouvir você.';
};
window.__tradutorPronto=function(){
  if(!pendenteNativo) return;
  pendenteNativo.pronto=true;
  if(timerPronto){ clearTimeout(timerPronto); timerPronto=null; }
  if(pendenteNativo.botao) pendenteNativo.botao.textContent='🔴 Gravando… toque para parar';
  statusLabel.textContent='🎙️ Pode falar agora.';
};
window.__tradutorOuvindo=function(){
  if(!pendenteNativo) return;
  pendenteNativo.pronto=true;
  if(timerPronto){ clearTimeout(timerPronto); timerPronto=null; }
  if(pendenteNativo.botao) pendenteNativo.botao.textContent='🔴 Gravando… toque para parar';
  statusLabel.textContent='🎙️ Estou ouvindo você...';
};
window.__tradutorResultado=function(texto){ concluirEscuta(texto, ''); };
window.__tradutorErro=function(msg){ concluirEscuta('', msg); };
async function ouvir(fromLang, toLang, displayOriginal, displayTranslated, voiceLang, botao, lado, opcoes){
  if(pendenteNativo){ pararEscuta(); return; }
  const pendente={fromLang,toLang,displayOriginal,displayTranslated,voiceLang,botao,lado,opcoes,concluido:false,pronto:false,parando:false};
  pendenteNativo=pendente;
  ouvindo=true;
  botao.classList.add('recording');
  botao.setAttribute('aria-pressed','true');
  botao.textContent='🎙️ Preparando...';
  statusLabel.textContent='🎙️ Preparando o microfone... um instante.';
  timerOuvindo=setTimeout(()=>{
    if(window.AndroidTradutor && AndroidTradutor.cancelarOuvir){
      try{ AndroidTradutor.cancelarOuvir(); }catch(e){}
    }
    if(reconhecimentoAtual){ try{ reconhecimentoAtual.abort(); }catch(e){} }
    concluirEscuta('', '⚠️ Não ouvi nada desta vez. Aperte 🎤 FALAR, espere “Pode falar agora” e fale perto do aparelho.');
  },20000);

  // Primeiro solta o microfone do video; so depois comeca a ouvir.
  await suspenderMicVideo();
  if(pendente.concluido || pendenteNativo!==pendente) return;

  // Se o reconhecedor nao confirmar que abriu, avisa na tela em vez
  // de parecer que o toque nao fez nada. O prazo cobre a tela de
  // permissao do Android na primeira vez.
  timerPronto=setTimeout(()=>{
    if(pendenteNativo!==pendente || pendente.pronto || pendente.concluido) return;
    if(window.AndroidTradutor && AndroidTradutor.cancelarOuvir){
      try{ AndroidTradutor.cancelarOuvir(); }catch(e){}
    }
    if(reconhecimentoAtual){ try{ reconhecimentoAtual.abort(); }catch(e){} }
    concluirEscuta('', '⚠️ O microfone não abriu neste aparelho. Confira a permissão do microfone, feche outros aplicativos que usam o microfone e toque em 🎤 FALAR de novo.');
  },12000);

  if(window.AndroidTradutor && AndroidTradutor.ouvir){
    statusLabel.textContent='🎙️ Abrindo o microfone... um instante.';
    try{ AndroidTradutor.ouvir(fromLang); }
    catch(e){ concluirEscuta('', '⚠️ Não consegui abrir o reconhecimento de voz. Aperte 🎤 FALAR e tente de novo.'); }
    return;
  }
  if(!SpeechRecognition){
    concluirEscuta('', '⚠️ Este navegador não ouve pelo microfone. Abra “Digitar” abaixo, escreva e toque em Traduzir.');
    return;
  }
  const recognition=new SpeechRecognition();
  reconhecimentoAtual=recognition;
  recognition.lang=fromLang; recognition.interimResults=false; recognition.maxAlternatives=1;
  let respondeu=false;
  recognition.onstart=()=>{ if(pendenteNativo===pendente) window.__tradutorPronto(); };
  recognition.onresult=event=>{
    respondeu=true;
    const texto=event.results && event.results[0] && event.results[0][0] ? event.results[0][0].transcript : '';
    concluirEscuta(texto, '');
  };
  recognition.onerror=event=>{
    respondeu=true;
    const msgs={
      'not-allowed':'⚠️ Microfone sem permissão. Permita o microfone no navegador/aplicativo e aperte 🎤 FALAR de novo.',
      'service-not-allowed':'⚠️ Microfone bloqueado neste aparelho. Confira a permissão do microfone e tente de novo.',
      'no-speech':'⚠️ Não ouvi nada. Aperte 🎤 FALAR, espere “Pode falar agora” e fale perto do aparelho.',
      'audio-capture':'⚠️ Não achei microfone neste aparelho. Confira se outro aplicativo está usando o microfone.',
      'network':'❌ O reconhecimento de voz precisa de internet neste aparelho. Confira a conexão e tente de novo.',
      'aborted':'🎤 Escuta cancelada. Aperte 🎤 FALAR quando quiser falar.'
    };
    concluirEscuta('', msgs[event.error]||'⚠️ Não consegui ouvir. Aperte 🎤 FALAR e tente de novo.');
  };
  recognition.onend=()=>{
    if(!respondeu && pendenteNativo===pendente)
      concluirEscuta('', '⚠️ Não ouvi nada. Aperte 🎤 FALAR, espere “Pode falar agora” e fale perto do aparelho.');
  };
  try{ recognition.start(); }
  catch(e){ concluirEscuta('', '⚠️ Não consegui abrir o microfone. Feche outros aplicativos que usam o microfone e tente de novo.'); }
}

function ligarLado(lado){
  const opcoesRemotas=()=> (lado===lados.baixo && sala.conectada)
    ? {remoto:true, falarLocal:false, aoTraduzir:(original,traduzido)=>enviarFala(original,traduzido)}
    : undefined;
  const semSala=()=>{ if(lado===lados.baixo && !sala.codigo){ statusLabel.textContent='⚠️ Primeiro crie uma sala ou entre com o código. Depois toque em ✋ Pedir a palavra.'; return true; } return false; };
  const mesmoIdiomaAviso=()=>{ if(lado===lados.baixo && mesmoIdioma()){ statusLabel.textContent=sala.videoLigado ? '🗣️ Vocês falam o mesmo idioma: converse direto pelo vídeo, sem apertar FALAR e sem tradução.' : '🗣️ Vocês falam o mesmo idioma: toque em 📹 Ligar vídeo para conversar direto, sem tradução.'; return true; } return false; };
  // Toque simples comeca a ouvir; outro toque para. Segurar nao abre
  // menu nem seleciona o texto do botao, como numa pagina comum.
  lado.btn.addEventListener('contextmenu',e=>e.preventDefault());
  lado.ouvir.addEventListener('contextmenu',e=>e.preventDefault());
  lado.btn.onclick=()=>{
    if(lado!==lados.baixo) return;
    if(pendenteNativo){ pararEscuta(); return; }
    if(semSala()) return;
    if(!souFalante()){
      if(estouNaFila()){ desistirDaFila(); }
      else pedirPalavra();
      return;
    }
    if(!vezLiberada()){ statusLabel.textContent='✋ Você é o próximo: um instante, o botão fica verde e você fala.'; return; }
    if(!sala.conectada){ statusLabel.textContent='⏳ Você tem a palavra, mas ainda está sozinho na sala. Passe o código/link e espere alguém entrar.'; return; }
    if(mesmoIdioma()){
      // Todos no mesmo idioma: voz original passa; tocar de novo passa a vez.
      liberarVez();
      statusLabel.textContent='✅ Você passou a vez. Quem quiser falar, toca em ✋ Pedir a palavra.';
      return;
    }
    ouvir(lado.fala.value, lado.ouve.value, lado.texto, lado.trad, lado.ouve.value, lado.btn, lado, opcoesRemotas());
  };
  lado.digitar.onclick=()=>{
    if(lado!==lados.baixo) return;
    if(semSala()) return;
    if(!souFalante() || !vezLiberada()){ statusLabel.textContent='✋ Primeiro peça a palavra e espere o botão ficar verde.'; return; }
    if(mesmoIdioma()){ statusLabel.textContent='🗣️ Todos falam o mesmo idioma: converse direto pelo vídeo.'; return; }
    processarTexto(lado.input.value, lado.fala.value, lado.ouve.value, lado.texto, lado.trad, lado.ouve.value, lado, opcoesRemotas());
  };
  lado.input.addEventListener('keydown',e=>{ if(e.key==='Enter') lado.digitar.click(); });
  lado.ouvir.onclick=()=>{ if(lado.ultima) falar(lado.ultima, lado.ouve.value); else statusLabel.textContent='⚠️ Ainda não há tradução para ouvir.'; };
}
ligarLado(lados.cima); ligarLado(lados.baixo);

toggleHistory.onclick=()=>{
  historyPanel.classList.toggle('history-visible');
  toggleHistory.textContent=historyPanel.classList.contains('history-visible')?'🔼 Esconder Histórico':'📜 Ver Histórico';
};
$('clearHistory').onclick=()=>{ if(historico.length && confirm('Limpar todo o histórico de conversa?')){ historico=[]; salvar(); desenharHistorico(); } };
$('exportBackup').onclick=()=>{
  const blob=new Blob([JSON.stringify({app:'tradutor-voz',versao:'1.8',historico},null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='backup-tradutor.json'; a.click(); URL.revokeObjectURL(a.href);
};
$('importBackup').onclick=()=>$('backupFile').click();
$('backupFile').onchange=async e=>{
  const f=e.target.files[0]; if(!f) return;
  try{ const dados=JSON.parse(await f.text()); const lista=Array.isArray(dados)?dados:dados.historico;
    if(!Array.isArray(lista)) throw new Error('formato');
    if(!confirm('Importar substitui o histórico atual. Continuar?')) return;
    historico=lista.filter(i=>i && i.original && i.traduzido); salvar(); desenharHistorico();
    statusLabel.textContent='✅ Backup importado.';
  }catch(err){ statusLabel.textContent='❌ Esse arquivo não é um backup do tradutor.'; }
  e.target.value='';
};

$('downloadPdf').onclick=()=>{
  if(!historico.length){ statusLabel.textContent='⚠️ Histórico vazio: traduza alguma coisa antes de gerar o PDF.'; return; }
  const { jsPDF }=window.jspdf; const doc=new jsPDF();
  doc.setFontSize(18); doc.text('Relatório de Tradução',20,20);
  doc.setFontSize(10); doc.text('Gerado em: '+new Date().toLocaleString(),20,30); doc.line(20,35,190,35);
  let y=45;
  historico.forEach(item=>{
    const orig=doc.splitTextToSize('Original: '+item.original,165);
    const trad=doc.splitTextToSize('Tradução: '+item.traduzido,165);
    const altura=7+orig.length*6+trad.length*6+6;
    if(y+altura>285){ doc.addPage(); y=20; }
    doc.setFont(undefined,'bold'); doc.setTextColor(0); doc.text(item.hora+' - Idioma: '+item.lang,20,y); y+=7;
    doc.setFont(undefined,'normal'); doc.text(orig,25,y); y+=orig.length*6;
    doc.setTextColor(13,42,84); doc.text(trad,25,y); y+=trad.length*6+6;
  });
  doc.save('conversa.pdf');
};

// ===== Conversa pela internet: duas pessoas, dois aparelhos =====
// Sem custo e sem conta nova:
// - A conversa traduzida (texto original + traduzido e os idiomas) viaja
//   CRIPTOGRAFADA com o codigo da sala por um canal publico de mensagens
//   (MQTT sobre HTTPS/WSS), que atravessa qualquer rede. Quem nao tem o
//   codigo nao le nada: o canal so ve texto cifrado.
// - O VIDEO vai direto de um aparelho para o outro (WebRTC, com um servico
//   publico gratuito so apresentando os dois pelo codigo da sala).
// Quem fala traduz no proprio aparelho; o outro ouve a traducao na voz
// dele, com legenda de apoio.
const sala={codigo:'',anfitriao:false,conectada:false,aplicandoRemoto:false,saindo:false,
  meuId:Math.random().toString(36).slice(2,10), ultimoVisto:0, vistos:new Set(),
  mqtt:null, peer:null, chamada:null, streamLocal:null, videoLigado:false, chamadaPendente:null,
  participantes:new Map(), fila:[], meuNome:'', entrouEm:0, vezDesde:0, limiteEscolhido:6, ultimoFalanteId:'',
  streamsRemotos:new Map(), chamadas:new Map(), chamadasPendentes:new Map()};
const MAX_PESSOAS=6;
function limiteValido(valor){ const n=parseInt(valor,10); return Number.isFinite(n) ? Math.min(6,Math.max(2,n)) : 6; }
function presidenteDaSala(){
  const presidentes=[...sala.participantes.values()].filter(p=>p.anfitriao)
    .sort((a,b)=>(a.entrouEm-b.entrouEm)||String(a.id).localeCompare(String(b.id)));
  return presidentes[0]||null;
}
function limiteAtual(){
  const presidente=presidenteDaSala();
  if(presidente) return limiteValido(presidente.limite);
  return limiteValido(sala.limiteEscolhido);
}
function ordenarParticipantes(){
  const presidente=presidenteDaSala();
  return [...sala.participantes.values()].sort((a,b)=>{
    if(presidente && a.id===presidente.id) return -1;
    if(presidente && b.id===presidente.id) return 1;
    return (a.entrouEm-b.entrouEm)||String(a.id).localeCompare(String(b.id));
  });
}
function meuPeerId(){ return 'celso-tradutor-voz-'+limparCodigo(sala.codigo).toLowerCase()+'-'+sala.meuId; }
function nomeDe(id){
  if(id===sala.meuId) return sala.meuNome ? sala.meuNome+' (você)' : 'Você';
  const part=sala.participantes.get(id);
  return (part && part.nome) ? part.nome : 'Pessoa';
}
function nomeIdioma(codigo){
  const achado=IDIOMAS.find(([v])=>v===codigo);
  return achado ? achado[1].split(' (')[0] : codigo;
}
function falanteId(){ return sala.fila.length ? sala.fila[0].id : null; }
function souFalante(){ return falanteId()===sala.meuId; }
function estouNaFila(){ return sala.fila.some(f=>f.id===sala.meuId); }
function minhaPosicao(){ return sala.fila.findIndex(f=>f.id===sala.meuId)+1; }
function vezLiberada(){ return souFalante() && sala.vezDesde && (Date.now()-sala.vezDesde>=700); }
function ordenarFila(){ sala.fila.sort((a,b)=>(a.ts-b.ts)||String(a.id).localeCompare(String(b.id))); }
function registrarEu(){
  sala.participantes.set(sala.meuId,{id:sala.meuId,nome:sala.meuNome,idioma:lados.baixo.fala.value,peerId:meuPeerId(),entrouEm:sala.entrouEm||Date.now(),visto:Date.now(),video:sala.videoLigado,anfitriao:!!sala.anfitriao,limite:limiteAtual(),tevePalavra:!!(sala.participantes.get(sala.meuId)||{}).tevePalavra || falanteId()===sala.meuId});
}
function atualizarParticipantesUI(){
  const area=$('participantesArea'); if(!area) return;
  area.hidden=!sala.codigo;
  const lista=$('participantesLista'); lista.innerHTML='';
  const ordenados=ordenarParticipantes(); const limite=limiteAtual();
  $('participantesQtd').textContent=String(Math.min(ordenados.length,limite));
  if($('participantesLimite')) $('participantesLimite').textContent=String(limite);
  if($('limiteSalaTexto')) $('limiteSalaTexto').textContent=String(limite);
  ordenados.forEach(part=>{
    const chip=document.createElement('span');
    chip.className='participante'+(falanteId()===part.id?' falando':(sala.fila.some(f=>f.id===part.id)?' na-fila':''));
    const pos=sala.fila.findIndex(f=>f.id===part.id);
    chip.textContent=(part.anfitriao?'👑 ':'')+(falanteId()===part.id?'🟢 ':pos>0?'✋ ':'')+nomeDe(part.id)+(part.anfitriao?' (presidente)':'')+' · '+nomeIdioma(part.idioma)+((falanteId()!==part.id && pos<0 && !part.tevePalavra)?' · aguardando':'');
    lista.appendChild(chip);
  });
  const filaStatus=$('filaStatus');
  if(!sala.fila.length) filaStatus.textContent='Ninguém com a palavra. Toque em ✋ Pedir a palavra para falar.';
  else{
    const espera=sala.fila.slice(1).map(f=>nomeDe(f.id)).join(', ');
    filaStatus.textContent='🟢 Com a palavra: '+nomeDe(falanteId())+(espera?'. Na fila: '+espera+'.':'.');
  }
  atualizarBotaoFala();
  atualizarVideoPrincipal();
}
let timerVez=null;
function atualizarBotaoFala(){
  const btn=lados.baixo.btn; if(!btn || pendenteNativo) return;
  btn.classList.remove('verde','na-fila');
  if(souFalante()){
    if(vezLiberada()){
      btn.classList.add('verde');
      btn.textContent=mesmoIdioma() ? '🟢 Sua vez — fale (toque para passar)' : '🎤 FALAR';
    }else{
      btn.textContent='✋ Você é o próximo...';
      clearTimeout(timerVez); timerVez=setTimeout(atualizarParticipantesUI,750);
    }
  }else if(estouNaFila()){
    btn.classList.add('na-fila');
    btn.textContent='⏳ Na fila ('+minhaPosicao()+'º) — toque para desistir';
  }else if(falanteId()){
    btn.textContent='✋ Pedir a palavra';
  }else{
    btn.textContent='✋ Pedir a palavra';
  }
}
function depoisDaFila(){
  ordenarFila();
  if(souFalante() && !sala.vezDesde) sala.vezDesde=Date.now();
  if(!souFalante()) sala.vezDesde=0;
  atualizarParticipantesUI();
  aplicarModoAudioVideo();
}
function pedirPalavra(){
  if(estouNaFila()) return;
  const pedido={id:sala.meuId,ts:Date.now()};
  sala.fila.push(pedido);
  enviarMensagem({tipo:'pedir',ts:pedido.ts});
  depoisDaFila();
  statusLabel.textContent=souFalante()
    ? '✋ Você pediu primeiro: um instante e o botão fica verde para falar.'
    : '⏳ Você entrou na fila ('+minhaPosicao()+'º). Espere sua vez: o botão fica verde.';
}
function desistirDaFila(){
  sala.fila=sala.fila.filter(f=>f.id!==sala.meuId);
  enviarMensagem({tipo:'desistir'});
  depoisDaFila();
  statusLabel.textContent='Você saiu da fila da palavra.';
}
function liberarVez(){
  if(!estouNaFila()) { atualizarBotaoFala(); return; }
  sala.fila=sala.fila.filter(f=>f.id!==sala.meuId);
  sala.vezDesde=0;
  enviarMensagem({tipo:'terminou'});
  depoisDaFila();
}
function atualizarVideoPrincipal(){
  const principal=$('videoRemoto'), nome=$('videoPrincipalNome'), pequeno=$('videoLocal');
  if(!principal) return;
  const comPalavra=falanteId();
  if(comPalavra){
    sala.ultimoFalanteId=comPalavra;
    const part=sala.participantes.get(comPalavra); if(part) part.tevePalavra=true;
  }
  let alvo=comPalavra;
  if(!alvo && sala.participantes.size===2){
    // Com 2 pessoas, a tela principal mostra a outra pessoa.
    alvo=[...sala.participantes.keys()].find(id=>id!==sala.meuId)||null;
  }else if(!alvo && sala.participantes.size>2){
    // Com 3 ou mais, quem entrou no meio fica fora da tela principal
    // ate ter a palavra: sem falante, fica o ultimo que falou.
    alvo=(sala.ultimoFalanteId && sala.participantes.has(sala.ultimoFalanteId)) ? sala.ultimoFalanteId : null;
  }
  let stream=null, rotulo='';
  if(alvo && alvo!==sala.meuId && sala.streamsRemotos.has(alvo)){ stream=sala.streamsRemotos.get(alvo); rotulo=(comPalavra===alvo?'🟢 ':'')+nomeDe(alvo); }
  else if(alvo===sala.meuId && sala.streamLocal){ stream=sala.streamLocal; rotulo=comPalavra===alvo?'🟢 Você falando':'Você'; }
  else if(!alvo){
    stream=null; rotulo='';
  }
  if(stream && principal.srcObject!==stream) principal.srcObject=stream;
  if(!stream && principal.srcObject && alvo!==sala.meuId) principal.srcObject=null;
  const audioOriginal=mesmoIdioma() && comPalavra && alvo===comPalavra && alvo!==sala.meuId && stream===sala.streamsRemotos.get(alvo);
  principal.muted=!audioOriginal; principal.volume=audioOriginal?1:0;
  if(stream) principal.play().catch(()=>{});
  if(nome){ nome.hidden=!rotulo || !stream; nome.textContent=rotulo; }
  if(pequeno) pequeno.style.display=(alvo===sala.meuId && stream===sala.streamLocal) ? 'none' : '';
}
const salaStatus=$('salaStatus');
function rolarParaConversa(){
  // Ao conectar, a tela desce sozinha para a parte de baixo: video,
  // idiomas e o botao FALAR, sem a pessoa precisar rolar.
  setTimeout(()=>{
    const alvo=$('ladoBaixo');
    if(alvo && alvo.scrollIntoView) alvo.scrollIntoView({behavior:'smooth',block:'end'});
  },250);
}
function statusSala(texto, conectado){
  salaStatus.textContent=texto;
  salaStatus.classList.toggle('conectado', !!conectado);
}
const ICE={iceServers:[
  {urls:'stun:stun.l.google.com:19302'},
  {urls:'stun:stun1.l.google.com:19302'},
  {urls:'turn:openrelay.metered.ca:80',username:'openrelayproject',credential:'openrelayproject'},
  {urls:'turn:openrelay.metered.ca:443',username:'openrelayproject',credential:'openrelayproject'},
  {urls:'turn:openrelay.metered.ca:443?transport=tcp',username:'openrelayproject',credential:'openrelayproject'}
]};
const CANAIS=window.__CANAIS_TESTE||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://broker-cn.emqx.io:8084/mqtt'];
function gerarCodigo(){
  const letras='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c='';
  const aleatorios=new Uint32Array(8); crypto.getRandomValues(aleatorios);
  for(let i=0;i<8;i++) c+=letras[aleatorios[i]%letras.length];
  return c.slice(0,4)+'-'+c.slice(4);
}
function limparCodigo(c){ return (c||'').toUpperCase().replace(/[^A-Z0-9]/g,''); }
function formatarCodigo(c){ const l=limparCodigo(c); return l.length===8 ? l.slice(0,4)+'-'+l.slice(4) : l; }
function mostrarSalaAtiva(){
  $('salaInicio').hidden=true; $('salaAtiva').hidden=false; $('videoArea').hidden=false; $('participantesArea').hidden=false;
  $('salaCodigo').textContent=formatarCodigo(sala.codigo);
}
function mostrarSalaInicio(){
  $('salaInicio').hidden=false; $('salaAtiva').hidden=true; $('videoArea').hidden=true; $('participantesArea').hidden=true;
  $('btnReconectar').hidden=true;
}
function modoRemoto(ativo){
  document.body.classList.toggle('conectada', ativo);
  $('ladoCima').hidden=true;
  $('ladoCima').classList.toggle('remoto', ativo);
  document.querySelector('#ladoCima h3').textContent = ativo ? '👤 Outra pessoa (no outro aparelho)' : '👤 Outra pessoa';
}

// --- Criptografia com o codigo da sala (AES-GCM) ---
async function chaveDaSala(){
  const material=await crypto.subtle.importKey('raw', new TextEncoder().encode(limparCodigo(sala.codigo)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2', salt:new TextEncoder().encode('tradutor-voz-sala'), iterations:60000, hash:'SHA-256'},
    material, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
async function topicoDaSala(){
  const hash=await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tradutor-voz:'+limparCodigo(sala.codigo)));
  return 'celso/tradutor/'+Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,32);
}
function bytesParaBase64(bytes){ let s=''; bytes.forEach(b=>s+=String.fromCharCode(b)); return btoa(s); }
function base64ParaBytes(b64){ return Uint8Array.from(atob(b64), c=>c.charCodeAt(0)); }
async function cifrar(obj){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const cifrado=await crypto.subtle.encrypt({name:'AES-GCM',iv}, await chaveDaSala(), new TextEncoder().encode(JSON.stringify(obj)));
  const junto=new Uint8Array(12+cifrado.byteLength); junto.set(iv); junto.set(new Uint8Array(cifrado),12);
  return bytesParaBase64(junto);
}
async function decifrar(texto){
  const junto=base64ParaBytes(texto.trim());
  const claro=await crypto.subtle.decrypt({name:'AES-GCM',iv:junto.slice(0,12)}, await chaveDaSala(), junto.slice(12));
  return JSON.parse(new TextDecoder().decode(claro));
}

// --- Canal de mensagens (MQTT 3.1.1 minimo sobre WebSocket) ---
function mqttPacote(tipo, corpo){
  const cabecalho=[tipo]; let resto=corpo.length;
  do{ let b=resto%128; resto=Math.floor(resto/128); if(resto>0) b|=0x80; cabecalho.push(b); }while(resto>0);
  return new Uint8Array([...cabecalho, ...corpo]);
}
function mqttTexto(s){ const b=new TextEncoder().encode(s); return [b.length>>8, b.length&255, ...b]; }
function conectarCanal(indice){
  return new Promise(async (resolve,reject)=>{
    const topico=await topicoDaSala();
    let ws; try{ ws=new WebSocket(CANAIS[indice], 'mqtt'); }catch(e){ reject(e); return; }
    ws.binaryType='arraybuffer';
    const cliente={ws, topico, pronto:false, ping:null};
    const limite=setTimeout(()=>{ try{ws.close();}catch(e){} reject(new Error('tempo')); }, 9000);
    ws.onopen=()=>{
      const corpo=[...mqttTexto('MQTT'),4,2,0,30,...mqttTexto('celso-tradutor-'+sala.meuId)];
      ws.send(mqttPacote(0x10, corpo));
    };
    let sobra=new Uint8Array(0);
    ws.onmessage=async ev=>{
      // O canal pode entregar pacotes em pedacos ou juntos: acumula e le um a um.
      const recebido=new Uint8Array(ev.data);
      const junto=new Uint8Array(sobra.length+recebido.length);
      junto.set(sobra); junto.set(recebido,sobra.length); sobra=junto;
      while(sobra.length>=2){
      const dados=sobra; let pos=1, mult=1, tamanho=0, b;
      do{ if(pos>=dados.length){ return; } b=dados[pos++]; tamanho+=(b&127)*mult; mult*=128; }while(b&128);
      if(dados.length<pos+tamanho) return;
      sobra=dados.slice(pos+tamanho);
      const tipo=dados[0]>>4;
      if(tipo===2){ // CONNACK: assina o topico da sala
        ws.send(mqttPacote(0x82, [0,1,...mqttTexto(topico),0]));
      }else if(tipo===9){ // SUBACK: canal pronto
        clearTimeout(limite); cliente.pronto=true;
        cliente.ping=setInterval(()=>{ if(ws.readyState===1) ws.send(new Uint8Array([0xC0,0])); },25000);
        resolve(cliente);
      }else if(tipo===3){ // PUBLISH recebido
        const tamTopico=(dados[pos]<<8)|dados[pos+1];
        const payload=new TextDecoder().decode(dados.slice(pos+2+tamTopico, pos+tamanho));
        try{ receberMensagem(await decifrar(payload)); }catch(e){ /* nao e da nossa sala */ }
      }
      }
    };
    ws.onerror=()=>{ clearTimeout(limite); reject(new Error('canal')); };
    ws.onclose=()=>{
      if(cliente.ping) clearInterval(cliente.ping);
      if(sala.mqtt===cliente && !sala.saindo){
        sala.mqtt=null;
        statusSala('🔴 A conexão da sala caiu. Toque em Reconectar.', false);
        $('btnReconectar').hidden=false;
      }
    };
  });
}
async function abrirCanal(){
  for(let i=0;i<CANAIS.length;i++){
    if(sala.saindo) return false;
    try{ sala.mqtt=await conectarCanal(i); return true; }catch(e){ /* tenta o proximo canal */ }
  }
  return false;
}
async function enviarMensagem(obj){
  if(!sala.mqtt || !sala.mqtt.pronto) return false;
  obj.de=sala.meuId; obj.id=Math.random().toString(36).slice(2,12);
  const payload=await cifrar(obj);
  if(!sala.mqtt || !sala.mqtt.pronto) return false;
  const corpo=[...mqttTexto(sala.mqtt.topico), ...new TextEncoder().encode(payload)];
  sala.mqtt.ws.send(mqttPacote(0x30, corpo));
  return true;
}
function enviarPresenca(){
  registrarEu();
  enviarMensagem({tipo:'presenca',nome:sala.meuNome,idioma:lados.baixo.fala.value,peerId:meuPeerId(),entrouEm:sala.entrouEm,video:sala.videoLigado,anfitriao:!!sala.anfitriao,limite:limiteAtual(),tevePalavra:!!(sala.participantes.get(sala.meuId)||{}).tevePalavra || falanteId()===sala.meuId});
}
function enviarIdiomas(){ enviarPresenca(); }
function enviarFala(original, traduzido){
  enviarMensagem({tipo:'fala', original, deLang:lados.baixo.fala.value, nome:sala.meuNome})
    .then(ok=>{ statusLabel.textContent = ok
      ? '📤 Enviado: cada um está ouvindo a tradução no seu idioma.'
      : '⚠️ Sem conexão com a sala agora. Toque em Reconectar e fale de novo.'; });
}
function registrarParticipante(id,dados){
  const novo=!sala.participantes.has(id);
  sala.participantes.set(id,{id,nome:dados.nome||'',idioma:dados.idioma||'pt-BR',peerId:dados.peerId||'',entrouEm:dados.entrouEm||Date.now(),visto:Date.now(),video:!!dados.video,anfitriao:!!dados.anfitriao,limite:limiteValido(dados.limite),tevePalavra:!!(sala.participantes.get(id)||{}).tevePalavra || falanteId()===id});
  return novo;
}
function conferirLotacao(){
  const limite=limiteAtual();
  const ordenados=ordenarParticipantes();
  if(ordenados.length>limite && ordenados.findIndex(x=>x.id===sala.meuId)>=limite){
    statusSala('⚠️ A sala já está cheia: o presidente escolheu '+limite+' pessoas.', false);
    statusLabel.textContent='⚠️ Sala cheia ('+limite+' pessoas). Peça para criarem outra sala.';
    setTimeout(()=>sairDaSala(false),600);
    return false;
  }
  return true;
}
function receberMensagem(msg){
  if(!msg || msg.de===sala.meuId) return;
  if(msg.id){ if(sala.vistos.has(msg.id)) return; sala.vistos.add(msg.id); }
  sala.ultimoVisto=Date.now();
  if(msg.tipo==='saiu'){
    const nome=nomeDe(msg.de);
    sala.participantes.delete(msg.de);
    sala.fila=sala.fila.filter(f=>f.id!==msg.de);
    fecharChamadaCom(msg.de);
    sala.conectada=sala.participantes.size>1;
    statusSala(nome+' saiu da sala. '+(sala.conectada?'A conversa continua.':'Esperando alguém entrar...'), sala.conectada);
    depoisDaFila();
    return;
  }
  const eraNovo=!sala.participantes.has(msg.de);
  if(msg.tipo==='presenca' || msg.tipo==='idiomas'){
    registrarParticipante(msg.de,msg);
    if(!conferirLotacao()) return;
    if(eraNovo){
      // Manda o estado atual (quem esta na sala e a fila) para quem chegou.
      enviarMensagem({tipo:'sync',participantes:[...sala.participantes.values()],fila:sala.fila,limite:limiteAtual()});
      enviarPresenca();
      statusSala('🟢 '+nomeDe(msg.de)+' entrou na sala ('+Math.min(sala.participantes.size,limiteAtual())+'/'+limiteAtual()+'). '+(sala.participantes.size>=2?'A conversa já pode começar.':''), true);
      if(sala.videoLigado) chamarParticipante(msg.de);
    }
    sala.conectada=sala.participantes.size>1;
    depoisDaFila();
    return;
  }
  if(msg.tipo==='sync'){
    if(msg.limite) sala.limiteEscolhido=limiteValido(msg.limite);
    (msg.participantes||[]).forEach(part=>{ if(part.id!==sala.meuId && !sala.participantes.has(part.id)) registrarParticipante(part.id,part); });
    (msg.fila||[]).forEach(f=>{ if(!sala.fila.some(x=>x.id===f.id)) sala.fila.push(f); });
    if(!conferirLotacao()) return;
    sala.conectada=sala.participantes.size>1;
    depoisDaFila();
    return;
  }
  if(msg.tipo==='pedir'){
    if(!sala.fila.some(f=>f.id===msg.de)) sala.fila.push({id:msg.de,ts:msg.ts||Date.now()});
    depoisDaFila();
    return;
  }
  if(msg.tipo==='desistir' || msg.tipo==='terminou'){
    sala.fila=sala.fila.filter(f=>f.id!==msg.de);
    depoisDaFila();
    return;
  }
  if(msg.tipo==='fala'){
    const original=msg.original||'';
    const deLang=msg.deLang||'pt-BR';
    const meuLang=lados.baixo.fala.value;
    lados.cima.texto.textContent=original;
    statusLabel.textContent='🔊 '+nomeDe(msg.de)+' falou; você vai ouvir no seu idioma.';
    if(idiomaBase(deLang)===idiomaBase(meuLang)){
      lados.cima.trad.textContent=original; lados.cima.ultima=original;
      historico.unshift({hora:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), lang:deLang, original, traduzido:original});
      salvar(); desenharHistorico();
      falar(original, meuLang);
    }else{
      traduzir(original,deLang,meuLang).then(traduzido=>{
        lados.cima.trad.textContent=traduzido; lados.cima.ultima=traduzido;
        historico.unshift({hora:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), lang:deLang, original, traduzido});
        salvar(); desenharHistorico();
        falar(traduzido, meuLang);
      }).catch(()=>{ statusLabel.textContent='❌ Não consegui traduzir a fala agora. Confira a internet.'; });
    }
  }
}

// --- Video direto entre os aparelhos (WebRTC via PeerJS) ---
function prepararPeer(){
  if(typeof Peer==='undefined' || sala.peer) return;
  const peer=new Peer(meuPeerId(), {config:ICE});
  sala.peer=peer;
  peer.on('open',()=>{ if(sala.videoLigado) chamarTodos(); });
  peer.on('call', chamada=>{
    const de=(chamada.metadata && chamada.metadata.de) || '';
    if(sala.videoLigado && sala.streamLocal){ atenderChamada(chamada, sala.streamLocal, de); }
    else{
      if(de) sala.chamadasPendentes.set(de,chamada); else sala.chamadaPendente=chamada;
      $('videoChamada').hidden=false;
      $('videoAviso').textContent='📹 Alguém ligou o vídeo. Toque em atender para ligar sua câmera, ou em Só ver.';
      rolarParaConversa();
    }
  });
  peer.on('disconnected',()=>{ if(!sala.saindo && !peer.destroyed) peer.reconnect(); });
  peer.on('error',err=>{
    if(sala.saindo) return;
    if(err.type==='unavailable-id'){
      sala.peer=null; try{peer.destroy();}catch(e){}
      setTimeout(prepararPeer, 3000);
    }else if(err.type==='peer-unavailable'){
      $('videoAviso').textContent='📹 Alguém ainda não está pronto para vídeo. A conversa traduzida continua.';
    }
  });
}
function mostrarStreamRemoto(id, stream){
  if(id) sala.streamsRemotos.set(id,stream);
  $('videoAviso').textContent='';
  atualizarVideoPrincipal();
  aplicarModoAudioVideo();
}
let aplicandoModoAudio=0;
async function aplicarModoAudioVideo(){
  const geracao=++aplicandoModoAudio;
  const mesmo=mesmoIdioma();
  const modo=$('modoAudio');
  if(modo) modo.textContent=mesmo
    ? '🗣️ Todos falam o mesmo idioma: só quem tem a palavra (botão verde) é ouvido, com a voz original.'
    : '🌐 Idiomas diferentes: a voz original não passa e cada um ouve só a tradução no seu idioma.';
  if(mesmo && pendenteNativo) cancelarEscuta();
  atualizarVideoPrincipal();
  const stream=sala.streamLocal;
  if(!stream || !sala.videoLigado){ atualizarBotoesVideo(); return; }
  const sendersAudio=[];
  sala.chamadas.forEach(chamada=>{
    try{
      const pc=chamada.peerConnection;
      if(pc){ const sd=pc.getSenders().find(x=>x.track && x.track.kind==='audio') || pc.getSenders().find(x=>!x.track); if(sd) sendersAudio.push(sd); }
    }catch(e){}
  });
  if(!mesmo || !souFalante()){
    if(!mesmo){
      // Para e remove: a voz original nao sai deste aparelho e o
      // microfone fica livre para o reconhecimento/traducao.
      stream.getAudioTracks().forEach(t=>{ try{stream.removeTrack(t);}catch(e){} try{t.stop();}catch(e){} });
      for(const sd of sendersAudio){ if(sd.replaceTrack){ try{ await sd.replaceTrack(null); }catch(e){} } }
    }else{
      // Mesmo idioma, mas nao e minha vez: microfone mudo.
      stream.getAudioTracks().forEach(t=>{ t.enabled=false; });
    }
  }else{
    // Mesmo idioma e minha vez: voz original passa.
    let mic=stream.getAudioTracks()[0];
    if(!mic){
      try{
        const novoStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
        if(geracao!==aplicandoModoAudio || !mesmoIdioma() || !souFalante() || sala.streamLocal!==stream){
          novoStream.getTracks().forEach(t=>t.stop()); return;
        }
        mic=novoStream.getAudioTracks()[0];
        if(mic){
          stream.addTrack(mic);
          for(const sd of sendersAudio){ if(sd.replaceTrack){ try{ await sd.replaceTrack(mic); }catch(e){} } }
          const local=$('videoLocal'); if(local) local.srcObject=stream;
        }
      }catch(e){
        $('videoAviso').textContent='🎤 Não consegui abrir o microfone para a voz original. Confira a permissão do microfone.';
      }
    }
    if(mic) mic.enabled=true;
  }
  atualizarBotoesVideo();
  atualizarVideoPrincipal();
}
function ligarEventosChamada(chamada, id){
  if(id) sala.chamadas.set(id,chamada);
  sala.chamada=chamada;
  chamada.on('stream', stream=>mostrarStreamRemoto(id,stream));
  chamada.on('close',()=>{ if(id){ sala.chamadas.delete(id); sala.streamsRemotos.delete(id); } atualizarVideoPrincipal(); });
  chamada.on('error',()=>{ $('videoAviso').textContent='📹 O vídeo de alguém não passou nesta rede. A conversa traduzida continua.'; });
}
function fecharChamadaCom(id){
  const chamada=sala.chamadas.get(id);
  if(chamada){ try{chamada.close();}catch(e){} sala.chamadas.delete(id); }
  sala.streamsRemotos.delete(id);
  sala.chamadasPendentes.delete(id);
  atualizarVideoPrincipal();
}
function atenderChamada(chamada, stream, id){
  $('videoChamada').hidden=true;
  if(id) sala.chamadasPendentes.delete(id); else sala.chamadaPendente=null;
  chamada.answer(stream||undefined);
  ligarEventosChamada(chamada,id);
}
function chamarParticipante(id){
  if(!sala.videoLigado || !sala.streamLocal || id===sala.meuId || sala.chamadas.has(id)) return;
  const part=sala.participantes.get(id);
  if(!part || !part.peerId) return;
  // Um chama o outro (nao os dois ao mesmo tempo): quem tem video e
  // (o outro nao tem, ou meu id vem primeiro) faz a chamada.
  if(part.video && sala.meuId>id) return;
  prepararPeer();
  const tentar=()=>{
    if(sala.saindo || !sala.videoLigado || sala.chamadas.has(id)) return;
    if(sala.peer && sala.peer.open){
      ligarEventosChamada(sala.peer.call(part.peerId, sala.streamLocal, {metadata:{de:sala.meuId}}), id);
    }else setTimeout(tentar,800);
  };
  tentar();
}
function chamarTodos(){ sala.participantes.forEach((part,id)=>chamarParticipante(id)); }
function pedirPermissaoNativaMidia(){
  return new Promise(resolve=>{
    if(!window.AndroidTradutor || !AndroidTradutor.pedirCameraMicrofone){ resolve(true); return; }
    let feito=false;
    window.__tradutorPermissaoMidia=ok=>{ if(!feito){ feito=true; resolve(!!ok); } };
    setTimeout(()=>{ if(!feito){ feito=true; resolve(false); } },60000);
    try{ AndroidTradutor.pedirCameraMicrofone(); }
    catch(e){ if(!feito){ feito=true; resolve(false); } }
  });
}
function mensagemErroVideo(e){
  const nome=e && e.name ? e.name : '';
  if(nome==='NotAllowedError' || nome==='SecurityError')
    return '📹 Câmera/microfone sem permissão. Libere assim: Configurações do aparelho > Aplicativos > Tradutor de Voz > Permissões > Câmera e Microfone > Permitir. Depois toque em Ligar vídeo de novo. A conversa traduzida continua sem vídeo.';
  if(nome==='NotReadableError' || nome==='AbortError')
    return '📹 A câmera ou o microfone está ocupado por outro aplicativo. Feche o outro aplicativo e toque em Ligar vídeo de novo. A conversa traduzida continua sem vídeo.';
  if(nome==='NotFoundError' || nome==='OverconstrainedError' || (e && e.message==='sem-camera'))
    return '📹 Não achei câmera/microfone liberados neste aparelho. Confira em Configurações > Aplicativos > Tradutor de Voz > Permissões se Câmera e Microfone estão em Permitir, e toque em Ligar vídeo de novo. A conversa traduzida continua sem vídeo.';
  return '📹 Não consegui ligar a câmera/microfone ('+(nome||'erro')+'). Toque em Ligar vídeo de novo; se continuar, confira as permissões do aplicativo nas Configurações. A conversa traduzida continua sem vídeo.';
}
async function pegarCameraEMicrofone(){
  if(sala.streamLocal) return sala.streamLocal;
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
    throw new Error('sem-camera');
  const permitido=await pedirPermissaoNativaMidia();
  if(!permitido){ const e=new Error('permissao-negada'); e.name='NotAllowedError'; throw e; }
  const audioOriginal=(mesmoIdioma() && souFalante()) ? {echoCancellation:true,noiseSuppression:true,autoGainControl:true} : false;
  const tentativas=[
    {video:{width:{ideal:640},height:{ideal:480},facingMode:{ideal:'user'}},audio:audioOriginal},
    {video:true,audio:audioOriginal},
    {video:true}
  ];
  let ultimoErro=null;
  for(const pedido of tentativas){
    try{
      const stream=await navigator.mediaDevices.getUserMedia(pedido);
      sala.streamLocal=stream;
      const local=$('videoLocal'); local.srcObject=stream; local.play().catch(()=>{});
      return stream;
    }catch(e){ ultimoErro=e; if(e && e.name==='NotAllowedError') break; }
  }
  throw ultimoErro || new Error('sem-camera');
}
function atualizarBotoesVideo(){
  $('btnVideo').textContent = sala.videoLigado ? '📹 Desligar vídeo' : '📹 Ligar vídeo';
  $('btnCamera').hidden=!sala.videoLigado;
  if(sala.streamLocal){
    const cam=sala.streamLocal.getVideoTracks()[0];
    if(cam) $('btnCamera').textContent='🎥 Câmera: '+(cam.enabled?'ligada':'desligada');
  }
}
async function ligarVideo(){
  try{
    const stream=await pegarCameraEMicrofone();
    sala.videoLigado=true; atualizarBotoesVideo(); aplicarModoAudioVideo();
    $('videoAviso').textContent='📹 Ligando o vídeo com a sala... Na tela grande aparece quem está falando.';
    prepararPeer();
    chamarTodos();
    enviarPresenca();
    atualizarVideoPrincipal();
  }catch(e){
    $('videoAviso').textContent=mensagemErroVideo(e);
  }
}
function desligarVideo(remoto){
  sala.videoLigado=false;
  sala.chamadas.forEach(chamada=>{ try{chamada.close();}catch(e){} });
  sala.chamadas.clear(); sala.streamsRemotos.clear(); sala.chamadasPendentes.clear();
  sala.chamada=null; sala.chamadaPendente=null;
  if(sala.streamLocal){ sala.streamLocal.getTracks().forEach(t=>t.stop()); sala.streamLocal=null; }
  $('videoLocal').srcObject=null; $('videoRemoto').srcObject=null;
  $('videoChamada').hidden=true;
  if(!remoto) $('videoAviso').textContent='📹 Vídeo desligado. Toque em Ligar vídeo para ver quem está falando.';
  atualizarBotoesVideo();
  atualizarVideoPrincipal();
  if(sala.codigo && !sala.saindo) enviarPresenca();
}
$('btnVideo').onclick=()=>{ sala.videoLigado ? desligarVideo(false) : ligarVideo(); };
$('btnCamera').onclick=()=>{ const t=sala.streamLocal && sala.streamLocal.getVideoTracks()[0]; if(t){ t.enabled=!t.enabled; atualizarBotoesVideo(); } };
$('btnAtenderVideo').onclick=async()=>{
  const pendentes=[...sala.chamadasPendentes.entries()];
  if(sala.chamadaPendente) pendentes.push(['',sala.chamadaPendente]);
  if(!pendentes.length) return;
  try{ const stream=await pegarCameraEMicrofone(); sala.videoLigado=true; atualizarBotoesVideo(); pendentes.forEach(([id,ch])=>atenderChamada(ch, stream, id)); aplicarModoAudioVideo(); enviarPresenca(); chamarTodos(); }
  catch(e){ $('videoAviso').textContent=mensagemErroVideo(e); pendentes.forEach(([id,ch])=>atenderChamada(ch, null, id)); }
};
$('btnSoVer').onclick=()=>{ const pendentes=[...sala.chamadasPendentes.entries()]; if(sala.chamadaPendente) pendentes.push(['',sala.chamadaPendente]); sala.videoLigado=true; atualizarBotoesVideo(); pendentes.forEach(([id,ch])=>atenderChamada(ch, null, id)); aplicarModoAudioVideo(); };

// --- Entrar, criar, reconectar e sair ---
let presencaTimer=null;
async function pedirPermissoesAoEntrar(){
  // No site/Windows: ao entrar na sala, ja pede microfone + camera de
  // uma vez (o navegador guarda a liberacao). No APK quem pede e o
  // Android, na primeira abertura. Se negar, a sala continua e o app
  // pede de novo ao tocar em FALAR / Ligar video.
  if(window.AndroidTradutor) return;
  try{ if(localStorage.getItem('tradutor_permissoes')==='sim') return; }catch(e){}
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  statusSala('🎙️📹 O navegador vai pedir microfone e câmera: toque em Permitir. Fica liberado e não pede de novo.', false);
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:true});
    stream.getTracks().forEach(tr=>tr.stop());
    try{ localStorage.setItem('tradutor_permissoes','sim'); }catch(e){}
  }catch(e){ /* negou ou nao tem: segue sem travar a sala */ }
}
async function entrarNaSalaGeral(){
  mostrarSalaAtiva();
  await pedirPermissoesAoEntrar();
  statusSala(sala.anfitriao
    ? '⏳ Criando a sala...'
    : '⏳ Entrando na sala '+formatarCodigo(sala.codigo)+'...', false);
  const ok=await abrirCanal();
  if(sala.saindo) return;
  if(!ok){
    statusSala('❌ Não consegui conectar no canal da sala. Confira a internet e toque em Reconectar.', false);
    $('btnReconectar').hidden=false;
    return;
  }
  guardarSalaRecente();
  prepararPeer();
  registrarEu();
  atualizarParticipantesUI();
  enviarPresenca();
  if(sala.anfitriao && !sala.conectada)
    statusSala('🟡 Sala criada! Você preside para '+limiteAtual()+' pessoas. Passe o código '+formatarCodigo(sala.codigo)+' (ou o link) para quem vai conversar...', false);
  else if(!sala.conectada)
    statusSala('🟡 Na sala '+formatarCodigo(sala.codigo)+'. Esperando os outros entrarem...', false);
  clearInterval(presencaTimer);
  presencaTimer=setInterval(()=>{
    if(sala.saindo) return;
    enviarPresenca();
    // Quem sumiu ha mais de 35s sai da lista e da fila.
    let mudou=false;
    sala.participantes.forEach((part,id)=>{
      if(id!==sala.meuId && Date.now()-part.visto>35000){
        sala.participantes.delete(id);
        sala.fila=sala.fila.filter(f=>f.id!==id);
        fecharChamadaCom(id);
        mudou=true;
      }
    });
    // Palavra esquecida: depois de 90s, passa para o proximo.
    if(sala.fila.length && Date.now()-sala.fila[0].ts>90000 && !pendenteNativo){
      const esquecido=sala.fila[0].id;
      sala.fila.shift();
      if(esquecido===sala.meuId) enviarMensagem({tipo:'terminou'});
      mudou=true;
    }
    if(mudou){
      sala.conectada=sala.participantes.size>1;
      depoisDaFila();
    }
  },5000);
}
const CHAVE_SALAS='tradutor_salas_recentes';
function salasRecentes(){
  try{ const lista=JSON.parse(localStorage.getItem(CHAVE_SALAS)||'[]'); return Array.isArray(lista)?lista.filter(x=>x&&x.codigo):[]; }catch(e){ return []; }
}
function guardarSalaRecente(){
  if(!sala.codigo) return;
  const codigo=formatarCodigo(sala.codigo);
  const lista=salasRecentes().filter(x=>formatarCodigo(x.codigo)!==codigo);
  lista.unshift({codigo,quando:Date.now(),anfitriao:!!sala.anfitriao,limite:limiteAtual(),tevePalavra:!!(sala.participantes.get(sala.meuId)||{}).tevePalavra || falanteId()===sala.meuId});
  try{ localStorage.setItem(CHAVE_SALAS,JSON.stringify(lista.slice(0,6))); }catch(e){}
  desenharSalasRecentes();
}
function desenharSalasRecentes(){
  const area=$('historicoSalas'), listaEl=$('historicoSalasLista');
  if(!area || !listaEl) return;
  const lista=salasRecentes();
  area.hidden=!lista.length;
  listaEl.innerHTML='';
  lista.forEach(item=>{
    const btn=document.createElement('button');
    btn.type='button'; btn.className='sala-recente';
    const cod=document.createElement('span'); cod.className='sala-recente-codigo'; cod.textContent=formatarCodigo(item.codigo);
    const info=document.createElement('span'); info.className='sala-recente-info';
    const data=new Date(item.quando||Date.now());
    info.textContent=(item.anfitriao?'Você presidiu':'Você entrou')+' · '+(item.limite?limiteValido(item.limite)+' pessoas · ':'')+data.toLocaleDateString('pt-BR')+' '+data.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
    const entrar=document.createElement('span'); entrar.className='sala-recente-entrar'; entrar.textContent='Entrar de novo ➡';
    btn.append(cod,info,entrar);
    btn.onclick=()=>reabrirSala(item.codigo,item.anfitriao,item.limite);
    listaEl.appendChild(btn);
  });
}
function reabrirSala(codigo, anfitriao, limite){
  pegarNome();
  sairDaSala(true);
  sala.saindo=false; sala.anfitriao=!!anfitriao; sala.limiteEscolhido=limiteValido(limite); sala.codigo=formatarCodigo(codigo); sala.conectada=false; sala.vistos.clear();
  sala.entrouEm=Date.now(); sala.participantes.clear(); sala.fila=[]; sala.vezDesde=0; sala.ultimoFalanteId='';
  entrarNaSalaGeral();
}
function pegarNome(){
  const nome=($('inputNome').value||'').trim().slice(0,30);
  sala.meuNome=nome;
  try{ localStorage.setItem('tradutor_nome',nome); }catch(e){}
}
function criarSala(){
  pegarNome();
  sairDaSala(true);
  sala.saindo=false; sala.anfitriao=true; sala.limiteEscolhido=limiteValido(($('selectLimiteSala')||{}).value); sala.codigo=gerarCodigo(); sala.conectada=false; sala.vistos.clear();
  sala.entrouEm=Date.now(); sala.participantes.clear(); sala.fila=[]; sala.vezDesde=0; sala.ultimoFalanteId='';
  entrarNaSalaGeral();
}
function entrarNaSala(codigo){
  const limpo=limparCodigo(codigo);
  if(limpo.length!==8){ statusSala('⚠️ O código da sala tem 8 letras/números, tipo ABCD-2345. Confira e tente de novo.', false); return; }
  pegarNome();
  sairDaSala(true);
  sala.saindo=false; sala.anfitriao=false; sala.limiteEscolhido=6; sala.codigo=formatarCodigo(limpo); sala.conectada=false; sala.vistos.clear();
  sala.entrouEm=Date.now(); sala.participantes.clear(); sala.fila=[]; sala.vezDesde=0; sala.ultimoFalanteId='';
  entrarNaSalaGeral();
}
function sairDaSala(silencioso){
  const mqttAntigo=sala.mqtt, peerAntigo=sala.peer;
  sala.saindo=true; sala.conectada=false;
  clearInterval(presencaTimer);
  desligarVideo(true);
  sala.peer=null; sala.mqtt=null;
  const fechar=()=>{
    if(peerAntigo){ try{peerAntigo.destroy();}catch(e){} }
    if(mqttAntigo){ try{mqttAntigo.ws.close();}catch(e){} }
  };
  if(!silencioso && mqttAntigo && mqttAntigo.pronto){
    // Avisa a outra pessoa antes de fechar o canal.
    sala.mqtt=mqttAntigo;
    enviarMensagem({tipo:'saiu'}).then(()=>{ if(sala.mqtt===mqttAntigo) sala.mqtt=null; setTimeout(fechar,350); });
  }else fechar();
  modoRemoto(false);
  sala.participantes.clear(); sala.fila=[]; sala.vezDesde=0; sala.ultimoFalanteId='';
  if(!silencioso){
    sala.codigo='';
    mostrarSalaInicio();
    statusSala('Crie uma sala ou entre com um código.', false);
    statusLabel.textContent='Crie uma sala ou entre com um código para começar.';
    atualizarBotaoFala();
  }
}
$('btnCriarSala').onclick=criarSala;
$('btnEntrarSala').onclick=()=>entrarNaSala($('inputCodigo').value);
$('inputCodigo').addEventListener('keydown',e=>{ if(e.key==='Enter') $('btnEntrarSala').click(); });
$('btnSairSala').onclick=()=>sairDaSala(false);
$('btnReconectar').onclick=()=>{
  sala.saindo=false;
  if(sala.mqtt && sala.mqtt.pronto){ enviarPresenca(); statusSala('🟡 Esperando os outros voltarem para a sala...', false); $('btnReconectar').hidden=true; }
  else entrarNaSalaGeral();
};
$('btnCopiarLink').onclick=async()=>{
  const link=location.origin+location.pathname+'?sala='+formatarCodigo(sala.codigo);
  try{ await navigator.clipboard.writeText(link); statusSala('🔗 Link copiado! Cole no WhatsApp: cada um abre e toca em Entrar (limite de '+limiteAtual()+' pessoas).', sala.conectada); }
  catch(e){ prompt('Copie o link da sala:', link); }
};
try{
  const salaUrl=new URLSearchParams(location.search).get('sala');
  if(salaUrl){ $('inputCodigo').value=formatarCodigo(salaUrl); statusSala('🌐 Você recebeu um convite de sala: toque em Entrar na sala.', false); }
}catch(e){}


try{ $('inputNome').value=localStorage.getItem('tradutor_nome')||''; }catch(e){}
$('btnLimparSalas').onclick=()=>{ try{ localStorage.removeItem(CHAVE_SALAS); }catch(e){} desenharSalasRecentes(); };
desenharSalasRecentes();
$('btnMenu').onclick=()=>{ $('menuPanel').hidden=!$('menuPanel').hidden; };

if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
}
