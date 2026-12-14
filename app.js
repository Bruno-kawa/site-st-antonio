{
/* =====================================================================
   Santo Antônio Supermercado: catálogo + carrinho + pedido pelo WhatsApp
   Os dados vêm de dados/produtos.csv, dados/config.csv e dados/bairros.csv,
   que são cópias das abas da planilha Google (ver scripts/baixar-planilha.mjs).
   ===================================================================== */
const EXEMPLO = '5511900000000';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = v => v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const num = s => { s = String(s ?? '').replace(/R\$|\s/g,''); if (!s) return NaN; if (s.includes(',')) s = s.replace(/\./g,'').replace(',','.'); return parseFloat(s); };
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function csv(t){
  const rows = []; let row = [], f = '', q = false; t = t.replace(/^\uFEFF/,'');
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"') { if (t[i+1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i+1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); }
  const h = (rows.shift() || []).map(s => norm(s.trim()));
  return rows.filter(r => r.some(x => x.trim())).map(r => Object.fromEntries(h.map((k,i) => [k,(r[i] ?? '').trim()])));
}

/* desenhos usados quando o produto não tem foto */
const SH = '<ellipse cx="40" cy="74" rx="24" ry="4" fill="#000" opacity=".12"/>';
const ART = {
  bag:(fill,label,lc)=>`<svg viewBox="0 0 80 80" aria-hidden="true">${SH}<path d="M20 14h40l3 58H17z" fill="${fill}" stroke="rgba(0,0,0,.15)"/><path d="M20 14h40v8H20z" fill="#000" opacity=".12"/><rect x="24" y="36" width="32" height="20" rx="4" fill="#fff"/>${label?`<text x="40" y="50" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="${label.length>5?8:9.5}" fill="${lc}">${label}</text>`:''}<path d="M23 24v44" stroke="#fff" stroke-width="3" opacity=".35"/></svg>`,
  bottle:fill=>`<svg viewBox="0 0 80 80" aria-hidden="true">${SH}<rect x="34" y="6" width="12" height="8" rx="2" fill="#c42d26"/><path d="M33 14h14v8c8 4 10 10 10 16v32a4 4 0 0 1-4 4H27a4 4 0 0 1-4-4V38c0-6 2-12 10-16z" fill="${fill}"/><rect x="27" y="42" width="26" height="18" rx="3" fill="#fff" opacity=".9"/><path d="M28 32v38" stroke="#fff" stroke-width="3" opacity=".4"/></svg>`,
  carton:(fill,label)=>`<svg viewBox="0 0 80 80" aria-hidden="true">${SH}<path d="M24 22l8-12h16l8 12v50H24z" fill="#fff" stroke="#d8dee8"/><path d="M24 22h32v6H24z" fill="${fill}"/><rect x="24" y="44" width="32" height="20" fill="${fill}"/><text x="40" y="58" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="10" fill="#fff">${label||''}</text></svg>`,
  eggs:()=>`<svg viewBox="0 0 80 80" aria-hidden="true">${SH}<rect x="8" y="40" width="64" height="28" rx="6" fill="#c9b79c"/>${[18,32,46,60].map(x=>`<ellipse cx="${x+1}" cy="40" rx="7" ry="9" fill="#fbf6ee" stroke="#e6dccb"/>`).join('')}<path d="M8 52h64" stroke="#a8967a" stroke-width="2"/></svg>`,
  banana:()=>`<svg viewBox="0 0 80 80" aria-hidden="true">${SH}<path d="M12 50c18 12 44 10 58-14c2-4 7-2 6 2c-8 28-46 38-66 20z" fill="#f4c430"/><path d="M16 40c18 12 42 8 54-14c2-4 7-2 6 2c-8 26-42 34-62 20z" fill="#ffd84d"/><path d="M70 26l4-8" stroke="#5a4020" stroke-width="4" stroke-linecap="round"/></svg>`,
  fruit:(fill)=>`<svg viewBox="0 0 80 80" aria-hidden="true">${SH}<circle cx="40" cy="44" r="26" fill="${fill||'#d8352b'}"/><ellipse cx="31" cy="36" rx="7" ry="5" fill="#fff" opacity=".35"/><path d="M40 20l6-8M40 20l-8-4M40 20l9 0" stroke="#2f8a3c" stroke-width="4" stroke-linecap="round"/></svg>`
};
const BY_ID = {arroz:()=>ART.bag('#f2ede3','ARROZ','#c42d26'), feijao:()=>ART.bag('#8a5a3c','FEIJÃO','#8a5a3c'), acucar:()=>ART.bag('#dfe9f7','AÇÚCAR','#2b6cb0'), cafe:()=>ART.bag('#3b2418','CAFÉ','#c42d26'), oleo:()=>ART.bottle('#f2c230'), leite:()=>ART.carton('#2b6cb0','LEITE'), ovos:ART.eggs, banana:ART.banana, tomate:()=>ART.fruit('#d8352b'), detergente:()=>ART.bottle('#3fb37f')};
const BY_CAT = {'mercearia':()=>ART.bag('#ffe3a3','',''), 'hortifruti':()=>ART.fruit('#e0453a'), 'leite e ovos':()=>ART.carton('#2b6cb0',''), 'limpeza':()=>ART.bottle('#3fb37f'), 'bebidas':()=>ART.bottle('#c42d26'), 'higiene':()=>ART.bottle('#7fb3e0'), 'padaria':()=>ART.bag('#e9c38a','',''), 'pet':()=>ART.bag('#9b7bd1','','')};
function icon(p){
  if (p.foto) return `<img src="fotos/${encodeURIComponent(p.foto)}" alt="" loading="lazy">`;
  return (BY_ID[p.id] || BY_CAT[norm(p.c)] || (()=>ART.bag('#ddd','','')))();
}

let P = [], CATS = [], BAIRROS = [], CFG = {}, WHATS = EXEMPLO;
let cart = {}, cat = 'Tudo', q = '';
try { cart = JSON.parse(localStorage.getItem('msa-cart')) || {}; } catch(e) {}
const save = () => { try { localStorage.setItem('msa-cart', JSON.stringify(cart)); } catch(e) {} };
const byId = id => P.find(p => p.id === id);
const items = () => P.filter(p => cart[p.id] > 0);
const lt = p => Math.round(p.p * cart[p.id] * 100) / 100;
const subtotal = () => Math.round(items().reduce((s,p) => s + lt(p), 0) * 100) / 100;
const step = p => p.u === 'kg' ? 0.5 : 1;
const qtxt = (p,n) => p.u === 'kg' ? n.toLocaleString('pt-BR')+' kg' : n+(n>1?' unidades':' unidade');
/* limites definidos na planilha: coluna "limite" em produtos e chave "limite_itens_carrinho" em config.
   Produto vendido por unidade conta cada unidade; produto por quilo conta como 1 item. */
const maxCart = () => { const v = Math.floor(num(CFG.limite_itens_carrinho)); return v > 0 ? v : 0; };
const peso = (p,n) => n > 0 ? (p.u === 'kg' ? 1 : n) : 0;
const count = () => items().reduce((s,p) => s + peso(p, cart[p.id]), 0);
function room(p, n){
  if (p.lim && n > p.lim) return 'produto';
  const m = maxCart(); if (!m) return '';
  return count() - peso(p, cart[p.id] || 0) + peso(p, n) > m ? 'carrinho' : '';
}
const limTxt = p => p.u === 'kg' ? p.lim.toLocaleString('pt-BR')+' kg' : p.lim+(p.lim>1?' unidades':' unidade');
const qshort = (p,n) => p.u === 'kg' ? n.toLocaleString('pt-BR')+' kg' : n+'x';

async function load(){
  const get = async f => { const r = await fetch('dados/'+f+'.csv', {cache:'no-cache'}); if (!r.ok) throw new Error(f); return csv(await r.text()); };
  const [prod, conf, bai] = await Promise.all([get('produtos'), get('config'), get('bairros')]);
  CFG = Object.fromEntries(conf.map(r => [r.chave, r.valor]));
  WHATS = String(CFG.whatsapp || EXEMPLO).replace(/\D/g,'');
  BAIRROS = bai.filter(r => r.bairro).map(r => [r.bairro, r.taxa === '' ? null : num(r.taxa)]);
  const seen = new Set();
  P = prod.map(r => {
    const p = num(r.preco), o = num(r.preco_antigo);
    return {id:norm(r.id).replace(/[^a-z0-9]+/g,'-'), n:r.nome, d:r.descricao || '', c:r.categoria || 'Outros', u:/kg/i.test(r.unidade) ? 'kg' : 'un',
      p, o: o > p ? o : 0, ok: !/^n/i.test(r.disponivel || ''), top: /^s/i.test(r.destaque || ''), lim: num(r.limite) > 0 ? num(r.limite) : 0, foto: /^[\w.-]+\.(jpe?g|png|webp|gif|avif)$/i.test(r.foto || '') && !/^\./.test(r.foto) ? r.foto : ''};
  }).filter(p => p.id && p.n && p.p > 0 && !seen.has(p.id) && seen.add(p.id));
  P.sort((a,b) => b.top - a.top);
  CATS = ['Tudo', ...(P.some(p => p.o) ? ['Ofertas'] : []), ...new Set(P.map(p => p.c))];
  for (const k in cart) { const p = byId(k); if (!p || !p.ok || !(cart[k] > 0)) delete cart[k]; else if (p.lim && cart[k] > p.lim) cart[k] = p.lim; }
  save();
}

function action(p, mini){
  if (!p.ok) return `<button class="add" disabled>Em falta</button>`;
  const n = cart[p.id] || 0, nm = esc(p.n), un = step(p) === 1 ? 'um' : 'meio quilo';
  if (!n) return `<button class="add" data-a="add" data-id="${p.id}">Adicionar</button>`;
  const full = room(p, +(n + step(p)).toFixed(1));
  const plus = full ? `<button class="max" data-a="inc" data-id="${p.id}" aria-disabled="true" aria-label="${full === 'produto' ? 'Limite deste produto atingido' : 'Carrinho no limite'}">+</button>`
    : `<button data-a="inc" data-id="${p.id}" aria-label="Pôr mais ${un} de ${nm}">+</button>`;
  return `<div class="stp"><button data-a="dec" data-id="${p.id}" aria-label="Tirar ${un} de ${nm}">−</button><output>${mini ? (p.u==='kg' ? n.toLocaleString('pt-BR')+' kg' : n+' un') : qtxt(p,n)+'<small>'+(full === 'produto' ? 'é o máximo' : 'no carrinho')+'</small>'}</output>${plus}</div>`;
}
function card(p){
  const badge = !p.ok ? '<span class="badge out">Em falta</span>' : p.o ? '<span class="badge">Oferta</span>' : '';
  return `<article class="card${p.ok?'':' off'}">${badge}<div class="pic">${icon(p)}</div><h3>${esc(p.n)}</h3><div class="d">${esc(p.d)}</div><div class="tag">${p.o?`<s>de ${brl(p.o)}</s>`:''}<b>${brl(p.p)}</b> <small>${p.u==='kg'?'o quilo':'cada'}</small></div>${p.lim && p.ok ? `<div class="lim">Máximo de ${limTxt(p)} por pedido</div>` : ''}<div class="act" id="a-${p.id}">${action(p)}</div></article>`;
}
function renderChips(){
  $('#chips').innerHTML = CATS.map(c => `<button class="chip" data-c="${esc(c)}" aria-pressed="${c===cat}">${esc(c)}</button>`).join('');
}
function renderGrid(){
  const nq = norm(q.trim());
  const list = P.filter(p => (cat === 'Tudo' || (cat === 'Ofertas' ? p.o : p.c === cat)) && (!nq || norm(p.n+' '+p.d+' '+p.c).includes(nq)));
  $('#grid').innerHTML = list.length ? list.map(card).join('') : '<p class="empty">Nenhum produto encontrado. Tente outra palavra.</p>';
}
const modo = () => document.querySelector('input[name=modo]:checked').value;
const pag = () => document.querySelector('input[name=pag]:checked').value;
function fee(){
  if (modo() !== 'entrega') return 0;
  const b = BAIRROS[+$('#bairro').value]; if (!b) return null;
  const free = num(CFG.entrega_gratis_acima);
  if (free > 0 && subtotal() >= free) return 0;
  return b[1];
}
function renderCart(){
  const its = items(), n = its.length, sub = subtotal();
  $('#count').textContent = n;
  $('#bar').classList.toggle('on', n > 0);
  $('#barTxt').innerHTML = `${n} ${n>1?'produtos':'produto'}<b>${brl(sub)}</b>`;
  $('#form').hidden = !n;
  $('#lista').innerHTML = n ? its.map(p => `<div class="row"><div class="mini">${icon(p)}</div><div><h3>${esc(p.n)}</h3><div class="ln"><span>${esc(p.d)} · ${brl(p.p)}${p.u==='kg'?' o kg':''}</span><b>${brl(lt(p))}</b></div><div class="stp">${action(p,1).replace(/^<div class="stp">|<\/div>$/g,'')}<button class="rm" data-a="rm" data-id="${p.id}">Tirar</button></div></div></div>`).join('')
    : '<div class="empty"><p style="font-size:20px;color:var(--ink)"><b>Seu carrinho está vazio.</b></p><p>Toque em <b>Adicionar</b> nos produtos para montar seu pedido.</p><button class="big red" type="button" data-a="close">Escolher produtos</button></div>';
  renderTotals();
}
function renderTotals(){
  const sub = subtotal(), f = fee(), m = maxCart();
  const free = num(CFG.entrega_gratis_acima);
  $('#tot').innerHTML = (m ? `<p class="small">Limite de ${m} itens por pedido. Seu carrinho tem ${count()}.</p>` : '') + `<div class="sum"><span>Produtos</span><b>${brl(sub)}</b></div>` +
    `<div class="sum"><span>${modo()==='entrega'?'Entrega':'Buscar na loja'}</span><b>${f===null?'a combinar':f?brl(f):'grátis'}</b></div>` +
    (modo()==='entrega' && free > 0 && sub < free ? `<p class="small">Entrega grátis em compras acima de ${brl(free)}.</p>` : '') +
    `<div class="sum tot"><span>Total</span><b>${brl(sub+(f||0))}</b></div>`;
  $('#send').href = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(message());
}
function message(){
  const f = fee(), sub = subtotal(), m = modo();
  const L = ['Olá, Santo Antônio Supermercado! Quero fazer um pedido:', ''];
  for (const p of items()) L.push(`• ${qshort(p,cart[p.id])} ${p.n}${p.d?' ('+p.d+')':''} — ${brl(lt(p))}`);
  L.push('', 'Produtos: ' + brl(sub));
  if (m === 'entrega') { const b = BAIRROS[+$('#bairro').value] || ['-']; L.push(`Entrega: ${b[0]} (${f===null?'a combinar':f?brl(f):'grátis'})`); }
  else L.push('Vou buscar na loja');
  L.push('*Total: ' + brl(sub + (f||0)) + '*', '');
  L.push('Nome: ' + ($('#nome').value.trim() || '-'));
  if (m === 'entrega') L.push('Endereço: ' + ($('#end').value.trim() || '-'));
  let pg = 'Pagamento: ' + pag(); if (pag() === 'Dinheiro' && $('#troco').value.trim()) pg += ' (troco para R$ ' + $('#troco').value.trim() + ')';
  L.push(pg);
  if ($('#obs').value.trim()) L.push('Observação: ' + $('#obs').value.trim());
  return L.join('\n');
}
function toast(t){ const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 1800); }
function change(id, a){
  const p = byId(id); if (!p || !p.ok) return;
  let n = cart[id] || 0;
  if (a === 'add' || a === 'inc') {
    const novo = a === 'add' ? (p.lim ? Math.min(1, p.lim) : 1) : +(n + step(p)).toFixed(1);
    const full = room(p, novo);
    if (full === 'produto') { toast('O máximo de ' + p.n + ' é ' + limTxt(p) + ' por pedido'); return; }
    if (full === 'carrinho') { toast('O limite é de ' + maxCart() + ' itens por pedido'); return; }
    n = novo; if (a === 'add') toast(p.n + ' foi para o carrinho');
  }
  else if (a === 'dec') n = +(n - step(p)).toFixed(1);
  else if (a === 'rm') n = 0;
  if (n > 0) cart[id] = n; else delete cart[id];
  save();
  const box = $('#a-' + id);
  if (maxCart()) for (const o of items()) { const b = o.id !== id && $('#a-' + o.id); if (b) b.innerHTML = action(o); }
  if (box) { box.innerHTML = action(p); if (!$('#cart').open) (box.querySelector(`[data-a="${a==='add'?'inc':a}"]`) || box.querySelector('button'))?.focus(); }
  renderCart();
}
function onClick(e){
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.dataset.a === 'close') { closeCart(); location.hash = 'produtos'; return; }
  if (b.dataset.a === 'retry') { start(); return; }
  change(b.dataset.id, b.dataset.a);
}
$('#grid').addEventListener('click', onClick);
$('#lista').addEventListener('click', onClick);
$('#chips').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; renderChips(); renderGrid(); });
$('#q').addEventListener('input', e => { q = e.target.value; if (q) { cat = 'Tudo'; renderChips(); } renderGrid(); });

