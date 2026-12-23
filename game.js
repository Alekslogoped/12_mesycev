'use strict';
const tasks={
3:'Поверни стрелку часов',4:'Найди пять небылиц',5:'Коснись золотой тропинки',6:'Укрой растения снегом',7:'Найди дорожку Зайчонка',8:'Освободи ручеёк слева направо',9:'Собери скворечник по силуэту',10:'Направь пчёлок к цветам',11:'Полей землянику',12:'Собери восемь синих ягод',13:'Разложи урожай по корзинкам',14:'Собери букет по образцу',15:'Найди восемь запасов Белочки',16:'Выбери мягкую подстилку',17:'Укрась ёлку и зажги звезду',19:'Коснись снеговика за окном'};
const hints={
1:'Потрогай лампу и загляни в книгу.',2:'Коснись мечты Финика и окна.',3:'Нажми на циферблат или проведи пальцем по стрелке.',4:'Ищи то, что не бывает в одно время года.',5:'Тронь тропинку за Фиником.',6:'Перенеси снег лопаткой или нажми на растение.',7:'Задние лапки длиннее передних. Выбери дорожку с двумя длинными следами.',8:'Начни слева. Убери все шесть преград. Сосульки умеют петь!',9:'Выбери деталь и найди её место на тёмном силуэте.',10:'Перенеси каждую пчёлку на свободный цветок.',11:'Перенеси лейку к кустику или нажми на него.',12:'Выбирай только синие ягоды и переноси их в корзинку.',13:'Фрукты — в левую корзину, овощи — в правую.',14:'Посмотри на образец слева. Выбирай листья той же формы.',15:'Тронь кучку листьев. Под ней может быть угощение!',16:'В берлогу подойдут мох, сухая трава, хвоя и листья.',17:'Выбери украшение, затем место на ёлке. Звезду оставь напоследок.',18:'Коснись волшебных часов и послушай время.',19:'Куда подевался нос снеговика?',20:'Рассмотри картинку и ответь вслух. Стрелки под фотографией меняют вопрос.',21:'Сначала выбери картинку или месяц, потом — его место на часах.',22:'Проверь, все ли окошки часов светятся.'};
const totals={3:1,4:5,6:5,7:1,8:6,9:5,10:5,11:6,12:8,13:8,14:5,15:8,16:4,17:13};
const symbols=[61,null,5,null,9,12,63,16,24,32,5,59];
const foods=['Яблоко','Груша','Слива','Персик','Морковь','Огурец','Помидор','Капуста'];
const leafs=['Клён','Дуб','Берёза','Рябина','Осина','Ива','Каштан'];
const treasure=[32,null,33,34,32,null,34,null,33,34,null,32];
const toyNames=['Красный шар','Синий шар','Колокольчик','Леденец','Пряник','Фиолетовая капля','Зелёный шар','Золотая шишка','Красный бант','Жёлтый бант','Синий бант','Звезда','Гирлянда'];
const slots=[[59,22],[62,38],[52,49],[55,58],[63,12],[56,34],[60,49],[51,59],[57,44],[54,53],[60,62],[62,4],[57,53]];
function sprite(k){
 if(typeof k==='string')return img(k);
 if(k==null)return '';
 return '<i class="sprite" style="background-image:url('+url(['nature','harvest','wood','toys'][Math.floor(k/16)])+');background-position:'+(k%4*100/3)+'% '+(Math.floor(k/4)%4*100/3)+'%"></i>'
}
function place(d,x,y,w){
 d.style.setProperty('--x',x+'%');d.style.setProperty('--y',y+'%');if(w)d.style.setProperty('--w',w+'%');return d
}
function decor(k,x,y,w,cls=''){return place(el('div','decor '+cls,$('play'),sprite(k)),x,y,w)}
function hot(label,x,y,w,fn,cls=''){return place(btn($('play'),'hot '+cls,label,fn),x,y,w)}
function action(t,x,y,fn){return place(btn($('play'),'taskbtn primary',t,fn,t),x,y)}
function bubble(t,x,y){return place(el('div','bubble',$('play'),t),x,y)}
function item(k,x,y,w,label,id,fn,cls=''){
 let b=place(btn($('play'),'item '+cls,label,()=>{},sprite(k)),x,y,w);b.dataset.id=id;
 b.onclick=()=>{if(!busy&&!b.disabled)fn?fn(b):selectItem(b)};
 if(!fn||[6,7,8,11,12,14,15,16,17].includes(page))movable(b);
 return b
}
function target(k,x,y,w,label,id,fn,cls=''){
 let b=place(btn($('play'),'target '+cls,label,e=>fn(b,e),sprite(k)),x,y,w);b.dataset.to=id;return b
}
function center(b){const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
function travel(b,to,ms=660,arc=64){
 if(state.quiet||!b||!to)return;
 let [x,y]=center(b),[u,v]=Array.isArray(to)?to:center(to),box=b.getBoundingClientRect();
 let a=b.cloneNode(true);a.className+=' flying';a.removeAttribute('id');a.inert=true;
 a.style.cssText+=';position:fixed;left:'+x+'px;top:'+y+'px;width:'+box.width+'px;height:'+box.height+'px;pointer-events:none;z-index:45';
 document.body.append(a);
 let anim=a.animate([{transform:'translate(0,0)'},{transform:'translate('+((u-x)*.5)+'px,'+((v-y)*.5-arc)+'px) rotate(-12deg)'},{transform:'translate('+(u-x)+'px,'+(v-y)+'px) scale(.45)'}],{duration:ms,easing:'ease-in-out'});
 anim.onfinish=()=>a.remove()
}
function nudge(b){
 if(!state.quiet)b?.animate([{rotate:'0deg'},{rotate:'-10deg'},{rotate:'10deg'},{rotate:'0deg'}],380)
}
function clearDrag(){
 drag?.ghost?.remove();if(drag)drag.b.style.opacity='';drag=null
}
function movable(b){
 b.onpointerdown=e=>{
 if(e.button||drag||busy)return;
 swipe=null;drag={id:e.pointerId,x:e.clientX,y:e.clientY,b};b.setPointerCapture(e.pointerId)
 };
 b.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 if(!drag.ghost&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>6){
 const a=drag.ghost=b.cloneNode(true);a.className+=' flying';a.inert=true;let r=b.getBoundingClientRect();a.style.cssText+=';width:'+r.width+'px;height:'+r.height+'px;position:fixed;z-index:48';body.append(a);b.style.opacity=.28;
 }
 if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}
 };
 b.onpointercancel=b.onlostpointercapture=()=>{if(drag?.b===b)clearDrag()};
 b.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const moved=drag.ghost;
 if(!moved){clearDrag();return}
 const suppress=ev=>ev.stopImmediatePropagation();b.addEventListener('click',suppress,{once:true,capture:true});setTimeout(()=>b.removeEventListener('click',suppress,true),280);
 
 let target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-to]');
 if(!target&&page===21&&state.level<2){let q=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-season]');if(q)target=document.querySelector('#play [data-to="'+q.dataset.season+'"]')}
 if(!target)target=all('#play [data-to]').find(t=>{const r=t.getBoundingClientRect();return e.clientX>=r.left-5&&e.clientX<=r.right+5&&e.clientY>=r.top-5&&e.clientY<=r.bottom+5});
 if([8,15].includes(page)){clearDrag();b.onclick();return}
 if(!target){travel(moved,b,320,12);clearDrag();selectItem(null);say('Попробуй ещё раз.');return}
 clearDrag();selectItem(b);target.dispatchEvent(new MouseEvent('click',{clientX:e.clientX,clientY:e.clientY,bubbles:true}))
 }
}
function selectItem(b){
 if(choice)choice.classList.remove('picked');choice=b;
 if(b){b.classList.add('picked');clearGuides();if(page===21){pronounce(+b.dataset.id);say(months[+b.dataset.id],1400)}}
}
function clearGuides(){all('.hinted').forEach(x=>x.classList.remove('hinted'))}
function completed(){
 if(!game)return false;
 return page===21?state.finished:totals[page]!=null&&game.done.length>=totals[page]
}
function repeat(){
 if(busy||drag||cover(page))return;
 if(page===21){state.level=0;state.finished=false}
 state.games[page]={done:[],skipped:false,placed:{}};go(page,true)
}
function skipGame(){
 if(!game||completed())return;
 stopRead();game.skipped=true;save();draw();
 if(state.mode!=='self'&&state.voice&&story[page].end)readNow()
}
function hint(){
 if(completed()||game.skipped){say('Можно перелистнуть страницу или повторить задание.');return}
 say(hints[page],5200);guide()
}
function guide(){
 clearGuides();
 let node=choice&&(page===9||page===13||page===17||page===21)?document.querySelector('#play [data-to="'+(page===9?choice.dataset.id:page===13?Math.floor(+choice.dataset.id/4):page===17?'tree':state.level===2?choice.dataset.id:Math.floor(((+choice.dataset.id+1)%12)/3))+'"]'):null;
 node=node||all('#play [data-id],#play [data-to],#play .hot:not(.found)').find(b=>!b.disabled&&b.dataset.guide==='yes')||document.querySelector('#play [data-id]:not(:disabled),#play .hot:not(.found),#play [data-to]');
 if(node)node.classList.add('hinted')
}
function idle(){if(!state.quiet&&!state.light)later(()=>{if(!voice&&!choice&&!completed()&&!game.skipped&&!drag&&!$('panel').open)guide()},15000)}
function wrong(b,t){nudge(b);say(t||'Попробуй ещё раз!');selectItem(null)}
function mark(id,source,sound='snow'){
 if(game.done.includes(id))return;
 if(sound)fx(sound,.4);
 if(source)burst(...center(source));
 game.done.push(id);save();say('');selectItem(null);
 const done=completed();
 if(done&&chapter(page)){
 if(!state.earned.includes(page))state.earned.push(page);
 save();sync();stopRead();fx('magic',.39);
 if(!state.quiet){
 const a=decor('clock',74,43,8);a.style.background='url('+url('clock')+') '+((holes[page-6][0]-7.1)/.858)+'% '+((holes[page-6][1]-7.1)/.858)+'%/700%';a.style.borderRadius='50%';a.innerHTML='';travel(a,$('watch'),1370,Math.min(innerHeight*.32,195))
 }
 }
 draw();if(!done)idle();
 if(done&&story[page].end&&state.mode!=='self'&&state.voice)later(readNow,550)
}
function connect(i,d,b,allowed,sound){
 if(!choice){say('Сначала выбери предмет.');nudge(b);return}
 const a=choice,n=+a.dataset.id;
 if(!allowed(n)){wrong(a);return}
 travel(a,b);game.placed[n]=d;mark(i??n,b,sound)
}
function portrait(i,b){
 const x=i%3,y=Math.floor(i%6/3);
 b.innerHTML='<i style="display:block;width:100%;height:100%;background:url('+url(i<6?'first':'last')+') '+x*50+'% '+y*100+'%/300% 200%;border-radius:inherit"></i>'
}
function draw(){
 selectItem(null);$('play').replaceChildren();let p=page;
 const won=completed(),over=won||game.skipped;
 let s=story[p],end=over&&s.end;
 content(end?s.end:s.start,game.skipped?'Прочитано без задания':won?(chapter(p)?'Твой символ — '+labels[p-6]+'!':'Получилось!'):tasks[p]||'',totals[p]&&!over?game.done.length+' из '+totals[p]:'');
 if(p===20){questions();return}
 if(p===21){year();return}
 if(p===22){action('Получить диплом',25,88,()=>diploma());secrets();return}
 if(!over&&playable(p)&&state.mode==='listen'&&!story[p].end)action('Пропустить',87,9,skipGame).classList.add('skip');
 if(p===3)clockStory(over);
 if(p===4&&!game.skipped)mixups();
 if(chapter(p))monthly(won);
 secrets();fit()
}
function questions(){
 const n=[2,3,5,18,6,10,13,15,17,19,21,22][album];
 content(story[20].questions[album],'Вопрос '+(album+1)+' из 12');
 let a=el('div','album',$('play'));a.style.backgroundImage='url('+url(art(n))+')';
 for(let d of [-1,1])action(d<0?'Назад':'Дальше',25+d*8,86,()=>{stopRead();album=(album+d+12)%12;draw();if(state.voice&&state.mode!=='self')readNow()});
 secrets()
}
function year(){
 let level=state.level,done=state.finished;
 content(done?'Ура! Все двенадцать братьев снова вместе.':game.skipped?'Продолжай путешествие!':['Рассмотри картинки. Разложи их по временам года.','Помоги каждому брату найти своё время года.','Расставь месяцы по порядку. Начни с января.'][level],done?'Круглый год собран!':game.skipped?'Игра пропущена':'Уровень '+(level+1)+' из 3',done||game.skipped?'':game.done.length+' из 12');
 el('div',level<2?'bigClock seasons':'bigClock',$('play'),img('clock'));
 if(!done&&!game.skipped){
 const order=[6,1,10,3,7,0,11,9,4,8,2,5];
 order.forEach((i,j)=>{
 if(game.done.includes(i))return;
 const isWord=level===2;
 let b=item(null,isWord?12+16*(j%2):11+13.9*(j%3),isWord?36+9.7*Math.floor(j/2):36+16.6*Math.floor(j/3),isWord?14:10.5,months[i],i,null,'chip'+(isWord?' word':''));
 if(level===0)b.innerHTML=img(art(i+6));
 if(level===1)portrait(i,b);
 if(isWord)b.textContent=months[i];
 if(level<2||i===game.done.length)b.dataset.guide='yes'
 });
 }
 function check(id,b){
 if(!choice){say('Сначала выбери картинку или название.');return}
 const i=+choice.dataset.id;
 if(level===2?(i!==game.done.length||id!==i):Math.floor(((i+1)%12)/3)!==id){
 wrong(choice,level===2?'Сейчас нужен месяц '+months[game.done.length]+'.':'Вспомни, какая погода бывает в этом месяце.');return}
 travel(choice,b);game.done.push(i);fx('magic',.18);say('');
 if(game.done.length===12){
 state.level++;game.done=[];if(state.level===3){state.finished=true;fx('award');burst(...center(b))}
 if(state.mode!=='self'&&state.voice)later(readNow,380)
 }
 save();draw()
 }
 if(level<2&&!game.skipped){
 seasons.forEach((s,i)=>{
 let n=game.done.filter(k=>Math.floor(((k+1)%12)/3)===i).length;
 let b=target(null,[68,83,83,68][i],[36,36,61,61][i],14,s,i,t=>check(i,t),'sector');
 const q=hot('Сектор «'+s+'»',[66,85,85,66][i],[36,36,62,62][i],18,()=>check(i,b),'quarter');q.dataset.season=i;q.tabIndex=-1;
 b.style.background=['#c7ecff','#d5ef9b','#ffe082','#ffc283'][i];b.textContent=s+' · '+n
 })
 }else{
 holes.forEach(([x,y],i)=>{
 const filled=done||game.done.includes(i);
 const b=target(null,53.5+x*.43,18+y*.608,6.2,months[i],i,t=>filled?pronounce(i):check(i,t),'slot'+(filled?' filled':''));
 if(filled)portrait(i,b);else b.textContent=i+1
 })
 }
 if(done||game.skipped){action('К финалу',24,71,()=>go(22));if(done)action('Ещё раз',24,83,repeat)}
}

