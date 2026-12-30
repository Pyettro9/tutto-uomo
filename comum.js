/* Parte comum ao site e ao painel: datas, catálogo de exemplo, cores, armazenamento e utilidades.
   Nada de clientes aqui: este arquivo também é aberto por quem visita o site. */
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${{cab:'M12 9V7.500a2.200 2.200 0 1 0-2.200-2.200M12 9L3 16v2h18v-2z',busca:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5',cor:'M12 20S3 14.5 3 8.6A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.6C21 14.500 12 20 12 20z',bag:'M5 8h14l1 13H4zM9 11V6a3 3 0 0 1 6 0v5',loja:'M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6',fone:'M4 20l1.300-4A8.500 8.500 0 1 1 8.500 19zM9 9q1 4 6 6',cam:'M2 6h12v11H2zM14 10h4l4 4v3h-8M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',ok:'M12 3l8 3v6q0 6-8 9-8-3-8-9V6zM8.500 12l2.500 2.500 4.500-5',e:'M15 5l-7 7 7 7',d:'M9 5l7 7-7 7'}[n]}"/></svg>`;

/* ---------- datas (texto AAAA-MM-DD, sempre no horário local) ---------- */
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hoje=()=>iso(new Date());
const dt=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const soma=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const dif=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const dia=s=>s?dt(s).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}):'';
const diaS=s=>s?dt(s).toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'}).replace('.',''):'';
const novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

const CORES=['#c9ab6e','#e0c48a','#b98d5a','#c8c8c8','#ffffff','#5fa9ab'];

/* ---------- dados iniciais ---------- */
const it=(n,cat,v,promo,f,leg,est,novo=false)=>({n,cat,v,promo,leg,est,novo,on:true,k:'#161616',fotos:f.map(x=>'fotos/'+x+'.jpg')});
const te=(n,v,f,leg,est)=>({al:1,n,cat:'Ternos para alugar',v,promo:null,leg,est,novo:false,on:true,k:'#161616',fotos:['fotos/'+f+'.jpg']});
const LOGO='fotos/logo.png',BAN=['fotos/terno-cinza.jpg','fotos/banner-loja.jpg'];
const CFG=()=>({nome:'Tutto Uomo',fone:'',insta:'tuttouomo.mcu',end:'Rua Coronel José Pedro, 209, Centro, Manhuaçu',hora:'',faixa:'Locação e venda de ternos em Manhuaçu',cor:CORES[0],logo:LOGO,prazo:'3',antes:'2',depois:'1',limp:'2',
 ban:[{t:'O terno certo para a data',s:'Escolha o modelo e confira se está livre no dia do evento.',f:BAN[0]},{t:'Moda masculina todo dia',s:'Camisas, polos, calças, jaquetas e calçados.',f:BAN[1]}]});
const VAZIO=()=>({ver:4,cfg:CFG(),itens:[],ternos:[],clientes:[],conds:[],alugs:[]});
/* peças de exemplo que a loja tem em mais de uma cor: um anúncio só, cada cor com fotos e estoque próprios */
const demoCores=a=>{const i=n=>a.itens.find(x=>x.id==n),f=x=>'fotos/'+x+'.jpg',ig=(x,...n)=>x&&!x.cores&&x.fotos.length==1&&n.map(f).includes(x.fotos[0]);
 const dois=(x,n,leg,[n1,k1,f1],[n2,k2,f2,est])=>{if(n)x.n=n;x.leg=leg;x.cores=[{id:'c1',n:n1,k:k1,fotos:[f(f1)],est:{...x.est}},{id:'c2',n:n2,k:k2,fotos:[f(f2)],est}];junta(x)};
 let x=i('pv5');if(ig(x,'polo-creme'))dois(x,x.n=='Polo creme com friso'?'Polo Dudalina':'','Polo de malha com bordado no peito.\nA creme tem friso escuro na gola.',['Creme','#dcc6a0','polo-friso-creme'],['Marrom','#43261a','polo-friso-marrom',{P:1,M:2,G:3}]);
 x=i('pv7');if(ig(x,'camiseta-creme'))dois(x,x.n=='Camiseta creme'?'Camiseta Dudalina':'','Camiseta de gola redonda com bordado no peito.',['Creme','#dcc6a0','camiseta-lisa-creme'],['Marrom','#7a4023','camiseta-lisa-marrom',{M:3,G:3,GG:2}]);
 x=i('pv18');if(ig(x,'porta-cartao'))dois(x,'','Porta-cartão de couro com chaveiro, na caixinha de presente.',['Marrom','#5c2b27','porta-cartao-marrom'],['Azul-marinho','#17233f','porta-cartao-marinho',{'Único':4}]);
 x=i('pv8');const y=i('pv25'),uso=[...a.conds,...a.alugs].some(k=>k.itens.some(t=>t.id=='pv25'));
 if(ig(x,'jaqueta-cinza')&&ig(y,'jaqueta-marinho')&&!uso){dois(x,x.n=='Jaqueta matelassê cinza'?'Jaqueta matelassê':'','Jaqueta acolchoada com zíper e gola alta.',['Cinza','#7d7d82','jaqueta-cinza'],['Azul-marinho','#1c2133','jaqueta-marinho',y.est]);a.itens=a.itens.filter(t=>t!=y)}
 return a};
