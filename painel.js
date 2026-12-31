/* Painel da loja: clientes, condicionais, aluguéis, catálogo e ajustes. Este arquivo não é aberto pelo site. */
let firme=0;
const salva=()=>(L.rev=Date.now(),grava('loja',L)).then(()=>{canal?.postMessage(1);if(!firme){firme=1;navigator.storage?.persist?.().catch(()=>{})}}).catch(()=>{toast('Não foi possível guardar neste aparelho. A mudança vale só até fechar a página.')});

/* clientes e movimentos de exemplo */
const demoGestao=L=>{const h=hoje();
 const cl=(id,nome,f,pal,cal,cam,sap,obs='')=>({id,nome,fone:'(33) 90000-000'+f,cpf:'',end:'',med:{pal,cal,cam,sap},obs,criado:h});
 L.clientes=[cl('c1','André Exemplo',1,'50','42','G','41','Prefere camisa mais solta.'),cl('c2','Bruno Exemplo',2,'48','40','M','40'),cl('c3','Carlos Exemplo',3,'52','44','GG','43','Barra da calça 2 cm mais curta.'),cl('c4','Daniel Exemplo',4,'50','42','G','42')];
 const u=(i,t,st='fora')=>({id:'pv'+i,n:L.itens[i].n,t,v:L.itens[i].promo||L.itens[i].v,st});
 L.conds=[{id:'k1',cli:'c1',saida:soma(h,-4),prazo:soma(h,-1),obs:'',itens:[u(4,'G'),u(2,'G'),u(9,'42')]},{id:'k2',cli:'c2',saida:soma(h,-1),prazo:soma(h,2),obs:'',itens:[u(1,'M'),u(6,'M')]}];
 const s=(i,t,quem='')=>({id:'tv'+i,n:L.ternos[i].n,t,v:L.ternos[i].v,quem});
 L.alugs=[{id:'a1',cli:'c3',ev:soma(h,2),ret:h,dev:soma(h,3),itens:[s(1,'52')],comp:['Camisa','Gravata'],aj:'Barra da calça 2 cm mais curta.',valor:240,pago:false,obs:'',st:'reservado'},
 {id:'a2',cli:'c4',ev:soma(h,-1),ret:soma(h,-3),retR:soma(h,-3),dev:h,itens:[s(4,'50')],comp:['Camisa','Sapato'],aj:'',valor:320,pago:true,obs:'',st:'retirado'},
 {id:'a3',cli:'c2',ev:soma(h,9),ret:soma(h,7),dev:soma(h,10),itens:[s(0,'48','Bruno'),s(0,'50','Irmão do Bruno')],comp:['Gravata'],aj:'',valor:440,pago:false,obs:'Casamento, dois padrinhos.',st:'reservado'}];
 return L};
const EXEMPLO=()=>demoGestao(CATALOGO());
/* quem abriu a primeira versão recebe as fotos, cores e logo novas; o que a pessoa cadastrou fica */
const migra1=a=>{if(a.ver>=4)return a;if(a.ver>=2){if(a.ver==2&&a.itens.some(x=>/^pv\d+$/.test(x.id)))a.itens.push(...EXEMPLO().itens.filter(x=>+x.id.slice(2)>16&&!a.itens.some(y=>y.id==x.id)));demoCores(a);a.ver=4;return a}const n=EXEMPLO(),v=/^(pc|tr)\d+$/,ex=a.conds.some(k=>/^k[12]$/.test(k.id))&&['c1','c2','c3','c4'].every(i=>a.clientes.some(c=>c.id==i));
 a.conds=a.conds.filter(k=>!/^k[12]$/.test(k.id));a.alugs=a.alugs.filter(k=>!/^a[123]$/.test(k.id));
 const uso=new Set([...a.conds,...a.alugs].flatMap(r=>r.itens.map(i=>i.id))),fica=x=>!v.test(x.id)||uso.has(x.id)||x.fotos.some(f=>/^data:image\/(jpe?g|png)/.test(f));
 for(const k of ['itens','ternos']){const tinha=a[k].some(x=>v.test(x.id));a[k]=[...a[k].filter(fica),...(tinha?n[k]:[])]}
 if(ex&&a.itens.some(x=>x.id=='pv0')&&a.ternos.some(x=>x.id=='tv0')){a.conds.unshift(...n.conds);a.alugs.unshift(...n.alugs)}
 if(a.cfg.cor=='#c8996a')a.cfg.cor=n.cfg.cor;a.cfg.logo||=LOGO;a.cfg.ban.forEach((b,i)=>{if(!b.f||/^data:image\/svg|banner-cabides/.test(b.f))Object.assign(b,n.cfg.ban[i])});a.ver=4;return a};
/* antes o pagamento era um valor; agora é sim ou não. Quem tinha pago só uma parte fica como "não", com o valor na observação */
const migra=a=>{a=migra1(a);for(const r of a.alugs)if(typeof r.pago!='boolean'){const p=+r.pago||0;if(p>0&&p<r.valor)r.obs=[r.obs,`Já deu ${brl(p)}.`].filter(Boolean).join(' ');r.pago=p>0&&p>=r.valor}return a};

