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
const roleArt={
 Tank:'<path d="M16 2 28 7l-2 12c-1.8 5.8-6.2 8.4-10 11-4.1-2.3-8.8-5.4-10-11L4 7Z" fill="#263645" stroke="#e6bc71" stroke-width="1.7"/><path d="M16 6l8 3-1.2 9c-1.3 3.1-4 5.9-6.8 8-3-2.3-5.4-4.7-6.7-8L8 9Z" fill="#689ed3"/><path d="M16 6v20c2.8-2 5.5-4.9 6.8-8L24 9Z" fill="#396b9d"/><path d="m13 13 3-3 3 3-3 3z" fill="#d9eafa"/>',
 Healer:'<path d="M11 3h10v8h8v10h-8v8H11v-8H3V11h8Z" fill="#60b96b" stroke="#d4f5c4" stroke-width="1.7"/><path d="M12 4h7v4h-5v6H5v-2h7z" fill="#a0eba1"/><path d="M20 19h8v1h-8v8h-2v-9Z" fill="#2e7347"/>',
 DPS:'<path d="m6 3 4 1 14 15-3 3L7 8z" fill="#dce9ee" stroke="#a47e4c" stroke-width="1.2"/><path d="m26 3-4 1L8 19l3 3L25 8z" fill="#f0f5ee" stroke="#a47e4c" stroke-width="1.2"/><path d="m17.5 20 5-5m-13 0 5 5" stroke="#e3ac56" stroke-width="2.4" stroke-linecap="round"/><path d="m20 20 5 5m-13-5-5 5" stroke="#9c513a" stroke-width="3.2" stroke-linecap="round"/><path d="m25 25 2 2m-20-2-2 2" stroke="#e3ac56" stroke-width="2.3" stroke-linecap="round"/>'
};
function roleIcon(role){
 const holder=el('span',null,'role-icon');holder.setAttribute('aria-hidden','true');
 holder.innerHTML='<svg viewBox="0 0 32 32" focusable="false" xmlns="http://www.w3.org/2000/svg">'+roleArt[role]+'</svg>';
 return holder;
}
function showRoster(filter){
 const order=['Tank','Healer','DPS'];
 const groups=order.filter(role=>filter==='Todos'||filter===role).map(role=>[role,tableRoster.filter(row=>row[0]===role)]);
 const total=groups.reduce((n,[,rows])=>n+rows.length,0);
 for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.role===filter));
 count.textContent=total+' '+(total===1?'personagem':'personagens');
 roster.replaceChildren(...groups.map(([role,rows])=>{
   const section=el('section',null,'roster-group');
   const h=el('h2',role), id='roster-role-'+role.toLowerCase();
   h.id=id;section.setAttribute('aria-labelledby',id);h.prepend(roleIcon(role));
   const banner=el('div',null,'roster-role');
   banner.append(h,el('span',rows.length+' '+(rows.length===1?'personagem':'personagens'),'small'));
   const grid=el('div',null,'roster');
   grid.append(...rows.map(([,name,ancestry,className])=>{
     const a=el('article','','tile'), title=el('h3',name);
     a.append(title,el('p',ancestry+' · '+className,'small'));
     return a;
   }));
   section.append(banner,grid);
   return section;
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
