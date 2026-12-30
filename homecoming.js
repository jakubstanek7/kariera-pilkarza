// The reward for a finished story, the town that grows with its star, and the boy who gets the number.
const hubFree=()=>UI.screen==='game'&&UI.tab==='game'&&!UI.sub&&!!G?.p;
// ----- Moc za historię -----
const giftTime=()=>hubFree()&&giftOpen(G);
function giftWindow(){
 const o=originOf(G);
 return `<div class=ov data-keep=gift><div class="bx homeBox"><img class=originWon src="${originPicture(G.origin.id)}" alt=""><h2>Twoja historia daje Ci moc</h2><p>${esc(o.prize)}. Wybierz jedną nagrodę. Zostaje z Tobą do końca kariery.</p>
 <div class=pathPick>${originGifts(G).map(([id,i,name,note])=>`<button data-a=origingift data-k=${id}><i aria-hidden=true>${i}</i><span><b>${name}</b><small>${note}</small></span></button>`).join('')}</div></div></div>`;
}
const GIFT_NAMES={skills:['💪','Wielki krok','Dwie najważniejsze umiejętności +3 na stałe.'],young:['⏳','Wieczna młodość','Starzejesz się 2 lata wolniej niż inni.'],iron:['🛡️','Zdrowie ze stali','O 30% mniej kontuzji do końca kariery.']};
const giftName=id=>GIFT_NAMES[id][1];
function giftLine(){
 const g=GIFT_NAMES[G.origin?.gift];return g?`<p class=originBonus><b>${g[0]} ${g[1]}.</b> ${g[2]}</p>`:'';
}
// ----- Miasto rośnie -----
const TOWN_STEPS=[null,
 ['Pełny stadion','Miasto wyszło na ulice','Pierwszy raz od lat zabrakło biletów. Dzieci siedzą na płocie, a starsi panowie na dachu garażu.'],
 ['Nowa trybuna','Miasto buduje dla Ciebie','Odkąd wróciłeś, nikt nie chce stać za bramą. Złożyli się wszyscy, od piekarza po burmistrza, i stoi nowa trybuna.'],
 ['Pomnik na rynku','Zostajesz tu na zawsze','Plandeka spada i robi się cicho. Na rynku stoi pomnik. Stoi też ten chłopak, który kiedyś kopał tu o ścianę.']];