/* ---------- gestão: regras ---------- */
const simNao=(nome,v,x='')=>`<fieldset><legend>O cliente já pagou?</legend><div class="op">${[['s','Sim',v],['n','Não',!v]].map(([k,t,c])=>`<label><input type="radio" name="${nome}" value="${k}" ${x} ${c?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
const cliente=i=>L.clientes.find(c=>c.id==i),cond=i=>L.conds.find(c=>c.id==i),alug=i=>L.alugs.find(a=>a.id==i);
const nomeC=i=>cliente(i)?.nome||'Cliente removido',pri=n=>n.trim().split(/\s+/)[0];
const zapC=(c,t)=>`https://wa.me/${foneBr(c?.fone||'')}?text=${encodeURIComponent(t)}`;
const fora=k=>k.itens.filter(i=>i.st=='fora'),aberta=k=>fora(k).length>0;
const ativo=a=>a.st=='reservado'||a.st=='retirado',falta=a=>a.pago?0:a.valor;
/* toda mudança de estado passa por aqui e pode ser desfeita */
const muda=(f,m)=>{const a=structuredClone(L);f();salva();rota(1);toast(m,'Desfazer',()=>{L=a;salva();rota(1)})};

/* ---------- gestão: peças de tela ---------- */
const mini=l=>`<div class="minis">${l.slice(0,4).map(i=>{const x=acha(i.id);return x?ftC(x,i.c):'<div class="ft"></div>'}).join('')}${l.length>4?`<b>+${l.length-4}</b>`:''}</div>`;
const ftI=i=>{const x=acha(i.id);return x?ftC(x,i.c):'<div class="ft"><span class="note">Sem foto</span></div>'};
const chip=(t,c='')=>`<span class="chip ${c}">${esc(t)}</span>`;
const prazoTx=d=>{const n=dif(hoje(),d);return n==0?'hoje':n==1?'amanhã':n==-1?'ontem':n<0?`há ${-n} dias`:`em ${n} dias`};
const stCond=k=>!aberta(k)?chip('Encerrada'):k.prazo<hoje()?chip('Atrasada','ruim'):k.prazo==hoje()?chip('Vence hoje','ate'):chip('Com o cliente','ok');
const stAlug=a=>a.st=='cancelado'?chip('Cancelado'):a.st=='devolvido'?chip('Devolvido'):a.st=='retirado'?(a.dev<hoje()?chip('Devolução atrasada','ruim'):chip('Com o cliente','ok')):a.ret<hoje()?chip('Não retirou','ruim'):chip('Reservado','ate');
const linCond=k=>{const f=fora(k);return `<div class="rg"><button class="alvo" data-a="vcond" data-id="${esc(k.id)}">${mini(f.length?f:k.itens)}<span><b>${esc(nomeC(k.cli))}</b><span>${f.length?`${plur(f.length,'peça','peças')} em condicional, ${brl(sum(f,i=>i.v))}`:`${plur(k.itens.filter(i=>i.st=='ficou').length,'peça comprada','peças compradas')} de ${k.itens.length}`}</span><span class="note">Saiu ${dia(k.saida)}${f.length?`, volta ${diaS(k.prazo)} (${prazoTx(k.prazo)})`:''}</span></span></button><div class="bt">${stCond(k)}${f.length?`<a class="btn" target="_blank" rel="noopener" href="${esc(zapC(cliente(k.cli),lembraCond(k)))}">Lembrar</a>`:''}</div></div>`};
const linAlug=a=>`<div class="rg"><button class="alvo" data-a="valug" data-id="${esc(a.id)}">${mini(a.itens)}<span><b>${esc(nomeC(a.cli))}</b><span>${esc(a.itens.map(i=>`${i.n} (${i.t})`).join(', '))}</span><span class="note">Evento ${diaS(a.ev)}. ${a.st=='retirado'?`Devolve ${diaS(a.dev)} (${prazoTx(a.dev)})`:a.st=='reservado'?`Retira ${diaS(a.ret)} (${prazoTx(a.ret)})`:a.st=='devolvido'?`Voltou ${diaS(a.devR)}`:'Cancelado'}</span></span></button><div class="bt">${a.st=='cancelado'?'':a.pago?chip('Pago','ok'):chip('Não pagou','ate')}${stAlug(a)}${ativo(a)?`<a class="btn" target="_blank" rel="noopener" href="${esc(zapC(cliente(a.cli),lembraAlug(a)))}">Lembrar</a>`:''}</div></div>`;
const lembraCond=k=>`Olá, ${pri(nomeC(k.cli))}! Aqui é da ${L.cfg.nome}. Você está com estas peças em condicional:\n\n${fora(k).map(i=>`${i.n} (${det(i)}): ${brl(i.v)}`).join('\n')}\n\nO prazo para devolver ou acertar é ${diaS(k.prazo)}. Qualquer dúvida, é só chamar.`;
const lembraAlug=a=>`Olá, ${pri(nomeC(a.cli))}! Aqui é da ${L.cfg.nome}. `+(a.st=='retirado'?`A devolução do aluguel é ${diaS(a.dev)}:`:`Seu aluguel está reservado, com retirada ${diaS(a.ret)} e devolução ${diaS(a.dev)}:`)+`\n\n${a.itens.map(i=>`${i.n} (${i.t})${i.quem?`, para ${i.quem}`:''}`).join('\n')}${a.comp.length?`\nAcompanha: ${a.comp.join(', ')}`:''}`+(falta(a)?`\n\nValor a pagar: ${brl(falta(a))}`:'');
const bloco=(t,l,v='')=>l.length||v?`<section class="bl"><h2>${esc(t)}</h2>${l.join('')||`<p class="note">${v}</p>`}</section>`:'';
const nada=(t,b,a)=>`<div class="vazio"><p>${t}</p><button class="go" data-a="${a}">${b}</button></div>`;

/* ---------- painel: abas ---------- */
let aba='hoje',bp='',bc='',sub='reservas',agIni='';
const ABAS=[['hoje','Hoje'],['cli','Clientes'],['cond','Condicional'],['ternos','Ternos'],['pecas','Peças'],['vid','Vídeos'],['apar','Ajustes']];
const moldura=at=>{app.innerHTML=`<div class="pt"><div class="w"><h1 class="logo">${marca()}<span class="so">Painel</span></h1><a class="btn" href="index.html" target="_blank" rel="noopener">Ver o site</a></div></div><main class="w pnl"><nav class="abas" aria-label="Áreas do painel">${ABAS.map(([k,n])=>`<button data-a="aba" data-t="${k}" ${at==k?'aria-current="page"':''}>${n}</button>`).join('')}</nav><div id="pn"></div></main>`;const b=$('.abas [aria-current]');if(b)b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.offsetLeft-20};
function painel(){moldura(aba);({hoje:pnHoje,cli:pnCli,cond:pnCond,ternos:pnTernos,pecas:pnPecas,vid:pnVid,apar:pnApar})[aba]()}
const eventos=()=>[...L.conds.filter(aberta).map(k=>({d:k.prazo,t:'Acerto de condicional',h:linCond(k)})),...L.alugs.filter(ativo).map(a=>a.st=='reservado'?{d:a.ret,t:'Entregar terno',h:linAlug(a)}:{d:a.dev,t:'Receber terno de volta',h:linAlug(a)})].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
function pnHoje(){
 const e=eventos(),h=hoje(),f=L.conds.flatMap(fora),r=L.alugs.filter(a=>a.st=='retirado');
 const g=(t,l,v)=>`<section class="bl"><h2>${t}</h2>${l.map(x=>`<p class="oq">${x.t}</p>${x.h}`).join('')||`<p class="note">${v}</p>`}</section>`;
 const at=e.filter(x=>x.d<h);
 $('#pn').innerHTML=`<div class="ac2"><button class="go" data-a="ncond">Nova condicional</button><button class="go" data-a="nalug">Novo aluguel</button><button data-a="ncli">Cadastrar cliente</button></div>
 <dl class="nums"><div><dt>Peças em condicional</dt><dd>${f.length}</dd><dd class="note">${brl(sum(f,i=>i.v))}</dd></div><div><dt>Ternos com clientes</dt><dd>${sum(r,a=>a.itens.length)}</dd><dd class="note">${plur(L.alugs.filter(a=>a.st=='reservado').length,'reserva marcada','reservas marcadas')}</dd></div><div><dt>Aluguel a receber</dt><dd>${brl(sum(L.alugs.filter(a=>a.st!='cancelado'),falta))}</dd></div></dl>
 ${at.length?g('Atrasados',at,''):''}${g('Para hoje',e.filter(x=>x.d==h),'Nada marcado para hoje.')}${g('Próximos 7 dias',e.filter(x=>x.d>h&&x.d<=soma(h,7)),'Nada marcado para os próximos 7 dias.')}`;
}
/* clientes */
function pnCli(){$('#pn').innerHTML=`<div class="ac"><input id="bc" type="search" placeholder="Buscar por nome ou telefone" aria-label="Buscar cliente" value="${esc(bc)}"><button class="go" data-a="ncli">Cadastrar cliente</button></div><div id="cl"></div>`;clista()}
const filtraC=s=>{const d=s.replace(/\D/g,'');return L.clientes.filter(c=>nz(c.nome).includes(nz(s.trim()))||d.length>2&&c.fone.replace(/\D/g,'').includes(d)).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))};
const resumoC=c=>{const p=sum(L.conds.filter(k=>k.cli==c.id),k=>fora(k).length),t=L.alugs.filter(a=>a.cli==c.id&&ativo(a)).length;return (p?chip(plur(p,'peça em condicional','peças em condicional'),'ok'):'')+(t?chip(plur(t,'aluguel ativo','aluguéis ativos'),'ate'):'')};
function clista(){const l=filtraC(bc);$('#cl').innerHTML=`<p class="res">${plur(L.clientes.length,'cliente cadastrado','clientes cadastrados')}</p>`+(l.map(c=>`<div class="rg"><button class="alvo" data-a="ir" data-h="cliente-${esc(c.id)}"><span><b>${esc(c.nome)}</b><span class="note">${esc(foneFmt(c.fone))}</span></span></button><div class="bt">${resumoC(c)}</div></div>`).join('')||nada(L.clientes.length?'Nenhum cliente com esse nome ou telefone.':'Nenhum cliente cadastrado ainda.','Cadastrar cliente','ncli'))}
const foneFmt=s=>{const d=foneBr(s).slice(2);return d.length>9?`(${d.slice(0,2)}) ${d.slice(2,-4)}-${d.slice(-4)}`:s};
const MED=[['pal','Paletó','50'],['cal','Calça','42'],['cam','Camisa','G'],['sap','Sapato','41']];
function pgCliente(c){moldura('cli');
 const ks=L.conds.filter(k=>k.cli==c.id),ab=ks.filter(aberta),as=L.alugs.filter(a=>a.cli==c.id),i=esc(c.id),pcs=ab.flatMap(k=>fora(k).map(x=>({...x,k})));
 const med=MED.filter(([k])=>c.med[k]),enc=ks.filter(k=>!aberta(k)).reverse(),vazio=!ks.length&&!as.length;
 const leva=(a,ico,t,s)=>`<button class="esco" data-a="${a}" data-c="${i}">${ic(ico)}<span><b>${t}</b><span>${s}</span></span>${ic('d')}</button>`;
 $('#pn').innerHTML=`<button class="volta" data-a="aba" data-t="cli">${ic('e')}Todos os clientes</button>
 <div class="fic"><div class="quem"><span class="ini" aria-hidden="true">${esc(c.nome.trim().split(/\s+/).map(p=>p[0]).slice(0,2).join(''))}</span><div><h2>${esc(c.nome)}</h2><p>${esc(foneFmt(c.fone))}</p>${c.cpf?`<p>CPF ${esc(c.cpf)}</p>`:''}${c.end?`<p>${esc(c.end)}</p>`:''}${c.criado?`<p class="note">Cliente desde ${dt(c.criado).toLocaleDateString('pt-BR')}</p>`:''}</div></div>
 ${med.length?`<dl class="med">${med.map(([k,n])=>`<div><dt>${n}</dt><dd>${esc(c.med[k])}</dd></div>`).join('')}</dl>`:'<p class="note">Sem medidas anotadas. Toque em Editar para colocar.</p>'}
 <div class="op"><a class="btn" target="_blank" rel="noopener" href="${esc(zapC(c,`Olá, ${pri(c.nome)}! Aqui é da ${L.cfg.nome}. `))}">${ic('fone')}WhatsApp</a><button data-a="ecli" data-id="${i}">Editar</button><button data-a="xcli" data-id="${i}">Excluir</button></div>${c.obs?`<p class="leg obs">${esc(c.obs)}</p>`:''}</div>
 ${vazio?`<h2 class="perg">O que ${esc(pri(c.nome))} vai levar?</h2>`:''}<div class="escs">${leva('ncond','bag',vazio?'Roupas em condicional':'Nova condicional','Leva para provar em casa e devolve o que não ficar.')}${leva('nalug','cab',vazio?'Alugar um terno':'Novo aluguel','Escolha a data do evento e veja os ternos livres.')}</div>
 ${pcs.length?`<section class="bl"><h2>Com o cliente agora</h2><div class="grid leva">${pcs.map(x=>`<button class="lv" data-a="vcond" data-id="${esc(x.k.id)}">${ftI(x)}<b>${esc(x.n)}</b><span>${esc(tc(x))}, ${brl(x.v)}</span><span class="${x.k.prazo<hoje()?'tr':'note'}">Volta ${diaS(x.k.prazo)}</span></button>`).join('')}</div><div class="ac2" style="margin-top:18px">${ab.map(k=>`<button data-a="vcond" data-id="${esc(k.id)}">Fazer acerto de ${dia(k.saida)}</button>`).join('')}</div></section>`:''}
 ${bloco('Ternos alugados',as.sort((a,b)=>a.ev<b.ev?1:-1).map(linAlug))}${bloco('Condicionais encerradas',enc.map(linCond))}`}
