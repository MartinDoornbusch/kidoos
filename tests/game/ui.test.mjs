// Desktop checks: subjects per child, management mode only for the parent, the toolbar, the atlas with the Wolkenkruin.
import {installHelpers} from './helpers.mjs';
export default async function(pg,{ok}){
 ok(await pg.evaluate(()=>!document.getElementById('history')&&!!document.getElementById('french')&&FrenchCourse.bank.length===123&&FrenchCourse.groups.length===7&&!FrenchCourse.bank.some(q=>['Mijn broer speelt voetbal.','Le cours commence à trois heures moins le quart.'].includes(q.prompt))),'landing: French practice, no history button');
 await pg.evaluate(()=>{localStorage.clear();document.getElementById('start').click()});await pg.waitForTimeout(5000);await installHelpers(pg);
 ok(await pg.evaluate(()=>['','kaart','tree'].map(k=>subject(k)).join()==='fr,fr,fr'),'Niek gets French in the game');
 ok(await pg.evaluate(()=>{askOne(subject(),{kicker:'T',title:'T'},()=>({head:'x',buttons:[['Sluiten',closePanel,true]]}));const q=document.querySelector('.question')?.firstChild?.textContent?.trim();closePanel();return FrenchCourse.bank.some(b=>b.displayPrompt===q)}),'a game question for Niek comes from the French bank');
 ok(await pg.evaluate(()=>{const was=profile;profile='Floor';const german=subject()==='de';askOne(subject(),{kicker:'T',title:'T'},()=>({head:'x',buttons:[['Sluiten',closePanel,true]]}));const text=document.querySelector('.question')?.textContent?.trim();closePanel();profile=was;return german&&FloorGermanCourse.bank.length===260&&FloorGermanCourse.bank.some(q=>q.prompt===text)}),'Floor gets one of 260 German questions in the world');
 // management mode: no pincode hash in the page; only the parent (according to the server) may open it
 let r=await pg.evaluate(async()=>{const src=[...document.scripts].map(s=>s.src).filter(Boolean);let txt='';for(const u of src)txt+=await (await fetch(u)).text();
  const real=window.fetch,as=who=>window.fetch=async(u,o)=>/whoami/.test(u)?new Response(JSON.stringify({who}),{status:200}):real(u,o);
  as('Niek');await adminOpen();const kid=admin.on;closePanel();as('Ouder');await adminOpen();const parent=admin.on;closePanel();admin.on=false;window.fetch=real;
  return {hash:/[0-9a-f]{64}/.test(txt.replace(/sha256|SHA-256/g,'')),kid,parent}});
 ok(!r.kid&&r.parent,'management mode: refused for a child, open for the parent');ok(!r.hash,'no 64-character hash in any game script');
 // toolbar: the three hand tools, the right one goes into the hand
 r=await pg.evaluate(()=>{for(const k of HAND)s.tools[k]=true;s.hand=null;toolbarSig='';updateHUD();const n=document.querySelectorAll('#toolbar button').length;holdTool('zaag',true);const h=s.hand;holdTool('zaag',true);return {n,h,after:s.hand}});
 ok(r.n===3&&r.h==='zaag'&&r.after===null,'toolbar: three tools, pressing again puts the saw away');
 // atlas: level 5 on the map with the Wolkenkruin inset
 r=await pg.evaluate(()=>{s.stage=6;s.level=5;$('mapbtn').click();const c=$('atlas'),g=c.getContext('2d').getImageData(0,0,c.width,60).data;let lilac=0;for(let i=0;i<g.length;i+=4)if(Math.abs(g[i]-0xdc)<12&&Math.abs(g[i+1]-0xd6)<12&&Math.abs(g[i+2]-0xe8)<12)lilac++;const t=$('content').textContent;closePanel();return {h:c.height,lilac,l5:/Level 5/.test(t)}});
 ok(r.h===470&&r.lilac>50&&r.l5,'atlas: Wolkenkruin inset at the top and level 5 in the list')}
