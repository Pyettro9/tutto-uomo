/* Site dos clientes: vitrine, sacola e pedido de reserva. Só lê os dados da loja, nunca grava neles. */
let V={bag:[],fav:[],ped:{}};
const salvaV=()=>grava('visita',V).catch(()=>{});

/* ---------- loja ---------- */
let q='',ord='rel',tam='';
const topo=at=>`${L.cfg.faixa?`<div class="faixa">${esc(L.cfg.faixa)}</div>`:''}<header class="topo"><div class="w lin"><button class="logo" data-a="ir" data-h="inicio">${marca()}</button><nav class="nav" aria-label="Categorias"><button data-a="ir" data-h="todas" ${at=='todas'?'aria-current="page"':''}>Todas as roupas</button><button data-a="ir" data-h="ternos" ${at=='ternos'?'aria-current="page"':''}>Alugar terno</button>${cats().map(c=>`<button data-a="ir" data-h="cat-${slug(c)}" ${at==c?'aria-current="page"':''}>${esc(c)}</button>`).join('')}</nav><form class="bus" id="fbusca" role="search"><input id="busca" type="search" placeholder="Buscar" aria-label="Buscar roupa" value="${esc(q)}">${ic('busca')}</form><div class="ics"><button data-a="ir" data-h="favoritos">${ic('cor')}<span class="so">Favoritos</span></button><button data-a="sacola">${ic('bag')}<span class="so">Sacola</span><b id="nb" hidden></b></button></div></div></header>`;
const card=x=>{const n=qtd(x),f=V.fav.includes(x.id);return `<article class="card"><button class="ft" style="--k:${esc(x.k)}" data-a="ir" data-h="peca-${esc(x.id)}" aria-label="Ver ${esc(x.n)}">${foto(x)}</button>${x.al||!n?'':`<div class="cto"><button class="poe" data-a="poe" data-id="${esc(x.id)}" aria-label="Colocar ${esc(x.n)} na sacola" title="Colocar na sacola">${ic('bag')}</button></div>`}<div class="sel">${off(x)?`<span class="of">-${off(x)}%</span>`:''}${n==0?'<span>Esgotado</span>':!x.al&&n<=3?'<span>Últimas peças</span>':''}</div>${x.al?'':`<button class="fav" data-a="fav" data-id="${esc(x.id)}" aria-pressed="${f}" aria-label="Favoritar ${esc(x.n)}">${ic('cor')}</button>`}<h3>${esc(x.n)}</h3><div class="pr">${x.promo?`<s>${brl(x.v)}</s>`:''}<b>${brl(preco(x))}</b>${x.al?'<span class="note">o aluguel</span>':''}</div><div class="tam">${tams(x).filter(t=>x.est[t]>0).join(' · ')||'Sem tamanhos no momento'}</div>${temCor(x)?`<div class="bols">${x.cores.slice(0,6).map(k=>bola(k.k)).join('')}<span>${plur(x.cores.length,'cor','cores')}</span></div>`:''}</article>`};
/* fileira que passa para o lado, com título simples; Ver todos abre a página com tudo */
const fila=(t,l,h)=>l.length?`<section class="gp"><div class="w tit"><h2>${esc(t)}</h2><button class="lk" data-a="ir" data-h="${h}">${l[0].al?'Ver todos':'Ver todas'}</button><div class="st" hidden><button data-a="lado" data-d="-1" aria-label="Voltar">${ic('e')}</button><button data-a="lado" data-d="1" aria-label="Avançar">${ic('d')}</button></div></div><div class="w lado">${l.map(card).join('')}</div></section>`:'';
const rodape=()=>`<footer><div class="w cols"><div><h3>${esc(L.cfg.nome)}</h3><p>${esc(L.cfg.end||'Manhuaçu, Minas Gerais')}</p>${L.cfg.insta?`<p>Instagram: @${esc(L.cfg.insta.replace(/^@/,''))}</p>`:''}</div>${L.cfg.hora||L.cfg.fone?`<div><h3>Atendimento</h3><p>${esc(L.cfg.hora)}</p>${L.cfg.fone?`<p>WhatsApp: ${esc(L.cfg.fone)}</p>`:''}</div>`:''}</div></footer>`;
/* cartazes: prefere foto com cenário, que preenche melhor o quadro */
const nota=x=>/fotos\/(camisa-preta|jaqueta-bege|calca-social|mocassim-caramelo)\./.test(x.fotos[0])?2:1;
const cartazes=v=>{const l=cats().map(c=>{const p=v.filter(x=>x.cat==c&&x.fotos[0]).sort((a,b)=>nota(b)-nota(a));return {c,x:p[0],n:p[0]?nota(p[0]):-1}}).filter(o=>o.x).sort((a,b)=>b.n-a.n).slice(0,3);
 return l.length<3?'':`<section class="w car">${l.map(o=>`<button data-a="ir" data-h="cat-${slug(o.c)}"><img src="${esc(o.x.fotos[0])}" alt=""><span><strong>${esc(o.c)}</strong>A partir de ${brl(Math.min(...v.filter(y=>y.cat==o.c).map(preco))).replace(' ','\u00a0')}<i>Ver peças</i></span></button>`).join('')}</section>`};
