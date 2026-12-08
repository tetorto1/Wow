'use strict';
(() => {
const data=window.PHARK_LIVRO||[], $=id=>document.getElementById(id);
const groups=[
 ['Jogadores',[
  ['especies','♜','Espécies'],['classes','⚔','Classes'],['talentos','✦','Talentos'],['opcoes','◇','Opções e características'],['antecedentes','☷','Antecedentes e origens'],['equipamentos','⛨','Equipamentos'],['magias','✧','Magias'],['rolar','⚄','Gerador de atributos']
 ]],
 ['Regras e cenário',[
  ['aventuras','⚑','Aventuras'],['livros','▤','Livros'],['regras','§','Regras e ações'],['condicoes','◉','Condições'],['criaturas','♞','Bestiário'],['campanha','⚑','Aventuras da campanha']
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
 for(const [key,glyph,label] of items){const b=el('button',null,'lib-tile');b.type='button';const icon=el('span',glyph,'lib-icon');icon.setAttribute('aria-hidden','true');b.append(icon,el('span',label));b.addEventListener('click',()=>{query.value='';current=key;refresh(true)});holder.append(b)}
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
query.oninput=()=>{current='';refresh()};
$('lib-clear').onclick=()=>{current='';query.value='';refresh();query.focus()};
$('lib-roll').onclick=()=>{
 const rolled=Array.from({length:6},()=>{const dice=Array.from({length:4},()=>1+Math.floor(Math.random()*6)).sort((a,b)=>b-a);return el('li',dice.slice(0,3).reduce((a,b)=>a+b,0)+' · dados '+dice.join(', '))});
 $('lib-rolls').replaceChildren(...rolled);
};
refresh();
})();
