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
function historyMode(v){hist=v;$('train').className=v?'':'current';$('bodyTab').className=(v==='weight'||v==='report')?'current':'';$('past').className=v===true?'current':'';render()}
function choose(x,j){d=x;i=j??Math.max(0,plans[d][2].findIndex((_,z)=>sets(z).length<count(z)));render();if(innerWidth<=860)$('app').scrollIntoView({block:'start'})}
// Motor local. Solo utiliza registros anteriores a la sesión que se calcula.
const adaptive=()=>db.mode!=='classic'
const modeLabel=()=>adaptive()?'Adaptativo':'Clásico'
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const capacity=x=>x.r+x.a
function mean5(values){
 const weights=[35,25,20,12,8].slice(0,values.length)
 return weights.reduce((v,w,j)=>v+w*values[j],0)/(weights.reduce((v,w)=>v+w,0)||1)
}
function sessions(name=nameNow()){
 return Object.keys(db.log).sort().reverse().filter(k=>k.slice(0,10)<day)
 .map(k=>db.log[k][name]).filter(s=>s?.length&&s[0].a!=null)
}
function complete(s){return s.length===2&&s[0].w===s[1].w&&s[1].a!=null}
function trend(history){
 const recent=[]
 for(const s of history){
  if(s[0].w!==history[0][0].w||recent.length===4)break
  recent.push(capacity(s[0]))
 }
 const [a,b,c]=recent
 if(recent.length<2)return 'Recogiendo datos'
 if(a<b&&b<c)return 'Posible fatiga'
 if(a>b)return 'En progresión'
 if(recent.length===4&&recent.every(x=>x===a))return 'Estancamiento'
 return 'Estable'
}
function samples(w,history=sessions()){
 return history.filter(s=>complete(s)&&Math.abs(s[0].w/w-1)<=.15).slice(0,5)
}
function loss(rows){return clamp(mean5(rows.map(s=>1-capacity(s[1])/capacity(s[0]))),0,.65)}
function bias(history,j,w){
 const data=history.map(s=>s[j]).filter(x=>x?.goal?.mode==='Adaptativo'&&x.w===x.goal.w&&Math.abs(x.w/w-1)<=.15)
 if(data.length<2)return 0
 return clamp(mean5(data.map(x=>clamp(capacity(x)-x.goal.a-x.goal.r,-2,2)))*.5,-1,1)
}
function firstGoal(s){
 if(!s.length)return {w:'',r:''}
 const [lo,hi,a,b]=range(),up=progress(s),x=s[0],w=+(x.w+(up?step():0)).toFixed(4)
 if(lo===1)return {w,r:1}
 if(!adaptive())return {w,r:up?Math.max(lo,hi-2):Math.min(hi,x.r+1)}
 const history=[s,...sessions().filter(row=>row!==s)]
 let r
 if(up){
  const model=x.w*(30+capacity(x))/w-30-a
  const known=history.slice(1,6).filter(row=>row[0].w===w).map(row=>capacity(row[0])-a)
  const mix=Math.min(.75,known.length*.25)
  r=model*(1-mix)+mean5(known)*mix
 }else{
  const prev=history[1]?.[0]
  r=x.r+(x.a<a?0:x.a>b?2:1)
  if(trend(history)==='Posible fatiga'||x.a<a)r=x.r
  else if(prev?.w===w&&capacity(x)<capacity(prev))r=Math.max(r,Math.min(x.r+2,x.goal?.w===w?x.goal.r:prev.r))
 }
 const correction=bias(history,0,w)
 if(up||x.a>=a&&trend(history)!=='Posible fatiga')r+=correction
 if(!up)r=clamp(r,x.r,x.r+2)
 return {w,r:clamp(Math.round(r),lo,hi)}
}
function goalLabel(s){
 const goal=firstGoal(s)
 return num(goal.w)+' kg × '+goal.r+' reps'+(progress(s)?' · Sube la carga':'')
}
function estimate(r,rir,old,w=old[0]?.w){
 const [lo,hi,a]=range()
 if(!adaptive()){
  const drop=complete(old)?clamp(capacity(old[0])-capacity(old[1]),1,4):2
  return clamp(r+rir-a-drop,1,hi)
 }
 const history=sessions(),rows=samples(w,history)
 const raw=rows.length?(r+rir)*(1-loss(rows))-a:r+rir-a-2
 return clamp(Math.round(raw+bias(history,1,w)),1,hi)
}
function plannedSet(j){
 const old=previous().s,first=sets()[0]
 if(count(i)===4||(!j&&!old.length))return null
 const goal=j?{w:first.w,r:estimate(first.r,first.a,old,first.w)}:firstGoal(old)
 return {...goal,a:range()[2],mode:modeLabel()}
}
function resultNote(x){
 if(!x.goal)return ''
 const g=x.goal,delta=x.r-g.r
 return '<br><small>'+g.mode+' · Objetivo '+num(g.w)+' kg × '+g.r+' · '+(g.w!==x.w?'Carga distinta':(delta>0?'+':'')+delta+' reps')+'</small>'
}
function profile(){
 if(!adaptive())return '<button class="edit" onclick="settings.showModal()">Progresión clásica · Ajustes</button>'
 const history=sessions(),rows=history.length?samples(history[0][0].w,history):[]
 const state=trend(history),names=new Set()
 const previousPair=history[0],hi=range()[1]
 const milestone=previousPair&&complete(previousPair)&&previousPair[0].r>=hi&&previousPair[1].r<hi-2&&n<2?
 '<div class="muted">Para subir de peso · '+hi+' / '+(hi-2)+' reps. Intenta sumar una en la segunda si mantienes el RIR.</div>':''
 for(const k of Object.keys(db.log)){
  const days=(Date.parse(day)-Date.parse(k.slice(0,10)))/86400000
  if(days>0&&days<=14)Object.keys(db.log[k]).forEach(name=>names.add(name))
 }
 const declines=[...names].filter(name=>trend(sessions(name))==='Posible fatiga').length
 const alert=declines>=2?'Revisa tu recuperación. Hay descensos en '+declines+' ejercicios recientes.':state==='Posible fatiga'?'Dos descensos seguidos con la misma carga. Revisa descanso, técnica y RIR.':''
 const dates=Object.keys(db.body||{}).filter(k=>k<=day&&Date.parse(day)-Date.parse(k)<=28*86400000).sort()
 const kg=dates.length>=2?+(db.body[dates.at(-1)]-db.body[dates[0]]).toFixed(2):null
 const stats=rows.length?Math.round(loss(rows)*100)+' % de caída · '+rows.length+' '+(rows.length===1?'sesión comparable':'sesiones comparables'):'Sin pares comparables. Estimación inicial de 2 reps de caída.'
 const deviations=history.slice(0,5).flatMap(s=>s.filter(x=>x.goal?.mode==='Adaptativo'&&x.w===x.goal.w).map(x=>Math.abs(x.r-x.goal.r)))
 return milestone+'<details style="padding:13px 15px;margin:14px 0;background:#11251f;border-color:#25463c;font-size:14px;line-height:1.55"><summary class="mint">Adaptativo · '+state+'</summary>'+stats+'<br>La tendencia compara repeticiones + RIR de primeras series consecutivas con la misma carga.'+
 (deviations.length?'<br>Error medio · '+num(+(deviations.reduce((a,b)=>a+b)/deviations.length).toFixed(1))+' reps en '+deviations.length+' series':'')+
 (kg!==null?'<br>Peso corporal · '+(kg>0?'+':'')+num(kg)+' kg desde el '+fmt(dates[0]):'')+
 '<button class="edit" onclick="settings.showModal()">Ajustar progresión</button></details>'+(alert?'<p style="color:#ffcd8b;font-size:14px">'+alert+'</p>':'')
}
function updateOption(change){
 const draft=$('kg')&&n<count(i)?[value('kg'),value('reps'),rir]:null
 const before=n<count(i)?plannedSet(n):null
 change();save();render(n)
 if(draft&&n<count(i)){
  if(draft[0]&&draft[0]!==before?.w)$('kg').value=num(draft[0])
  if(draft[1]&&draft[1]!==before?.r)$('reps').value=draft[1]
  rir=draft[2];forecast()
 }
}
function installMode(){
 const dialog=$('settings')
 if(!dialog?.querySelector)return
 $('exportBox').querySelector('p').textContent='Incluye pesajes, series, objetivos, alimentación, fuerza estimada, rutina, calendario y ajustes de este navegador.'
 dialog.querySelector('.line').insertAdjacentHTML('afterend','<p><label for="strategy">Progresión de la rutina</label></p><select id="strategy" style="width:100%" onchange="updateOption(()=>db.mode=this.value)"><option value="adaptive">Adaptativa</option><option value="classic">Clásica · +1 repetición</option></select>')
 $('strategy').value=adaptive()?'adaptive':'classic'
 $('inc').onchange=()=>updateOption(()=>db.steps[nameNow()]=+$('inc').value)
 dialog.querySelectorAll('p.muted')[1].textContent='El modo adaptativo usa reps + RIR y hasta cinco sesiones con cargas similares (±15 %). Pondera más las recientes y corrige el pronóstico hasta una repetición según tus errores. Al subir peso estima las reps con Epley y tu historial. Las cifras son orientativas. El clásico suma una repetición y utiliza la última caída.'
}
function render(edit){
schedule()
$('today').innerHTML=icon('date')+fmt(day,true);$('title').textContent=hist?'Historial':'Entrenamiento'
$('config').hidden=hist;$('config').style.display=hist?'none':'flex'
if(hist==='report')return reportView()
if(hist==='weight')return weightView()
if(hist){let keys=Object.keys(db.log).sort().reverse().filter(k=>Object.values(db.log[k]).some(s=>s.length));$('app').innerHTML=reportButton()+(keys.map((k,j)=>'<details '+(!j?'open':'')+'><summary>'+plans[k.split('_')[1]][1]+'<small>'+fmt(k.slice(0,10))+'</small></summary>'+mealBar(k)+Object.entries(db.log[k]).filter(([e,s])=>s.length).map(([e,s])=>'<p>'+e+'</p>'+s.map((x,t)=>'<div class="record">'+(t+1)+'. '+desc(x)+resultNote(x)+'</div>').join('')).join('')+'</details>').join('')||'<section>Cuando registres tu primera serie, aparecerá aquí.</section>');return}
let p=plans[d],list=p[2],s=sets(),old=previous(),[lo,hi,a,b]=range(),tech=lo===1,total=count(i),done=list.filter((_,j)=>sets(j).length===count(j)).length
n=edit??s.length;rir=s[n]?.a??a
$('which').textContent=nameNow();$('inc').innerHTML=[.25,.5,1,1.25,2,2.5,5,10].map(v=>'<option value="'+v+'" '+(v===step()?'selected':'')+'>'+num(v)+' kg</option>').join('')
let w=s[n]?.w??s[n-1]?.w??firstGoal(old.s).w,r=s[n]?.r??(tech?1:n===1?estimate(s[0].r,s[0].a,old.s,s[0].w):firstGoal(old.s).r)
function field(id,label,v){return '<div><label for="'+id+'">'+label+'</label><div class="step"><button aria-label="Reducir '+label+'" onclick="changeVal(\''+id+'\',-1)">−</button><input id="'+id+'" inputmode="'+(id==='kg'?'decimal':'numeric')+'" placeholder="–" value="'+num(v)+'" oninput="forecast()" onfocus="this.select()"><button aria-label="Aumentar '+label+'" onclick="changeVal(\''+id+'\',1)">+</button></div></div>'}
$('app').innerHTML='<div class="days">'+week().filter(j=>j!=null).map(j=>'<button class="'+(j===d?'on':'')+'" onclick="choose('+j+')"><small>'+dayLabel(j)+'</small>'+plans[j][1]+'</button>').join('')+'</div>'+mealBar(key())+'<div class="grid"><section id="list"><div class="line"><h2>Ejercicios</h2><small>'+done+' de '+list.length+'</small></div><div class="track"><div style="width:'+100*done/list.length+'%"></div></div>'+list.map((e,j)=>'<button class="ex '+(j===i?'active':'')+'" onclick="choose(d,'+j+')"><span class="tile">'+icon(['pull','bench','db','up','fly','train'][j])+'</span><span>'+e+'<small>'+count(j)+' series · '+(count(j)==4?'1 rep':range(j).slice(0,2).join('–')+' reps')+'</small></span>'+(sets(j).length==count(j)?'<span style="margin-left:auto" class="done">'+icon('ok')+'</span>':'<span class="circle"></span>')+'</button>').join('')+'</section><section class="card"><button class="mint" id="mobile" onclick="$(\'list\').scrollIntoView()">Ejercicios · '+done+'/'+list.length+'</button><div class="eyebrow">'+(n===total?'Ejercicio completado':'Serie '+(n+1)+' de '+total)+'</div><h2>'+nameNow()+'</h2><div class="meta">'+(tech?'1 repetición · Lejos del fallo':lo+'–'+hi+' repeticiones &nbsp; · &nbsp; RIR objetivo '+a+(a===b?'':'–'+b))+'</div>'+(tech?'':profile())+'<div class="prev">'+icon('past')+'<span>'+(old.s.length?'Última sesión · '+fmt(old.date)+'<br>'+old.s.map(desc).join('<br>')+(!tech&&n===0?'<br><b class="mint">Objetivo de hoy · '+goalLabel(old.s)+'</b>':''):'Sin registros anteriores para este ejercicio')+'</span></div>'+s.map((x,j)=>'<div class="line record"><span>'+ (j+1)+'ª · '+desc(x)+resultNote(x)+'</span><button class="edit" onclick="render('+j+')">Editar</button></div>').join('')+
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
let target=estimate(r,rir,old,w)
msg=icon('graph')+' &nbsp; Siguiente serie'+(!okW?'<b>Introduce el peso y las repeticiones</b>':!okR?'<b>'+num(w)+' kg · Faltan las repeticiones</b>':'<b>'+num(w)+' kg × '+target+' reps · RIR '+a+'</b>'+(target<lo?'Estimación por debajo del rango. Prioriza el RIR objetivo.':''))
}else {let pair=[sets()[0],{w,r,a:rir}];msg='Próxima sesión · Primera serie<b>'+(okW&&okR?goalLabel(pair):'Objetivo para subir · '+hi+' / '+(hi-2)+' reps')+'</b>'}
$('prediction').innerHTML=msg
}
function record(){if($('submit').disabled)return
let s=(db.log[key()]??={})[nameNow()]??=[]
const goal=s[n]?s[n].goal:plannedSet(n)
s[n]={w:value('kg'),r:value('reps'),a:count(i)===4?null:rir,...(goal?{goal}:{})}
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
// Cada sesión se identifica por la fecha real y el bloque de la rutina.
const mealNames={fast:'En ayunas',fed:'Con comida'}
const metricNames=[...new Set(plans.flatMap(p=>p[2].filter((_,j)=>p[3][j]!=='7')))]
let metricIndex=0,period=90
function mealBar(k){
 const state=db.meals?.[k]
 return `<div class="foodbar" id="food-${k}"><b>${hist?'Alimentación':'Entreno de hoy'} · ${plans[k.split('_')[1]][1]}</b><div role="group" aria-label="Alimentación antes de entrenar">${Object.entries(mealNames).map(([v,title])=>`<button type="button" aria-pressed="${v===state}" onclick="markFood('${k}','${v}')">${title}</button>`).join('')}</div></div>`
}
function markFood(k,v){
 db.meals??={}
 if(db.meals[k]===v)delete db.meals[k]
 else db.meals[k]=v
 save()
 $('food-'+k).outerHTML=mealBar(k)
}
function avg(list){return list.length?list.reduce((a,b)=>a+b,0)/list.length:null}
function age(end,start){return (Date.parse(end)-Date.parse(start))/86400000}
function avgWeight(date,offset=0){
 const values=Object.entries(db.body||{}).filter(([k])=>{const days=age(date,k)-offset;return days>=0&&days<7}).map(([,v])=>v)
 return {kg:avg(values),n:values.length}
}
function performanceRow(k,s){
 const date=k.slice(0,10),weight=avgWeight(date),force=s.a==null?null:s.w*(1+(s.r+s.a)/30)
 return {date,s,kg:weight.kg,n:weight.n,force,ratio:force&&weight.kg?force/weight.kg:null,food:db.meals?.[k]}
}
function metricRows(name){
 return Object.keys(db.log).sort().filter(k=>db.log[k][name]?.length&&age(day,k.slice(0,10))>=0&&(!period||age(day,k.slice(0,10))<period)).map(k=>performanceRow(k,db.log[k][name][0])).filter(x=>x.force)
}
function decimal(x,places=1){return x==null?'—':num(+x.toFixed(places))}
function signed(x){return (x>=.05?'+':'')+decimal(x)}
function weekly(){
 const a=avgWeight(day,7),b=avgWeight(day)
 if(!a.n||!b.n)return 'Registra tu peso en dos semanas consecutivas para comparar sus medias.'
 const diff=b.kg-a.kg
 return (diff<-.05?'Peso en descenso':diff>.05?'Peso en aumento':'Peso estable')+' · '+signed(diff)+' kg en la media semanal. Últimos 7 días: '+decimal(b.kg)+' kg ('+b.n+' registros). 7 anteriores: '+decimal(a.kg)+' kg ('+a.n+' registros).'
}
function reportButton(){return '<button class="reportBtn" onclick="historyMode(\'report\')">'+icon('graph')+' Peso y fuerza</button>'}
function changeChart(rows){
 const first=rows[0],last=rows.at(-1)
 if(rows.length<2||first.date===last.date)return ''
 const lines=[['kg','#84b8ff','Peso'],['force','#66efbc','Fuerza'],['ratio','#f4be73','Relativa']]
 const pct=(row,key)=>100*(row[key]/first[key]-1)
 const top=Math.max(2,...lines.flatMap(([k])=>rows.map(row=>Math.ceil(Math.abs(pct(row,k))))))
 const X=r=>48+392*age(r.date,first.date)/age(last.date,first.date),Y=v=>98-v*76/top
 return `<p class="muted">Cambio desde la primera sesión con peso disponible</p><div class="legend">${lines.map(([k,c,label])=>`<b style="color:${c}">${label} ${signed(pct(last,k))} %</b>`).join('')}</div>
 <svg role="img" aria-label="Cambio porcentual del peso, la fuerza estimada y la fuerza relativa" class="evo" viewBox="0 0 456 212">
 ${[-top,0,top].map(v=>`<path d="M47 ${Y(v)}H444" stroke="#43515b"/><text x="42" text-anchor="end" y="${Y(v)+5}">${v}%</text>`).join('')}
 ${lines.map(([k,c,label],idx)=>`<polyline fill="none" stroke="${c}" stroke-dasharray="${idx===2?'5 4':'none'}" stroke-width="2.5" points="${rows.map(r=>X(r)+','+Y(pct(r,k))).join(' ')}"/>${rows.map(r=>`<circle cx="${X(r)}" cy="${Y(pct(r,k))}" r="3" fill="${c}"><title>${fmt(r.date)} · ${label} ${signed(pct(r,k))}%</title></circle>`).join('')}`).join('')}
 <text x="48" y="204">${fmt(first.date)}</text><text x="440" y="204" text-anchor="end">${fmt(last.date)}</text></svg>`
}
function reportView(){
 $('title').textContent='Peso y fuerza'
 const name=metricNames[metricIndex],all=metricRows(name),rows=all.filter(x=>x.kg),a=rows[0],b=rows.at(-1)
 const group=v=>all.filter(x=>x.food===v)
 const metrics=[['kg','Peso medio',' kg',1],['force','Fuerza estimada',' kg',1],['ratio','Fuerza relativa','×',3]]
 const matched=rows.length>=2&&a.date!==b.date
 const msg=!all.length?'Registra el ejercicio para comenzar.':!matched?'Se necesitan dos sesiones en días distintos, cada una con un pesaje en los 7 días que terminan ese día.':`Del ${fmt(a.date)} al ${fmt(b.date)}, tu peso medio cambió ${signed(b.kg-a.kg)} kg y tu fuerza estimada ${signed(b.force-a.force)} kg.`
 $('app').innerHTML=`<div id="analysis"><div class="line controls"><button class="edit" onclick="historyMode('weight')">Volver a Peso</button><button class="reportBtn" onclick="window.print()">Imprimir / PDF</button></div>
 <section><div class="line controls"><select aria-label="Ejercicio" onchange="metricIndex=+this.value;reportView()">${metricNames.map((x,j)=>`<option value="${j}" ${j===metricIndex?'selected':''}>${x}</option>`).join('')}</select><select aria-label="Periodo" onchange="period=+this.value;reportView()">${[28,90,180,0].map(v=>`<option value="${v}" ${period===v?'selected':''}>${v?v+' días':'Todo el historial'}</option>`).join('')}</select></div>
 <h2 class="paper">${name} · ${period?period+' días':'Todo el historial'} · ${fmt(day)}</h2>
 <p class="forecast">${weekly()}</p><div class="meters">${metrics.map(([k,label,unit,p])=>`<div><small>${label}</small><b>${b?decimal(b[k],p)+unit:'—'}</b><small>${matched?'Inicio · '+decimal(a[k],p)+unit:'Último dato comparable'}</small></div>`).join('')}</div>
 <p>${msg}</p>${changeChart(rows)}<p class="muted">Los cambios comparan la primera y la última sesión con pesaje reciente. El peso es la media de los registros del día y los seis anteriores. Los días vacíos no cuentan.</p></section>
 <section><h2>Ayunas y comida</h2><p class="muted">Medias de la primera serie de ${name.toLowerCase()} en el periodo elegido.</p>
 <div class="mealStats">${Object.entries(mealNames).map(([v,t])=>{const g=group(v),withKg=g.filter(x=>x.kg);return `<div><b>${t}</b><p>${g.length} sesiones</p><strong>${g.length?decimal(avg(g.map(x=>x.force)))+' kg':'—'}</strong><small>Fuerza estimada</small><p>Relativa · ${withKg.length?decimal(avg(withKg.map(x=>x.ratio)),3)+'×':'—'}<br><small>${withKg.length} con peso</small></p></div>`}).join('')}</div>
 <small>${Math.min(group('fast').length,group('fed').length)<3?'Hay pocos datos para comparar. ':''}Las sesiones sin marcar quedan fuera de estas medias. Las diferencias pueden coincidir con cambios de carga, descanso o progreso y no demuestran causalidad.</small></section>
 <section><h2>Sesiones · ${all.length}</h2><p class="muted">La fuerza estimada usa la primera serie y la fórmula de Epley con RIR. Es una referencia aproximada, especialmente con muchas repeticiones. La relativa divide esa estimación por tu peso medio. Mantén el mismo criterio de carga en cada ejercicio.</p>
 <div class="scroll"><table><thead><tr><th>Fecha</th><th>Antes</th><th>Primera serie</th><th>Peso medio</th><th>Fuerza est.</th><th>Relativa</th></tr></thead><tbody>${all.reverse().map(x=>`<tr><td>${fmt(x.date)}</td><td>${mealNames[x.food]||'Sin marcar'}</td><td>${desc(x.s)}</td><td>${x.kg?decimal(x.kg)+' kg':'—'}</td><td>${decimal(x.force)} kg</td><td>${x.ratio?decimal(x.ratio,3)+'×':'—'}</td></tr>`).join('')}</tbody></table></div></section></div>`
}
function installReport(){
 if(!document.head)return
 const style=document.createElement('style')
 style.textContent=`
 .foodbar,.foodbar>div,.legend,#analysis .line{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
 .foodbar{justify-content:space-between;margin:14px 0 20px;font-size:15px}
 .foodbar>div{gap:7px}.foodbar button,.reportBtn{border:1px solid #3c494d;padding:11px 15px;border-radius:11px;font-size:14px;font-weight:bold}
 .foodbar [aria-pressed=true],.reportBtn{background:#19392f;color:var(--mint);border-color:#40816e}
 .reportBtn{margin:0 0 16px}.foodbar [aria-pressed=true]::before{content:'✓'}
 #analysis section{margin-bottom:18px;line-height:1.45}#analysis select{max-width:100%;min-width:0}
 .meters,.mealStats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
 .mealStats{grid-template-columns:1fr 1fr;margin-bottom:14px}.meters>div,.mealStats>div{padding:16px;border-radius:12px;background:#20282c}
 .meters b,.mealStats strong{display:block;font-size:clamp(18px,3vw,26px);color:var(--mint)}
 .legend{font-size:14px}.evo{width:100%;height:auto;max-height:350px;stroke:none;fill:#bfcbd1;font:14px Arial}
 .scroll{overflow:auto}#analysis table{border-collapse:collapse;width:100%;font-size:14px;text-align:left;white-space:nowrap}#analysis td,#analysis th{padding:12px 10px;border-bottom:1px solid #405057}.paper{display:none}
 @media(max-width:620px){.foodbar{gap:8px}.foodbar>div{width:100%}.foodbar button{flex:1;justify-content:center;padding:11px 5px}
 .meters{grid-template-columns:1fr}.meters>div{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:9px}.meters small{font-size:13px}.mealStats>div{padding:10px}#analysis section{padding:14px}#analysis select{width:100%}}
 @media print{body{color-scheme:light}body,body *{background:white!important;color:black!important}header,.heading,.controls,#analysis .controls,#schedule,#err{display:none!important}.paper{display:block}main{width:100%}#analysis section{border:none;padding:0;break-inside:avoid}#analysis section:last-child{break-inside:auto}.scroll{overflow:visible}#analysis table{white-space:normal;font-size:10pt}#analysis td,#analysis th{padding:6px}tr{break-inside:avoid}.evo{fill:black;max-height:230px}.evo polyline{stroke-width:3}.legend b{border-bottom:3px solid #84b8ff}.legend b:nth-child(2){border-color:#66efbc}.legend b:last-child{border-color:#f4be73}}
 `
 document.head.append(style)
}

installReport()
installMode()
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
 $('app').innerHTML=reportButton()+`<div class="grid weigh"><section><h2>Registrar peso</h2>
 <form onsubmit="storeWeight(event)"><label for="weighDate">Fecha</label><input id="weighDate" type="date" required min="1900-01-01" max="${day}" value="${date}" onchange="loadWeight()">
 <label for="weighKg">Peso corporal (kg)</label><input required id="weighKg" inputmode="decimal" placeholder="Ej. 78,5" oninput="this.setCustomValidity('')">
 <button class="primary" id="weighSave"></button></form><p class="mint" role="status">${msg}</p>
 <small class="muted">Puedes saltarte días o añadir un peso anterior. Solo se tienen en cuenta los días registrados.</small></section>
 <div><section><h2>Evolución</h2><p class="muted">${weekly()}</p>${last?'<div class="line"><div><small>Último registro · '+fmt(last)+'</small><b class="bigkg">'+num(db.body[last])+' kg</b></div>'+(dates.length>1?'<div><small>Desde el primer registro</small><b class="bigkg mint">'+(delta>0?'+':'')+num(delta)+' kg</b></div>':'')+'</div>':''}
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
 if(type==='json')return JSON.stringify({version:3,indicadores:Object.keys(db.log).flatMap(k=>Object.entries(db.log[k]).filter(([,series])=>series[0]?.a!=null).map(([nombre,series])=>({sesion:k,nombre,...performanceRow(k,series[0])}))),modo:modeLabel(),fecha:dateKey(),unidad:'kg',rutina:routine,semanaBase:normal,datos:{body:{},weeks:{},...db}},null,2)
 const rows=[['Tipo','Fecha','Peso corporal (kg)','Sesión','Ejercicio','Serie','Carga (kg)','Repeticiones','RIR','Día','Series previstas','Reps mín','Reps máx','RIR objetivo','Incremento (kg)','Modo','Objetivo kg','Objetivo reps','Objetivo RIR','Diferencia reps','Alimentación','Peso medio 7 días (kg)','Pesajes','Fuerza estimada (kg)','Fuerza relativa']]
 rows.push(['Progresión',...Array(14).fill(''),modeLabel()])
 for(const k of Object.keys(db.body||{}).sort())rows.push(['Peso corporal',k,num(db.body[k])])
 for(const [k,v] of Object.entries(db.meals||{})){
 const [date,id]=k.split('_')
 rows.push(['Alimentación',date,'',plans[id][1],...Array(16).fill(''),mealNames[v]])
 }
 for(const k of Object.keys(db.log).sort()){
 const [date,id]=k.split('_')
 for(const [name,sets] of Object.entries(db.log[k]))sets.forEach((s,j)=>{const entry=performanceRow(k,s);rows.push(['Entreno',date,db.body?.[date]?num(db.body[date]):'',plans[id][1],name,j+1,num(s.w),s.r,s.a??'',...Array(6).fill(''),s.goal?.mode,s.goal?num(s.goal.w):'',s.goal?.r,s.goal?.a,s.goal?.w===s.w?s.r-s.goal.r:'',mealNames[entry.food],entry.kg?decimal(entry.kg,2):'',entry.n,!j&&entry.force?decimal(entry.force,2):'',!j&&entry.ratio?decimal(entry.ratio,4):''])})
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