const CATALOGO=()=>{const L={...VAZIO()};
 L.itens=[
 it('Camisa social com colarinho','Camisas',189.9,null,['camisa-gravata'],'Camisa social azul-acinzentada de manga longa.\nVai com terno e gravata.',{P:2,M:4,G:3,GG:2},true),
 it('Camisa preta gola padre','Camisas',169.9,null,['camisa-preta'],'Camisa preta de manga longa, gola padre e botões claros.',{P:2,M:4,G:3},true),
 it('Jaqueta de sarja bege','Jaquetas',299.9,null,['jaqueta-bege'],'Jaqueta de sarja bege, com dois bolsos no peito e botões.',{M:2,G:2,GG:1},true),
 it('Mocassim de couro caramelo','Calçados',279.9,null,['mocassim-caramelo'],'Mocassim caramelo com costura aparente e sola clara.',{'39':1,'40':2,'41':2,'42':2},true),
 it('Camisa clara manga longa','Camisas',159.9,null,['camisa-clara'],'Camisa em tom claro, de caimento solto.',{P:2,M:3,G:3,GG:2}),
 it('Polo creme com friso','Polos',129.9,null,['polo-creme'],'Polo creme com friso escuro na gola.\nTambém na cor marrom.',{P:3,M:4,G:4,GG:2}),
 it('Polo azul-marinho','Polos',129.9,99.9,['polo-marinho'],'Polo azul-marinho com gola branca e detalhe vermelho.',{P:2,M:3,G:3}),
 it('Camiseta creme','Camisetas',89.9,79.9,['camiseta-creme'],'Camiseta creme de gola redonda.\nTambém na cor marrom.',{P:4,M:6,G:5,GG:3}),
 it('Jaqueta matelassê cinza','Jaquetas',349.9,299.9,['jaqueta-cinza'],'Jaqueta acolchoada cinza, com zíper e gola alta.',{M:2,G:2}),
 it('Calça de sarja','Calças',199.9,null,['calca-sarja'],'Calça de sarja nas cores bege, marinho e preta.\nDiga a cor no pedido.',{'38':3,'40':4,'42':3,'44':2}),
 it('Calça social grafite','Calças',219.9,null,['calca-social'],'Calça social grafite de corte ajustado.',{'38':2,'40':3,'42':3,'44':2}),
 it('Bermuda estampada','Bermudas',149.9,null,['bermuda-estampada'],'Bermuda escura com estampa geométrica miúda.',{'38':2,'40':3,'42':3}),
 it('Bermuda listrada azul','Bermudas',139.9,null,['bermuda-listrada'],'Bermuda azul com listras finas.',{P:2,M:4,G:3}),
 it('Sapato social marrom','Calçados',349.9,null,['sapato-social'],'Sapato social marrom-escuro de amarrar.\nCombina com terno azul ou cinza.',{'39':1,'40':2,'41':2,'42':1,'43':1}),
 it('Slip-on de couro preto','Calçados',249.9,null,['slip-on-preto'],'Slip-on preto de couro, com sola branca.',{'39':1,'40':2,'41':2,'42':2}),
 it('Blazer cinza','Jaquetas',459.9,null,['blazer-cinza'],'Blazer cinza com trama miúda e bolso com aba.',{'48':1,'50':2,'52':1}),
 it('Mochila de couro','Acessórios',329.9,null,['mochila-couro'],'Mochila escura com bolso externo e zíper.',{'Único':3}),
 it('Cinto de couro','Acessórios',119.9,null,['cinto-couro'],'Cinto de couro com fivela de metal.',{'Único':6},true),
 it('Porta-cartão com chaveiro','Acessórios',99.9,null,['porta-cartao'],'Porta-cartão de couro com chaveiro, na caixinha de presente.\nMarrom ou azul-marinho, diga a cor no pedido.',{'Único':8},true),
 it('Gravata listrada','Acessórios',79.9,null,['gravata-listrada'],'Gravata azul-marinho com listras vinho e brancas.',{'Único':5}),
 it('Gravata-borboleta','Acessórios',69.9,null,['gravata-borboleta'],'Gravata-borboleta escura acetinada.',{'Único':5}),
 it('Suspensório bege','Acessórios',89.9,null,['suspensorio'],'Suspensório bege com presilhas de metal.',{'Único':4}),
 it('Abotoadura prateada','Acessórios',89.9,null,['abotoadura'],'Par de abotoaduras quadradas com flor-de-lis.',{'Único':4}),
 it('Camisa praia manga curta','Camisas',159.9,null,['camisa-praia'],'Camisa estampada com paisagem de praia.',{P:2,M:3,G:3},true),
 it('Camisa folhagem manga curta','Camisas',159.9,null,['camisa-folhagem'],'Camisa clara com estampa de folhagem.',{M:3,G:3,GG:2}),
 it('Jaqueta matelassê marinho','Jaquetas',349.9,null,['jaqueta-marinho'],'Jaqueta acolchoada azul-marinho, com zíper.',{M:2,G:2,GG:1}),
 it('Tênis de couro caramelo','Calçados',329.9,null,['tenis-caramelo'],'Tênis caramelo com sola branca.',{'39':1,'40':2,'41':2,'42':1}),
 it('Tênis branco e cinza','Calçados',299.9,null,['tenis-branco'],'Tênis branco com detalhes em cinza.',{'39':1,'40':2,'41':2,'42':2}),
 it('Polo amarela','Polos',129.9,null,['polo-amarela'],'Polo amarela lisa.',{P:2,M:4,G:3}),
 it('Polo branca com friso','Polos',139.9,null,['polo-branca'],'Polo branca com friso escuro na gola.',{P:2,M:3,G:3,GG:2}),
 it('Camiseta marinho estampada','Camisetas',99.9,null,['camiseta-lobo'],'Camiseta azul-marinho com estampa no peito.',{P:2,M:4,G:4}),
 it('Camiseta caramelo','Camisetas',89.9,null,['camiseta-caramelo'],'Camiseta caramelo de gola redonda.',{P:2,M:4,G:3,GG:2}),
 it('Calça clara','Calças',219.9,null,['calca-clara'],'Calça clara de corte solto.',{'38':2,'40':3,'42':2}),
 it('Calça jeans clara','Calças',199.9,null,['calca-jeans'],'Calça jeans clara de corte ajustado.',{'38':2,'40':3,'42':3,'44':1})
 ].map((x,i)=>({id:'pv'+i,...x}));
 L.ternos=[
 te('Terno cinza',220,'terno-cinza','Paletó e calça cinza, lapela média.\nServe para casamento, formatura e trabalho.',{46:1,48:2,50:2,52:1,54:1}),
 te('Terno azul xadrez com colete',290,'terno-xadrez','Paletó, colete e calça azuis com xadrez fino.\nBom para noivo e padrinho.',{46:1,48:1,50:2,52:2}),
 te('Terno cinza-claro com colete',260,'terno-claro','Paletó e colete cinza-claros.\nCombina com evento de dia.',{48:1,50:1,52:1}),
 te('Terno bege com colete',260,'terno-bege','Paletó, colete e calça bege.\nPara casamento no campo ou à tarde.',{48:1,50:1,54:1}),
 te('Terno azul royal com colete',290,'terno-royal','Paletó, colete e calça azul royal.\nPara noivo e formatura.',{48:1,50:1,52:1}),
 te('Terno chumbo',240,'terno-chumbo','Paletó e calça chumbo de corte ajustado.',{50:1,52:1})
 ].map((x,i)=>({id:'tv'+i,...x}));
 return demoCores(L)};
