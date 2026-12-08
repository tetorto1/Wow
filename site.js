'use strict';
const screens=[...document.querySelectorAll('[data-screen]')];
function route(){
 const hash=location.hash.slice(1), key=screens.some(x=>x.dataset.screen===hash)?hash:'campanha';
 for(const s of screens)s.hidden=s.dataset.screen!==key;
 document.querySelectorAll('[data-view]').forEach(a=>a.getAttribute('href')==='#'+key?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(hash==='diario'||hash==='azeroth')document.getElementById(hash).scrollIntoView();
 else if(hash)window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);route();
const el=(tag,value,cls='')=>{const x=document.createElement(tag);if(value)x.textContent=value;if(cls)x.className=cls;return x};
const roster=document.getElementById('roster'), filters=document.getElementById('filters'), count=document.getElementById('roster-count');
const tableRoster=[
 ['Tank','Viktor Mournblade','Renegado','Guerreiro Proteção'],
 ['Tank','Gromak Escudo da Terra','Orc','Xamã Aprimoramento'],
 ['Tank','Sir Roland Ashbringer','Renegado','Paladino Proteção'],
 ['Tank','Kael’thar Sunscar','Elfo Sangrento','Caçador de Demônios Vingança'],
 ['Healer','Helena Blackthorn','Renegada','Sacerdotisa Disciplina'],
 ['Healer','Tor’gan Casco de Pedra','Tauren','Druida Restauração'],
 ['Healer','Shen Bao','Pandaren','Monge Tecelão da Névoa'],
 ['DPS','Alistair Frostveil','Renegado','Mago Gelo'],
 ['DPS','Lucien Voss','Renegado','Ladino Assassinato'],
 ['DPS','Morgana Ashveil','Renegada','Bruxa Demonologia'],
 ['DPS','Selene Blackarrow','Renegada élfica','Caçadora Patrulheira Sombria'],
 ['DPS','Cassandra Hollowfaith','Renegada','Sacerdotisa Sombra'],
 ['DPS','Edmund Deathguard','Renegado','Guerreiro Fúria'],
 ['DPS','Zul’jarek Voz da Tempestade','Troll','Xamã Elemental']
];
const labels={Todos:'Todas as funções',Tank:'Tank',Healer:'Healer',DPS:'DPS'};
function showRoster(filter){
 const view=tableRoster.map((row,i)=>({row,i})).filter(({row})=>filter==='Todos'||row[0]===filter);
 for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.role===filter));
 count.textContent=view.length+' '+(view.length===1?'personagem':'personagens');
 roster.replaceChildren(...view.map(({row:[role,name,ancestry,className],i})=>{
   const a=el('article','','tile');const title=el('h2',name);
   a.append(el('span',role+' · Nº '+String(i+1).padStart(2,'0'),'eyebrow'),title,el('p',ancestry+' · '+className,'small'));
   return a;
 }));
}
for(const role of Object.keys(labels)){
 const b=button(labels[role],()=>showRoster(role));b.dataset.role=role;filters.append(b);
}
showRoster('Todos');

function button(label,fn,cls='choice'){
 const b=el('button',label,cls);
 b.type='button';b.addEventListener('click',fn);return b;
}
