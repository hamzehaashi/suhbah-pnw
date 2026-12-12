'use strict';
const one=s=>document.querySelector(s);
const filters=one('#filters');
if(filters){
filters.hidden=false;
 const programStatus=one('#programStatus');
 programStatus.hidden=false;
 programStatus.textContent=document.querySelectorAll('#programGrid li').length+' gathering ideas shown.';
filters.addEventListener('click',e=>{
 const button=e.target.closest('button[data-filter]');if(!button)return;
 for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
 let count=0;
 for(const row of document.querySelectorAll('#programGrid li')){
  row.hidden=button.dataset.filter!=='all'&&!row.dataset.groups.split(' ').includes(button.dataset.filter);
  if(!row.hidden) count++;
 }
 programStatus.textContent=count+' gathering ideas shown.';
});
}
const people=one('#people'),venue=one('#venue'),food=one('#food'),budgetStatus=one('#budget-status');
if(people&&venue&&food&&budgetStatus){
const money=(v,d=Number.isInteger(v)?0:2)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:d,maximumFractionDigits:2}).format(v);
function budget(){
 const n=people.valueAsNumber,f=food.valueAsNumber,v=Number(venue.value),ok=Number.isFinite(n)&&people.checkValidity()&&Number.isFinite(f)&&food.checkValidity();
 if(!ok){
  one('#total').value='—';one('#per').textContent='Enter valid amounts';
  one('#food-cost').textContent='—';one('#venue-cost').textContent=money(v);
  for(const id of ['food','venue','supplies'])one('#'+id+'-bar').style.flexGrow='0';
  budgetStatus.textContent='Use 1–500 attendees and $0–$100 per person.';return;
 }
 budgetStatus.textContent='';
 if(one('#print-inputs'))one('#print-inputs').textContent=n+' attendees · '+money(f,2)+' refreshments per attendee · '+venue.selectedOptions[0].textContent;
 const refreshmentCents=Math.round(f*100)*n,fee=Math.round(v*100),fixed=15000,total=refreshmentCents+fee+fixed;
 one('#total').value=money(total/100);one('#per').textContent=money(total/(100*n),2)+' per attendee';
 one('#food-cost').textContent=money(refreshmentCents/100);one('#venue-cost').textContent=money(v);
 one('#food-bar').style.flexGrow=String(refreshmentCents);one('#venue-bar').style.flexGrow=String(fee);one('#supplies-bar').style.flexGrow=String(fixed);
}
for(const el of [people,venue,food])for(const event of ['input','change'])el.addEventListener(event,budget);
budget();
}
let printOpen=[];
window.addEventListener('beforeprint',()=>{printOpen=[...document.querySelectorAll('details:not([open])')];for(const d of printOpen)d.open=true;});
window.addEventListener('afterprint',()=>{for(const d of printOpen)d.open=false;printOpen=[];});
one('#print')?.addEventListener('click',()=>{
 document.body.classList.add('printing-estimate');
 window.print();
 document.body.classList.remove('printing-estimate');
});
function openCredits(){if(location.hash==='#photo-credits')one('#photo-credits').open=true;}
window.addEventListener('hashchange',openCredits);openCredits();
for(const link of document.querySelectorAll('a[href="#photo-credits"]'))link.addEventListener('click',()=>{one('#photo-credits').open=true;});

const navLinks=[...document.querySelectorAll('nav[aria-label="Main navigation"] .navlinks a')];
const track=navLinks.map(link=>[link,one(link.hash)]).filter(([,section])=>section).sort((a,b)=>a[1].compareDocumentPosition(b[1])&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
const masthead=one('.masthead');
if(track.length&&masthead){
 let scheduled=false;
 function refreshNav(){
  scheduled=false;
  const header=masthead.offsetHeight, root=document.documentElement;
  root.style.setProperty('--header-height',header+'px');
  masthead.style.setProperty('--page-progress',String(Math.min(1,window.scrollY/Math.max(1,root.scrollHeight-root.clientHeight))));
  let current=track[0][0];for(const [link,section] of track)if(section.getBoundingClientRect().top<=header+70)current=link;
  for(const [link] of track)if(link===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
 }
 function scheduleNav(){if(!scheduled){scheduled=true;requestAnimationFrame(refreshNav);}}
 window.addEventListener('scroll',scheduleNav,{passive:true});window.addEventListener('resize',scheduleNav);
 if('ResizeObserver' in window)new ResizeObserver(scheduleNav).observe(masthead);
 refreshNav();
}
