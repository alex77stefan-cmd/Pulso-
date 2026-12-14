const plans=[
['Lunes','Torso A','Jalón al pecho|Press plano con mancuernas|Remo unilateral con mancuerna|Press militar con mancuernas|Aperturas inclinadas','00012'],
['Martes','Pierna A','Extensión de cuádriceps|Curl femoral|Peso muerto rumano con barra|Gemelos|Sentadilla con barra','22343'],
['Miércoles','Hombros y brazos','Elevaciones laterales|Pájaros con mancuernas|Face pull|Encogimientos de trapecio|Curl de bíceps con mancuernas|Extensión de tríceps','445266'],
['Viernes','Torso B','Jalón al pecho|Press inclinado con mancuernas|Remo con mancuernas en banco inclinado|Aperturas con mancuernas|Elevaciones laterales','00024'],
['Sábado','Pierna B','Extensión de cuádriceps|Curl femoral|Abductores|Gemelos|Sentadilla búlgara|Clean (cargada)','222437']]
plans.forEach(p=>p[2]=p[2].split('|'))
const ranges=[[7,13,1,2],[8,12,2,2],[10,15,1,2],[8,12,2,3],[12,20,1,2],[12,20,2,2],[8,15,1,2],[1,1,0,0]]
const icons={config:'M4 6H10M14 6H20M4 18H9M13 18H20M4 12H14M18 12H20 M10 4V8H14V4Z M14 10V14H18V10Z M9 16V20H13V16Z',train:'M2 9V15M5 6V18M19 6V18M22 9V15M5 12H19',past:'M3 11A9 9 0 1 1 5 18M3 5V11H9M12 7V12L15 14',date:'M4 5H20V21H4ZM8 3V7M16 3V7M4 10H20',ok:'M5 12L10 17L20 7',graph:'M3 19V14M9 19V10M15 19V6M21 19V3',pull:'M12 2V6M2 9L6 6H18L22 9M6 8V13L10 16V22M18 8V13L14 16V22M10 11A2 2 0 1 0 14 11A2 2 0 1 0 10 11',bench:'M2 16H21V18H2ZM5 18V21M18 18V21M8 16V9M16 16V9M4 7H20M6 4V10M18 4V10M3 5V9M21 5V9',db:'M3 12L12 21M12 3L21 12M6 9L15 18M9 6L18 15M2 16L8 22M16 2L22 8M9 12L12 9M12 15L15 12',up:'M2 6H22M4 3V9M20 3V9M7 6V12L10 15V22M17 6V12L14 15V22M10 10A2 2 0 1 0 14 10A2 2 0 1 0 10 10',fly:'M2 8L6 12L10 14V21M22 8L18 12L14 14V21M10 10A2 2 0 1 0 14 10A2 2 0 1 0 10 10M1 5H5M19 5H23'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const $=id=>document.getElementById(id)
for(let k of ['train','past','config'])$(k).insertAdjacentHTML('afterbegin',icon(k))
const dateKey=()=>new Date().toLocaleDateString('sv-SE'),fmt=(d,long=false)=>new Date(d+'T12:00').toLocaleDateString('es-ES',long?{weekday:'long',day:'numeric',month:'long'}:{day:'numeric',month:'short',year:'numeric'})
let day=dateKey(),d=[0,0,1,2,3,3,4][new Date().getDay()],i=0,n=0,rir=1,hist=false,db={log:{},steps:{}}
try{db=JSON.parse(localStorage.pulso1)||db}catch{}
function save(){try{localStorage.pulso1=JSON.stringify(db);$('err').textContent=''}catch{$('err').textContent='No se ha podido guardar en este navegador. Comprueba el almacenamiento.'}}
const nameNow=()=>plans[d][2][i],range=(j=i)=>ranges[plans[d][3][j]],count=j=>range(j)[0]==1?4:2,key=()=>day+'_'+d,sets=(j=i)=>db.log[key()]?.[plans[d][2][j]]||[],step=()=>db.steps[nameNow()]||2.5,num=x=>String(x).replace('.',','),desc=s=>num(s.w)+' kg × '+s.r+(s.a==null?'':' · RIR '+s.a)
function previous(){let k=Object.keys(db.log).sort().reverse().find(k=>k.slice(0,10)<day&&db.log[k][nameNow()]?.length);return k?{date:k.slice(0,10),s:db.log[k][nameNow()]}:{s:[]}}
function progress(s){let [l,h,a]=range();return l>1&&s.length===2&&s[0].w===s[1].w&&s.every((x,j)=>x.r>=h-2*j&&x.a>=a)}
function historyMode(v){hist=v;$('train').className=v?'':'current';$('bodyTab').className=v==='weight'?'current':'';$('past').className=v===true?'current':'';render()}
function choose(x,j){d=x;i=j??Math.max(0,plans[d][2].findIndex((_,z)=>sets(z).length<count(z)));render();if(innerWidth<=860)$('app').scrollIntoView({block:'start'})}
function firstGoal(s){
 if(!s.length)return {w:'',r:''}
 const [lo,hi]=range(),up=progress(s)
 return {w:s[0].w+(up?step():0),r:lo===1?1:up?Math.max(lo,hi-2):Math.min(hi,s[0].r+1)}
}
function goalLabel(s){
 const goal=firstGoal(s)
 return num(goal.w)+' kg × '+goal.r+' reps'+(progress(s)?' · Sube la carga':'')
}
function estimate(r,rir,old){let [lo,hi,a]=range();let drop=old.length===2&&old[0].w===old[1].w?Math.min(4,Math.max(1,old[0].r+old[0].a-old[1].r-old[1].a)):2;return Math.min(hi,Math.max(1,r+rir-a-drop))}
function render(edit){
schedule()
$('today').innerHTML=icon('date')+fmt(day,true);$('title').textContent=hist?'Historial':'Entrenamiento'
$('config').hidden=hist;$('config').style.display=hist?'none':'flex'
if(hist==='weight')return weightView()
if(hist){let keys=Object.keys(db.log).sort().reverse().filter(k=>Object.values(db.log[k]).some(s=>s.length));$('app').innerHTML=keys.map((k,j)=>'<details '+(!j?'open':'')+'><summary>'+plans[k.split('_')[1]][1]+'<small>'+fmt(k.slice(0,10))+'</small></summary>'+Object.entries(db.log[k]).filter(([e,s])=>s.length).map(([e,s])=>'<p>'+e+'</p>'+s.map((x,t)=>'<div class="record">'+(t+1)+'. '+desc(x)+'</div>').join('')).join('')+'</details>').join('')||'<section>Cuando registres tu primera serie, aparecerá aquí.</section>';return}
let p=plans[d],list=p[2],s=sets(),old=previous(),[lo,hi,a,b]=range(),tech=lo===1,total=count(i),done=list.filter((_,j)=>sets(j).length===count(j)).length
n=edit??s.length;rir=s[n]?.a??a
$('which').textContent=nameNow();$('inc').innerHTML=[.25,.5,1,1.25,2,2.5,5,10].map(v=>'<option value="'+v+'" '+(v===step()?'selected':'')+'>'+num(v)+' kg</option>').join('')
let w=s[n]?.w??s[n-1]?.w??firstGoal(old.s).w,r=s[n]?.r??(tech?1:n===1?estimate(s[0].r,s[0].a,old.s):firstGoal(old.s).r)
function field(id,label,v){return '<div><label for="'+id+'">'+label+'</label><div class="step"><button aria-label="Reducir '+label+'" onclick="changeVal(\''+id+'\',-1)">−</button><input id="'+id+'" inputmode="'+(id==='kg'?'decimal':'numeric')+'" placeholder="–" value="'+num(v)+'" oninput="forecast()" onfocus="this.select()"><button aria-label="Aumentar '+label+'" onclick="changeVal(\''+id+'\',1)">+</button></div></div>'}
$('app').innerHTML='<div class="days">'+week().filter(j=>j!=null).map(j=>'<button class="'+(j===d?'on':'')+'" onclick="choose('+j+')"><small>'+dayLabel(j)+'</small>'+plans[j][1]+'</button>').join('')+'</div><div class="grid"><section id="list"><div class="line"><h2>Ejercicios</h2><small>'+done+' de '+list.length+'</small></div><div class="track"><div style="width:'+100*done/list.length+'%"></div></div>'+list.map((e,j)=>'<button class="ex '+(j===i?'active':'')+'" onclick="choose(d,'+j+')"><span class="tile">'+icon(['pull','bench','db','up','fly','train'][j])+'</span><span>'+e+'<small>'+count(j)+' series · '+(count(j)==4?'1 rep':range(j).slice(0,2).join('–')+' reps')+'</small></span>'+(sets(j).length==count(j)?'<span style="margin-left:auto" class="done">'+icon('ok')+'</span>':'<span class="circle"></span>')+'</button>').join('')+'</section><section class="card"><button class="mint" id="mobile" onclick="$(\'list\').scrollIntoView()">Ejercicios · '+done+'/'+list.length+'</button><div class="eyebrow">'+(n===total?'Ejercicio completado':'Serie '+(n+1)+' de '+total)+'</div><h2>'+nameNow()+'</h2><div class="meta">'+(tech?'1 repetición · Lejos del fallo':lo+'–'+hi+' repeticiones &nbsp; · &nbsp; RIR objetivo '+a+(a===b?'':'–'+b))+'</div><div class="prev">'+icon('past')+'<span>'+(old.s.length?'Última sesión · '+fmt(old.date)+'<br>'+old.s.map(desc).join('<br>')+(!tech&&n===0?'<br><b class="mint">Objetivo de hoy · '+goalLabel(old.s)+'</b>':''):'Sin registros anteriores para este ejercicio')+'</span></div>'+s.map((x,j)=>'<div class="line record"><span>'+ (j+1)+'ª · '+desc(x)+'</span><button class="edit" onclick="render('+j+')">Editar</button></div>').join('')+
(n<total?'<div class="pair">'+field('kg','Peso (kg)',w)+(tech?'<div><p>1 repetición</p><input type="hidden" id="reps" value="1"></div>':field('reps','Repeticiones',r))+'</div>'+(tech?'':'<div class="space label">RIR <small> · Repeticiones en reserva</small></div><div class="rir">'+[0,1,2,3,4].map(v=>'<button onclick="rir='+v+';forecast()">'+v+'</button>').join('')+'</div>')+'<div class="forecast" id="prediction" aria-live="polite"></div><button id="submit" class="primary" onclick="record()">'+icon('ok')+(n<s.length?'Guardar cambios':'Registrar serie')+'</button>'+(n<s.length?'<div class="line"><button class="edit" onclick="render()">Cancelar</button>'+(n===s.length-1?'<button class="edit" onclick="removeLast()">Eliminar serie</button>':'')+'</div>':''):
'<div class="forecast">'+(tech?'Series técnicas registradas':'Próxima sesión · Primera serie<b>'+goalLabel(s)+'</b>')+'</div>'+(done===list.length?'<button class="primary" onclick="historyMode(true)">Ver sesión en el historial</button>':'<button class="primary" onclick="next()">Siguiente ejercicio</button>'))+'</section></div>'
let active=document.querySelector('.days .on');active.parentNode.scrollLeft=active.offsetLeft-active.parentNode.offsetLeft-30;if(n<total)forecast()
}
function value(id){return Number($(id).value.trim().replace(',','.'))}
function changeVal(id,dir){let base=value(id)||0;$(id).value=num(Math.max(0,Math.round((base+dir*(id==='kg'?step():1))*100)/100));forecast()}
function forecast(){
if(!$('kg'))return
document.querySelectorAll('.rir button').forEach((el,j)=>{el.className=j===rir?'selected':'';el.setAttribute('aria-pressed',j===rir)})
let w=value('kg'),r=value('reps'),[lo,hi,a]=range(),old=previous().s,okW=w>0&&w<=2000,okR=Number.isInteger(r)&&r>0&&r<=200
$('submit').disabled=!(okW&&okR)
let msg=''
if(lo===1)msg='Carga moderada. Detente si la fatiga altera la técnica.'
else if(n===0){
let target=estimate(r,rir,old)
msg=icon('graph')+' &nbsp; Siguiente serie'+(!okW?'<b>Introduce el peso y las repeticiones</b>':!okR?'<b>'+num(w)+' kg · Faltan las repeticiones</b>':'<b>'+num(w)+' kg × '+target+' reps · RIR '+a+'</b>'+(target<lo?'Estimación por debajo del rango. Prioriza el RIR objetivo.':''))
}else {let pair=[sets()[0],{w,r,a:rir}];msg='Próxima sesión · Primera serie<b>'+(okW&&okR?goalLabel(pair):'Objetivo para subir · '+hi+' / '+(hi-2)+' reps')+'</b>'}
$('prediction').innerHTML=msg
}
function record(){if($('submit').disabled)return
let s=(db.log[key()]??={})[nameNow()]??=[]
s[n]={w:value('kg'),r:value('reps'),a:count(i)===4?null:rir}
save();render()
}
function removeLast(){sets().pop();save();render()}
function next(){let list=plans[d][2];for(let j=1;j<=list.length;j++){let z=(i+j)%list.length;if(sets(z).length<count(z))return choose(d,z)}}
const normal=[0,1,2,null,3,4,null]
const weekday=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo']
const indexToday=()=> (new Date(day+'T12:00').getDay()+6)%7
function weekDate(j){
 const dt=new Date(day+'T12:00')
 dt.setDate(dt.getDate()+j-indexToday())
 return dt.toLocaleDateString('sv-SE')
}
function week(){return db.weeks?.[weekDate(0)]||normal}
function initial(){
 const w=week(),x=indexToday()
 return w[x]??w.slice(x).find(v=>v!=null)??w.find(v=>v!=null)
}
function dayLabel(j){let x=week().indexOf(j);return weekday[x]+' '+Number(weekDate(x).slice(-2))}
function planned(j){return Object.values(db.log[weekDate(week().indexOf(j))+'_'+j]||{}).some(s=>s.length)}
function proposal(dest){
 let w=week().slice(),origin=w.indexOf(d)
 if(origin===dest)return w
 let dir=dest>origin?1:-1,free=dest
 while(free>=0&&free<7&&w[free]!=null)free+=dir
 if(free<0||free>6)w[origin]=w[dest]
 else{
 w[origin]=null
 for(let j=free;j!==dest;j-=dir)w[j]=w[j-dir]
 }
 w[dest]=d
 return w
}
function showPlan(){
 const start=week().indexOf(d)
 $('sessionName').textContent=plans[d][1]+' · '+dayLabel(d)
 $('destination').innerHTML=weekday.map((label,j)=>'<option value="'+j+'" '+(j===start?'disabled':'')+'>'+label+' '+Number(weekDate(j).slice(-2))+(j===indexToday()?' · Hoy':'')+'</option>').join('')
 $('destination').value=start<indexToday()?indexToday():start===6?5:start+1
 previewPlan()
 $('move').showModal()
}
function previewPlan(){
 const w=proposal(+$('destination').value)
 $('changes').innerHTML=w.map((v,j)=>week()[j]===v?'':'<p class="line"><span>'+weekday[j]+'</span><b class="mint">'+(v==null?'Descanso':plans[v][1])+'</b></p>').join('')
 $('warning').textContent=plans.some((_,j)=>w.indexOf(j)!==week().indexOf(j)&&planned(j))?'Ya hay series registradas. Se conservarán en su fecha original.':''
}
function applyPlan(w){
 db.weeks??={}
 db.weeks[weekDate(0)]=w
 save()
 $('move').close()
 render()
}
function schedule(){
 const w=week(),x=indexToday()
 $('schedule').style.display=hist?'none':'flex'
 $('status').textContent='Hoy · '+(w[x]==null?'Descanso':plans[w[x]][1])
 $('resetWeek').style.display=w.join()===normal.join()?'none':'block'
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&day!==dateKey()){day=dateKey();$('move').close();choose(initial())}})
d=initial()
render()