function clockStory(over){
 const b=place(btn($('play'),'stageDial dial','Повернуть стрелки',start,img('clock')),73,56,34);
 if(over){holes.forEach(([x,y])=>{const d=el('i','',b);d.style.cssText='left:'+x+'%;top:'+y+'%'});b.onclick=()=>fx('tick');return}
 const hand=el('span','hand',b);let running=false;
 function start(){
 if(running)return;running=true;stopRead();fx('tick');
 if(!state.quiet)hand.animate([{rotate:'-32deg'},{rotate:'15deg'},{rotate:'1048deg',filter:'brightness(1.35)'}],{duration:1120,easing:'ease-in'});
 holes.forEach(([x,y],i)=>later(()=>{
 if(state.quiet)return;
 let s=decor(null,73+(x-50)*.34,56+(y-50)*.481,2,'orb');s.style.background='hsl('+i*30+' 95% 78%)';
 const a=i*Math.PI/6;
 s.animate([{translate:'-50% -50%'},{translate:(Math.sin(a)*50)+'cqw '+(Math.cos(a)*50)+'cqw',opacity:0}],{duration:1100,fill:'forwards'})
 },620+i*32));
 later(()=>mark(0,b,'magic'),state.quiet?10:1920)
 }
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.onpointermove=event=>{if(!event.buttons)return;let [x,y]=center(b);hand.style.rotate=(Math.atan2(event.clientY-y,event.clientX-x)*180/Math.PI)+'deg'}};
 b.onpointerup=()=>{b.onpointermove=null;hand.style.rotate='';start()}
}
function mixups(){
 [['Сосульки на яблоне',78,9,14],['Грибы в сугробе',42.5,89,13],['Бабочка в снегу',69.8,11,8],['Земляника на снегу',87,92,19],['Снеговик на лугу',91,37,13]].forEach(([t,x,y,w],i)=>{
 const b=hot(t,x,y,w,()=>{if(!b.disabled){mark(i,b,'magic');say(t,1600);nudge($('play').querySelector('[data-id="'+i+'"]'))}},'odd');
 b.dataset.id=i;if(game.done.includes(i)){b.classList.add('found');b.disabled=true}
 // Несколько изображений одной небылицы дают один ответ.
 if(!b.disabled)for(const [x2,y2,w2] of ([[[63.5,4,8],[95,13,7],[84,20,6]],[[36.6,72,10]],[],[[70,94,10]],[]][i])){
 const extra=hot(t,x2,y2,w2,()=>b.click(),'odd');extra.tabIndex=-1;extra.setAttribute('aria-hidden','true')
 }
 })
}
function monthly(won){
 const P=$('play'),has=i=>game.done.includes(i)||game.skipped,num=game.done.length;
 const easy=(b,i,what,sound)=>{if(!has(i)){if(choice)travel(choice,b);mark(i,b,sound);if(what)say(what,1100)}};
 const tool=(k,label)=>item(k,10,84,12,label,'tool',b=>{selectItem(choice===b?null:b);if(choice){fx('snow');say('Теперь выбери растение.')}})
 function collect(id,k,x,y,w,label,dest,ok,sound){if(has(id))return;const a=item(k,x,y,w,label,id,b=>{if(!ok){wrong(b,'Посмотри внимательнее.');return}travel(b,dest);mark(id,b,sound)});if(ok)a.dataset.guide='yes'}
 function dropTo(k,x,y,w,title,ok,sound){
 return target(k,x,y,w,title,0,b=>{if(!choice){say('Выбери подходящий предмет.');return}let i=+choice.dataset.id;if(!ok(i)){wrong(choice);return}travel(choice,b);mark(i,b,sound)})
 }
 switch(page){
 case 6:{
 const jan=decor('jan',87,50,24,'january'),fox=decor('fox',63,53,23,'littlefox');
 if(!state.quiet&&num){let jump=decor('jump',63,50,24);fox.hidden=true;jump.animate([{translate:'-50% -50%'},{translate:'-50% -77%'},{translate:'-50% -50%'}],660);later(()=>{jump.remove();fox.hidden=false},645)}
 if(!won&&!game.skipped)tool('shovel','Лопатка');
 [23,37,57,71,85].forEach((x,i)=>{
 let y=i%2?87:83;const b=target(['fir','leaf','rowan','fir','leaf'][i],x,y,10.8,'Укрыть растение '+(i+1),i,b=>easy(b,i),'garden');
 if(has(i)){b.disabled=true;decor('cap',x,y+4,12,'snowcap')}
 });break
 }
 case 7:{
 const bunny=decor(0,won||game.skipped?82:10,85,10),mom=decor(1,91,83,12);
 const paths=['M150 902 Q400 690 750 904 T1340 906','M140 876 Q420 1070 761 868 T1310 878','M120 945 Q380 893 746 820 T1300 962'];
 const svg=el('div','trails',P,'<svg viewBox="0 0 1492 1054" preserveAspectRatio="none">'+paths.map((d,i)=>'<path d="'+d+'" id="trail'+i+'" stroke="'+['#667ba8','#426c89','#92665d'][i]+'" stroke-width="3" opacity=".46" fill="none"/>').join('')+'</svg>');
 paths.forEach((_,i)=>{
 let path=svg.querySelector('#trail'+i),len=path.getTotalLength();
 for(let j=0;j<11;j++){let t=path.getPointAtLength(len*(j+.44)/11),u=path.getPointAtLength(len*(j+.44)/11+2);
 let a=place(btn(P,'foot foot'+i,['След птицы','Заячьи следы','След лисы'][i],()=>walk(i)),t.x/14.92,t.y/10.54,4.7);
 a.dataset.to=i;a.style.rotate=Math.atan2(u.y-t.y,u.x-t.x)+'rad';
 a.innerHTML=['<svg viewBox="0 0 50 50"><path d="M9 25h30M18 25l15-13M18 25l15 13" stroke="currentColor" stroke-width="5"/></svg>','<svg viewBox="0 0 50 50"><ellipse cx="32" cy="15" rx="11" ry="4"/><ellipse cx="32" cy="34" rx="11" ry="4"/><circle cx="10" cy="21" r="4"/><circle cx="15" cy="30" r="4"/></svg>','<svg viewBox="0 0 50 50"><ellipse cx="18" cy="25" rx="10" ry="12"/><circle cx="29" cy="11" r="4"/><circle cx="36" cy="20" r="4"/><circle cx="36" cy="30" r="4"/><circle cx="29" cy="39" r="4"/></svg>'][i];
 if(i===1)a.dataset.guide='yes'
 }});
 let moving=false;
 function walk(i){
 if(won||moving||game.skipped)return;
 if(i!==1){wrong(bunny,i===0?'Это птичьи следы.':'Здесь пробежала лиса.');return}
 moving=true;fx('wind');const path=svg.querySelector('#trail1');
 const frames=Array.from({length:61},(_,j)=>{let t=path.getPointAtLength(path.getTotalLength()*.93*j/60);return {left:t.x/14.92+'%',top:(t.y/10.54-6*Math.abs(Math.sin(j*Math.PI/10)))+'%'}});
 if(!state.quiet)bunny.animate(frames,{duration:1700,fill:'forwards'});later(()=>mark(0,mom),state.quiet?5:1680)
 }
 if(!won&&!game.skipped){let b=item(0,10,85,10,'Зайчонок',0,a=>{selectItem(a);say('Выбери заячьи следы.')},'float');bunny.hidden=true;
 all('.foot',P).forEach(a=>a.addEventListener('click',()=>{if(+a.dataset.to===1){b.hidden=true;bunny.hidden=false}},true))}
 break
 }
 case 8:{
 const brook=el('div','trails',P,'<svg viewBox="0 0 1492 1054" preserveAspectRatio="none"><path d="M0 895 Q260 806 520 905 T1000 888 T1510 878" fill="none" stroke="#88776078" stroke-width="51"/><path d="M0 895 Q260 806 520 905 T1000 888 T1510 878" fill="none" pathLength="7" stroke="#60c7e8" stroke-width="49" stroke-dasharray="'+(won||game.skipped?8:num+.8)+' 8"/></svg>');
 let path=brook.querySelector('path');
 if(won||game.skipped){let glints=path.cloneNode();glints.setAttribute('stroke','#e0fbff');glints.setAttribute('stroke-width','4');glints.setAttribute('stroke-dasharray','28 62');glints.setAttribute('class','stream');path.parentNode.append(glints)}
 [4,5,6,5,4,6].forEach((k,i)=>{
 if(has(i))return;let point=path.getPointAtLength(path.getTotalLength()*(i+1)/7);
 item(k,point.x/14.92,point.y/10.54,9,['Ветка','Льдинка','Камень'][k-4],i,b=>{if(num!==i){wrong(b,'Начни с первой преграды слева.');return}travel(b,[center(b)[0],center(b)[1]-70]);mark(i,b,'droplet')})
 });
 if(won){let a=decor(7,88,79,8);fx('stream');if(!state.quiet)a.animate(Array.from({length:60},(_,i)=>{let t=path.getPointAtLength(i/66*path.getTotalLength());return {left:t.x/14.92+'%',top:t.y/10.54-3+'%'}}),4000)}
 break
 }
 case 9:{
 let size=19,x=86,y=20;
 if(!won&&!game.skipped){
 const pieces=[[0,0,1,.4],[.08,.4,.27,.45],[.35,.4,.29,.45],[.64,.4,.28,.45],[.08,.85,.84,.15]];
 pieces.forEach(([l,t,w,h],i)=>{
 let xx=x+(l+w/2-.5)*size,yy=y+(t+h/2-.5)*size*1.414;
 function cut(b){b.style.height=size*h*1.414+'%';b.style.width=size*w+'%';b.style.backgroundImage='url('+url('wood')+')';b.style.backgroundSize=400/w+'% '+400/h+'%';b.style.backgroundPosition=l/(4-w)*100+'% '+(3+t)/(4-h)*100+'%';b.classList.add('part');return b}
 let b=cut(target(null,xx,yy,size*w,'Место детали '+(i+1),i,b=>connect(i,i,b,j=>j===i,'tick')));
 if(!has(i)){b.classList.add('silhouette');cut(item(null,[52,32,83,68,13][i],84,size*w,'Деталь '+(i+1),i))}
 else b.disabled=true
 })
 }else{
 decor(44,84,25,16);for(let i of [0,1]){let a=decor(3,73+i*20,27+i*4,7,'float');if(!state.quiet)a.animate([{translate:'-20vw -20vh'},{translate:'-50% -50%'}],1900)}
 if(won)fx('bird')
 }break
 }
 case 10:{
 const free=[0,1,2,3,4].filter(i=>!has(i));
 for(let i=0;i<5;i++){
 let x=[14,31,49,67,85][i],y=88;
 let b=target((won&&i===2)?16:9,x,y,9,'Цветок '+(i+1),i,t=>{
 if(!choice){const a=P.querySelector('[data-id]');if(a)selectItem(a)}
 if(!choice||Object.values(game.placed).includes(i))return;
 connect(null,i,t,()=>true,'bee')
 },'garden');
 if(Object.values(game.placed).includes(i)||game.skipped){b.disabled=true;decor(8,x+2,y-2,4.6)}
 }
 free.forEach(i=>item(8,9+i*18.6,74,6.7,'Пчёлка '+(i+1),i,null,'float'));break
 }
 case 11:{
 if(!won&&!game.skipped)tool(10,'Лейка');
 for(let i=0;i<6;i++){
 const x=23+12.8*i,y=i%2?87:82;
 let b=target(11,x,y,10.5,'Кустик '+(i+1),i,t=>{
 if(has(i))return;
 const can=choice||P.querySelector('[data-id]');if(can)travel(can,t,420,51);
 easy(t,i,null,'droplet');for(let j=0;j<9;j++)later(()=>{const drop=decor(null,x+Math.random()*5-2,y-12,1,'water');if(!state.quiet)drop.animate([{translate:'0 -20%'},{translate:'0 7cqw',opacity:0}],460);later(()=>drop.remove(),460)},j*36)
 });
 if(has(i)){b.disabled=true;decor(12,x-1,y+2,5,'ripen')}else b.style.scale='.9 .8'
 }break
 }
 case 12:{
 let basket=dropTo(15,88,84,14,'Корзинка',i=>i<8,'droplet');
 [0,8,3,1,9,5,10,4,6,11,2,7].forEach((i,j)=>{
 const x=9+j*5.95,y=81+7*(j%2);decor(29,x,y+2,7,'garden');collect(i,i<8?13:14,x,y,6.4,i<8?'Спелая черника':'Зелёная ягода',basket,i<8,'droplet')
 });
 game.done.forEach((_,i)=>decor(13,84+i%4*2.6,84-Math.floor(i/4)*3,3.4));
 if(won)decor(46,88,78,10);break
 }
 case 13:{
 [10,90].forEach((x,d)=>{
 let b=target(15,x,82,14,d?'Овощи':'Фрукты',d,b=>connect(null,d,b,i=>Math.floor(i/4)===d,'snow'));
 bubble(d?'Овощи':'Фрукты',x,95);decor(d?20:16,x,84,5);
 game.done.filter(i=>Math.floor(i/4)===d).forEach((n,j)=>decor(16+n,x-4+j*2.6,79,4.4))});
 [2,5,0,7,3,6,1,4].forEach((i,j)=>{if(!has(i))item(16+i,21+j*8.25,j%2?88:80,8.3,foods[i],i)});break
 }
 case 14:{
 const dest=dropTo(won?47:15,87,84,13,'Букет для Совы',i=>i<5,'leaves');
 [0,1,2,3,4].forEach(i=>{let a=decor(24+i,11+6*i,68,6.1);a.style.rotate=(i-2)*17+'deg';if(has(i)){const b=decor(24+i,(won?50:82)+i*2.8,won?34:82,5.3);b.style.rotate=(i-2)*21+'deg'}});
 [5,2,0,4,6,1,3].forEach((i,j)=>collect(i,24+i,9+10.5*j,j%2?87:81,9,leafs[i],dest,i<5,'leaves'));if(won)fx('bird');break
 }
 case 15:{
 let den=decor(45,90,80,12);
 treasure.forEach((k,i)=>{
 let x=9+(i%6)*13,y=i<6?79:91;
 if(!game.skipped&&!has(i)&&!game.empty?.includes(i))item(31,x,y,9.8,'Кучка листьев '+(i+1),i,b=>{
 fx('leaves');for(let j=0;j<4;j++){let l=decor(24+j,x,y,4);travel(l,[center(b)[0]+(j-1.4)*85,center(b)[1]-10],590);l.remove()}
 if(k==null){(game.empty??=[]).push(i);save();draw();say('Здесь пусто. Поищем ещё!');return}
 const loot=decor(k,x,y,6);travel(loot,den,980);mark(i,b,null)
 })
 });
 bubble('Запасы',90,92);break
 }
 case 16:{
 const bed=dropTo(won?39:45,88,83,16,'Берлога',i=>i<4,'leaves');
 [31,6,35,5,36,4,37,38].forEach((k,j)=>{const i=[0,4,1,5,2,6,3,7][j];collect(i,k,8+j*9.1,j%2?87:81,8.6,['Сухие листья','Мох','Сухая трава','Еловая ветка','Камень','Лёд','Мокрая ветка','Снежный ком'][i],bed,i<4,'leaves')});
 if(won){bed.classList.add('sleep');fx('snore');for(let i=0;i<3;i++){let c=decor(33,68+i*5,89,4);if(!state.quiet)c.animate([{translate:'0 -21cqw'},{translate:'-50% -50%'}],1050+i*170)}}
 else game.done.forEach((i,j)=>decor([31,35,36,37][i],82+j*3,85,5));
 break
 }
 case 17:{
 let tree=target(null,57,36,24,'Ветки ёлочки','tree',(t,e)=>{
 if(!choice){say('Выбери игрушку внизу.');return}
 let i=+choice.dataset.id,rect=stage.getBoundingClientRect();
 let xy=e.clientX?[(e.clientX-rect.left)*100/rect.width,(e.clientY-rect.top)*100/rect.height]:slots[i];
 if(i===11&&num<12){wrong(choice,'Сначала повесь все игрушки и гирлянду.');return}
 if(i<11&&Object.entries(game.placed).some(([j,a])=>j!=i&&Math.hypot(a[0]-xy[0],(a[1]-xy[1])*.71)<4.4)){
 xy=slots.slice(0,11).find(a=>Object.values(game.placed).every(d=>Math.hypot(a[0]-d[0],(a[1]-d[1])*.71)>4.35))||slots[i]
 }
 const y=Math.min(66,Math.max(12,xy[1])),left=62-y*.24;
 const x=Math.max(left,Math.min(65,xy[0]));
 game.placed[i]=i===11?[62,5]:i===12?[57,54]:[x,y];
 if(!has(i))mark(i,t,'bells');else{save();draw()}
 });
 tree.style.height='68%';tree.style.zIndex=0;
 for(let i=0;i<13;i++){
 const [x,y]=game.placed[i]||slots[i];
 const used=has(i);const k=i===11?59:i===12?60:48+i;
 const b=item(k,used?x:11+(i%7)*12.9,used?y:(i<7?78:90),used?(i===11?7:i===12?18:4.4):7.5,toyNames[i],i,null,used?'onTree':'');
 b.onclick=e=>{if(choice&&choice!==b&&used){tree.dispatchEvent(new MouseEvent('click',{clientX:e.clientX,clientY:e.clientY}));return}selectItem(b)};
 if(i===12&&used){b.style.height='10%';b.style.zIndex=1}
 if(i===11&&num<12&&!used)b.style.filter='grayscale(.65)';
 if(used&&won)b.classList.add('lit')
 }
 if(won)fx('bells');break
 }
 }
}