const townPic=(lvl,club)=>typeof townPicture==='function'?townPicture(lvl,club,selfPerson(club)):'';
function townScene(lvl){
 const [,t,text]=TOWN_STEPS[lvl],club=clubOf().name;
 return {t,sub:`<b>${esc(club)}</b>. ${text}<br><span class=pl>U siebie: ${homePerks(lvl).join(', ')}.</span>`,scene:{type:'town',who:selfPerson(),club,level:lvl,kid:G.heir&&!G.heir.no?heirPerson():null,button:'To mój dom'}};
}
// Called after signing for a season. The star's own welcome replaces the first stage.
function homeNews(welcomed){
 const lvl=townGrows(G);if(!lvl)return;
 mpEmit(['',`wraca do pierwszego klubu: ${clubOf().name} ❤️`,`ma w rodzinnym mieście nową trybunę 🏟️`,`ma pomnik na rynku w rodzinnym mieście 🗿`][lvl]);
 if(welcomed)return;
 const s=townScene(lvl);if(typeof townStage==='function')UI.celeb.push(s);else celebrate(s.t,s.sub,['','🏘️','🏟️','🗿'][lvl]);
}
// What the offer from the first club is worth now.
function homeOffer(cid){
 const lvl=homeLevel(G,cid,G.p.age+1);
 return lvl?`<div class=homeOffer><b>❤️ Dom daje siłę</b><ul>${homePerks(lvl).map(x=>`<li>${x}</li>`).join('')}</ul><small>Miasto: ${TOWN_STEPS[lvl][0].toLowerCase()}${lvl<3?', za rok jeszcze więcej':''}</small></div>`:'';
}
function townCard(){
 const t=G.town,now=homeLevel(G);if(!t)return '';
 const pic=townPic(t.lvl,t.club),steps=TOWN_STEPS.slice(1).map(([name],i)=>`<span class="${i<t.lvl?'ok':''}">${i<t.lvl?'✓ ':''}${name}</span>`).join('');
 return `<section class="card townCard"><h3>❤️ Twoje miasto · ${esc(t.club)}</h3>${pic?`<img src="${pic}" alt="${TOWN_STEPS[t.lvl][0]}">`:''}<div class=townSteps>${steps}</div>
 ${now&&G.phase!=='retired'?`<p class=pl>U siebie: ${homePerks(now).join(', ')}.</p>${now<3?'<p class=mut>Zostań na następny sezon, a miasto znowu urośnie.</p>':''}`:'<p class=mut>Tu każdy zna Twoje imię.</p>'}${heirLine()}</section>`;
}
// ----- Dzieciak z plakatu -----
const heirTime=()=>hubFree()&&!numberClash()&&heirOpen(G);
const heirPerson=()=>person(G.heir.name,{you:false,pos:G.heir.pos,club:G.heir.club,num:G.heir.num});
function heirWindow(){
 const h=heirFor(G);
 return `<div class=ov data-keep=heir><div class="bx homeBox"><div class=big aria-hidden=true>🎽</div><h2>${h.known?h.name+' już nie jest mały':'Dzieciak z plakatu'}</h2>
 <p>${h.known?`Kiedyś czekał pod szatnią na Twój podpis. Dziś ${h.name} ma ${h.age} lat i trenuje w klubie ${esc(clubOf().name)}. Twój plakat dalej wisi nad jego łóżkiem.`:`Po treningu ktoś jeszcze kopie piłkę o ścianę. To ${h.name}, ${h.age} lat. Nad łóżkiem ma Twój plakat, a w Ciebie wpatruje się tak, że zapomina oddychać.`}</p>
 <div class=pathPick><button data-a=heir data-k=1><i aria-hidden=true>🤝</i><span><b>Biorę go pod skrzydła</b><small>Będzie rósł obok Ciebie. Gdy skończysz tu karierę, dostanie Twój numer. Kibice: +6%.</small></span></button><button data-a=heir data-k=0><i aria-hidden=true>✍️</i><span><b>Podpisuję mu koszulkę</b><small>Reszta zależy od niego. Kibice: +2%.</small></span></button></div></div></div>`;
}
const HEIR_STEPS={
 all:['Pierwszy sezon z dorosłymi. Przed debiutem trzymał Cię za rękaw i nie chciał puścić.','','Nie patrzy już na Ciebie przed każdym zagraniem. Tylko po.','Kibice śpiewają dwa nazwiska. Twoje i jego.','Trener pyta go o zdanie. Ty udajesz, że nie słyszysz, i się uśmiechasz.','Na treningu ograł Cię pierwszy raz. Przeprosił. Kazałeś mu to zrobić jeszcze raz.'],
 ATT:'Pierwszy gol! Biegł przez całe boisko, żeby uściskać właśnie Ciebie.',MID:'Pierwsza asysta! Podał dokładnie tak, jak mu pokazywałeś.',DEF:'Wybił piłkę z linii w ostatniej minucie. Spojrzał na Ciebie, czy widziałeś.',GK:'Obronił pierwszego karnego. Rękawice miał od Ciebie.'
};
const heirStep=h=>h.n===2?HEIR_STEPS[h.pos]||HEIR_STEPS.ATT:HEIR_STEPS.all[h.n<2?0:2+(h.n-3)%4];
const heirCard=h=>h?`<div class="card homeCard"><h3>🎽 ${esc(h.name)}, ${h.age} lat</h3><p>${heirStep(h)}</p></div>`:'';
function heirLine(){
 const h=G.heir;if(!h||h.no)return '';
 return `<p class=heirLine>🎽 ${h.num?`<b>${esc(h.name)}</b> gra dziś z numerem ${h.num}. Dostał go od Ciebie.`:h.n?`<b>${esc(h.name)}</b>, Twój uczeń. ${heirStep(h)}`:`<b>${esc(h.name)}</b>, Twój uczeń. Pierwszy wspólny sezon przed Wami.`}</p>`;
}
function heirScene(){
 const h=G.heir;if(!h?.num||typeof heirStage==='undefined')return null;
 return {t:'Numer '+h.num+' zostaje w dobrych rękach',sub:`Klub chciał schować koszulkę do gabloty. Powiedziałeś, że ma biegać. Od dziś nosi ją <b>${esc(h.name)}</b>.`,scene:{type:'heir',who:selfPerson(h.club),kid:heirPerson(),num:h.num,club:h.club,button:'Powodzenia, młody'}};
}