function fCliente(id,volta){const c=cliente(id)||{nome:'',fone:'',cpf:'',end:'',med:{},obs:''};
 janela(hd(id?'Editar cliente':'Cadastrar cliente')+`<form id="fcli" class="fm" data-fixo data-id="${esc(id||'')}" data-volta="${volta||''}"><label>Nome<input id="k-nome" required maxlength="80" autocomplete="off" value="${esc(c.nome)}"></label><label>WhatsApp com DDD<input id="k-fone" type="tel" required maxlength="20" autocomplete="off" placeholder="33 9…" value="${esc(c.fone)}"></label><div class="duas"><label>CPF (opcional)<input id="k-cpf" inputmode="numeric" maxlength="14" autocomplete="off" value="${esc(c.cpf)}"></label><label>Endereço (opcional)<input id="k-end" maxlength="140" autocomplete="off" value="${esc(c.end)}"></label></div><fieldset><legend>Medidas que ele usa</legend><div class="est quatro">${MED.map(([k,n,p])=>`<label>${n}<input id="k-${k}" maxlength="6" placeholder="${p}" value="${esc(c.med[k])}"></label>`).join('')}</div></fieldset><label>Observações<textarea id="k-obs" rows="2" maxlength="300" placeholder="Ajustes, cores que prefere">${esc(c.obs)}</textarea></label><button class="go">${id?'Salvar cliente':volta?'Cadastrar e continuar':'Cadastrar cliente'}</button></form>`)}
/* escolha do cliente antes de abrir condicional ou aluguel */
let alvo='';
function escolhe(v){alvo=v;janela(hd('Para qual cliente?')+`<input id="ec" type="search" placeholder="Buscar por nome ou telefone" aria-label="Buscar cliente"><div id="el"></div><button data-a="ncli" data-volta="${v}">Cadastrar cliente novo</button>`);elista('');$('#ec').focus()}
const elista=s=>{$('#el').innerHTML=filtraC(s).slice(0,30).map(c=>`<button class="ln" data-a="segue" data-c="${esc(c.id)}"><b>${esc(c.nome)}</b><span class="note">${esc(foneFmt(c.fone))}</span></button>`).join('')||'<p class="note">Nenhum cliente encontrado.</p>'};
const segue=(v,c)=>v=='alug'?abreAlug(c):abreCond(c);

/* ---------- condicional ---------- */
let D=null,bd2='';
function pnCond(){const o=L.conds.filter(aberta).sort((a,b)=>a.prazo<b.prazo?-1:1),f=L.conds.filter(k=>!aberta(k)).reverse();
 $('#pn').innerHTML=`<div class="ac2"><button class="go" data-a="ncond">Nova condicional</button></div>`+bloco('Em aberto',o.map(linCond),'Nenhuma peça fora da loja.')+bloco('Encerradas',f.slice(0,40).map(linCond))}
function abreCond(c){D={cli:c,itens:[],prazo:soma(hoje(),N('prazo')||3),obs:''};bd2='';
 janela(hd('Nova condicional')+`<form id="fcond" class="fm" data-fixo><p>Cliente: <b>${esc(nomeC(c))}</b></p><div id="dl"></div><label>Buscar peça<input id="bd" type="search" autocomplete="off" placeholder="Camisa, calça…"></label><div id="dr" class="esc"></div><div class="duas"><label>Devolver ou acertar até<input id="d-prazo" type="date" required min="${hoje()}" value="${D.prazo}"></label><label>Observação<input id="d-ob" maxlength="200"></label></div><button class="go">Entregar peças ao cliente</button></form>`);dpinta()}
const noD=i=>D.itens.filter(y=>igual(y,i)).length;
const usa=(c,t)=>Object.values(cliente(c)?.med||{}).some(m=>nz(m)==nz(t));
function dpinta(){
 $('#dl').innerHTML=D.itens.length?`<div class="grid leva">${D.itens.map((i,n)=>`<div class="lv">${ftI(i)}<b>${esc(i.n)}</b><span>${esc(tc(i))}, ${brl(i.v)}</span><button type="button" data-a="dtira" data-i="${n}" aria-label="Tirar ${esc(i.n)}">Tirar</button></div>`).join('')}</div><div class="tot"><span>${plur(D.itens.length,'peça','peças')}</span><span>${brl(sum(D.itens,i=>i.v))}</span></div>`:'<p class="note">Toque no tamanho para colocar a peça na condicional.</p>';
 const lin=L.itens.flatMap(x=>(temCor(x)?x.cores:[null]).map(k=>({x,k,e:k?k.est:x.est}))).filter(({x,k,e})=>Object.values(e).some(n=>n>0)&&nz(x.n+' '+x.cat+' '+(k?.n||'')).includes(nz(bd2.trim())));
 $('#dr').innerHTML=lin.slice(0,30).map(({x,k,e})=>`<div class="it">${ftC(x,k?.id)}<div><b>${esc(x.n)}</b><small>${k?bola(k.k)+esc(k.n)+', ':''}${brl(preco(x))}</small><div class="op">${TAMS.filter(t=>e[t]!=null).map(t=>{const r=e[t]-noD({id:x.id,t,c:k?.id});return `<button type="button" class="tm ${usa(D.cli,t)?'meu':''}" data-a="dpoe" data-id="${esc(x.id)}" data-t="${esc(t)}" ${k?`data-c="${esc(k.id)}"`:''} ${r>0?'':'disabled'} aria-label="${esc(x.n)}${k?', '+esc(k.n):''} tamanho ${esc(t)}, ${r} na loja">${esc(t)}</button>`}).join('')}</div></div></div>`).join('')||'<p class="note">Nenhuma peça com estoque para essa busca.</p>'}
function verCond(k){const f=fora(k),i=esc(k.id);
 janela(hd(f.length?'Acerto da condicional':'Condicional encerrada')+`<p><b>${esc(nomeC(k.cli))}</b><br><span class="note">Saiu ${diaS(k.saida)}, prazo ${diaS(k.prazo)}</span></p>${k.obs?`<p class="leg">${esc(k.obs)}</p>`:''}<form id="facerto" class="fm" data-fixo data-id="${i}">${f.length>1?`<div class="op"><button type="button" data-a="tudo" data-v="voltou">Devolveu tudo</button><button type="button" data-a="tudo" data-v="ficou">Comprou tudo</button></div>`:''}${k.itens.map((x,n)=>`<div class="it ace">${ftI(x)}<div><b>${esc(x.n)}</b><small>${esc(tc(x))}, ${brl(x.v)}</small>${x.st=='fora'?`<div class="op" role="radiogroup" aria-label="${esc(x.n)}">${[['fora','Ainda com ele'],['voltou','Devolveu'],['ficou','Comprou']].map(([v,r])=>`<label><input type="radio" name="s${n}" value="${v}" ${v=='fora'?'checked':''}><span>${r}</span></label>`).join('')}</div>`:chip(x.st=='ficou'?`Comprou${x.pag?`, ${x.pag}`:''}`:'Devolveu',x.st=='ficou'?'ok':'')}</div></div>`).join('')}${f.length?`<label id="lpag" hidden>Forma de pagamento<select id="a-pag"><option>Pix</option><option>Cartão</option><option>Dinheiro</option><option>A prazo</option></select></label><div class="tot"><span>A cobrar</span><span id="a-tot">${brl(0)}</span></div><button class="go">Salvar acerto</button>`:`<div class="tot"><span>Comprou</span><span>${brl(sum(k.itens.filter(x=>x.st=='ficou'),x=>x.v))}</span></div>`}</form><div class="op">${f.length?`<label class="adia">Novo prazo<input type="date" id="a-prazo" data-id="${i}" min="${hoje()}" value="${esc(k.prazo)}"></label><a class="btn wa" target="_blank" rel="noopener" href="${esc(zapC(cliente(k.cli),lembraCond(k)))}">Lembrar no WhatsApp</a>`:''}<button data-a="imp" data-t="cond" data-id="${i}">Imprimir comprovante</button></div>`)}
const atot=()=>{const k=cond($('#facerto').dataset.id),d=new FormData($('#facerto')),s=sum(k.itens.filter((x,n)=>d.get('s'+n)=='ficou'),x=>x.v);$('#a-tot').textContent=brl(s);$('#lpag').hidden=!s};

