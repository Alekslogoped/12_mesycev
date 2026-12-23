'use strict';
let voice=null,track=null,effects=new Set(),pausedVoice=false;
function fx(k,v=.4,rate=1){
 if(!state.sound||document.hidden)return;
 const a=new Audio('assets/'+k+'.mp3');a.volume=v;a.preservesPitch=false;a.playbackRate=rate;effects.add(a);
 a.onended=()=>effects.delete(a);a.play().catch(()=>effects.delete(a))
}
function silence(){for(const a of effects)a.pause();effects.clear()}
function musicOn(preview=false){
 if(!state.music||document.hidden||$('panel').open||(!preview&&cover(page))){track?.pause();return}
 const k=page===18?'return':'music';
 if(!track||track.dataset.track!==k){track?.pause();track=new Audio('assets/'+k+'.mp3');track.loop=true;track.dataset.track=k}
 track.volume=voice?.045:.14;track.play().catch(()=>{})
}
function setLock(on){
 const lock=on&&state.mode==='play'&&playable(page);
 if($('play')){$('play').classList.toggle('locked',lock);$('play').inert=lock}
 $('read').classList.toggle('talking',on);$('read').querySelector('span').textContent=on?'Стоп':'Слушать';$('read').setAttribute('aria-label',on?'Остановить чтение':'Слушать');
 if(track)track.volume=on?.045:.14
}
function stopRead(){
 const old=voice;voice=null;pausedVoice=false;
 if(old instanceof HTMLAudioElement){old.onended=old.onerror=null;old.pause()}
 if(window.speechSynthesis?.speaking)speechSynthesis.cancel();
 setLock(false)
}
function stopSounds(){stopRead();silence();track?.pause()}
function pauseSound(){
 if(voice instanceof HTMLAudioElement&&!voice.paused){voice.pause();pausedVoice=true}
 else if(voice&&window.speechSynthesis?.speaking)speechSynthesis.pause();
 track?.pause()
}
function resumeSound(){if(document.hidden||$('panel').open||busy)return;
 if(voice instanceof HTMLAudioElement&&pausedVoice){pausedVoice=false;voice.play().catch(stopRead)}
 else if(window.speechSynthesis?.paused)speechSynthesis.resume();
 musicOn()
}
function fallback(text,after){
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){say('Нет голоса для чтения. Можно открыть крупный текст.');return}
 const a=voice=new SpeechSynthesisUtterance(text);a.lang='ru-RU';a.rate=.88;
 const ru=speechSynthesis.getVoices().filter(v=>/^ru/i.test(v.lang));if(ru.length)a.voice=ru.find(v=>/Milena|Irina|Svetlana|Алиса|female/i.test(v.name))||ru[0];
 a.onend=()=>{if(a===voice){stopRead();after?.()}};
 a.onerror=()=>{if(a===voice){stopRead();say('Русский голос недоступен на этом устройстве.')}};
 setLock(true);speechSynthesis.speak(a)
}
function playClip(k,text,after,lock=true){
 stopRead();if(!state.voice)return;
 if(!k){fallback(text,after);return}
 const a=voice=new Audio('voice/'+k+'.mp3');setLock(lock);
 const fail=()=>{if(a===voice){stopRead();fallback(text,after)}};
 a.onended=()=>{if(a===voice){stopRead();after?.()}};a.onerror=fail;a.play().catch(fail)
}
function readNow(){
 if(cover(page)||!state.voice)return;
 let s=story[page],part=(completed()||game.skipped)&&s.end?'end':'start';
 if(page===20){playClip('q'+album,s.questions[album]);return}
 if(page===21){playClip('level'+Math.min(state.level,3),stage.querySelector('.words').innerText);return}
 playClip(page+(part==='end'?'e':''),s[part],()=>{
 if(part==='start'&&state.mode==='listen'&&s.end&&!completed()&&!game.skipped)skipGame();
 else idle()
 })
}
function pronounce(i){if(state.voice)playClip('m'+i,months[i],null,false)}