function weightChart(dates){
 const vals=dates.map(k=>db.body[k]),low=Math.min(...vals),high=Math.max(...vals)
 const span=Math.max(1,high-low),center=(high+low)/2
 const x=k=>56+386*(Date.parse(k)-Date.parse(dates[0]))/(Date.parse(dates.at(-1))-Date.parse(dates[0]))
 const y=k=>98-(db.body[k]-center)*144/span
 return '<svg class="chart" role="img" aria-label="Evolución del peso en kilos por fecha" viewBox="0 0 460 215">'+
 [0,1,2].map(j=>'<text x="0" y="'+(31+72*j)+'">'+num(+(center+(1-j)*span/2).toFixed(2))+'</text><path stroke="#354642" d="M56 '+(26+72*j)+'h390"/>').join('')+
 '<polyline fill="none" stroke="#66efbc" stroke-width="3" points="'+dates.map(k=>x(k)+','+y(k)).join(' ')+'"/>'+
 dates.map(k=>'<circle fill="#66efbc" cx="'+x(k)+'" cy="'+y(k)+'" r="4"><title>'+fmt(k)+' · '+num(db.body[k])+' kg</title></circle>').join('')+
 '<text x="56" y="205">'+fmt(dates[0])+'</text><text x="446" y="205" text-anchor="end">'+fmt(dates.at(-1))+'</text></svg>'
}
function weightView(date=day,msg=''){
 $('title').textContent='Peso corporal'
 const dates=Object.keys(db.body||{}).sort(),last=dates.at(-1),delta=last?+(db.body[last]-db.body[dates[0]]).toFixed(2):0
 $('app').innerHTML=`<div class="grid weigh"><section><h2>Registrar peso</h2>
 <form onsubmit="storeWeight(event)"><label for="weighDate">Fecha</label><input id="weighDate" type="date" required min="1900-01-01" max="${day}" value="${date}" onchange="loadWeight()">
 <label for="weighKg">Peso corporal (kg)</label><input required id="weighKg" inputmode="decimal" placeholder="Ej. 78,5" oninput="this.setCustomValidity('')">
 <button class="primary" id="weighSave"></button></form><p class="mint" role="status">${msg}</p>
 <small class="muted">Puedes saltarte días o añadir un peso anterior. Solo se tienen en cuenta los días registrados.</small></section>
 <div><section><h2>Evolución</h2>${last?'<div class="line"><div><small>Último registro · '+fmt(last)+'</small><b class="bigkg">'+num(db.body[last])+' kg</b></div>'+(dates.length>1?'<div><small>Desde el primer registro</small><b class="bigkg mint">'+(delta>0?'+':'')+num(delta)+' kg</b></div>':'')+'</div>':''}
 ${dates.length>1?weightChart(dates):'<p class="muted">La gráfica aparecerá cuando registres tu peso en dos fechas distintas.</p>'}</section>
 ${last?'<section class="space"><h2>Registros</h2>'+dates.reverse().map(k=>`<div class="line record"><span>${fmt(k)}</span><b>${num(db.body[k])} kg</b><button onclick="editWeight('${k}')">Editar</button><button onclick="deleteWeight('${k}')">Borrar</button></div>`).join('')+'</section>':''}</div></div>`
 loadWeight()
}
function loadWeight(){
 const kg=db.body?.[$('weighDate').value]
 $('weighKg').value=kg?num(kg):''
 $('weighKg').setCustomValidity('')
 $('weighSave').textContent=kg?'Actualizar peso':'Guardar peso'
}
function editWeight(k){
 $('weighDate').value=k;loadWeight();$('weighKg').focus();$('weighKg').select()
}
function storeWeight(e){
 e.preventDefault()
 const field=$('weighKg'),k=$('weighDate').value,v=value('weighKg')
 if(!/^\d{1,3}([.,]\d{1,2})?$/.test(field.value.trim())||v<=0){
 field.setCustomValidity('Introduce el peso en kg con hasta dos decimales.');field.reportValidity();return
 }
 db.body??={};db.body[k]=v;save()
 weightView(day,$('err').textContent||'Peso guardado · '+fmt(k))
}
function deleteWeight(k){
 if(!confirm('¿Borrar el peso del '+fmt(k)+'?'))return
 delete db.body[k];save();weightView()
}
function exportData(type){
 const routine=plans.map(([dia,sesion,ex,ids])=>({dia,sesion,ejercicios:ex.map((nombre,j)=>{
 const [min,max,a,b]=ranges[ids[j]]
 return {nombre,series:min===1?4:2,min,max,rir:min===1?'Lejos del fallo':a===b?String(a):a+'–'+b,paso:db.steps[nombre]??2.5}
 })}))
 if(type==='json')return JSON.stringify({version:1,fecha:dateKey(),unidad:'kg',rutina:routine,semanaBase:normal,datos:{body:{},weeks:{},...db}},null,2)
 const rows=[['Tipo','Fecha','Peso corporal (kg)','Sesión','Ejercicio','Serie','Carga (kg)','Repeticiones','RIR','Día','Series previstas','Reps mín','Reps máx','RIR objetivo','Incremento (kg)']]
 for(const k of Object.keys(db.body||{}).sort())rows.push(['Peso corporal',k,num(db.body[k])])
 for(const k of Object.keys(db.log).sort()){
 const [date,id]=k.split('_')
 for(const [name,sets] of Object.entries(db.log[k]))sets.forEach((s,j)=>rows.push(['Entreno',date,'',plans[id][1],name,j+1,num(s.w),s.r,s.a??'']))
 }
 for(const p of routine)for(const e of p.ejercicios)rows.push(['Rutina','','',p.sesion,e.nombre,'','','','',p.dia,e.series,e.min,e.max,e.rir,num(e.paso)])
 for(const [k,v] of Object.entries(db.steps))rows.push(['Ajuste','','','',k,'','','','','','','','','',num(v)])
 for(const [k,w] of Object.entries(db.weeks||{}))w.forEach((id,j)=>{
 const dt=new Date(k+'T12:00');dt.setDate(dt.getDate()+j)
 rows.push(['Calendario',dt.toLocaleDateString('sv-SE'),'',id==null?'Descanso':plans[id][1],'','','','','',weekday[j]])
 })
 return '\uFEFF'+rows.map(row=>rows[0].map((_,j)=>'"'+String(row[j]??'').replaceAll('"','""')+'"').join(';')).join('\r\n')
}
function downloadData(type){
 const file=new Blob([exportData(type)],{type:type==='csv'?'text/csv;charset=utf-8':'application/json'})
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='Pulso-'+dateKey()+'.'+type
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