/* ---------- aluguel de ternos ---------- */
let R=null;
const COMP=['Camisa','Gravata','Colete','Cinto','Sapato','Abotoadura'];
function pnTernos(){
 $('#pn').innerHTML=`<div class="ac2"><button class="go" data-a="nalug">Novo aluguel</button><button data-a="novo-terno">Adicionar terno</button></div><div class="op sub">${[['reservas','Reservas'],['agenda','Agenda'],['lista','Meus ternos']].map(([k,n])=>`<button data-a="sub" data-t="${k}" aria-pressed="${sub==k}">${n}</button>`).join('')}</div><div id="tn"></div>`;
 const at=L.alugs.filter(ativo),e=[...at].sort((a,b)=>(a.st=='retirado'?a.dev:a.ret)<(b.st=='retirado'?b.dev:b.ret)?-1:1);
 if(sub=='reservas')$('#tn').innerHTML=bloco('Com clientes',e.filter(a=>a.st=='retirado').map(linAlug),'Nenhum terno fora da loja.')+bloco('Reservados',e.filter(a=>a.st=='reservado').map(linAlug),'Nenhuma reserva marcada.')+bloco('Encerrados',L.alugs.filter(a=>!ativo(a)).sort((a,b)=>a.ev<b.ev?1:-1).slice(0,40).map(linAlug));
 if(sub=='lista')$('#tn').innerHTML=L.ternos.map(lnCat).join('')||nada('Nenhum terno cadastrado.','Adicionar terno','novo-terno');
 if(sub=='agenda')agenda()}
function agenda(){agIni||=hoje();const ds=Array.from({length:14},(_,i)=>soma(agIni,i));
 const lin=L.ternos.flatMap(x=>tams(x).filter(t=>x.est[t]>0).map(t=>`<tr><th scope="row">${esc(x.n)} <b>${esc(t)}</b></th>${ds.map(d=>{const u=usos(x.id,t,d),n=sum(u,a=>a.itens.filter(y=>y.id==x.id&&y.t==t).length),e=x.est[t];if(!n)return '<td></td>';
  const a=u[0],o=ocupa(a),c=d>o.f?'prep':a.st=='retirado'?'saiu':'res',q=`${u.map(b=>nomeC(b.cli)).join(', ')}: ${c=='prep'?'em preparo':c=='saiu'?'com o cliente':'reservado'}, ${diaS(d)}`;
  return `<td class="${n<e?'meio':c}"><button data-a="valug" data-id="${esc(a.id)}" title="${esc(q)}" aria-label="${esc(q)}">${e>1?`${n}/${e}`:esc(nomeC(a.cli).split(/\s+/).map(p=>p[0]).slice(0,2).join(''))}</button></td>`}).join('')}</tr>`));
 $('#tn').innerHTML=`<div class="agt"><button data-a="ag" data-d="-7">Voltar 7 dias</button><button data-a="ag" data-d="0">Hoje</button><button data-a="ag" data-d="7">Avançar 7 dias</button></div>${lin.length?`<div class="rol" tabindex="0" role="region" aria-label="Agenda dos ternos"><table><thead><tr><th>Terno</th>${ds.map(d=>`<th scope="col" class="${d==hoje()?'hj':''}">${dt(d).toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')}<br>${dia(d)}</th>`).join('')}</tr></thead><tbody>${lin.join('')}</tbody></table></div><p class="lgd"><span class="res"></span>Reservado<span class="saiu"></span>Com o cliente<span class="prep"></span>Em preparo<span class="meio"></span>Ainda há outro igual livre</p>`:'<p class="note">Cadastre os ternos para ver a agenda.</p>'}`}
function abreAlug(c,id){const a=alug(id);
 if(a)R={...structuredClone(a),man:1,manD:1};else{const ev=soma(hoje(),N('antes')+1);R={cli:c,ev,ret:soma(ev,-N('antes')),dev:soma(ev,N('depois')),itens:[],comp:[],aj:'',valor:0,pago:false,obs:''}}
 const v=n=>n?n.toFixed(2).replace('.',','):'';
 janela(hd(a?'Editar aluguel':'Novo aluguel')+`<form id="falug" class="fm" data-fixo><p>Cliente: <b>${esc(nomeC(R.cli))}</b></p><div class="tres"><label>Data do evento<input id="r-ev" type="date" required value="${R.ev}"></label><label>Retirada<input id="r-ret" type="date" required value="${R.ret}"></label><label>Devolução<input id="r-dev" type="date" required value="${R.dev}"></label></div><div id="rl"></div><fieldset><legend>Escolha o terno e o tamanho</legend><p class="note" style="margin-bottom:10px">Só dá para tocar nos tamanhos livres nessas datas, já contando ${plur(N('limp'),'dia','dias')} de preparo.</p><div id="rr" class="esc"></div></fieldset><fieldset><legend>Vai junto</legend><div class="op">${COMP.map(k=>`<label><input type="checkbox" name="comp" value="${k}" ${R.comp.includes(k)?'checked':''}><span>${k}</span></label>`).join('')}</div></fieldset><label>Ajustes na roupa<textarea id="r-aj" rows="2" maxlength="300" placeholder="Barra, manga, cintura">${esc(R.aj)}</textarea></label><div class="duas"><label>Valor total (R$)<input id="r-valor" inputmode="decimal" value="${v(R.valor)}"></label>${simNao('pago',R.pago)}</div><label>Observação<input id="r-obs" maxlength="200" value="${esc(R.obs)}"></label><button class="go">${a?'Salvar aluguel':'Reservar'}</button></form>`);rpinta()}
const noR=(i,t)=>R.itens.filter(y=>y.id==i&&y.t==t).length;
const datasOk=()=>R.ret&&R.ev&&R.dev&&R.ret<=R.ev&&R.ev<=R.dev;
function rpinta(){
 $('#rl').innerHTML=R.itens.map((i,n)=>{const x=acha(i.id),ok=x&&datasOk()&&livres(x,i.t,R.ret,R.dev,R.id)>=noR(i.id,i.t);return `<div class="it">${ftI(i)}<div><b>${esc(i.n)}</b><small>Tamanho ${esc(i.t)}, ${brl(i.v)}</small>${ok||!datasOk()?'':'<span class="tr">Ocupado nessas datas</span>'}<input data-q="${n}" maxlength="40" placeholder="Quem vai usar (opcional)" aria-label="Quem vai usar" value="${esc(i.quem)}"></div><button type="button" data-a="rtira" data-i="${n}" aria-label="Tirar ${esc(i.n)}">Tirar</button></div>`}).join('');
 $('#rr').innerHTML=!datasOk()?'<p class="tr">Confira as datas: a retirada vem antes do evento e a devolução vem depois.</p>':L.ternos.map(x=>`<div class="it">${ft(x)}<div><b>${esc(x.n)}</b><small>${brl(x.v)}</small><div class="op">${tams(x).map(t=>{const r=livres(x,t,R.ret,R.dev,R.id)-noR(x.id,t);return `<button type="button" class="tm ${nz(cliente(R.cli)?.med.pal)==t?'meu':''}" data-a="rpoe" data-id="${esc(x.id)}" data-t="${t}" ${r>0?'':'disabled'} aria-label="${esc(x.n)} tamanho ${t}, ${r>0?'livre':'ocupado'}">${t}</button>`}).join('')}</div></div></div>`).join('')||'<p class="note">Nenhum terno cadastrado. Adicione na aba Ternos.</p>';
 if(!R.man){R.valor=sum(R.itens,i=>i.v);$('#r-valor').value=R.valor?R.valor.toFixed(2).replace('.',','):''}}
function verAlug(a){const i=esc(a.id);
 janela(hd('Aluguel')+`<div class="hd"><b style="font-size:20px">${esc(nomeC(a.cli))}</b>${stAlug(a)}</div>${a.itens.map(x=>`<div class="it">${ftI(x)}<div><b>${esc(x.n)}</b><small>Tamanho ${esc(x.t)}${x.quem?`, para ${esc(x.quem)}`:''}</small></div><span>${brl(x.v)}</span></div>`).join('')}<dl class="med tres"><div><dt>Retirada</dt><dd>${diaS(a.retR||a.ret)}</dd></div><div><dt>Evento</dt><dd>${diaS(a.ev)}</dd></div><div><dt>Devolução</dt><dd>${diaS(a.devR||a.dev)}</dd></div></dl>${a.comp.length?`<p><b>Vai junto:</b> ${esc(a.comp.join(', '))}</p>`:''}${a.aj?`<p><b>Ajustes:</b> ${esc(a.aj)}</p>`:''}${a.obs?`<p><b>Observação:</b> ${esc(a.obs)}</p>`:''}<div class="tot"><span>Total ${brl(a.valor)}</span></div>${a.st=='cancelado'?'':simNao('pg',a.pago,`data-pg="${i}"`)}${a.st=='reservado'?`<button class="go" data-a="entrega" data-id="${i}">Entregar ao cliente</button>`:a.st=='retirado'?`<button class="go" data-a="recebe" data-id="${i}">Terno devolvido</button>`:''}<div class="op">${ativo(a)?`<button data-a="ealug" data-id="${i}">Editar</button><a class="btn wa" target="_blank" rel="noopener" href="${esc(zapC(cliente(a.cli),lembraAlug(a)))}">Lembrar no WhatsApp</a>`:''}<button data-a="imp" data-t="alug" data-id="${i}">Imprimir comprovante</button>${a.st=='reservado'?`<button data-a="cancela" data-id="${i}">Cancelar reserva</button>`:''}</div>`)}