/* acessórios fecham a página, na fileira "Mais peças" */
const porCat=v=>{const a=c=>slug(c)=='acessorios',o=cats();return [...o.filter(c=>!a(c)),...o.filter(a)].map(c=>fila(a(c)?'Mais peças':c,v.filter(x=>x.cat==c),'cat-'+slug(c))).join('')};
const filtros=ts=>`<div class="fil"><label>Tamanho<select id="f-tam"><option value="">Todos</option>${ts.map(z=>`<option ${z==tam?'selected':''}>${z}</option>`).join('')}</select></label><label>Ordenar<select id="f-ord">${[['rel','Mais recentes'],['men','Menor preço'],['mai','Maior preço']].map(([k,n])=>`<option value="${k}" ${k==ord?'selected':''}>${n}</option>`).join('')}</select></label></div>`;
const tamsDe=l=>{const ts=TAMS.filter(z=>l.some(x=>x.est[z]>0));if(!ts.includes(tam))tam='';return ts};
const filtra=l=>{const m=l.filter(x=>!tam||x.est[tam]>0);return ord=='rel'?m:[...m].sort((a,b)=>(preco(a)-preco(b))*(ord=='men'?1:-1))};
function inicio(at=''){
 const v=vis(),tudo=[...visT(),...v];
 app.innerHTML=topo(at)+`<main><div class="ban" id="ban" tabindex="0" aria-label="Destaques">${L.cfg.ban.map((b,i)=>`<div class="sl">${b.f?`<img src="${esc(b.f)}" alt="">`:''}<div><h${i+1}>${esc(b.t)}</h${i+1}><p>${esc(b.s)}</p><button data-a="ir" data-h="${i?'todas':'ternos'}">${i?'Ver roupas':'Ver ternos para alugar'}</button></div></div>`).join('')}</div><div class="setas"><div><button data-a="ban" data-d="-1" aria-label="Banner anterior">${ic('e')}</button><button data-a="ban" data-d="1" aria-label="Próximo banner">${ic('d')}</button></div></div>
 <div class="w van"><div>${ic('ok')}<span><b>Locação e venda de ternos</b>Veja se o modelo está livre na sua data</span></div><div>${ic('bag')}<span><b>Condicional</b>Leve, prove em casa e devolva o que não ficou</span></div><div>${ic('fone')}<span><b>Pedido no WhatsApp</b>Você fala direto com a loja</span></div></div>
 ${tudo.length?`<div class="w cir">${cats().map(c=>`<button data-a="ir" data-h="cat-${slug(c)}">${ft(v.find(x=>x.cat==c))}${esc(c)}</button>`).join('')}</div>`+fila('Ternos para alugar',visT(),'ternos')+fila('Novidades',v.filter(x=>x.novo),'novidades')+cartazes(v)+fila('Ofertas',v.filter(x=>x.promo),'ofertas')+porCat(v):`<section class="w"><div class="vazio"><h2>A vitrine está vazia</h2><p>As peças chegam em breve.</p></div></section>`}
 <section class="w"><h2>Dúvidas frequentes</h2><details><summary>Como alugo um terno?</summary><p>Abra o modelo, informe a data do evento e veja os tamanhos livres. O pedido de reserva abre pronto no WhatsApp, e a loja confirma.</p></details><details><summary>Posso levar roupa em condicional?</summary><p>Fale com a loja pelo WhatsApp. O vendedor faz seu cadastro e combina o prazo para devolver.</p></details><details><summary>Como faço para comprar?</summary><p>Escolha a peça e o tamanho, coloque na sacola e preencha seus dados. O pedido abre pronto no WhatsApp da loja, é só enviar.</p></details><details><summary>Quando eu pago?</summary><p>Depois que a loja confirmar o pedido pelo WhatsApp. O site não cobra nada.</p></details><details><summary>Vocês entregam?</summary><p>Marque "Entrega" ao fechar o pedido. A loja confirma o valor e o prazo para o seu endereço.</p></details></section></main>`+rodape();
 setas();
}
/* setas: só aparecem quando há peça escondida, e apagam na ponta */
const setas=()=>document.querySelectorAll('.lado').forEach(e=>{const s=e.previousElementSibling.querySelector('.st'),f=e.scrollWidth-e.clientWidth;s.hidden=f<8;s.firstChild.disabled=e.scrollLeft<8;s.lastChild.disabled=e.scrollLeft>f-8});
addEventListener('resize',setas);document.addEventListener('scroll',e=>{if(e.target.classList?.contains('lado'))setas()},true);
function lista(t,l,at){
 const ts=tamsDe(l);
 app.innerHTML=topo(at)+`<main><section class="w"><h1 style="margin-bottom:18px">${esc(t)}</h1>${l.length?filtros(ts):''}<div class="grid" id="gr"></div></section></main>`+rodape();
 const m=filtra(l);
 if(m.length)$('#gr').innerHTML=m.map(card).join('');else $('#gr').outerHTML='<div class="vazio"><p>Nenhuma peça por aqui.</p><button class="go" data-a="ir" data-h="todas">Ver todas as peças</button></div>';
}
let qt=1;
function peca(x){
 const rel=vis().filter(y=>y.cat==x.cat&&y.id!=x.id).slice(0,4);
 app.innerHTML=topo(x.cat)+`<main><section class="w det"><div id="dg"></div><form class="inf" id="fcomp" data-id="${esc(x.id)}"><h1>${esc(x.n)}</h1><div class="pr">${x.promo?`<s>${brl(x.v)}</s>`:''}<b>${brl(preco(x))}</b></div>${x.leg?`<p class="leg">${esc(x.leg)}</p>`:''}${temCor(x)?`<fieldset><legend>Cor: <span id="cn"></span></legend><div class="op cops">${x.cores.map(k=>`<label><input type="radio" name="c" value="${esc(k.id)}" ${k==capa(x)?'checked':''}><span>${bola(k.k)}${esc(k.n)}</span></label>`).join('')}</div></fieldset>`:''}<div class="inf" id="do"></div></form></section>${rel.length?`<section class="w"><h2 style="margin-bottom:16px">Veja também</h2><div class="grid">${rel.map(card).join('')}</div></section>`:''}</main>`+rodape();
 pcor(x)}