/* cor: x.cores guarda nome, tom, fotos e estoque de cada uma. x.est e x.fotos são o resumo da peça (soma e capa) */
const temCor=x=>!!x?.cores?.length,corDe=(x,c)=>temCor(x)?x.cores.find(k=>k.id==c):null;
const capa=x=>x.cores.find(k=>Object.values(k.est).some(n=>n>0))||x.cores[0];
const junta=x=>{if(!temCor(x))return;x.est={};for(const k of x.cores)for(const t in k.est)x.est[t]=(x.est[t]||0)+k.est[t];x.fotos=[...capa(x).fotos]};
const estC=(x,c)=>temCor(x)?(corDe(x,c)||x.cores[0]).est:x.est;
const mexe=(i,d)=>{const x=acha(i.id);if(!x)return;const e=estC(x,i.c);e[i.t]=Math.max(0,(e[i.t]||0)+d);junta(x)};
const igual=(a,b)=>a.id==b.id&&a.t==b.t&&(a.c||'')==(b.c||'');
const tc=i=>(i.cn?i.cn+', tamanho ':'Tamanho ')+i.t,det=i=>(i.cn?i.cn+', ':'')+i.t;
const bola=k=>`<i class="bola" style="background:${esc(k)}"></i>`;
const TAMS=['PP','P','M','G','GG','G1','G2','36','37','38','39','40','41','42','43','44','45','46','48','50','52','54','56','58','60','Único'];
const TAMT=['44','46','48','50','52','54','56','58','60'];
/* ---------- armazenamento (neste aparelho) ---------- */
const abre=()=>new Promise((ok,no)=>{const r=indexedDB.open('tutto-uomo',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
let bd=null;
const ler=async k=>{bd??=await abre();return new Promise((ok,no)=>{const r=bd.transaction('k').objectStore('k').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})};
const grava=async(k,v)=>{bd??=await abre();return new Promise((ok,no)=>{const t=bd.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})};
let L=CATALOGO();
const canal='BroadcastChannel' in self?new BroadcastChannel('tutto-uomo'):null;

/* ---------- utilidades ---------- */
const $=s=>document.querySelector(s),app=$('#app'),dlg=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}).replace(/\u00a0/g,' ');
const nz=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const slug=s=>nz(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const preco=x=>x.promo||x.v,off=x=>x.promo?Math.round((1-x.promo/x.v)*100):0;
const tams=x=>TAMS.filter(t=>x.est[t]!=null),qtd=x=>tams(x).reduce((s,t)=>s+x.est[t],0);
const acha=i=>L.itens.find(x=>x.id==i)||L.ternos.find(x=>x.id==i),lst=x=>x.al?L.ternos:L.itens,visT=()=>L.ternos.filter(x=>x.on),vis=()=>L.itens.filter(x=>x.on),cats=(l=vis())=>[...new Set(l.map(x=>x.cat))];
const foto=(x,j=0)=>x.fotos[j]?`<img src="${esc(x.fotos[j])}" alt="${esc(x.n)}">`:'<span class="note">Sem foto</span>';
const ftC=(x,c)=>{const k=corDe(x,c);return `<div class="ft" style="--k:${esc(x.k)}">${foto(k?{n:`${x.n}, ${k.n}`,fotos:k.fotos}:x)}</div>`};
const ft=(x,j)=>`<div class="ft" style="--k:${esc(x.k)}">${foto(x,j)}</div>`;
let tt;const toast=(m,b,f)=>{const t=$('#toast');clearTimeout(tt);t.innerHTML=`<span>${esc(m)}</span>`+(b?`<button>${b}</button>`:'');if(b)t.lastChild.onclick=()=>{t.hidden=true;f()};t.hidden=false;(dlg.open?dlg:document.body).append(t);tt=setTimeout(()=>t.hidden=true,b?8000:3000)};
const janela=h=>{document.body.append($('#toast'));dlg.innerHTML=`<div class="in">${h}</div>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0};
const fecha=()=>{document.body.append($('#toast'));dlg.close()};
const hd=t=>`<div class="hd"><h2>${esc(t)}</h2><button type="button" data-a="fechar">Fechar</button></div>`;
const foneBr=s=>{const d=String(s).replace(/\D/g,'').replace(/^0+/,'');return d.length==10||d.length==11?'55'+d:d.length>11?d:''},fone=()=>foneBr(L.cfg.fone);
const zap=t=>`https://wa.me/${fone()}?text=${encodeURIComponent(t)}`;
const ir=h=>{location.hash=h};
const marca=()=>{const [a,...b]=L.cfg.nome.trim().split(/\s+/),n=`<span><span class="n1">${esc(a||'')}</span>${b.length?` <span class="n2">${esc(b.join(' '))}</span>`:''}</span>`;return !L.cfg.logo?n:L.cfg.logo==LOGO?`<img src="${LOGO}" alt="">${n}`:`<img src="${esc(L.cfg.logo)}" alt="${esc(L.cfg.nome)}">`};

/* ---------- regras que as duas páginas usam ---------- */
const N=k=>Math.max(0,parseInt(L.cfg[k])||0);
const sum=(l,f=x=>x)=>l.reduce((s,x)=>s+f(x),0);
const plur=(n,a,b)=>`${n} ${n==1?a:b}`;
/* período em que o terno não pode sair de novo: da retirada até a devolução, mais os dias de preparo */
const ocupa=a=>{if(a.st=='cancelado')return null;const h=hoje(),i=a.retR&&a.retR<a.ret?a.retR:a.ret;
 const f=a.st=='devolvido'?a.devR:a.st=='retirado'&&a.dev<h?h:a.dev;return {i,f,p:soma(f,N('limp'))}};
const usos=(id,t,d,menos)=>L.alugs.filter(a=>{if(a.id==menos)return false;const o=ocupa(a);return o&&d>=o.i&&d<=o.p&&a.itens.some(x=>x.id==id&&x.t==t)});
const livres=(x,t,ini,fim,menos)=>{const e=x.est[t]||0;let m=0;const ate=soma(fim,N('limp'));for(let d=ini,k=0;d<=ate&&k<400;d=soma(d,1),k++)m=Math.max(m,sum(usos(x.id,t,d,menos),a=>a.itens.filter(y=>y.id==x.id&&y.t==t).length));return e-m};

/* ---------- ações: cada página acrescenta as suas ---------- */
const tema=()=>document.documentElement.style.setProperty('--c',L.cfg.cor);
const A={ir:t=>{if(location.hash=='#'+t.dataset.h)rota();else ir(t.dataset.h)},fechar:fecha},F={};
document.addEventListener('click',e=>{if(e.target==dlg&&!$('[data-fixo]'))return fecha();const t=e.target.closest('[data-a]');if(t)A[t.dataset.a]?.(t)});
document.addEventListener('submit',e=>{e.preventDefault();F[e.target.id]?.(e.target)});
/* a outra página mudou alguma coisa: busca de novo. O aviso vem pelo canal ou ao voltar para esta aba */
const atual=async()=>{const a=await ler('loja');if(!(a?.rev>(L.rev||0)))return;await carrega();if(!dlg.open)rota(1)};
if(canal)canal.onmessage=()=>atual().catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)atual().catch(()=>{})});