/* ---------- comprovante impresso ---------- */
function imprime(t,id){const r=t=='cond'?cond(id):alug(id),c=cliente(r.cli)||{nome:nomeC(r.cli),fone:''},l=t=='cond'?(aberta(r)?fora(r):r.itens):r.itens;
 $('#imp').innerHTML=`${L.cfg.logo?`<img src="${esc(L.cfg.logo)}" alt="" height="56">`:''}<h1>${esc(L.cfg.nome)}</h1><p>${esc(L.cfg.end)}</p><h2>${t=='cond'?'Comprovante de condicional':'Comprovante de aluguel'}</h2><p><b>${esc(c.nome)}</b>, ${esc(c.fone)}${c.cpf?`, CPF ${esc(c.cpf)}`:''}</p><table><tr><th>Peça</th><th>${l.some(i=>i.cn)?'Cor e tamanho':'Tamanho'}</th><th>Valor</th></tr>${l.map(i=>`<tr><td>${esc(i.n)}${i.quem?` (${esc(i.quem)})`:''}</td><td>${esc(det(i))}</td><td>${brl(i.v)}</td></tr>`).join('')}</table>${t=='cond'?`<p>Saída: ${diaS(r.saida)}. Devolver ou acertar até ${diaS(r.prazo)}.</p><p>Total das peças: ${brl(sum(l,i=>i.v))}</p>`:`<p>Retirada: ${diaS(r.ret)}. Evento: ${diaS(r.ev)}. Devolução: ${diaS(r.dev)}.</p>${r.comp.length?`<p>Vai junto: ${esc(r.comp.join(', '))}</p>`:''}${r.aj?`<p>Ajustes: ${esc(r.aj)}</p>`:''}<p>Total: ${brl(r.valor)}. ${r.pago?'Pago':'Não pago'}.</p>`}<p class="ass">Assinatura do cliente</p>`;window.print()}

