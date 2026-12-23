const fs=require('fs'),dir='./',read=s=>fs.readFileSync(dir+s,'utf8');
let media={};for(const part of ['assets','voice'])for(const n of fs.readdirSync(dir+part)){
 if(n.endsWith('txt'))continue;
 let type=n.endsWith('mp3')?'audio/mpeg':n.endsWith('woff')?'font/woff':'image/webp';
 media[part+'/'+n]='data:'+type+';base64,'+fs.readFileSync(dir+part+'/'+n).toString('base64');
}
let html=read('index.html').replace('<link rel="stylesheet" href="book.css">',()=>'<style>'+read('book.css')+'</style>').replace(/assets\/[\w.-]+\.(?:mp3|webp|woff)/g,name=>{if(!media[name])throw Error(name);return media[name]});
let embedded=JSON.stringify(Object.fromEntries(Object.entries(media).filter(([k])=>!k.endsWith('woff'))));
const init='<script>const media=new Proxy('+embedded+',{get(obj,k){let a=obj[k];if(typeof a!=="string"||!a.startsWith("data:"))return a;let i=a.indexOf(";"),src=a.slice(i+8),bytes;if(Uint8Array.fromBase64){bytes=Uint8Array.fromBase64(src)}else{let str=atob(src);bytes=new Uint8Array(str.length);for(let j=0;j<bytes.length;j++)bytes[j]=str.charCodeAt(j)}return obj[k]=URL.createObjectURL(new Blob([bytes],{type:a.slice(5,i)}))}});</script>';
html=html.replace(/<script src="(\w+.js)"><\/script>/g,(_,file)=>(file==='story.js'?init:'')+'<script>'+read(file).replace(/'(assets|voice)\/'\+k\+'\.(webp|mp3)'/g,s=>'media['+s+']')+'</script>');
fs.writeFileSync('Finik.html',html.replace('</body>',()=>'<template id="font-license">'+(read('assets/Font-License.txt')+'\n'+read('README.md').split('Шрифты Noto').at(-1)).replaceAll('<','&lt;')+'</template></body>'));
