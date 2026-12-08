'use strict';
const heroes=[
 {name:'Sentinela',role:'Proteção e combate',skill:'Vigor',bonus:4,text:'Enfrenta o perigo de perto e segura a passagem para o grupo.'},
 {name:'Batedor',role:'Exploração e furtividade',skill:'Astúcia',bonus:4,text:'Segue rastros, desvia de armadilhas e encontra caminhos discretos.'},
 {name:'Arcanista',role:'Investigação e magia',skill:'Arcano',bonus:4,text:'Decifra marcas estranhas e percebe o que a névoa esconde.'}
];
const scene={
 path:{heading:'A trilha interrompida',body:'Um vigia sumiu. Na estrada, um lampião apagado balança acima de rastros que levam à mata. Traga uma pista de volta ao posto de Sylvanas.',choices:[['Seguir as pegadas','Astúcia',11,'rastro'],['Examinar o lampião','Arcano',11,'sinal'],['Atravessar pela estrada','Vigor',12,'ponte']]},
 rastro:{heading:'Rastros junto ao riacho',body:'As pegadas vão até um posto abandonado. Sob as tábuas, uma caixa de mensagens foi escondida às pressas.',choices:[['Abrir sem disparar a trava','Astúcia',12,'final'],['Forçar a caixa','Vigor',13,'final']]},
 sinal:{heading:'A chama que não apaga',body:'Você percebe um selo sob o vidro do lampião. A inscrição aponta para um velho marco de estrada.',choices:[['Decifrar o marco','Arcano',12,'final'],['Inspecionar o entorno','Astúcia',13,'final']]},
 ponte:{heading:'A ponte partida',body:'O caminho dá num desfiladeiro. Do outro lado uma bolsa de mensageiro está presa às raízes de um pinheiro.',choices:[['Atravessar pelas vigas','Vigor',12,'final'],['Contornar pela margem','Astúcia',13,'final']]}
};
const screens=[...document.querySelectorAll('[data-screen]')];
function route(){
 const hash=location.hash.slice(1), key=screens.some(x=>x.dataset.screen===hash)?hash:'campanha';
 for(const s of screens)s.hidden=s.dataset.screen!==key;
 document.querySelectorAll('[data-view]').forEach(a=>a.getAttribute('href')==='#'+key?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(hash==='diario')document.getElementById('diario').scrollIntoView();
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
const game=document.getElementById('game');
let hero,clues=0;
function button(label,fn,cls='choice'){const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b}
function start(){
 const label=el('label','Escolha uma ficha pronta');label.htmlFor='hero';
 const select=el('select'); select.id='hero';
 heroes.forEach((h,i)=>{const o=el('option',h.name+' — '+h.skill+' +'+h.bonus);o.value=i;select.append(o)});
 const begin=button('Começar a missão',()=>{hero=heroes[Number(select.value)];clues=0;renderScene('path')},'action');
 game.replaceChildren(label,select,begin);
}
function renderScene(key,msg){
 const node=scene[key], heading=el('h2',node.heading);heading.tabIndex=-1;
 const options=el('div','','choices');
 game.replaceChildren(el('p',hero.name+' · '+clues+' pista(s)','eyebrow'),heading);
 if(msg)game.append(el('p',msg,'result'));
 game.append(el('p',node.body),options);
 for(const [label,skill,dc,next] of node.choices){options.append(button(label+' · '+skill+' CD '+dc,()=>{
   const die=1+Math.floor(Math.random()*20), bonus=hero.skill===skill?hero.bonus:1,total=die+bonus,win=total>=dc;
   if(win)clues++;
   const log=(win?'Sucesso':'Falha')+': '+die+' + '+bonus+' = '+total+' (CD '+dc+').';
   if(next==='final')finish(log);else renderScene(next,log);
 }))}
 heading.focus();
}
function finish(msg){
 const title=el('h2',clues===2?'Relatório completo':clues===1?'Uma pista para Sylvanas':'Uma noite sem respostas');title.tabIndex=-1;
 const end=clues===2?'Você reúne provas e identifica a rota do vigia. O posto tem informações para continuar a busca sem perder a trilha.':clues===1?'Você volta com uma pista parcial. A patrulha vai verificar o que conseguiu descobrir.':'Sem provas, você volta ao posto. O vigia ainda está desaparecido, e o próximo grupo terá de começar pela estrada.';
 game.replaceChildren(el('p',hero.name+' · Fim da demonstração','eyebrow'),title,el('p',msg,'result'),el('p',end),button('Jogar novamente',()=>{start();document.getElementById('hero').focus()},'action'));
 title.focus();
}
start();