/* ---------- cópia de segurança ---------- */
function baixa(){const u=URL.createObjectURL(new Blob([JSON.stringify(L)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=`tutto-uomo-${hoje()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Cópia baixada. Guarde em lugar seguro, ela tem dados de clientes.')}
const valida=o=>o&&o.cfg&&Array.isArray(o.cfg.ban)&&['itens','ternos','clientes','conds','alugs'].every(k=>Array.isArray(o[k])&&o[k].every(x=>x&&typeof x.id=='string'))&&[...o.itens,...o.ternos].every(x=>x.est&&Array.isArray(x.fotos)&&typeof x.v=='number'&&(x.cores==null||Array.isArray(x.cores)&&x.cores.every(k=>k&&k.est&&Array.isArray(k.fotos)&&typeof k.id=='string'&&typeof k.n=='string')))&&o.clientes.every(c=>c.med&&typeof c.nome=='string'&&typeof c.fone=='string')&&[...o.conds,...o.alugs].every(r=>Array.isArray(r.itens)&&r.itens.every(i=>typeof i.v=='number'))&&o.alugs.every(a=>Array.isArray(a.comp));
const devolveTudo=()=>L.conds.flatMap(fora).forEach(i=>mexe(i,1));

/* ---------- gestão: ações ---------- */
Object.assign(A,{
 sub:t=>{sub=t.dataset.t;painel()},ag:t=>{const d=+t.dataset.d;agIni=d?soma(agIni,d):hoje();agenda()},
 ncli:t=>fCliente('',t.dataset.volta),ecli:t=>fCliente(t.dataset.id),
 xcli:t=>{const i=t.dataset.id;if(L.conds.some(k=>k.cli==i&&aberta(k))||L.alugs.some(a=>a.cli==i&&ativo(a)))return toast('Este cliente ainda tem peça ou terno em aberto. Faça o acerto antes.');
  janela(hd('Excluir cliente?')+`<p>O cadastro de <b>${esc(nomeC(i))}</b> e o histórico dele saem do painel.</p><div class="op"><button class="go" data-a="xcli2" data-id="${esc(i)}">Excluir cliente</button><button data-a="fechar">Manter</button></div>`)},
 xcli2:t=>{const i=t.dataset.id;aba='cli';muda(()=>{for(const k of ['conds','alugs'])L[k]=L[k].filter(r=>r.cli!=i);L.clientes=L.clientes.filter(c=>c.id!=i);history.replaceState(null,'','#painel')},'Cliente excluído.')},
 ncond:t=>t.dataset.c?abreCond(t.dataset.c):escolhe('cond'),nalug:t=>t.dataset.c?abreAlug(t.dataset.c):escolhe('alug'),segue:t=>segue(alvo,t.dataset.c),
 dpoe:t=>{const x=acha(t.dataset.id),k=corDe(x,t.dataset.c);D.itens.push({id:x.id,n:x.n,t:t.dataset.t,...(k?{c:k.id,cn:k.n}:{}),v:preco(x),st:'fora'});dpinta()},dtira:t=>{D.itens.splice(+t.dataset.i,1);dpinta()},
 vcond:t=>verCond(cond(t.dataset.id)),tudo:t=>{document.querySelectorAll(`#facerto input[value=${t.dataset.v}]`).forEach(e=>e.checked=true);atot()},
 rpoe:t=>{const x=acha(t.dataset.id);R.itens.push({id:x.id,n:x.n,t:t.dataset.t,v:x.v,quem:''});rpinta()},rtira:t=>{R.itens.splice(+t.dataset.i,1);rpinta()},
 valug:t=>verAlug(alug(t.dataset.id)),ealug:t=>abreAlug('',t.dataset.id),
 entrega:t=>{const a=alug(t.dataset.id);
  const c=a.itens.find(i=>{const x=acha(i.id);return x&&(x.est[i.t]||0)-sum(L.alugs.filter(b=>b.id!=a.id&&b.st=='retirado'),b=>b.itens.filter(y=>y.id==i.id&&y.t==i.t).length)<a.itens.filter(y=>y.id==i.id&&y.t==i.t).length});
  if(c)return toast(`${c.n} (${c.t}) ainda está com outro cliente. Receba de volta antes.`);
  if(falta(a)&&!t.dataset.pago)return janela(hd('O cliente já pagou?')+`<p>${esc(nomeC(a.cli))}, <b>${brl(a.valor)}</b></p><p class="note">O terno só sai depois do pagamento.</p><div class="op"><button class="go" data-a="entrega" data-pago="1" data-id="${esc(a.id)}">Sim, pagou. Entregar</button><button data-a="valug" data-id="${esc(a.id)}">Ainda não</button></div>`);
  muda(()=>{if(t.dataset.pago)a.pago=true;a.st='retirado';a.retR=hoje()},'Terno entregue ao cliente.')},
 recebe:t=>muda(()=>{const a=alug(t.dataset.id);a.st='devolvido';a.devR=hoje()},'Terno recebido de volta.'),
 cancela:t=>muda(()=>{alug(t.dataset.id).st='cancelado'},'Reserva cancelada. As datas ficaram livres.'),
 imp:t=>imprime(t.dataset.t,t.dataset.id),'novo-terno':()=>edita('',1),baixa,
 limpa:()=>{aba='hoje';muda(()=>{devolveTudo();L.clientes=[];L.conds=[];L.alugs=[]},'Clientes, condicionais e aluguéis apagados.')},
 zera:()=>{aba='hoje';muda(()=>{L={...VAZIO(),cfg:L.cfg}},'Tudo vazio, pronto para cadastrar.')},
 exemplo:()=>{aba='hoje';muda(()=>{L={...EXEMPLO(),cfg:L.cfg}},'Dados de exemplo de volta.')}
});
const val=s=>$(s).value.trim();
Object.assign(F,{
 fcli:f=>{const nome=val('#k-nome'),fone=val('#k-fone'),n=foneBr(fone);if(!nome)return toast('Escreva o nome do cliente.');if(!n)return toast('Confira o telefone com DDD, por exemplo 33 90000 0000.');
  const dup=L.clientes.find(c=>c.id!=f.dataset.id&&foneBr(c.fone)==n);if(dup&&f.dataset.dup!=n){f.dataset.dup=n;return toast(`${dup.nome} já usa esse telefone. Toque de novo para salvar mesmo assim.`)}
  let c=cliente(f.dataset.id);const novo=!c;if(novo){c={id:novoId(),criado:hoje()};L.clientes.push(c)}
  Object.assign(c,{nome,fone,cpf:val('#k-cpf'),end:val('#k-end'),obs:val('#k-obs'),med:Object.fromEntries(MED.map(([k])=>[k,val('#k-'+k).toUpperCase()]))});salva();
  if(f.dataset.volta)return segue(f.dataset.volta,c.id);fecha();if(novo)ir('cliente-'+c.id);else rota(1);toast(novo?'Cliente cadastrado.':'Cliente salvo.')},
 fcond:()=>{if(!D.itens.length)return toast('Coloque pelo menos uma peça.');const p=$('#d-prazo').value;
  if(D.itens.some(i=>{const x=acha(i.id);return !x||temCor(x)!=!!i.c||i.c&&!corDe(x,i.c)||(estC(x,i.c)[i.t]||0)<noD(i)}))return toast('O estoque mudou. Confira as peças escolhidas.');
  const k={id:novoId(),cli:D.cli,saida:hoje(),prazo:p,obs:val('#d-ob'),itens:D.itens};
  muda(()=>{D.itens.forEach(i=>mexe(i,-1));L.conds.push(k)},`Condicional de ${pri(nomeC(k.cli))} anotada.`)},
 facerto:f=>{const k=cond(f.dataset.id),d=new FormData(f),pag=$('#a-pag').value;if(!k.itens.some((x,n)=>['voltou','ficou'].includes(d.get('s'+n))))return toast('Marque o que o cliente devolveu ou comprou.');
  muda(()=>k.itens.forEach((x,n)=>{const v=d.get('s'+n);if(x.st!='fora'||!v||v=='fora')return;x.st=v;x.em=hoje();if(v=='ficou')x.pag=pag;else mexe(x,1)}),'Acerto salvo.')},
 falug:f=>{if(!datasOk())return toast('Confira as datas de retirada, evento e devolução.');if(!R.itens.length)return toast('Escolha pelo menos um terno.');
  if(R.itens.some(i=>{const x=acha(i.id);return !x||livres(x,i.t,R.ret,R.dev,R.id)<noR(i.id,i.t)}))return toast('Um dos ternos está ocupado nessas datas. Troque o terno ou a data.');
  const valor=num($('#r-valor').value),pago=new FormData(f).get('pago')=='s';
  const {man,manD,...r}=R;Object.assign(r,{valor,pago,comp:new FormData(f).getAll('comp'),aj:val('#r-aj'),obs:val('#r-obs')});
  muda(()=>{if(r.id)Object.assign(alug(r.id),r);else L.alugs.push({...r,id:novoId(),st:'reservado'})},r.id?'Aluguel salvo.':`Reserva de ${pri(nomeC(r.cli))} marcada.`)}
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id=='bc'){bc=t.value;clista()}if(t.id=='ec')elista(t.value);if(t.id=='bd'){bd2=t.value;dpinta()}
 if(t.dataset.q!=null)R.itens[t.dataset.q].quem=t.value;if(t.id=='r-valor')R.man=1;
 if(t.closest('#facerto'))atot();});
document.addEventListener('change',e=>{const t=e.target;
 if(/^r-(ev|ret|dev)$/.test(t.id)){R[t.id.slice(2)]=t.value;if(t.id!='r-ev')R.manD=1;else if(!R.manD&&t.value){R.ret=$('#r-ret').value=soma(t.value,-N('antes'));R.dev=$('#r-dev').value=soma(t.value,N('depois'))}rpinta()}
 if(t.id=='a-prazo'&&t.value){const k=cond(t.dataset.id);muda(()=>{k.prazo=t.value},`Novo prazo: ${diaS(t.value)}.`)}});

/* ---------- catálogo ---------- */
function pnPecas(){$('#pn').innerHTML=`<div class="ac"><input id="bp" type="search" placeholder="Buscar no catálogo" aria-label="Buscar no catálogo" value="${esc(bp)}"><button class="go" data-a="nova">Adicionar peça</button></div><div id="pl"></div>`;plista()}
const lnCat=x=>{const c=sum(L.conds.flatMap(fora),i=>i.id==x.id?1:0);return `<div class="pc ${x.on?'':'off'}">${ft(x)}<div class="tx"><h3>${esc(x.n)}</h3><div>${x.promo?`<s class="note">${brl(x.v)}</s> `:''}<b>${brl(preco(x))}</b> <span class="note">${x.al?`o aluguel. Tamanhos: ${tams(x).filter(t=>x.est[t]).map(t=>x.est[t]>1?`${t} (${x.est[t]})`:t).join(', ')||'nenhum'}`:`${esc(x.cat)}, ${qtd(x)} em estoque${temCor(x)?`, ${esc(x.cores.map(k=>k.n).join(' e '))}`:''}`}${c?`, ${c} em condicional`:''}${x.on?'':', fora da vitrine'}</span></div><p class="lg">${esc(x.leg||'Sem legenda')}</p></div><div class="bt"><button data-a="edita" data-id="${esc(x.id)}">Editar</button><button data-a="vitrine" data-id="${esc(x.id)}">${x.on?'Esconder':'Mostrar'}</button><button data-a="tira" data-id="${esc(x.id)}" aria-label="Remover ${esc(x.n)}">Remover</button></div></div>`};
function plista(){const l=L.itens.filter(x=>nz(x.n+' '+x.cat).includes(nz(bp))),e=L.itens.filter(x=>!qtd(x)).length,o=L.itens.filter(x=>!x.on).length;
 $('#pl').innerHTML=`<p class="res">${plur(L.itens.length,'peça','peças')} no catálogo${o?`, ${o} fora da vitrine`:''}${e?`, ${e} sem estoque`:''}</p>`+(l.map(lnCat).join('')||nada(L.itens.length?'Nenhuma peça com esse nome.':'O catálogo está vazio.','Adicionar peça','nova'))}
/* cs: as cores que estão sendo editadas. Com uma só, a peça não pede nome de cor */
let cs=[],cv=0,cAl=0;
const PAL=[['Preto','#161616'],['Branco','#f4f4f2'],['Cinza','#85858a'],['Azul-marinho','#1c2541'],['Azul','#2f5fa8'],['Azul-claro','#a9c8e6'],['Verde','#3c6b4a'],['Vinho','#6a1f2e'],['Vermelho','#b3262b'],['Rosa','#e3a9b4'],['Amarelo','#e8cb6a'],['Caramelo','#a9682f'],['Marrom','#4d2e1f'],['Bege','#cdb48c'],['Creme','#e8dcc0']];
const nova1=()=>({id:'c'+novoId(),n:'',k:'#85858a',fotos:[],est:{}});
const leCor=()=>{if(!$('#cx-cor'))return;const k=cs[cv];k.est={};for(const t of cAl?TAMT:TAMS){const s=$('#t-'+slug(t)).value.replace(/\D/g,'');if(s!=='')k.est[t]=+s}if($('#e-cn'))k.n=$('#e-cn').value.trim()};
function pcores(){const k=cs[cv],m=cs.length>1,TS=cAl?TAMT:TAMS;
 $('#cx-cor').innerHTML=(cAl?'':`<div class="hd"><b>${m?'Cores desta peça':'Fotos e estoque'}</b></div>${m?`<div class="op">${cs.map((c,i)=>`<button type="button" class="abc" data-a="vcor" data-i="${i}" aria-pressed="${i==cv}">${bola(c.k)}${esc(c.n||`Cor ${i+1}`)}</button>`).join('')}</div>`:''}`)+
 (m?`<label>Nome da cor<input id="e-cn" maxlength="24" autocomplete="off" value="${esc(k.n)}" placeholder="Azul"></label><fieldset><legend>Toque na cor mais parecida</legend><div class="sw pq">${PAL.map(([n,c])=>`<button type="button" data-a="tomcor" data-n="${n}" data-c="${c}" style="background:${c}" aria-label="${n}" title="${n}" aria-pressed="${c==k.k}"></button>`).join('')}<label class="otom">Outro tom<input id="e-ck" type="color" value="${esc(k.k)}"></label></div></fieldset>`:'')+
 `<fieldset><legend>${m?`Fotos só da cor ${esc(k.n||cv+1)} (até 4)`:'Fotos (até 4)'}</legend><div class="fotos" id="fts">${k.fotos.map((f,i)=>`<div><div class="ft"><img src="${esc(f)}" alt="Foto ${i+1}"></div><button type="button" data-a="tfoto" data-i="${i}">Tirar foto ${i+1}</button></div>`).join('')+(k.fotos.length<4?`<label class="up">Escolher foto<input id="e-foto" type="file" accept="image/*" multiple></label>`:'')}</div></fieldset><fieldset><legend>${cAl?'Quantos ternos de cada tamanho':m?`Estoque da cor ${esc(k.n||cv+1)}`:'Estoque por tamanho'}</legend><p class="note" style="margin-bottom:8px">${cAl?'Conte todos, mesmo os que estão alugados agora.':'Só o que está na loja, sem contar as peças em condicional. Deixe vazio o tamanho que a peça não tem.'}</p><div class="est">${TS.map(t=>`<label>${t}<input id="t-${slug(t)}" inputmode="numeric" maxlength="3" value="${k.est[t]??''}"></label>`).join('')}</div></fieldset>${cAl?'':`<div class="op"><button type="button" data-a="maiscor">${m?'Adicionar mais uma cor':'Esta peça tem outra cor'}</button>${m?`<button type="button" data-a="tcor">Remover ${esc(k.n||'esta cor')}</button>`:''}</div>`}`}
function edita(i,novoT){const x=acha(i)||{al:novoT,n:'',cat:'',leg:'',est:{},novo:true,fotos:[],promo:null},al=x.al;cAl=al;cv=0;cs=temCor(x)?structuredClone(x.cores):[{...nova1(),est:{...x.est},fotos:[...x.fotos]}];const din=v=>v?v.toFixed(2).replace('.',','):'';
 janela(hd((i?'Editar ':'Adicionar ')+(al?'terno':'peça'))+`<form id="fpeca" class="fm" data-fixo data-al="${al?1:''}" data-id="${esc(i||'')}"><label>${al?'Nome do terno':'Nome da peça'}<input id="e-n" required maxlength="70" value="${esc(x.n)}" placeholder="${al?'Terno azul-marinho':'Camisa social'}"></label><label>Legenda<small>Tecido, caimento e com o que combina.</small><textarea id="e-l" rows="3" maxlength="500">${esc(x.leg)}</textarea></label><div class="duas"><label>${al?'Valor do aluguel (R$)':'Preço (R$)'}<input id="e-v" required inputmode="decimal" value="${din(x.v)}" placeholder="89,90"></label><label ${al?'hidden':''}>Preço em oferta<input id="e-p" inputmode="decimal" value="${din(x.promo)}" placeholder="Opcional"></label></div><label ${al?'hidden':''}>Categoria<input id="e-c" ${al?'':'required'} maxlength="24" list="lc" value="${esc(x.cat)}" placeholder="Camisas"></label><datalist id="lc">${cats(L.itens).map(c=>`<option value="${esc(c)}">`).join('')}</datalist><div id="cx-cor" class="${al?'fm':'cxc'}"></div><label class="ck" ${al?'hidden':''}><input id="e-nv" type="checkbox" ${x.novo?'checked':''}>Mostrar em Novidades</label><button class="go">${i?(al?'Salvar terno':'Salvar peça'):(al?'Adicionar terno':'Colocar no catálogo')}</button></form>`);pcores()}
const reduz=(f,m=900,tipo='image/jpeg')=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const z=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*z);c.height=Math.max(1,im.height*z);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL(tipo,.82))};im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u});
const ruim=()=>toast('Essa foto não abriu. Use JPG ou PNG.');
const num=s=>{s=s.replace(/[^\d.,]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return parseFloat(s)||0};
let aj='';
const AJ={loja:['Dados da loja','Nome, WhatsApp, Instagram, endereço e horário.'],cara:['Logo e cor','A logo do topo e a cor dos botões.'],ban:['Fotos grandes do começo','As duas fotos com texto que abrem a página principal.'],prazo:['Prazos','Quantos dias o cliente tem para devolver.'],copia:['Cópia de segurança','Guardar tudo em um arquivo, ou trazer de volta.'],apaga:['Apagar dados','Limpar os exemplos e começar com os dados da loja.']};
function pnApar(){const c=L.cfg,cp=(k,t,p,m,o)=>`<label>${t}<small>${o}</small><input id="c-${k}" data-k="${k}" maxlength="${m}" value="${esc(c[k])}" placeholder="${p}"></label>`;
 if(!AJ[aj]){$('#pn').innerHTML=`<p class="res">Escolha o que você quer mudar.</p><div class="menu">${Object.entries(AJ).map(([k,[t,s]])=>`<button data-a="ajuste" data-t="${k}"><span><b>${t}</b><span>${s}</span></span>${k=='loja'&&!fone()?chip('Falta o WhatsApp','ate'):''}${ic('d')}</button>`).join('')}</div>`;return}
 const dias=(k,a,b)=>`<label class="fr"><span>${a}</span><input id="c-${k}" data-k="${k}" inputmode="numeric" maxlength="2" value="${esc(c[k])}"><span>${b}</span></label>`;
 const T={loja:()=>`<p class="note">É o que o cliente vê no site.</p>${cp('nome','Nome da loja','',40,'Aparece no topo do site e nas mensagens.')+cp('fone','WhatsApp com DDD','33 9…',20,'Os pedidos do site chegam neste número.')+cp('insta','Instagram','nome_da_loja',40,'Aparece no fim da página.')+cp('end','Endereço','Rua, número e bairro',120,'Aparece no fim da página e nos comprovantes.')+cp('hora','Horário de atendimento','Segunda a sexta, 9h às 18h',80,'Aparece no fim da página.')+cp('faixa','Aviso do topo','',90,'A frase na faixa prateada, acima da logo. Deixe vazio para tirar a faixa.')}`,
 cara:()=>`<label>Logo<small>Use uma imagem com fundo transparente. Sem logo, aparece o nome da loja.</small><input id="c-logo" type="file" accept="image/*"></label>${c.logo?`<div class="hd"><img src="${esc(c.logo)}" alt="Logo atual" style="max-height:60px;max-width:60%"><button data-a="slogo">Tirar logo</button></div>`:''}<div><b style="font-size:15px">Cor dos botões</b><div class="sw" style="margin-top:10px">${CORES.map((k,i)=>`<button data-a="cor" data-c="${k}" style="background:${k}" aria-label="Cor ${i+1}" aria-pressed="${k==c.cor}"></button>`).join('')}</div><p style="margin-top:16px"><span class="btn go" style="cursor:default">Os botões ficam assim</span></p></div>`,
 ban:()=>c.ban.map((b,i)=>`<fieldset class="fm"><legend>${i?'Segunda foto, leva para as roupas':'Primeira foto, leva para os ternos'}</legend>${b.f?`<div class="hd"><img src="${esc(b.f)}" alt="Foto atual" class="pvb"><button data-a="sban" data-i="${i}">Tirar foto</button></div>`:''}<label>Trocar foto<input id="b-f${i}" data-bf="${i}" type="file" accept="image/*"></label><label>Título<input id="b-t${i}" data-b="${i}" data-k="t" maxlength="50" value="${esc(b.t)}"></label><label>Frase embaixo do título<input id="b-s${i}" data-b="${i}" data-k="s" maxlength="100" value="${esc(b.s)}"></label></fieldset>`).join('<hr>'),
 prazo:()=>`<p class="note">O app já preenche as datas com estes prazos. Em cada atendimento você ainda pode mudar.</p><h3>Condicional</h3>${dias('prazo','O cliente tem','dias para devolver ou comprar.')}<h3>Aluguel de terno</h3>${dias('antes','O cliente retira o terno','dias antes do evento.')}${dias('depois','E devolve','dias depois do evento.')}${dias('limp','Depois o terno fica','dias na loja para lavar e ajustar, sem poder sair.')}`,
 copia:()=>`<p>Por enquanto, clientes, condicionais e aluguéis ficam guardados só neste aparelho. Se ele quebrar ou alguém limpar o navegador, tudo se perde. Baixe uma cópia toda semana.</p><button class="go" data-a="baixa">Baixar cópia agora</button><hr><label>Trazer uma cópia de volta<small>Escolha o arquivo que você baixou. Ele substitui o que está no app agora.</small><input id="c-volta" type="file" accept="application/json,.json"></label>`,
 apaga:()=>`${[['limpa','Apagar clientes, condicionais e aluguéis','As roupas, os ternos e os ajustes continuam. As peças em condicional voltam para o estoque.'],['zera','Apagar tudo e começar do zero','Saem também as roupas e os ternos. Os dados da loja e a aparência continuam.'],['exemplo','Voltar aos exemplos','Troca tudo o que está cadastrado pelas peças e clientes de exemplo.']].map(([k,t,s])=>`<div class="perigo"><div><b>${t}</b><p class="note">${s}</p></div><button data-a="certeza" data-q="${k}" data-n="${t}" data-s="${s}">${k=='exemplo'?'Voltar':'Apagar'}</button></div>`).join('')}`};
 $('#pn').innerHTML=`<button class="volta" data-a="ajuste" data-t="">${ic('e')}Todos os ajustes</button><div class="cx um"><h2>${AJ[aj][0]}</h2>${T[aj]()}</div>${/loja|prazo|ban/.test(aj)?'<p class="res" style="margin-top:12px">O que você digita é salvo sozinho.</p>':''}`}
const troca=(f,m)=>{const a=structuredClone(L);f();salva();painel();toast(m,'Desfazer',()=>{L=a;salva();rota()})};

/* ---------- ações do catálogo e dos ajustes ---------- */
Object.assign(A,{
 ajuste:t=>{aj=t.dataset.t;painel();scrollTo(0,0)},
 certeza:t=>janela(hd('Tem certeza?')+`<p><b>${esc(t.dataset.n)}</b></p><p>${esc(t.dataset.s)}</p><div class="op"><button class="go" data-a="${esc(t.dataset.q)}">Sim, continuar</button><button data-a="fechar">Não, deixar como está</button></div>`),
 aba:t=>{aba=t.dataset.t;aj='';if(location.hash!='#painel')ir('painel');else{painel();scrollTo(0,0)}},nova:()=>edita(''),edita:t=>edita(t.dataset.id),
 vitrine:t=>{const x=acha(t.dataset.id);x.on=!x.on;salva();x.al?painel():plista();toast(x.on?'A peça voltou para a vitrine.':'A peça saiu da vitrine.')},
 tira:t=>{const x=acha(t.dataset.id);if(L.conds.some(k=>fora(k).some(i=>i.id==x.id))||L.alugs.some(a=>ativo(a)&&a.itens.some(i=>i.id==x.id)))return toast(x.al?'Este terno tem aluguel em aberto. Encerre antes de remover.':'Esta peça está em condicional. Faça o acerto antes de remover.');muda(()=>{const l=lst(x);l.splice(l.indexOf(x),1)},`Removido: ${x.n}.`)},
 tfoto:t=>{leCor();cs[cv].fotos.splice(+t.dataset.i,1);pcores()},
 vcor:t=>{leCor();cv=+t.dataset.i;pcores();$('.abc[aria-pressed=true]').focus()},
 maiscor:()=>{leCor();cs.push(nova1());if(cs.length==2&&!cs[0].n){cv=0;pcores();toast('Diga qual é a primeira cor. Depois toque em Cor 2.')}else{cv=cs.length-1;pcores()}$('#e-cn').focus()},
 tomcor:t=>{leCor();const k=cs[cv];if(!k.n||PAL.some(p=>p[0]==k.n))k.n=t.dataset.n;k.k=t.dataset.c;pcores();$(`.pq [data-c="${k.k}"]`).focus()},
 tcor:()=>{leCor();const id=$('#fpeca').dataset.id,k=cs[cv];if(L.conds.some(o=>fora(o).some(i=>i.id==id&&i.c==k.id)))return toast('Um cliente está com esta cor em condicional. Faça o acerto antes.');cs.splice(cv,1);cv=0;pcores();toast('Cor removida. Só vale depois de salvar.')},
 cor:t=>{L.cfg.cor=t.dataset.c;salva();tema();document.querySelectorAll('.sw button').forEach(b=>b.setAttribute('aria-pressed',b==t))},
 slogo:()=>troca(()=>L.cfg.logo='','Logo retirada.'),sban:t=>troca(()=>L.cfg.ban[t.dataset.i].f='','Foto retirada.'),
 
});
F.fpeca=f=>{const v=num($('#e-v').value),p=num($('#e-p').value);if(!v)return toast('Confira o preço, por exemplo 89,90.');if(p&&p>=v)return toast('O preço em oferta precisa ser menor que o preço normal.');
  leCor();const ch=cs.filter(k=>k.n||k.fotos.length||Object.keys(k.est).length);if(ch.length&&ch.length<cs.length){cs=ch;cv=0;pcores()}
  const m=cs.length>1,erro=(i,s)=>{cv=i;pcores();$('#cx-cor').scrollIntoView({block:'center'});toast(s)};
  for(const [i,k] of cs.entries()){const q=m?` da cor ${k.n||i+1}`:'';if(m&&!k.n)return erro(i,'Escreva o nome desta cor.');if(m&&cs.some((o,j)=>j<i&&nz(o.n)==nz(k.n)))return erro(i,`Já existe a cor ${k.n} nesta peça.`);
   if(!k.fotos.length&&(m||!f.dataset.id))return erro(i,`Escolha pelo menos uma foto${q}.`);if(!Object.keys(k.est).length)return erro(i,`Informe o estoque de pelo menos um tamanho${q}.`)}
  let x=acha(f.dataset.id);const nova=!x;if(nova){x={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),on:true,k:'#161616',...(f.dataset.al?{al:1}:{})};lst(x).unshift(x)}
  Object.assign(x,{n:$('#e-n').value.trim(),leg:$('#e-l').value.trim(),v,promo:p||null,cat:x.al?'Ternos para alugar':$('#e-c').value.trim(),est:{...cs[0].est},novo:!x.al&&$('#e-nv').checked,fotos:[...cs[0].fotos]});if(m){x.cores=structuredClone(cs);junta(x)}else delete x.cores;salva();fecha();if(x.al){aba='ternos';sub='lista'}painel();toast(nova?'Adicionado ao catálogo.':'Mudanças salvas.')};