/* só as fotos, os tamanhos e o estoque da cor escolhida */
function pcor(x){qt=1;const a=new FormData($('#fcomp')),k=corDe(x,a.get('c')),e=estC(x,k?.id),fs=k?k.fotos:x.fotos,ts=TAMS.filter(t=>e[t]!=null),p1=e[a.get('t')]>0?a.get('t'):ts.find(t=>e[t]>0),y={n:k?`${x.n}, ${k.n}`:x.n,fotos:fs,k:x.k};
 if(k)$('#cn').textContent=k.n;
 $('#dg').innerHTML=`<div class="gal" tabindex="0" aria-label="Fotos${k?` na cor ${esc(k.n)}`:''}">${(fs.length?fs:[0]).map((_,j)=>ft(y,j)).join('')}</div>${fs.length>1?`<p class="note" style="margin-top:8px">${fs.length} fotos, arraste para o lado.</p>`:''}`;
 $('#do').innerHTML=`<fieldset><legend>Tamanho</legend><div class="op">${ts.map(t=>`<label><input type="radio" name="t" value="${t}" ${t==p1?'checked':''} ${e[t]>0?'':'disabled'}><span>${t}</span></label>`).join('')}</div></fieldset>${p1?`<div class="qt"><button type="button" data-a="qm" aria-label="Diminuir">−</button><b id="q">1</b><button type="button" data-a="qp" aria-label="Aumentar">+</button></div><button class="go">Colocar na sacola</button>`:`<p><b>${k&&qtd(x)?'Esgotada nesta cor.':'Peça esgotada.'}</b> ${k&&qtd(x)?'Veja as outras cores ou pergunte':'Pergunte'} à loja quando chega mais.</p>`}<a class="btn" target="_blank" rel="noopener" href="${esc(zap(`Olá! Tenho uma dúvida sobre a peça ${y.n}.`))}">Tirar dúvida no WhatsApp</a>`}