function secrets(){
 const P=$('play');
 function spot(k,x,y,w,label,fn){
 const b=hot(label,x,y,w,()=>{burst(...center(b),true);fx(k,.37);fn?.(b)},'secret');
 b.dataset.secret=label;return b
 }
 function fly(k,x,y,w,tx,ty){
 let a=decor(k,x,y,w,'float');
 if(!state.quiet)a.animate([{left:x+'%',top:y+'%'},{left:(tx+x)/2+'%',top:(ty+y)/2-9+'%'},{left:tx+'%',top:ty+'%'}],{duration:2100,fill:'forwards'});later(()=>a.remove(),2350)
 }
 function shine(x,y,w){let d=decor(null,x,y,w,'shimmer pulse');return d}
 const lamp=(x,y)=>{const a=shine(x,y,22);spot('tick',x,y,12,'Лампа',()=>{a.hidden=!a.hidden;stage.style.filter=a.hidden?'brightness(.89)':'none'})}
 const fox=(x,y)=>spot('magic',x,y,10,'Финик',()=>{
 let pose=[0,1,4,2,3,5,7,8,6][(game.mood??0)%9];game.mood=(game.mood??0)+1;
 if(completed())pose=5;
 const a=decor(null,41,49,14,'foxMood');
 a.style.backgroundImage='url('+url('moods')+')';a.style.backgroundPosition=pose%3*50+'% '+Math.floor(pose/3)*50+'%';
 a.style.left='51%';a.style.top='88%';
 if(chapter(page)&&!completed())a.style.top='63%';
 if(!state.quiet)a.animate([{opacity:0,translate:'-50% 22%'},{opacity:1,translate:'-50% -64%',offset:.26},{opacity:1,translate:'-50% -50%',offset:.74},{opacity:0,translate:'-50% 20%'}],{duration:1750,fill:'forwards'});later(()=>a.remove(),1750)
 });
 const bird=(x,y)=>spot('bird',x,y,10,'Позвать птицу',()=>fly(3,x,y,8,95,9));
 const light=(x,y)=>spot('magic',x,y,11,'Волшебный огонёк',()=>{const d=shine(x,y,32);later(()=>d.remove(),1800)});
 switch(page){
 case 1:case 22:{
 const end=page===22;lamp(end?56:95,end?27:36);
 const x=end?62:84,y=end?37:41;
 spot('magic',x,y,12,'Помахать рукой',b=>{const d=decor(null,x,y,8,'spark');if(!state.quiet)d.animate([{translate:'-50% 5%'},{translate:'20% -110%',rotate:'80deg'},{translate:'-85% -170%',opacity:0}],1350);later(()=>d.remove(),1350);say(end?'До новых встреч!':'Привет, мой маленький друг!')});
 if(end)spot('magic',81,44,13,'Воздушный поцелуй',()=>fly(9,82,46,7,52,7));
 else{fox(59,50);spot('turn',65,73,18,'Заглянуть в книгу',()=>fly(40,66,69,10,85,15))}
 break}
 case 2:fox(67,53);spot('bells',79,21,23,'Праздничный пирог',()=>{fly(46,72,31,10,58,11);fly(43,85,28,8,90,8)});shine(90,56,9);light(90,56);break;
 case 3:fox(87,19);lamp(50,32);break;
 case 4:spot('snore',57,20,11,'Медведь');spot('leaves',43,49,12,'Белочка',()=>fly(32,43,51,7,59,62));break;
 case 5:
 spot('magic',65,36,17,'Осветить тропинку',()=>{
 let a=decor(null,70,49,3,'orb');a.style.background='#fff8ac';
 if(!state.quiet)a.animate([{left:'70%',top:'49%'},{left:'59%',top:'42%'},{left:'72%',top:'30%'},{left:'60%',top:'22%'},{left:'72%',top:'15%',opacity:0}],1700);
 later(()=>a.remove(),1750)});
 spot('tick',70,56,10,'Часы',showClock);fox(55,58);break;
 case 6:fox(67,44);spot('magic',81,49,11,'Снежинка',()=>say('У снежинки шесть лучиков. Посчитаем?'));bird(56,17);decor('bull',56,17,7,'float');shine(78,16,12);break;
 case 7:spot('wind',66,31,11,'Метель',()=>{for(let i=0;i<4;i++)fly(61,68,34,4,50+Math.random()*40,10+Math.random()*40)});fox(87,49);break;
 case 8:fox(67,57);[0,1,2].forEach(i=>{let s=spot('droplet',79+i*6,45,6,'Сосулька '+(i+1));s.onclick=()=>{fx('droplet',.75,[.8,1.13,1.44][i]);burst(...center(s),true)}});shine(85,41,10);break;
 case 9:bird(65,13);fox(77,51);break;
 case 10:fox(79,53);spot('bee',82,12,13,'Заглянуть в цветы',()=>fly(8,82,12,6,52,21));break;
 case 11:fox(58,40);bird(80,14);decor(40,56,22,7,'flutter');break;
 case 12:fox(84,50);spot('bird',62,18,12,'Птичка за шляпой',()=>fly(3,62,18,7,85,7));break;
 case 13:fox(52,54);spot('leaves',90,12,13,'Спелое яблоко',()=>fly(16,89,14,6,78,55));break;
 case 14:fox(54,51);spot('bells',92,22,10,'Школьный звонок');break;
 case 15:fox(71,55);spot('leaves',94,47,10,'Белочка',()=>fly(33,91,45,6,83,60));break;
 case 16:spot('rain',55,22,15,'Послушать дождик');fox(73,54);spot('snore',88,38,12,'Медведь',()=>fly(33,91,22,5,91,62));break;
 case 17:fox(90,57);spot('bells',91,12,11,'Фонарик',()=>shine(91,13,17));break;
 case 18:{
 const dialX=41.6,dialY=13.2;
 decor('clock',dialX,dialY,10.8,'round');
 spot('tick',dialX,dialY,13,'Ход времени',showClock);fox(66.5,59);
 for(let i=0;i<12;i++){
 const angle=i*Math.PI/6;
 const s=decor(null,dialX+6.55*Math.sin(angle),dialY-6.55*99/70*Math.cos(angle),.84,'orb');
 s.style.background='hsl('+i*30+' 92% 77%)';
 s.style.animation='glint 1.8s '+i*.25+'s infinite alternate backwards'
 }break}
 case 19:{
 fox(72,47);spot('tick',79,74,10,'Часы на подоконнике',showClock);
 let c=decor(20,88,37,3.8);
 spot('snow',88,39,11,'Вернуть морковку',()=>{if(!state.quiet)c.animate([{top:'37%'},{top:'53%',rotate:'100deg'},{top:'49%',rotate:'135deg'},{top:'37%',rotate:'360deg'}],1250)});
 break}
 case 20:fox(55,50);spot('turn',75,76,21,'Листать альбом',()=>{stopRead();album=(album+1)%12;draw();if(state.voice&&state.mode!=='self')readNow()});break
 }
}
let dust=[];
function burst(x,y,star=false){
 const c=stage.querySelector('canvas');if(!c||state.quiet)return;
 const r=c.getBoundingClientRect();
 for(let i=0;i<26;i++)dust.push({x:(x-r.left)*1492/r.width,y:(y-r.top)*1054/r.height,dx:(Math.random()-.5)*380,dy:-80-Math.random()*202,t:1,c:star||![6,7,8].includes(page)?'#ffda63':'white'})
}
function atmosphere(){
 cancelAnimationFrame(frame);dust=[];if(busy||!stage?.querySelector('canvas')||cover(page))return;
 const c=stage.querySelector('canvas'),g=c.getContext('2d');
 g.clearRect(0,0,1492,1054);if(state.quiet||document.hidden||$('panel').open)return;
 const snow=[2,3,4,6,7,17,19].includes(page),fall=page===14||page===15,rain=page===16;
 const motes=Array.from({length:state.light?19:snow?98:38},()=>({x:Math.random()*1560,y:Math.random()*1100,r:1.5+Math.random()*3.1,v:15+Math.random()*42}));
 let last=0;
 function paint(t){
 if(t-last<(state.light?65:30)){frame=requestAnimationFrame(paint);return}
 const dt=Math.min(.09,(t-last)/1000);last=t;g.clearRect(0,0,1492,1054);
 for(let a of motes){
 let wind=page===7&&!completed()?171:0;
 a.y+=(rain?4:snow||fall?1:-.52)*dt*a.v;a.x+=(wind+Math.sin(t*.001+a.r)*28)*dt;
 if(a.x>1515||a.y>1060||a.y< -50){a.x=Math.random()*1500;a.y=snow||rain||fall?-4:1055}
 if(a.x<710||a.y>860||[2,3,19].includes(page)&&a.y>520)continue;
 g.save();g.translate(a.x,a.y);
 if(fall){g.rotate(t*.002+a.r);g.fillStyle=a.r>3?'#da6621cc':'#ffbc45dd';g.beginPath();g.ellipse(0,0,a.r*2.4,a.r,0,0,7);g.fill()}
 else if(rain){g.fillStyle='#d7eaff99';g.fillRect(0,0,1,16)}
 else{g.fillStyle=snow?'#fff':'#fff0a6';g.globalAlpha=.6+.34*Math.sin(t/520+a.x);g.beginPath();g.arc(0,0,a.r,0,7);g.fill();if(!snow){g.fillRect(-2*a.r,-1,4*a.r,2);g.fillRect(-1,-2*a.r,2,4*a.r)}}g.restore()
 }
 if(page===6||page===7||page===2){
 let x=page===6?1034:page===7?1245:1090;
 let y=page===6?514:page===7?467:562;
 for(let i=0;i<5;i++){let f=((t+i*93)%3800)/1500;if(f>1)continue;const a=x+f*57,b=y-59*f,r=8+f*39;
 const grad=g.createRadialGradient(a,b,1,a,b,r);grad.addColorStop(0,'rgba(255,255,255,'+Math.sin(f*Math.PI)*.31+')');grad.addColorStop(1,'#fff0');g.fillStyle=grad;g.fillRect(a-r,b-r,2*r,2*r)}
 }
 for(let d of dust){d.x+=d.dx*dt;d.y+=d.dy*dt;d.dy+=dt*560;d.t-=dt*1.25;g.globalAlpha=Math.max(0,d.t);g.fillStyle=d.c;g.beginPath();g.arc(d.x,d.y,5,0,7);g.fill()}
 g.globalAlpha=1;dust=dust.filter(d=>d.t>0);frame=requestAnimationFrame(paint)
 }frame=requestAnimationFrame(paint)
}