document.addEventListener('input',e=>{const t=e.target;
 if(t.id=='e-cn'){const b=$('.abc[aria-pressed=true]');if(b)b.lastChild.textContent=t.value.trim()||`Cor ${cv+1}`}
 if(t.id=='bp'){bp=t.value;plista()}
 if(t.dataset.k&&t.type!='file'){(t.dataset.b?L.cfg.ban[t.dataset.b]:L.cfg)[t.dataset.k]=t.value;salva()}});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.dataset.pg){const a=alug(t.dataset.pg),p=t.value=='s';muda(()=>{a.pago=p},p?'Marcado como pago.':'Marcado como não pago.');verAlug(a);$(`[name=pg][value=${t.value}]`).focus();return}
 if(t.id=='e-ck'){leCor();cs[cv].k=t.value;pcores();return}
 if(t.type!='file'||!t.files.length)return;
 try{
  if(t.id=='e-foto'){const k=cs[cv],l=[...t.files].slice(0,4-k.fotos.length);for(const f of l)k.fotos.push(await reduz(f));if($('#cx-cor')&&cs.includes(k)){leCor();pcores()}}
  if(t.id=='c-logo'){L.cfg.logo=await reduz(t.files[0],400,'image/png');salva();painel();toast('Logo salva.')}
  if(t.id=='c-volta'){let o;try{o=JSON.parse(await t.files[0].text())}catch{}t.value='';if(!valida(o))return toast('Esse arquivo não é uma cópia do app.');aba='hoje';muda(()=>{L=migra({...VAZIO(),...o,ver:o.ver,cfg:{...CFG(),...o.cfg}})},'Cópia restaurada.')}
  if(t.dataset.bf){L.cfg.ban[t.dataset.bf].f=await reduz(t.files[0],1600);salva();painel();toast('Banner salvo.')}
 }catch{if($('#cx-cor')){leCor();pcores()}ruim()}});

