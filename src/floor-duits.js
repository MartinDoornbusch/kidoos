'use strict';
const $=id=>document.getElementById(id);
const COURSES=FloorGermanCourse.groups, KEY='skybound.german.floor.v1';
let deck=[],retryDeck=[],current=null,total=0,done=0,score=0,misses=[],redo=false;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const screen=name=>{for(const n of ['setup','round','result'])$(n).hidden=n!==name};
COURSES.forEach((g,i)=>{const o=document.createElement('option');o.value=i;o.textContent=g[0]+' ('+g[2].length+')';$('list').append(o)});
const letters='äöüßÄÖÜ';
for(const letter of letters){const b=document.createElement('button');b.type='button';b.textContent=letter;b.onclick=()=>{const a=$('answer');a.setRangeText(letter,a.selectionStart,a.selectionEnd,'end');a.focus()};$('chars').append(b)}
$('options').onsubmit=e=>{e.preventDefault();const ix=Number($('list').value);deck=shuffle(FloorGermanCourse.bank.filter(q=>q.section===ix)).slice(0,Number($('length').value));total=deck.length;done=0;score=0;misses=[];retryDeck=[];redo=false;screen('round');question()};
function question(){
 if(!deck.length){if(!redo&&retryDeck.length){deck=retryDeck.slice();retryDeck=[];redo=true}else{finish();return}}
 current=deck.shift();
 $('counter').textContent=(redo?'Herhaling':'Vraag '+(done+1)+' van '+total)+' · '+COURSES[current.section][0];
 $('instruction').textContent=COURSES[current.section][1];$('prompt').textContent=current.prompt;
 $('answer').value='';$('chars').hidden=current.section%2===1;
 $('answerForm').hidden=false;$('feedback').textContent='';$('next').hidden=true;$('meter').max=total;$('meter').value=done;$('answer').focus()
}
function save(ok){try{const p=JSON.parse(localStorage.getItem(KEY)||'{}');const prev=p[current.id]||{attempts:0,correct:0};prev.attempts++;prev.correct+=Number(ok);p[current.id]=prev;localStorage.setItem(KEY,JSON.stringify(p))}catch{}}
$('answerForm').onsubmit=e=>{e.preventDefault();const answer=$('answer').value.trim();if(!answer)return;const ok=FloorGermanCourse.accepts(current,answer);save(ok);
 if(!redo){done++;if(ok)score++;else{misses.push({q:current,answer});retryDeck.push(current)}}else if(!ok)retryDeck.push(current);
 $('answerForm').hidden=true;$('meter').value=done;
 $('feedback').textContent=ok?'✓ Goed!':(FloorGermanCourse.nearMiss(current,answer)?'Bijna goed: let op Duitse hoofdletters. ':'Dat is niet goed. ')+'Jouw antwoord: '+answer+' · Correct: '+current.answer;
 $('next').hidden=false;$('next').textContent=deck.length?'Volgende vraag →':retryDeck.length?'Herhaal fouten →':'Bekijk resultaat →';$('next').focus()
};
$('next').onclick=()=>{if(redo&&!deck.length&&retryDeck.length){deck=retryDeck.slice();retryDeck=[]}question()};
function finish(){screen('result');$('score').textContent=score+' van '+done+' in één keer goed';$('summary').textContent=misses.length?'Deze antwoorden gingen de eerste keer fout. Oefen deze nog eens.':'Alle vragen in één keer goed!';$('errors').replaceChildren();for(const {q,answer} of misses){const p=document.createElement('p');p.textContent=q.prompt+' → '+q.answer+' (jij: '+answer+')';$('errors').append(p)}}
$('stop').onclick=finish;$('again').onclick=()=>{screen('setup');$('list').focus()};
