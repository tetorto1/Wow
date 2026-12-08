'use strict';
(() => {
const data=window.PHARK_LIVRO||[], $=id=>document.getElementById(id);
const groups=[
 ['Jogadores',[
  ['especies','♜','Espécies'],['classes','⚔','Classes'],['talentos','✦','Talentos'],['opcoes','◇','Opções e características'],['antecedentes','☷','Antecedentes e origens'],['equipamentos','⛨','Equipamentos'],['magias','✧','Magias'],['rolar','⚄','Gerador de atributos']
 ]],
 ['Regras e cenário',[
  ['aventuras','⚑','Aventuras'],['livros','▤','Livro'],['regras','§','Regras e ações'],['condicoes','◉','Condições'],['criaturas','♞','Bestiário'],['campanha','⚑','Aventuras da campanha']
 ]]
];
const names=new Map(groups.flatMap(g=>g[1].map(([key,glyph,name])=>[key,name])));
const fold=t=>t.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
const words=k=>fold(k).trim().split(/\s+/).filter(Boolean);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const query=$('lib-q'), cat=$('lib-categories'), panel=$('lib-results-panel'), roller=$('lib-roller');
let current='',shown=0;
const rows=data.map(x=>({...x,search:fold([x.nome,x.original,x.resumo,names.get(x.categoria), ...Object.values(x.campos||{})].filter(Boolean).join(' '))}));
const collator=new Intl.Collator('pt-BR');
for(const [heading,items] of groups){
 const sec=el('section',null,'lib-section'); sec.append(el('h2',heading));
 const holder=el('div',null,'lib-grid');
 for(const [key,glyph,label] of items){const b=el('button',null,'lib-tile');b.type='button';const icon=el('span',glyph,'lib-icon');icon.setAttribute('aria-hidden','true');b.append(icon,el('span',label));b.addEventListener('click',()=>{if(key==='rolar'){query.value='';current=key;refresh(true)}else openCatalog(key,b)});holder.append(b)}
 sec.append(holder);cat.append(sec);
}
function card(x){
 const box=el('details',null,'lib-card'),sum=el('summary'),title=el('strong',x.nome);sum.append(title,el('span',x.pagina?'p. '+x.pagina:names.get(x.categoria),'small'));box.append(sum);
 const body=el('div',null,'lib-card-body');if(x.original&&x.original!==x.nome)body.append(el('p','No livro: '+x.original,'small'));
 body.append(el('p',x.resumo||('Verbete de '+names.get(x.categoria).toLowerCase()+' no suplemento.')));
 if(x.campos){const dl=el('dl');for(const [label,value] of Object.entries(x.campos))dl.append(el('dt',label),el('dd',value));body.append(dl)}
 if(x.pagina)body.append(el('p','Fonte: D&D: World of Warcraft, p. '+x.pagina+' (numeração impressa).','small'));box.append(body);
 return box;
}
function refresh(focus=false,more=false){
 const terms=words(query.value), showRoll=current==='rolar'&&!terms.length, home=!current&&!terms.length;
 cat.hidden=!home;panel.hidden=home||showRoll;roller.hidden=!showRoll;
 if(showRoll){if(focus)$('lib-roll-title').focus();return}
 if(home)return;
 const label=current&&current!=='rolar'?names.get(current):'Resultados da busca';
 const hits=rows.filter(x=>(!current||current==='rolar'||current===x.categoria)&&terms.every(y=>x.search.includes(y))).sort((a,b)=>collator.compare(a.nome,b.nome));
 shown=more?shown+36:36;
 $('lib-heading').textContent=label;
 $('lib-counter').textContent=hits.length===1?'1 verbete':hits.length+' verbetes';
 const list=$('lib-results'), previous=list.childElementCount; if(!more)list.replaceChildren();
 if(more)list.querySelector('.lib-more')?.remove();
 if(!hits.length)list.append(el('p','Nenhum verbete encontrado. Tente o nome em português ou em inglês.'));
 else list.append(...hits.slice(more?previous-1:0,shown).map(card));
 if(hits.length>shown){const next=el('button','Mostrar mais','choice lib-more');next.type='button';next.onclick=()=>{refresh(false,true);list.children[previous===0?36:Math.min(list.childElementCount-1,shown-36)]?.querySelector('summary')?.focus()};list.append(next)}
 if(focus)$('lib-heading').focus();
}
const catalog=$('catalog-reader'), innerQuery=$('catalog-q'), filterBox=$('catalog-filters'), menu=$('catalog-list'), article=$('catalog-detail');
const filtersFor={especies:[['Tipo de criatura','Tipo de criatura'],['Deslocamento','Deslocamento']],magias:[['Círculo','Círculo'],['Escola','Escola']],equipamentos:[['Raridade','Raridade'],['Tipo','Tipo']],talentos:[['Tipo','Tipo de talento']],antecedentes:[['Tipo','Tipo de opção']],opcoes:[['Classe','Classe']],criaturas:[['Tipo no livro','Tipo no livro'],['ND','Nível de desafio']]};
let activeRows=[], selected=null, filterControls=[], trigger=null, detailTab='campos';
function openCatalog(key,button){
 trigger=button;selected=null;detailTab='campos';
 $('catalog-title').textContent=names.get(key);
 innerQuery.value='';
 activeRows=rows.filter(x=>x.categoria===key).sort((a,b)=>key==='livros'?a.pagina-b.pagina:collator.compare(a.nome,b.nome));
 filterBox.replaceChildren();filterControls=[];
 for(const [field,label] of filtersFor[key]||[]){
  const values=[...new Set(activeRows.map(row=>row.campos?.[field]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR',{numeric:true}));
  if(values.length<2)continue;
  const shell=el('label',label,'catalog-filter'), select=el('select');
  const all=el('option','Todos');all.value='';select.append(all);
  for(const value of values){const option=el('option',value);option.value=value;select.append(option)}
  select.addEventListener('change',()=>renderCatalog(true));shell.append(select);filterBox.append(shell);filterControls.push([field,select]);
 }
 filterBox.hidden=!filterControls.length;
 renderCatalog(true);catalog.showModal();innerQuery.focus();
}
function renderCatalog(restoreScroll){
 const terms=words(innerQuery.value);
 const visible=activeRows.filter(x=>terms.every(t=>x.search.includes(t))&&filterControls.every(([field,control])=>!control.value||x.campos?.[field]===control.value));
 $('catalog-count').textContent=visible.length+(visible.length===1?' verbete':' verbetes');
 $('catalog-clear').disabled=!innerQuery.value&&!filterControls.some(([,control])=>control.value);
 if(!visible.includes(selected)){selected=visible[0]??null;detailTab='campos';}
 $('catalog-count').textContent=selected?.categoria==='livros'?visible.length+(visible.length===1?' seção do guia':' seções do guia'):$('catalog-count').textContent;
 menu.replaceChildren(...visible.map(row=>{
  const li=el('li'), b=el('button',null,'catalog-record');b.type='button';
  b.append(el('span',row.nome),el('span',row.pagina?'p. '+row.pagina:'Mesa','small'));
  b.setAttribute('aria-current',row===selected?'true':'false');
  b.addEventListener('click',()=>{selected=row;detailTab='campos';for(const other of menu.querySelectorAll('button'))other.setAttribute('aria-current',other===b?'true':'false');renderEntry();});
  li.append(b);return li;
 }));
 if(restoreScroll)menu.scrollTop=0;
 renderEntry();
}
function renderEntry(focusTab=false){
 article.replaceChildren();
 if(!selected){article.append(el('h3','Nenhum verbete encontrado'),el('p','Altere a busca ou limpe os filtros.'));return;}
 const x=selected, heading=el('div',null,'catalog-entry-head');
 heading.append(el('h3',x.nome),el('span',x.pagina?'p. '+x.pagina:'Campanha','small'));article.append(heading);
 if(x.categoria==='livros'){
  article.append(el('p','Guia de leitura em português · resumo por capítulo','catalog-book-tag'));
  const official=el('a','Consultar edição oficial no D&D Beyond','catalog-source-link');
  official.href='https://www.dndbeyond.com/sources/dnd/wow';official.target='_blank';official.rel='noopener noreferrer';
  article.append(official);
 }
 const controls=el('div',null,'catalog-tabs');
 const fields=Object.entries(x.campos||{});
 for(const [tab,label] of [['campos',x.categoria==='livros'?'Guia de leitura':'Características'],['info','Informações']]){
  if(tab==='campos'&&!fields.length)continue;
  const b=el('button',label,'choice');b.type='button';b.dataset.tab=tab;b.setAttribute('aria-pressed',String(tab===(fields.length?detailTab:'info')));
  b.addEventListener('click',()=>{detailTab=tab;renderEntry(true)});controls.append(b);
 }
 article.append(controls);
 if(fields.length&&detailTab==='campos'){
  const facts=el('dl',null,'catalog-facts');for(const [label,value] of fields)facts.append(el('dt',label),el('dd',value));article.append(facts);
  if(x.resumo)article.append(el('p',x.resumo));
 }else{
  if(x.resumo)article.append(el('p',x.resumo));
  const ref=el('dl',null,'catalog-facts');
  if(x.original&&x.original!==x.nome)ref.append(el('dt','Nome no livro'),el('dd',x.original));
  ref.append(el('dt','Fonte'),el('dd',x.pagina?'D&D: World of Warcraft · Wizards of the Coast':'Diário da campanha'));
  if(x.pagina)ref.append(el('dt','Página impressa'),el('dd',String(x.pagina)));
  article.append(ref);
 }
 if(focusTab)controls.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
 article.scrollTop=0;
}
innerQuery.addEventListener('input',()=>renderCatalog(true));
$('catalog-clear').onclick=()=>{innerQuery.value='';for(const [,control] of filterControls)control.value='';renderCatalog(true);innerQuery.focus()};
catalog.addEventListener('close',()=>{trigger?.focus({preventScroll:true});trigger=null});
window.addEventListener('hashchange',()=>{if(catalog.open)catalog.close()});
query.oninput=()=>{current='';refresh()};
$('lib-clear').onclick=()=>{current='';query.value='';refresh();query.focus()};
$('lib-roll').onclick=()=>{
 const rolled=Array.from({length:6},()=>{const dice=Array.from({length:4},()=>1+Math.floor(Math.random()*6)).sort((a,b)=>b-a);return el('li',dice.slice(0,3).reduce((a,b)=>a+b,0)+' · dados '+dice.join(', '))});
 $('lib-rolls').replaceChildren(...rolled);
};
refresh();
})();