/* ---------- sacola ---------- */
const bag=()=>V.bag.filter(b=>{const x=acha(b.id);return x?.on&&(temCor(x)?corDe(x,b.c):!b.c)&&estC(x,b.c)[b.t]>0}).map(b=>{const x=acha(b.id);return {...b,x,cn:corDe(x,b.c)?.n,e:estC(x,b.c)}});
const guarda=(i,q)=>{const m=estC(acha(i.id),i.c)[i.t],h=V.bag.find(b=>igual(b,i));if(h)h.q=Math.min(m,h.q+q);else V.bag.push({...i,q:Math.min(m,q)});salvaV();conta()};
const total=()=>bag().reduce((s,b)=>s+preco(b.x)*b.q,0);
const conta=()=>{const e=$('#nb');if(e){const n=bag().reduce((s,b)=>s+b.q,0);e.textContent=n;e.hidden=!n}};
const linha=(b,d)=>{const k=V.bag.find(y=>igual(y,b));k.q+=d;if(k.q<1)V.bag=V.bag.filter(y=>y!=k)};
function sacola(){const l=bag();janela(hd('Sua sacola')+(l.length?l.map((b,i)=>`<div class="it">${ftC(b.x,b.c)}<div><b>${esc(b.x.n)}</b>${b.cn?`<label class="ttr">Cor<select data-bc="${i}">${b.x.cores.filter(k=>Object.values(k.est).some(n=>n>0)).map(k=>`<option value="${esc(k.id)}" ${k.id==b.c?'selected':''}>${esc(k.n)}</option>`).join('')}</select></label>`:''}${(ts=>ts.length>1?`<label class="ttr">Tamanho<select data-bt="${i}">${ts.map(z=>`<option ${z==b.t?'selected':''}>${z}</option>`).join('')}</select></label>`:`<small>Tamanho ${b.t}</small>`)(TAMS.filter(z=>b.e[z]>0))}${brl(preco(b.x)*b.q)}</div><div class="qt"><button data-a="menos" data-i="${i}" aria-label="Diminuir">−</button><b>${b.q}</b><button data-a="mais" data-i="${i}" aria-label="Aumentar">+</button></div></div>`).join('')+`<div class="tot"><span>Total</span><span>${brl(total())}</span></div><button class="go" data-a="dados">Fechar pedido</button>`:'<p>A sacola está vazia. Escolha uma peça e toque na sacola verde da foto.</p>'))}
function dados(){const d=V.ped,r=(n,v,k)=>`<label><input type="radio" name="${n}" id="d-${k}" value="${v}" ${(d[n]||(n=='modo'?'Retirada na loja':'Pix'))==v?'checked':''}><span>${v}</span></label>`;
 janela(hd('Fechar pedido')+`<form id="fped" class="fm"><label>Seu nome<input id="d-nome" name="nome" required maxlength="60" value="${esc(d.nome)}"></label><fieldset><legend>Como quer receber</legend><div class="op">${r('modo','Retirada na loja','ret')+r('modo','Entrega','ent')}</div></fieldset><label id="lend">Endereço de entrega<input id="d-end" name="end" maxlength="140" placeholder="Rua, número e bairro" value="${esc(d.end)}"></label><fieldset><legend>Pagamento</legend><div class="op">${r('pag','Pix','pix')+r('pag','Cartão','car')+r('pag','Dinheiro','din')}</div></fieldset><label>Observação (opcional)<textarea id="d-obs" name="obs" rows="2" maxlength="200">${esc(d.obs)}</textarea></label><button class="go">Revisar pedido</button></form>`);ender()}
