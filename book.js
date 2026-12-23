'use strict';
const $=id=>document.getElementById(id), all=(s,p=document)=>[...p.querySelectorAll(s)], body=document.body;
const months=story.slice(6,18).map(x=>x.title.split(' — ')[0]), seasons=['Зима','Весна','Лето','Осень'];
const labels=['снежинка','вихрь','капелька','пёрышко','цветок яблони','земляника','солнышко','яблоко','кленовый лист','орешек','льдинка','звезда'];
const holes=[[66.7,20.8],[78.8,32],[83,48],[78.8,64],[66.7,75.7],[50,79.8],[33.3,75.7],[21.2,64],[17,48],[21.2,32],[33.3,20.8],[50,16]];
let page=0,stage=null,game=null,busy=false,choice=null,drag=null,swipe=null,timers=[],toastTimer,frame,album=0,dialogId='',activePart='start';
const key='Mirnova.Finik.complete.1';
const empty=()=>({last:0,earned:[],games:{},level:0,finished:false});
let state={...empty(),music:true,sound:true,voice:true,mode:'self',quiet:matchMedia('(prefers-reduced-motion: reduce)').matches,light:false};
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function later(f,t){timers.push(setTimeout(f,t))}
function clearScene(){
 timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(frame);clearDrag();stopSounds();say('');choice=null;
 all('.flying').forEach(n=>n.remove());document.getAnimations?.().filter(a=>a.effect?.target?.classList?.contains('flying')).forEach(a=>a.cancel())
}
function say(t,ms=3600){clearTimeout(toastTimer);$('toast').textContent=t;if(t)toastTimer=setTimeout(()=>say(''),ms)}
function el(tag,cls,par,html=''){let node=document.createElement(tag);node.className=cls;node.innerHTML=html;par?.append(node);return node}
function btn(par,cls,label,fn,html=''){let b=el('button',cls,par,html);b.setAttribute('aria-label',label);b.title=label;b.onclick=fn;return b}
function url(k){return 'assets/'+k+'.webp'}
function img(k){return '<img draggable="false" src="'+url(k)+'" alt="">'}
function art(n){return n===6?'forest':n===3?'p03':n===19?'p019':'p'+n}
function picture(n){return n===0?'cover':n===23?'back':art(n)}
const cover=n=>n===0||n===23;
const chapter=n=>n>=6&&n<=17;
const playable=n=>chapter(n)||[3,4,21].includes(n);
function clipText(s){return s.split('\n\n').map(p=>'<p>'+p.replace(/(^|\s)([ивскуаояИВСКУАОЯ]|на|из|со|за|по|не|во|от|об) /gu,'$1$2 ')+'</p>').join('')}
function make(n){
 if(cover(n)){
 const c=btn(null,'cover',n?'Вернуться к обложке':'Открыть книгу',()=>go(n?0:1),img(picture(n)));
 if(!n){
 el('i','coverhand',c);
 for(const [k,cls] of [[61,'snowflake'],[62,'maple'],[40,'wing']]){
 c.insertAdjacentHTML('beforeend',sprite(k));c.lastChild.classList.add(cls)
 }
 }
 for(let i=0;i<21;i++){let s=el('i','spark',c);s.style.cssText='left:'+((n?33:42)+Math.random()*(n?38:18))+'%;top:'+((n?48:71)+Math.random()*4)+'%;width:'+(Math.random()*1.45+.56)+'%;animation-delay:-'+Math.random()*3.5+'s'}
 return c
 }
 const a=el('div','scene p'+n+(chapter(n)?' month':''));a.style.backgroundImage='url('+url(art(n))+')';
 const hd=story[n].title.split(' — ');
 const title=chapter(n)?'<div class="kicker">'+seasons[Math.floor(((n-5)%12)/3)]+'</div><h1>'+hd[0]+'</h1><div class="subtitle">'+hd[1][0].toUpperCase()+hd[1].slice(1)+'</div>':'<div class="kicker">'+(n===1?'Александра Мирнова':'Глава '+n)+'</div><h1>'+hd[0]+'</h1>';
 el('article','',a,title+'<div class="words">'+clipText(story[n].start)+'</div><div class="task"></div>');
 el('div','',a).id='play';
 const c=el('canvas','weather',a);c.width=1492;c.height=1054;
 btn(a,'corner left','Назад',()=>go(page-1));btn(a,'corner right','Вперёд',()=>go(page+1));
 return a
}
function fit(){
 if(cover(page)||!stage)return;
 const a=stage.querySelector('article'),box=stage.getBoundingClientRect(),cap=box.height*([6,7,8,9,10,11,12,13,14,15,16,17].includes(page)?(page===14?.54:.635):page===22?.76:page===20?.33:page===21?.215:.86);
 let f=page===20?2.08:chapter(page)?2:1.98;
 a.style.fontSize=f+'cqw';while(a.offsetHeight>cap&&f>1.27){f-=.04;a.style.fontSize=f+'cqw'}
}
function content(text,task='',score=''){
 const a=stage.querySelector('article');a.querySelector('.words').innerHTML=clipText(text);a.querySelector('.task').innerHTML=task+(score?'<small>'+score+'</small>':'');fit()
}
function half(root,node,right,reverse=false){
 const d=el('div','half '+(right?'r':'l')+(reverse?' reverse':''),root);
 const copy=node.cloneNode(true);d.append(copy);copy.inert=true;
 if(node.tagName==='BUTTON')d.classList.add('hard');
 return d
}
async function flip(old,fresh,forward){
 const book=$('book'),fromHard=old.tagName==='BUTTON',toHard=fresh.tagName==='BUTTON';
 if(state.quiet||state.light||(fromHard&&toHard)){book.replaceChildren(fresh);return}
 book.replaceChildren();
 const dir=forward?1:-1, speed=920;
 if(!fromHard)half(book,old,!forward);
 if(!toHard)half(book,fresh,forward);
 const sheet=el('div','turn',book);
 sheet.style.left=forward?'50%':'0';sheet.style.transformOrigin=forward?'0 50%':'100% 50%';
 half(sheet,old,forward);half(sheet,fresh,!forward,true);
 const animation=sheet.animate([{transform:'rotateY(0)'},{transform:'rotateY('+(-dir*83)+'deg) translateZ(1.2cqw)',offset:.49},{transform:'rotateY('+(-dir*180)+'deg)'}],{duration:speed,fill:'forwards',easing:'cubic-bezier(.35,.05,.32,1)'});
 if(fromHard||toHard)book.animate([{transform:'translateX('+(fromHard?-dir*25:0)+'%)'},{transform:'translateX('+(toHard?dir*25:0)+'%)'}],{duration:speed,easing:'ease-in-out'});
 await animation.finished.catch(()=>{});book.replaceChildren(fresh)
}
function sync(){
 body.classList.toggle('closed',cover(page));$('landing').hidden=!cover(page);document.querySelector('nav').hidden=cover(page);
 $('mode').value=state.mode;$('mode').hidden=page===23;
 $('open').textContent=page===23?'К обложке':state.last?'Продолжить путешествие':'Открыть книгу';
 $('fresh').hidden=!state.last||page===23;$('counter').textContent=cover(page)?'Оглавление':page+' / 22';
 $('caption').textContent=cover(page)?'':chapter(page)?'Волшебное путешествие по 12 месяцам':'Как Лисёнок поторопил время';
 $('watch').hidden=page<5;$('watch').classList.toggle('glow',state.earned.length>0);
 $('home').hidden=page===0;
 $('next').title=page===22?'Закрыть книгу':'Следующий разворот';
}
let session=0;
async function go(n,instant=false){
 if(busy||drag||n<0||n>23)return;
 if($('panel').open)$('panel').close();
 busy=true;body.classList.add('busy');const prev=page,old=stage;
 session++;clearScene();if(!instant)fx('turn',.52);page=n;album=0;
 if(n>0&&n<23)state.last=n;save();
 const fresh=make(n),book=$('book');
 if(!instant&&old){let im=new Image();im.src=url(picture(n));await Promise.race([im.decode().catch(()=>{}),new Promise(r=>setTimeout(r,500))]);await flip(old,fresh,n>prev)}else book.replaceChildren(fresh);
 stage=fresh;sync();body.classList.remove('busy');busy=false;
 if(!cover(n)){game=state.games[n]??={done:[],skipped:false,placed:{}};activePart=game.skipped||completed()?'end':'start';draw();atmosphere();musicOn();
 if(state.mode!=='self'&&state.voice)readNow();else idle()
 }else{game=null;musicOn()}
 for(const m of [n-1,n+1])if(m>=0&&m<=23){let i=new Image();i.src=url(picture(m))}
}
function settings(){
 body.classList.toggle('still',state.quiet);
 for(let k of ['music','sound']){$(k).classList.add('switch');$(k).setAttribute('aria-pressed',state[k])}
 $('full').hidden=!document.fullscreenEnabled;save()
}
function hide(){$('panel').close()}
function modal(title,id){
 dialogId=id;
 const m=$('modal');m.innerHTML='<h2>'+title+'</h2>';
 if(!$('panel').open){pauseSound();$('panel').showModal();body.classList.add('paused')}
 return m
}
function toc(){
 const m=modal('Оглавление','toc');
 const list=el('div','toc',m);
 story.slice(1).forEach((s,i)=>{
 let n=i+1;btn(list,(page===n?'current ':'')+(state.earned.includes(n)?'won':''),s.title,()=>go(n),'<b>'+n+'</b>'+s.title)
 })
}
function showClock(){
 const m=modal('Волшебные часы','progress');let dial=el('div','dial',m,img('clock'));dial.id='face';
 holes.forEach(([x,y],i)=>{let d=el('i',state.earned.includes(i+6)?'won':'',dial,'<span>'+months[i]+'</span>');d.style.cssText='left:'+x+'%;top:'+y+'%';d.title=labels[i]});
 el('p','',m,'Собрано символов · '+state.earned.length+' из 12')
}
function options(){
 let m=modal('Режим педагога','settings'),grid=el('div','opts',m);
 let sel=$('mode').cloneNode(true);sel.removeAttribute('id');grid.append(sel);sel.value=state.mode;sel.onchange=()=>{state.mode=sel.value;stopRead();state.voice=true;save();sync();options()};
 for(let [key,label] of [['music','Музыка'],['sound','Звуки'],['voice','Озвучивание'],['quiet','Меньше движения'],['light','Лёгкий режим']]){
 const l=el('label','',grid,'<input type="checkbox">'+label);l.firstChild.checked=state[key];l.firstChild.onchange=e=>{state[key]=e.target.checked;settings();if(!state.sound)silence();if(!state.voice)stopRead();atmosphere()}
 }
 const add=(title,fn)=>btn(grid,'soft',title,fn,title);
 add('Оглавление',toc);
 if(!cover(page)){add('Повторить разворот',()=>{hide();repeat()});if(playable(page)&&!completed()&&!game.skipped)add('Пропустить задание',()=>{hide();skipGame()})}
 add('Открыть диплом',()=>diploma(true));add('Начать сначала',confirmReset);
 el('p','',m,'В режиме «Слушаю сказку» задания можно пропустить. Повтор сохраняет уже полученные символы.')
}
function confirmReset(){
 const m=modal('Начать сначала?','reset');el('p','',m,'Все символы и пройденные задания будут сброшены.');
 const row=el('div','tools',m);btn(row,'primary','Сбросить',()=>{Object.assign(state,empty());save();go(1)},'Начать сначала');btn(row,'soft','Отмена',hide,'Отмена')
}
function big(){
 let m=modal(story[page].title,'big');
 const a=stage.querySelector('article');
 el('div','bigtext',m,a.querySelector('.words').innerHTML+'<strong>'+a.querySelector('.task').innerText+'</strong>');
 btn(m,'primary','Вернуться',hide,'К развороту')
}
async function diploma(teacher=false){
 if(!teacher&&state.earned.length<12){
 let m=modal('Соберём все символы?','missing');el('p','',m,'В часах ещё есть пустые окошки. Помоги братьям, чтобы получить диплом.');
 let row=el('div','tools',m);months.forEach((s,i)=>{if(!state.earned.includes(6+i))btn(row,'soft',s,()=>go(6+i),s)});return
 }
 const m=modal('Диплом юного хранителя','diploma');fx('award',.36);
 const input=el('input','',m);input.id='name';input.maxLength=50;input.placeholder='Имя ребёнка';input.ariaLabel=input.placeholder;
 const c=el('canvas','',m);c.id='diploma';c.width=3508;c.height=2480;
 const im=new Image();im.src=url('certificate');await im.decode();await document.fonts.load('bold 60px Tale');
 function paint(){
 let g=c.getContext('2d');g.drawImage(im,0,0,c.width,c.height);g.textAlign='center';
 function line(s,y,size,col='#153c51',w=1670){g.fillStyle=col;g.font='bold '+size+'px Tale';g.fillText(s,1720,y,w)}
 line('ДИПЛОМ',546,235,'#14465e',1950);line('ЮНОГО ХРАНИТЕЛЯ ВРЕМЕНИ',749,104,'#99501d',2230);
 line('Награждается',992,79);line(input.value.trim(),1216,136,'#8d421a');
 g.strokeStyle='#b7803c';g.lineWidth=4;g.beginPath();g.moveTo(908,1260);g.lineTo(2532,1260);g.stroke();
 ['за успешное путешествие по двенадцати','месяцам, внимательность, любознательность,','доброту и помощь Лисёнку Финику','в восстановлении волшебного порядка времени.'].forEach((s,i)=>line(s,1420+107*i,70,'#33353c',1580));
 line('Автор сказки Александра Мирнова',2050,70,'#8d421a',1520)
 }
 paint();input.oninput=paint;
 const row=el('div','tools',m);
 btn(row,'primary','Скачать PNG',()=>{c.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Диплом.png';m.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)},'image/png')},'Скачать PNG');
 btn(row,'soft','Печать или PDF',()=>window.print(),'Печать / PDF');
 btn(row,'soft','Другой диплом',()=>{input.value='';paint();input.focus()},'Другое имя')
}

const icons={
 next:'M8 5l7 7-7 7',back:'M15 5l-7 7 7 7',
 close:'M18 4H7a3 3 0 00-3 3v11a2 2 0 002 2h12V4M5 17h13M9 4v13M12 8h3',
 x:'M5 5l14 14M19 5L5 19',
 read:'M4 15v-3a8 8 0 0116 0v3M4 13h4v7H6a2 2 0 01-2-2zM20 13h-4v7h2a2 2 0 002-2z',
 hint:'M4 20l-1-1L15 7l2 2L5 21zM12 10l2 2M6 3v5M3.5 5.5h5M19 13v6M16 16h6M19 2v3M17.5 3.5h3',
 music:'M9 18V6l11-3v13M9 10l11-3M9 18a3 2.5 0 11-6 0 3 2.5 0 116 0M20 16a3 2.5 0 11-6 0 3 2.5 0 116 0',
 effects:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q6 7 0 14',
 full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
 again:'M4 4v6h6M4 10a8.2 8.2 0 11.8 7',
 settings:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 11-4 0 2 2 0 114 0M17 17a2 2 0 11-4 0 2 2 0 114 0',
 large:'M17 10A7 7 0 113 10a7 7 0 0114 0M15 15l6 6M7 10h6M10 7v6'
};

Object.assign(icons,{home:'M3 11l9-8 9 8M5 10v11h5v-7h4v7h5V10',index:'M12 6Q9 3 2 5v14q7-2 10 1 3-3 10-1V5q-7-2-10 1v14'});
for(const node of all('[data-ico]')){
 node.title=node.getAttribute('aria-label');node.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+icons[node.dataset.ico]+'"/></svg>')
}
for(let i=0;i<53;i++){
 let a=el('i',i%3?'':'star',$('desk'));a.style.cssText='left:'+Math.random()*99+'%;top:'+Math.random()*99+'%;width:'+(i%3?Math.random()*7+2:Math.random()*1.1+.7)+'vmin'
}
$('open').onclick=()=>go(page===23?0:state.last||1);
$('fresh').onclick=confirmReset;
$('mode').onchange=e=>{state.mode=e.target.value;state.voice=true;save()};
$('prev').onclick=()=>go(page-1);$('next').onclick=()=>go(page+1);
$('watch').onclick=showClock;$('large').onclick=big;$('contents').onclick=toc;
$('home').onclick=()=>go(0);$('settings').onclick=options;$('dismiss').onclick=hide;
$('panel').onclose=()=>{body.classList.remove('paused');resumeSound();atmosphere()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('Браузер не разрешил полноэкранный режим.')}};
$('again').onclick=repeat;$('hint').onclick=hint;
$('read').onclick=()=>{if(voice){stopRead();return}state.voice=true;save();readNow()};
$('music').onclick=()=>{state.music=!state.music;settings();musicOn(true)};
$('sound').onclick=()=>{state.sound=!state.sound;settings();if(!state.sound)silence();else fx('snow')};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseSound();silence()}else{resumeSound();atmosphere()}});
window.addEventListener('keydown',e=>{
 if($('panel').open||busy||drag)return;
 if(e.target.tagName==='SELECT')return;
 if(e.key==='ArrowRight')go(page===23?0:page+1);
 if(e.key==='ArrowLeft')go(page-1);
 if(e.key==='Escape'){if(choice)selectItem(null);else go(0)}
});
$('book').addEventListener('pointerdown',e=>{
 if(!busy&&!drag&&!e.target.closest('#play button,.corner'))swipe={x:e.clientX,y:e.clientY,id:e.pointerId}
});
window.addEventListener('pointerup',e=>{
 if(!swipe||e.pointerId!==swipe.id)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;
 if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.25)go(page+(dx<0?1:-1))
});
window.addEventListener('resize',fit);
document.fonts.ready.then(fit);
settings();go(0,true);

