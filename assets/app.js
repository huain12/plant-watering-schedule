(function(){
'use strict';
var SMARTLINK='https://asiafilm.org/4/a94b6b0340372cd20a1033f086a19c17';
var KEY='leafledger_plants_v1';
var THEMES={fern:{main:'#2f6b3a',soft:'#e9f2e4',accent:'#c96f4a'},terracotta:{main:'#b4552d',soft:'#f7e8dd',accent:'#2f6b3a'},
sage:{main:'#6b7f5e',soft:'#edf1e6',accent:'#b48a3c'},ocean:{main:'#1f5f6e',soft:'#e2eff2',accent:'#d97742'},
plum:{main:'#5b2a4e',soft:'#f2e6ef',accent:'#7a9a4d'}};
function $(id){return document.getElementById(id)}
function todayStr(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function parseDate(s){if(!s)return null;var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function addDays(s,n){var d=parseDate(s);if(!d)return '';d.setDate(d.getDate()+n);return todayStr(d)}
function fmt(s){var d=parseDate(s);if(!d)return '—';return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function nextDue(p){return p.last?addDays(p.last,+p.freq||7):''}
function statusOf(p){var due=nextDue(p);if(!due)return{label:'Set date',cls:'today',days:null};
var t=parseDate(todayStr()),d=parseDate(due),diff=Math.round((d-t)/864e5);
if(diff<0)return{label:'Overdue '+(-diff)+'d',cls:'over',days:diff};
if(diff===0)return{label:'Water today',cls:'today',days:0};
return{label:'In '+diff+'d',cls:'ok',days:diff}}
var plants=[];
function save(){try{localStorage.setItem(KEY,JSON.stringify({plants:plants,title:$('chartTitle').value,owner:$('owner').value,theme:$('themeSel').value,paper:$('paperSel').value}))}catch(e){}}
function load(){try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&s.plants&&s.plants.length){plants=s.plants;
$('chartTitle').value=s.title||$('chartTitle').value;$('owner').value=s.owner||'';
if(s.theme)$('themeSel').value=s.theme;if(s.paper)$('paperSel').value=s.paper;return true}}catch(e){}return false}
function sample(){var t=todayStr();plants=[
{name:'Monstera',loc:'Living room',freq:7,last:addDays(t,-5),notes:'Bright indirect'},
{name:'Snake Plant',loc:'Bedroom',freq:14,last:addDays(t,-16),notes:'Low light OK'},
{name:'Pothos',loc:'Kitchen shelf',freq:7,last:addDays(t,-7),notes:'Trailing'},
{name:'Peace Lily',loc:'Hallway',freq:5,last:addDays(t,-2),notes:'Droops when thirsty'},
{name:'Succulent Trio',loc:'Desk',freq:21,last:addDays(t,-9),notes:'Soak & drain'},
{name:'Boston Fern',loc:'Bathroom',freq:3,last:addDays(t,-1),notes:'Loves humidity'}]}
function sorted(){var arr=plants.slice(),mode=$('sortSel').value;
if(mode==='name')arr.sort(function(a,b){return a.name.localeCompare(b.name)});
else if(mode==='due')arr.sort(function(a,b){return (nextDue(a)||'9999').localeCompare(nextDue(b)||'9999')});
return arr}
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function render(){
 var body=$('plantBody');body.innerHTML='';
 plants.forEach(function(p,i){var st=statusOf(p);var tr=document.createElement('tr');
 tr.innerHTML='<td><input data-f="name" value="'+esc(p.name)+'" aria-label="Plant name"></td>'+
 '<td><input data-f="loc" value="'+esc(p.loc)+'" aria-label="Location"></td>'+
 '<td><input data-f="freq" type="number" min="1" max="90" value="'+(+p.freq||7)+'" aria-label="Every days"></td>'+
 '<td><input data-f="last" type="date" value="'+esc(p.last)+'" aria-label="Last watered"></td>'+
 '<td>'+fmt(nextDue(p))+'</td><td class="status '+st.cls+'">'+st.label+'</td>'+
 '<td><input data-f="notes" value="'+esc(p.notes)+'" aria-label="Notes"></td>'+
 '<td><button type="button" class="icon-btn" data-act="water" title="Watered today">💧</button> '+
 '<button type="button" class="icon-btn" data-act="del" title="Remove">✕</button></td>';
 tr.querySelectorAll('input').forEach(function(inp){inp.addEventListener('change',function(){
   var f=inp.dataset.f;p[f]=f==='freq'?Math.max(1,Math.min(90,+inp.value||7)):inp.value;save();render()})});
 tr.querySelector('[data-act=water]').addEventListener('click',function(){p.last=todayStr();save();render()});
 tr.querySelector('[data-act=del]').addEventListener('click',function(){plants.splice(i,1);save();render()});
 body.appendChild(tr)});
 var over=plants.filter(function(p){return statusOf(p).cls==='over'}).length;
 var due=plants.filter(function(p){return statusOf(p).label==='Water today'}).length;
 $('summary').textContent=plants.length?plants.length+' plants · '+due+' to water today · '+over+' overdue':'Add your first plant above.';
 draw();save();
}
function draw(){
 var c=$('preview'),x=c.getContext('2d'),th=THEMES[$('themeSel').value]||THEMES.fern;
 var paper=$('paperSel').value;c.width=1100;c.height=paper==='a4'?1556:1423;
 x.fillStyle='#fffdf6';x.fillRect(0,0,c.width,c.height);
 x.fillStyle=th.main;x.fillRect(0,0,c.width,150);
 x.fillStyle='#ffffff';x.font='bold 44px Georgia';x.textAlign='center';
 x.fillText($('chartTitle').value||'Plant Watering Schedule',550,68,1020);
 x.font='24px Verdana';var sub=($('owner').value?$('owner').value+' · ':'')+'Updated '+fmt(todayStr());
 x.fillText(sub,550,112,1020);
 var rows=sorted(),cols=[70,330,520,660,830],heads=['Plant','Location','Every','Last watered','Next due'];
 var y=205;x.textAlign='left';x.font='bold 23px Verdana';x.fillStyle=th.accent;
 heads.forEach(function(h,i){x.fillText(h,cols[i],y)});
 y+=16;x.strokeStyle=th.main;x.lineWidth=3;x.beginPath();x.moveTo(60,y);x.lineTo(1040,y);x.stroke();
 var rowH=rows.length?Math.min(64,(c.height-360)/rows.length):64;
 rows.forEach(function(p,i){y+=rowH;var st=statusOf(p);
  if(i%2===0){x.fillStyle=th.soft;x.fillRect(50,y-rowH+14,1000,rowH)}
  x.fillStyle='#20301f';x.font='bold 25px Verdana';x.fillText(p.name||'Plant',cols[0],y,250);
  x.font='22px Verdana';x.fillText(p.loc||'—',cols[1],y,180);
  x.fillText((+p.freq||7)+' days',cols[2],y,130);
  x.fillText(fmt(p.last),cols[3],y,165);
  x.font='bold 22px Verdana';
  x.fillStyle=st.cls==='over'?'#b3261e':st.cls==='today'?'#b26a00':th.main;
  x.fillText(fmt(nextDue(p)),cols[4],y,205);
  if(p.notes){x.font='italic 18px Verdana';x.fillStyle='#5d6b5a';x.fillText(p.notes,cols[0],y+24,700)}
 });
 if(!rows.length){x.fillStyle='#5d6b5a';x.font='26px Verdana';x.textAlign='center';x.fillText('Add a plant to build your schedule.',550,420)}
 x.fillStyle=th.main;x.font='20px Verdana';x.textAlign='center';
 x.fillText('LeafLedger · Check soil before watering — rhythms are a guide, not a rule.',550,c.height-42,1020);
}
var pending=null;
function gate(kind){pending=kind;var m=$('gateModal');m.hidden=false;var s2=$('gateStep2');
s2.disabled=true;s2.classList.add('disabled');$('gateStep1').focus()}
function download(){var c=$('preview'),kind=pending;$('gateModal').hidden=true;pending=null;
 if(kind==='png'){var a=document.createElement('a');a.download='plant-watering-schedule.png';a.href=c.toDataURL('image/png');a.click()}
 else{var paper=$('paperSel').value;var pdf=new window.jspdf.jsPDF({unit:'pt',format:paper==='a4'?'a4':'letter'});
  var w=pdf.internal.pageSize.getWidth(),h=pdf.internal.pageSize.getHeight();
  pdf.addImage(c.toDataURL('image/png'),'PNG',0,0,w,h);pdf.save('plant-watering-schedule.pdf')}}
function init(){
 if(!load())sample();
 $('addBtn').addEventListener('click',function(){plants.push({name:'New Plant',loc:'',freq:7,last:todayStr(),notes:''});render()});
 document.querySelectorAll('[data-preset]').forEach(function(b){b.addEventListener('click',function(){
  var p=b.dataset.preset.split('|');plants.push({name:p[0],loc:'',freq:+p[1],last:todayStr(),notes:''});render()})});
 $('sampleBtn').addEventListener('click',function(){sample();render()});
 $('clearBtn').addEventListener('click',function(){plants=[];render()});
 ['chartTitle','owner','themeSel','paperSel','sortSel'].forEach(function(id){$(id).addEventListener('change',render);
  $(id).addEventListener('input',render)});
 $('printBtn').addEventListener('click',function(){var w=window.open('','_blank');
  w.document.write('<title>Plant Watering Schedule</title><img src="'+$('preview').toDataURL('image/png')+'" style="width:100%">');
  w.document.close();w.focus();setTimeout(function(){w.print()},350)});
 $('pngBtn').addEventListener('click',function(){gate('png')});
 $('pdfBtn').addEventListener('click',function(){gate('pdf')});
 $('gateStep1').addEventListener('click',function(){window.open(SMARTLINK,'_blank','noopener');
  var s=$('gateStep2');s.disabled=false;s.classList.remove('disabled')});
 $('gateStep2').addEventListener('click',download);
 $('gateClose').addEventListener('click',function(){$('gateModal').hidden=true;pending=null});
 render();
}
if(typeof module!=='undefined'&&module.exports){module.exports={addDays:addDays,nextDue:nextDue,statusOf:statusOf,todayStr:todayStr}}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',init);
})();