const ender=()=>{const e=$('#d-ent').checked;$('#lend').hidden=!e;$('#d-end').required=e},lePed=()=>{V.ped=Object.fromEntries(new FormData($('#fped')));salvaV()};
const texto=()=>{const d=V.ped;return `Olá, ${L.cfg.nome}! Quero fazer um pedido.\n\n`+bag().map(b=>`${b.q}x ${b.x.n} (${det(b)}): ${brl(preco(b.x)*b.q)}`).join('\n')+`\n\nTotal: ${brl(total())}\nNome: ${d.nome}\n${d.modo=='Entrega'?`Entrega: ${d.end}\nTaxa de entrega a combinar`:d.modo}\nPagamento: ${d.pag}`+(d.obs?.trim()?`\nObservação: ${d.obs.trim()}`:'')};
function pronto(){janela(hd('Pedido pronto')+`<p>É esta mensagem que a loja recebe:</p><div class="msg"><div>${esc(texto())}</div></div><a class="btn wa" target="_blank" rel="noopener" href="${zap(texto())}">Enviar pelo WhatsApp</a>${fone()?'':'<p class="note">A loja ainda não informou o número. Escolha o contato dela ao abrir o WhatsApp.</p>'}<div class="op"><button data-a="dados">Corrigir dados</button><button data-a="esvaziar">Esvaziar sacola</button></div>`)}

/* ---------- vitrine: página do terno ---------- */
function pgTerno(x){const ts=tams(x).filter(t=>x.est[t]>0);
 app.innerHTML=topo('ternos')+`<main><section class="w det"><div class="gal" tabindex="0" aria-label="Fotos">${(x.fotos.length?x.fotos:[0]).map((_,j)=>ft(x,j)).join('')}</div><form class="inf" id="falu" data-id="${esc(x.id)}"><h1>${esc(x.n)}</h1><div class="pr"><b>${brl(x.v)}</b><span class="note">o aluguel</span></div>${x.leg?`<p class="leg">${esc(x.leg)}</p>`:''}${ts.length?`<label>Data do evento<input id="al-ev" type="date" min="${hoje()}"></label><fieldset><legend>Tamanho do paletó</legend><div class="op">${ts.map(t=>`<label><input type="radio" name="t" value="${t}"><span>${t}</span></label>`).join('')}</div></fieldset><p id="al-st" role="status"></p><a class="btn go" id="al-go" target="_blank" rel="noopener">Pedir reserva no WhatsApp</a><p class="note">A reserva vale depois que a loja confirmar.</p>`:'<p><b>Sem tamanhos no momento.</b></p>'}</form></section></main>`+rodape();if(ts.length)dispo()}