const dlg = $('#cart');
function openCart(){ renderCart(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open',''); }
function closeCart(){ if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
$('#openCart').addEventListener('click', openCart);
$('#bar').addEventListener('click', openCart);
$('#closeCart').addEventListener('click', closeCart);
dlg.addEventListener('click', e => { if (e.target === dlg) closeCart(); });

const FIELDS = ['nome','end','bairro','obs','troco'];
function syncForm(){
  $('#entregaBox').hidden = modo() !== 'entrega';
  $('#trocoBox').hidden = pag() !== 'Dinheiro';
  $('#err').hidden = true;
  const c = {modo:modo(), pag:pag()}; for (const k of FIELDS) c[k] = $('#'+k).value;
  try { localStorage.setItem('msa-cliente', JSON.stringify(c)); } catch(e) {}
  renderTotals();
}
$('#form').addEventListener('input', syncForm);
$('#form').addEventListener('change', syncForm);
$('#form').addEventListener('submit', e => e.preventDefault());
function check(){
  const miss = [];
  if (!$('#nome').value.trim()) miss.push(['nome','seu nome']);
  if (modo() === 'entrega' && !$('#end').value.trim()) miss.push(['end','o endereço']);
  if (miss.length) { $('#err').textContent = 'Falta preencher ' + miss.map(m => m[1]).join(' e ') + '.'; $('#err').hidden = false; $('#'+miss[0][0]).focus(); return false; }
  const min = num(CFG.pedido_minimo_entrega);
  const mx = maxCart(), c = count();
  if (mx && c > mx) { $('#err').textContent = 'O limite é de ' + mx + ' itens por pedido. Tire ' + (c - mx) + (c - mx > 1 ? ' itens' : ' item') + ' do carrinho.'; $('#err').hidden = false; return false; }
  if (modo() === 'entrega' && min > 0 && subtotal() < min) { $('#err').textContent = 'Para entrega, o pedido mínimo é ' + brl(min) + '. Você também pode buscar na loja.'; $('#err').hidden = false; return false; }
  return true;
}
$('#send').addEventListener('click', e => { if (!items().length || !check()) { e.preventDefault(); return; } renderTotals(); });
$('#copy').addEventListener('click', async () => {
  if (!check()) return;
  try { await navigator.clipboard.writeText(message()); $('#copy').textContent = 'Pedido copiado! Cole no WhatsApp do mercado.'; }
  catch(e) { $('#copy').textContent = 'Não deu para copiar. Use o botão verde acima.'; }
  setTimeout(() => $('#copy').textContent = 'Copiar o pedido', 3500);
});

function fillInfo(){
  const exemplo = WHATS === EXEMPLO;
  $('#wtxt').innerHTML = `<a style="color:#fff;font-weight:800;font-size:22px" href="https://wa.me/${WHATS}" target="_blank" rel="noopener">${esc(CFG.whatsapp_exibir || WHATS)}</a>` + (exemplo ? '<br>Número de exemplo (versão de teste)' : '');
  $('#horario').innerHTML = String(CFG.horario || '').split('|').map(s => esc(s.trim())).join('<br>');
  const nomes = BAIRROS.filter(b => b[1] !== null).map(b => b[0]);
  $('#entregaTxt').textContent = nomes.length ? nomes.join(', ').replace(/, ([^,]*)$/, ' e $1') + '. Outros bairros, combine pelo WhatsApp.' : 'Combine pelo WhatsApp.';
  if (CFG.mapa || CFG.endereco) { $('#mapaBox').hidden = false; $('#endLoja').textContent = CFG.endereco || ''; const m = $('#mapa'); if (/^https:\/\//.test(CFG.mapa || '')) m.href = CFG.mapa; else m.hidden = true; }
  $('#aviso').textContent = (CFG.atualizado_em ? 'Preços atualizados em ' + CFG.atualizado_em + '. ' : '') + (CFG.aviso || '');
  $('#bairro').innerHTML = BAIRROS.map((b,i) => `<option value="${i}">${esc(b[0])}${b[1]!==null?' — entrega '+(b[1]?brl(b[1]):'grátis'):''}</option>`).join('');
  try { const c = JSON.parse(localStorage.getItem('msa-cliente')) || {};
    for (const k of FIELDS) if (c[k] != null && (k !== 'bairro' || BAIRROS[c[k]])) $('#'+k).value = c[k];
    if (c.modo) document.querySelector(`input[name=modo][value="${c.modo}"]`)?.click();
    if (c.pag) document.querySelector(`input[name=pag][value="${c.pag}"]`)?.click(); } catch(e) {}
}
async function start(){
  $('#grid').innerHTML = '<p class="empty">Carregando os produtos…</p>';
  try { await load(); }
  catch(e) { $('#grid').innerHTML = '<div class="empty"><p>Não foi possível carregar os produtos agora.</p><button class="big red" type="button" data-a="retry">Tentar de novo</button></div>'; return; }
  fillInfo(); renderChips(); renderGrid(); syncForm(); renderCart();
}
start();
}