/* ---------- vídeos tutoriais ---------- */
/* Só para assistir: pelo painel ninguém coloca, edita nem remove vídeo.
   O vídeo é o arquivo videos/<nome>.mp4, ao lado do painel. Título e subtítulo mudam aqui na lista. */
const VIDS=[
 ['cadastrar-cliente','Cadastrar um cliente','Como anotar nome, WhatsApp e as medidas que ele usa.'],
 ['editar-cliente','Achar e editar um cliente','Como buscar pelo nome ou telefone e corrigir o cadastro.'],
 ['nova-condicional','Fazer uma condicional','Como escolher as peças que o cliente leva para provar em casa.'],
 ['acerto-condicional','Fazer o acerto da condicional','Como marcar o que ele devolveu e o que ele comprou.'],
 ['novo-aluguel','Alugar um terno','Como marcar a data do evento e escolher um terno livre.'],
 ['entrega-devolucao','Entregar e receber o terno','Como registrar o pagamento, a retirada e a devolução.'],
 ['agenda-ternos','Ver a agenda dos ternos','Como saber quais ternos estão reservados em cada dia.'],
 ['adicionar-terno','Adicionar um terno','Como cadastrar fotos, valor do aluguel e tamanhos.'],
 ['adicionar-peca','Adicionar uma peça ao site','Como colocar fotos, preço, cores e estoque.'],
 ['lembrar-whatsapp','Lembrar o cliente no WhatsApp','Como avisar do prazo com a mensagem já pronta.'],
 ['dados-loja','Mudar os dados da loja','Como trocar WhatsApp, endereço, logo e fotos do site.'],
 ['copia-seguranca','Guardar uma cópia de segurança','Como baixar a cópia e trazer os dados de volta.']
].map(([id,t,s])=>({id,t,s}));
function pnVid(){
 $('#pn').innerHTML=`<p class="res">Ficou com dúvida? Escolha o vídeo do que você quer fazer.</p><div class="vds">${VIDS.map(x=>`<article class="vd" data-v="${x.id}"><div class="vq"><span class="note">Vídeo em breve</span></div><h3>${esc(x.t)}</h3><p class="note">${esc(x.s)}</p></article>`).join('')}</div>`;
 document.querySelectorAll('.vd').forEach((el,i)=>{const v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-label',VIDS[i].t);v.onloadedmetadata=()=>el.querySelector('.vq').replaceChildren(v);v.src=`videos/${VIDS[i].id}.mp4`})}

function rota(){const h=location.hash.slice(1),cl=h.startsWith('cliente-')&&cliente(h.slice(8));if(dlg.open)fecha();tema();if(cl)pgCliente(cl);else painel();if(arguments[0]!==1)scrollTo(0,0)}
L=EXEMPLO();addEventListener('hashchange',()=>rota());rota();
const carrega=async()=>{const a=await ler('loja');if(!a)return salva();const v=a.ver;if(!(v>=4))await grava('loja-antiga-'+(v||1),a);L=migra({...VAZIO(),...a,ver:v,cfg:{...CFG(),...a.cfg}});if(!(v>=4))await grava('loja',L)};
carrega().then(()=>{if(!dlg.open)rota(1)}).catch(()=>{});