function dispo(){const f=$('#falu'),x=acha(f.dataset.id),ev=$('#al-ev').value,r=ev&&soma(ev,-N('antes')),d=ev&&soma(ev,N('depois'));let n=0;
 f.querySelectorAll('[name=t]').forEach(e=>{const ok=!ev||livres(x,e.value,r<hoje()?hoje():r,d)>0;e.disabled=!ok;if(!ok)e.checked=false;n+=ok});
 const t=new FormData(f).get('t');$('#al-st').textContent=!ev?'Informe a data para ver os tamanhos livres.':!n?`Este terno está ocupado em ${diaS(ev)}. Veja outro modelo.`:t?`Tamanho ${t} livre para ${diaS(ev)}.`:'Escolha um dos tamanhos livres.';
 $('#al-go').href=zap(`Olá! Quero alugar o ${x.n}${t?`, tamanho ${t}`:''}${ev?`, para ${diaS(ev)}`:''}. Está disponível?`)}

/* ---------- ações ---------- */
Object.assign(A,{
 lado:t=>{const e=t.closest('.gp').querySelector('.lado'),c=e.firstElementChild.offsetWidth+8;e.scrollBy({left:t.dataset.d*c*Math.max(1,Math.floor(e.clientWidth/c)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
 sacola,dados,
 ban:t=>{const b=$('#ban');let i=Math.round(b.scrollLeft/b.clientWidth)+ +t.dataset.d;i=(i+L.cfg.ban.length)%L.cfg.ban.length;b.scrollTo({left:i*b.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
 fav:t=>{const i=t.dataset.id,h=V.fav.includes(i);V.fav=h?V.fav.filter(y=>y!=i):[...V.fav,i];salvaV();document.querySelectorAll('.fav').forEach(e=>{if(e.dataset.id==i)e.setAttribute('aria-pressed',!h)})},
 poe:t=>{const x=acha(t.dataset.id),k=temCor(x)?(x.cores.find(y=>tam&&y.est[tam]>0)||capa(x)):null,e=estC(x,k?.id),ts=TAMS.filter(z=>e[z]>0),z=ts.includes(tam)?tam:ts[0],i={id:x.id,t:z,...(k?{c:k.id}:{})},d=det({cn:k?.n,t:z}),h=V.bag.find(b=>igual(b,i));if(h&&h.q>=e[z])return toast(`Só há ${e[z]} em ${d}.`,'Ver sacola',sacola);
  guarda(i,1);toast(ts.length>1||k?`Na sacola: ${k?d:'tamanho '+d}. Dá para trocar lá.`:'Colocado na sacola.','Ver sacola',sacola)},
 qm:()=>{$('#q').textContent=qt=Math.max(1,qt-1)},qp:()=>{const f=$('#fcomp'),d=new FormData(f),m=estC(acha(f.dataset.id),d.get('c'))[d.get('t')];if(qt>=m)toast(`Só há ${m} nesse tamanho.`);$('#q').textContent=qt=Math.min(m,qt+1)},
 mais:t=>{const b=bag()[t.dataset.i];if(b.q>=b.e[b.t])return toast(`Só há ${b.e[b.t]} em ${det(b)}.`);linha(b,1);salvaV();conta();sacola()},
 menos:t=>{linha(bag()[t.dataset.i],-1);salvaV();conta();sacola()},
 esvaziar:()=>{V.bag=[];salvaV();conta();fecha()},
});
Object.assign(F,{
 fbusca:()=>{q=$('#busca').value.trim();location.hash=='#busca'?rota():ir('busca')},
 fcomp:f=>{const d=new FormData(f),c=d.get('c');if(!d.get('t'))return;guarda({id:f.dataset.id,t:d.get('t'),...(c?{c}:{})},qt);sacola()},
 fped:()=>{lePed();pronto()}
});
document.addEventListener('keydown',e=>{if(e.target.id=='ban'&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();A.ban({dataset:{d:e.key=='ArrowLeft'?-1:1}})}});
document.addEventListener('input',e=>{const t=e.target;if(t.closest('#fped')){lePed();ender()}if(t.id=='al-ev')dispo()});
document.addEventListener('change',e=>{const t=e.target;if(t.closest('#falu')&&t.name=='t')dispo();
 if(t.id=='f-tam'){tam=t.value;rota(1)}if(t.id=='f-ord'){ord=t.value;rota(1)}
 if(t.dataset.bt||t.dataset.bc){const b=bag()[t.dataset.bt??t.dataset.bc],k=V.bag.find(y=>igual(y,b)),n={id:b.id,t:b.t,...(b.c?{c:b.c}:{})};if(t.dataset.bc){n.c=t.value;const e=estC(b.x,n.c);if(!(e[n.t]>0))n.t=TAMS.find(z=>e[z]>0)}else n.t=t.value;
  const o=V.bag.find(y=>y!=k&&igual(y,n)),m=estC(b.x,n.c)[n.t],q=k.q+(o?o.q:0),tr=t.dataset.bc&&n.t!=b.t;if(o)V.bag=V.bag.filter(y=>y!=o);Object.assign(k,n,{q:Math.min(m,q)});salvaV();conta();sacola();const d=det({cn:corDe(b.x,n.c)?.n,t:n.t});if(q>m)toast(`Só há ${m} em ${d}.`);else if(tr)toast(`Nessa cor não há ${b.t}. Ficou ${d}.`);return}
 if(t.name=='c'&&t.closest('#fcomp'))return pcor(acha($('#fcomp').dataset.id));
 if(t.name=='t'&&t.closest('#fcomp')){qt=1;$('#q').textContent=1}});
function rota(fica){
 const h=location.hash.slice(1),v=vis();if(dlg.open)fecha();tema();if(h!='busca')q='';if(!fica){tam='';ord='rel'}
 const c=h.startsWith('cat-')&&cats().find(k=>'cat-'+slug(k)==h),x=h.startsWith('peca-')&&acha(h.slice(5));
 if(x&&x.on)x.al?pgTerno(x):peca(x);else if(h=='ternos')lista('Ternos para alugar',visT(),'ternos');else if(c)lista(c,v.filter(y=>y.cat==c),c);
 else if(h=='novidades')lista('Novidades',v.filter(y=>y.novo),'');else if(h=='ofertas')lista('Ofertas',v.filter(y=>y.promo),'');
 else if(h=='favoritos')lista('Favoritos',v.filter(y=>V.fav.includes(y.id)),'');else if(h=='busca')lista(q?`Resultado para "${q}"`:'Todas as peças',[...visT(),...v].filter(y=>nz(y.n+' '+y.cat+' '+y.leg+' '+(y.cores||[]).map(k=>k.n).join(' ')).includes(nz(q))),'');else inicio(h=='todas'?h:'');
 conta();if(fica!==1){scrollTo(0,0);if(h=='todas')$('.gp')?.scrollIntoView()}}
addEventListener('hashchange',()=>rota());rota();
/* do que está guardado, o site fica só com o catálogo e com as datas ocupadas dos ternos, sem nome de cliente */
const carrega=async()=>{const a=await ler('loja');if(a)L={...VAZIO(),cfg:{...CFG(),...a.cfg},itens:a.itens,ternos:a.ternos,rev:a.rev,alugs:a.alugs.map(({id,st,ret,retR,dev,devR,itens})=>({id,st,ret,retR,dev,devR,itens:itens.map(({id,t})=>({id,t}))}))};return a};
(async()=>{try{const b=await ler('visita');if(b)V={...V,...b};if(await carrega()||b)rota()}catch{}})();
