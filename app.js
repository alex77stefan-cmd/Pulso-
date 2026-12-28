const plans=[
['Lunes','Torso A','Jalón al pecho|Press plano con mancuernas|Remo unilateral con mancuerna|Press militar con mancuernas|Aperturas inclinadas','00012'],
['Martes','Pierna A','Extensión de cuádriceps|Curl femoral|Peso muerto rumano con barra|Gemelos|Sentadilla con barra','22343'],
['Miércoles','Hombros y brazos','Elevaciones laterales|Pájaros con mancuernas|Face pull|Encogimientos de trapecio|Curl de bíceps con mancuernas|Extensión de tríceps','445266'],
['Viernes','Torso B','Jalón al pecho|Press inclinado con mancuernas|Remo con mancuernas en banco inclinado|Aperturas con mancuernas|Elevaciones laterales','00024'],
['Sábado','Pierna B','Extensión de cuádriceps|Curl femoral|Abductores|Gemelos|Sentadilla búlgara|Clean (cargada)','222437']]
plans.push(
 ['Lunes','Full body A','Jalón al pecho|Press plano con mancuernas|Remo en máquina con barra|Curl femoral|Sentadilla con barra|Gemelos','888234'],
 ['Martes','Cardio','',''],
 [...plans[2]],
 ['Jueves','Cardio','',''],
 ['Viernes','Full body B','Jalón al pecho|Press inclinado con mancuernas|Remo con barra|Aperturas con mancuernas|Extensión de cuádriceps|Peso muerto rumano|Sentadilla búlgara','8882233'],
 ['Sábado','Cardio','',''])
plans.forEach(p=>p[2]=p[2]?p[2].split('|'):[])
const ranges=[[7,13,1,2],[8,12,2,2],[10,15,1,2],[8,12,2,3],[12,20,1,2],[12,20,2,2],[8,15,1,2],[1,1,0,0],[8,13,1,2]]
const icons={config:'M4 6H10M14 6H20M4 18H9M13 18H20M4 12H14M18 12H20 M10 4V8H14V4Z M14 10V14H18V10Z M9 16V20H13V16Z',train:'M2 9V15M5 6V18M19 6V18M22 9V15M5 12H19',past:'M3 11A9 9 0 1 1 5 18M3 5V11H9M12 7V12L15 14',date:'M4 5H20V21H4ZM8 3V7M16 3V7M4 10H20',ok:'M5 12L10 17L20 7',graph:'M3 19V14M9 19V10M15 19V6M21 19V3',pull:'M12 2V6M2 9L6 6H18L22 9M6 8V13L10 16V22M18 8V13L14 16V22M10 11A2 2 0 1 0 14 11A2 2 0 1 0 10 11',bench:'M2 16H21V18H2ZM5 18V21M18 18V21M8 16V9M16 16V9M4 7H20M6 4V10M18 4V10M3 5V9M21 5V9',db:'M3 12L12 21M12 3L21 12M6 9L15 18M9 6L18 15M2 16L8 22M16 2L22 8M9 12L12 9M12 15L15 12',up:'M2 6H22M4 3V9M20 3V9M7 6V12L10 15V22M17 6V12L14 15V22M10 10A2 2 0 1 0 14 10A2 2 0 1 0 10 10',fly:'M2 8L6 12L10 14V21M22 8L18 12L14 14V21M10 10A2 2 0 1 0 14 10A2 2 0 1 0 10 10M1 5H5M19 5H23'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const $=id=>document.getElementById(id)
for(let k of ['train','past','config'])$(k).insertAdjacentHTML('afterbegin',icon(k))
const dateKey=()=>new Date().toLocaleDateString('sv-SE'),fmt=(d,long=false)=>new Date(d+'T12:00').toLocaleDateString('es-ES',long?{weekday:'long',day:'numeric',month:'long'}:{day:'numeric',month:'short',year:'numeric'})
let day=dateKey(),d=[0,0,1,2,3,3,4][new Date().getDay()],i=0,n=0,rir=1,hist=false,db={log:{},steps:{}}
// Confirmar las escrituras antes de avanzar. Nunca sustituir una copia ilegible
// ni los cambios más recientes de otra pestaña por un estado antiguo.
let diskVersion=null,storageBlocked=false
function readDB(raw){
 const data=raw==null?{log:{},steps:{}}:JSON.parse(raw)
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x)
 if(!object(data)||!object(data.log)||!object(data.steps))throw Error('Formato desconocido')
 for(const field of ['body','weeks','meals','energy'])if(data[field]!=null&&!object(data[field]))throw Error('Formato desconocido')
 for(const session of Object.values(data.log)){
  if(!object(session)||!Object.values(session).every(series=>Array.isArray(series)&&series.every(s=>object(s)&&Number.isFinite(s.w)&&Number.isFinite(s.r))))throw Error('Sesión incompleta')
 }
 return data
}
function storageWarning(text){
 const box=$('err')
 box.textContent=text
 if(!document.head)return
 box.setAttribute('role','alert')
 const reload=document.createElement('button')
 reload.textContent='Recargar'
 reload.onclick=()=>location.reload()
 box.append(reload)
 const open=document.querySelector('dialog[open]')
 if(open)open.close()
}
try{
 diskVersion=localStorage.pulso1??null
 db=readDB(diskVersion)
}catch{
 storageBlocked=true
 storageWarning('No se pudieron leer los datos. Se ha bloqueado el guardado para proteger el historial.')
}
function save(){
 const rollback=()=>{try{db=readDB(diskVersion)}catch{db={log:{},steps:{}}}}
 if(storageBlocked){
  rollback();storageWarning('No se ha guardado el cambio. Recarga para recuperar los datos del navegador.');return false
 }
 try{
  const fresh=localStorage.pulso1??null
  if(fresh!==diskVersion){
   rollback()
   storageWarning('Hay cambios en otra pestaña. Este cambio no se guardó. Recarga y vuelve a introducirlo.')
   return false
  }
  const raw=JSON.stringify(db)
  localStorage.pulso1=raw
  if(localStorage.pulso1!==raw)throw Error('Sin confirmar')
  diskVersion=raw
  $('err').textContent=''
  return true
 }catch{
  rollback()
  storageWarning('No se ha guardado. Comprueba el espacio y los permisos del navegador y vuelve a intentarlo.')
  return false
 }
}
const custom=id=>db.personal?.[id-11]
const special=(j=i)=>!custom(d)&&plans[d][3][j]==='7'
const stepKey=()=>custom(d)?'@'+custom(d).group+':'+nameNow():nameNow()
const nameNow=()=>plans[d][2][i],range=(j=i)=>custom(d)?.rows[j].range??ranges[plans[d][3][j]],count=j=>custom(d)?.rows[j].sets??(special(j)?4:2),key=()=>day+'_'+d,sets=(j=i)=>db.log[key()]?.[plans[d][2][j]]||[],step=()=>db.steps[stepKey()]||2.5,num=x=>String(x).replace('.',','),desc=s=>num(s.w)+' kg × '+s.r+(s.a==null?'':' · RIR '+s.a)
function related(name){
 const alias={'Peso muerto rumano':'Peso muerto rumano con barra','Peso muerto rumano con barra':'Peso muerto rumano'}[name]
 const rows=Object.keys(db.log).sort().reverse().filter(k=>k.slice(0,10)<day)
 .map(k=>[k,db.log[k][name]||db.log[k][alias]]).filter(([,s])=>s?.length)
 if(custom(d))return rows.filter(([k])=>custom(+k.split('_')[1])?.group===custom(d).group&&db.log[k][name]?.length)
 const standard=rows.filter(([k])=>!custom(+k.split('_')[1]))
 const own=standard.filter(([k])=>+k.split('_')[1]===d)
 return own.length?own:standard
}
function previous(){const row=related(nameNow())[0];return row?{date:row[0].slice(0,10),s:row[1]}:{s:[]}}
function progress(s){let [l,h,a]=range();return !special()&&s.length===count(i)&&s.every((x,j)=>x.w===s[0].w&&x.r>=Math.max(l,h-2*j)&&x.a>=a)}
let weightDraft=null
function historyMode(v){
 if(hist===v)return
 if(hist==='weight'&&$('weighDate')&&$('weighKg'))weightDraft={date:$('weighDate').value,kg:$('weighKg').value}
 if(!hist&&v)keepDraft()
 hist=v;$('train').className=v?'':'current';$('bodyTab').className=(v==='weight'||v==='report')?'current':'';$('past').className=v===true?'current':'';render()}
function choose(x,j){keepDraft();d=x;i=j??Math.max(0,plans[d][2].findIndex((_,z)=>sets(z).length<count(z)));render();if(phone())window.scrollTo(0,0)}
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
 return related(name).map(row=>row[1]).filter(s=>s?.length&&s[0].a!=null)
}
function complete(s){return s.length>=2&&s[0].w===s[1].w&&s[1].a!=null}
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
 return history.filter(s=>s.length>=2&&s[1].a!=null&&Math.abs(s[0].w-w)<=w*.15+1e-8).slice(0,5)
}
function loss(rows){return 1-mean5(rows.map(([x,y])=>clamp(y.w*(30+capacity(y))/(x.w*(30+capacity(x))),.75,1)))}
function bias(history,j,w){
 const data=history.filter(s=>!j||complete(s)).map(s=>s[j]).filter(x=>x?.goal?.mode==='Adaptativo'&&x.w===x.goal.w&&Math.abs(x.w-w)<=w*.15+1e-8)
 if(data.length<2)return 0
 return clamp(mean5(data.map(x=>clamp(capacity(x)-x.goal.a-x.goal.r,-2,2)))*.5,-1,1)
}
// Ajustes del modo adaptativo. El mínimo afecta solo a las sugerencias.
function minimum(){const lo=range()[0];return custom(d)||special()?lo:Math.max(8,lo)}
function lighter(w,potential,reference){
 const min=minimum(),a=range()[2],hi=range()[1]
 const ideal=w*(30+potential)/(30+min+a)
 const jumps=Math.max(1,Math.ceil((w-ideal)/step()-1e-8))
 let kg=+(w-jumps*step()).toFixed(2)
 if(reference&&reference.w<w&&reference.w<=ideal+.00001&&reference.w>kg)kg=reference.w
 if(kg<=0||kg<w*.65)return {w,r:min,manual:true}
 const predicted=Math.round(w*(30+potential)/kg-30-a)
 if(predicted>hi+2)return {w,r:min,manual:true}
 return {w:kg,r:clamp(predicted,min,hi),lower:true}
}
function secondGoal(first,old,pos=1){
 const {w,r,a}=first
 const reps=estimate(r,a,old,w,pos)
 if(!adaptive()||special()||reps>=minimum())return {w,r:reps}
 const known=sessions().find(pair=>pair[pos]&&pair[pos-1].w===w&&pair[pos].w<w)
 return lighter(w,reps+range()[2],known?.[pos])
}
function firstGoal(s){
 if(!s.length)return {w:'',r:''}
 const [lo,hi,a,b]=range(),up=progress(s),x=s[0],w=+(x.w+(up?step():0)).toFixed(4)
 if(special())return {w,r:1}
 if(!adaptive())return {w,r:up?Math.max(lo,hi-2):clamp(x.r+1,lo,hi)}
 if(!up&&capacity(x)-a<minimum())return lighter(x.w,capacity(x),s[1])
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
 if(up&&Math.round(r)<minimum())return {w:x.w,r:hi,smallerStep:true}
 return {w,r:clamp(Math.round(r),minimum(),hi)}
}
function goalLabel(s){
 const goal=firstGoal(s)
 if(goal.manual)return 'Ajusta el salto de peso para buscar '+goal.r+' reps · RIR '+range()[2]
 return num(goal.w)+' kg × '+goal.r+' reps'+(goal.lower?' · Baja la carga · RIR '+range()[2]:goal.smallerStep?' · Prueba un salto menor':progress(s)?' · Sube la carga':'')
}
function estimate(r,rir,old,w=old[0]?.w,pos=1){
 if(pos>1)old=old.slice(pos-1,pos+1)
 const [lo,hi,a]=range()
 if(!adaptive()){
  const drop=complete(old)?clamp(capacity(old[0])-capacity(old[1]),1,4):2
  return clamp(r+rir-a-drop,1,hi)
 }
 const history=sessions().map(s=>s.slice(pos-1,pos+1))
 const rows=samples(w,history),retention=1-loss(rows)
 const raw=rows.length?(30+r+rir)*retention-30-a:r+rir-a-2
 return clamp(Math.round(raw+bias(history,1,w)),1,hi)
}
function plannedSet(j){
 const old=previous().s,first=sets()[j-1]
 if(special()||(!j&&!old.length))return null
 const goal=j?secondGoal(first,old,j):firstGoal(old)
 if(goal.manual)return null
 return {...goal,a:range()[2],mode:modeLabel()}
}
function resultNote(x){
 if(!x.goal)return ''
 const g=x.goal,delta=x.r-g.r
 return '<br><small>'+g.mode+' · Objetivo '+num(g.w)+' kg × '+g.r+' · '+(g.w!==x.w?'Carga distinta':(delta>0?'+':'')+delta+' reps')+'</small>'
}
function profile(onlyAlert=false){
 if(!adaptive())return '<button class="edit" onclick="settings.showModal()">Progresión clásica · Ajustes</button>'
 const history=sessions(),rows=history.length?samples(history[0][0].w,history):[]
 const state=trend(history),names=new Set()
 const previousPair=history[0],hi=range()[1]
 const milestone=!custom(d)&&previousPair&&complete(previousPair)&&previousPair[0].r>=hi&&previousPair[1].r<hi-2&&n<2?
 '<div class="muted">Para subir de peso · '+hi+' / '+(hi-2)+' reps. Intenta sumar una en la segunda si mantienes el RIR.</div>':''
 for(const k of Object.keys(db.log)){
  const days=(Date.parse(day)-Date.parse(k.slice(0,10)))/86400000
  if(days>0&&days<=14)Object.keys(db.log[k]).forEach(name=>names.add(name))
 }
 const declines=[...names].filter(name=>trend(sessions(name))==='Posible fatiga').length
 const alert=declines>=2?'Revisa tu recuperación. Hay descensos en '+declines+' ejercicios recientes.':state==='Posible fatiga'?'Dos descensos seguidos con la misma carga. Revisa descanso, técnica y RIR.':''
 if(onlyAlert)return alert
 const dates=Object.keys(db.body||{}).filter(k=>k<=day&&Date.parse(day)-Date.parse(k)<=28*86400000).sort()
 const kg=dates.length>=2?+(db.body[dates.at(-1)]-db.body[dates[0]]).toFixed(2):null
 const stats=rows.length?Math.round(loss(rows)*100)+' % de caída de fuerza estimada · '+rows.length+' '+(rows.length===1?'sesión comparable':'sesiones comparables'):'Sin pares comparables. Estimación inicial de 2 reps de caída.'
 const deviations=history.slice(0,5).flatMap(s=>s.filter(x=>x.goal?.mode==='Adaptativo'&&x.w===x.goal.w).map(x=>Math.abs(x.r-x.goal.r)))
 return milestone+'<details style="padding:13px 15px;margin:14px 0;background:#11251f;border-color:#25463c;font-size:14px;line-height:1.55"><summary class="mint">Adaptativo · '+state+'</summary>'+stats+'<br>La caída compara la fuerza estimada de ambas series, incluso con cargas distintas. La tendencia compara repeticiones + RIR de primeras series consecutivas con la misma carga.'+
 (deviations.length?'<br>Error medio · '+num(+(deviations.reduce((a,b)=>a+b)/deviations.length).toFixed(1))+' reps en '+deviations.length+' series':'')+
 (kg!==null?'<br>Peso corporal · '+(kg>0?'+':'')+num(kg)+' kg desde el '+fmt(dates[0]):'')+
 '<button class="edit" onclick="settings.showModal()">Ajustar progresión</button></details>'+(alert?'<p style="color:#ffcd8b;font-size:14px">'+alert+'</p>':'')
}
function updateOption(change){
 const draft=$('kg')&&n<count(i)?[value('kg'),value('reps'),rir]:null
 const before=n<sets().length?null:n<count(i)?plannedSet(n):null
 drafts.delete(draftKey())
 change()
 if(!save()){$('strategy').value=adaptive()?'adaptive':'classic';$('inc').value=step();return}
 render(n)
 if(draft&&n<count(i)){
  if(draft[0]&&draft[0]!==before?.w)$('kg').value=num(draft[0])
  if(draft[1]&&draft[1]!==before?.r)$('reps').value=draft[1]
  rir=draft[2];forecast()
 }
}
function installMode(){
 const dialog=$('settings')
 if(!dialog?.querySelector)return
 $('exportBox').querySelector('p').textContent='Incluye cardio, pesajes, series, objetivos, alimentación, energía, fuerza estimada, rutina, calendario y ajustes de este navegador.'
 dialog.querySelector('.line').insertAdjacentHTML('afterend','<p><label for="strategy">Progresión general</label></p><select id="strategy" style="width:100%" onchange="updateOption(()=>db.mode=this.value)"><option value="adaptive">Adaptativa</option><option value="classic">Clásica · +1 repetición</option></select>')
 $('strategy').value=adaptive()?'adaptive':'classic'
 $('inc').onchange=()=>updateOption(()=>db.steps[stepKey()]=+$('inc').value)
 dialog.querySelectorAll('p.muted')[1].textContent='El modo adaptativo respeta el mínimo de cada ejercicio personal. En los planes predefinidos busca al menos 8 reps, salvo el clean. Mantiene el peso cuando es viable y estima ajustes con reps + RIR y hasta cinco sesiones con cargas similares (±15 %). Pondera más las recientes y corrige el pronóstico hasta una repetición según tus errores. Al subir peso estima las reps con Epley y tu historial. Las cifras son orientativas. El clásico suma una repetición y utiliza la última caída.'
}
function render(edit){
 document.body.classList.toggle('personal',!!custom(d))

topBar()
schedule()
$('today').innerHTML=icon('date')+fmt(day,true);$('title').textContent=hist?'Historial':'Entrenamiento'
$('config').hidden=hist;$('config').style.display=hist?'none':'flex'
$('routineTab').className=hist==='routines'?'current':''
if(hist==='routines')return routines()
if(!hist&&cardio())return cardioView()
if(hist==='report')return reportView()
if(hist==='weight'){
 weightView(weightDraft?.date||day)
 if(weightDraft)$('weighKg').value=weightDraft.kg
 return
}
if(hist){let keys=[...Object.keys(db.log).filter(k=>Object.values(db.log[k]).some(s=>s.length)),...Object.keys(db.cardio||{})].sort().reverse();$('app').innerHTML=reportButton()+(keys.map((k,j)=>'<details '+(!j?'open':'')+'><summary>'+plans[k.split('_')[1]][1]+'<small>'+fmt(k.slice(0,10))+'</small></summary>'+mealBar(k)+feelingBar(k)+cardioSummary(k)+Object.entries(db.log[k]||{}).filter(([e,s])=>s.length).map(([e,s])=>'<p>'+e+'</p>'+s.map((x,t)=>'<div class="record">'+(t+1)+'. '+desc(x)+resultNote(x)+'</div>').join('')).join('')+'</details>').join('')||'<section>Cuando registres tu primera serie, aparecerá aquí.</section>');return}
let p=plans[d],list=p[2],s=sets(),old=previous(),[lo,hi,a,b]=range(),tech=special(),total=count(i),done=list.filter((_,j)=>sets(j).length===count(j)).length
n=edit??s.length;rir=s[n]?.a??a
$('which').textContent=nameNow();$('inc').innerHTML=[.25,.5,1,1.25,2,2.5,5,10].map(v=>'<option value="'+v+'" '+(v===step()?'selected':'')+'>'+num(v)+' kg</option>').join('')
const recommended=!tech&&n<total?(n>0?secondGoal(s[n-1],old.s,n):firstGoal(old.s)):null
let w=s[n]?.w??(recommended?.manual?'':recommended?.w??s[n-1]?.w??firstGoal(old.s).w),r=s[n]?.r??(tech?1:recommended?.r??'')
const pending=n===s.length&&n<total?drafts.get(draftKey()):null
if(pending){w=pending.w;r=pending.r;rir=pending.a}
if(phone())return phoneRender(w,r)
function field(id,label){return '<div><label for="'+id+'">'+label+'</label><div class="step"><button aria-label="Reducir '+label+'" onclick="changeVal(\''+id+'\',-1)">−</button><input id="'+id+'" inputmode="'+(id==='kg'?'decimal':'numeric')+'" placeholder="–" value="" oninput="forecast()" onfocus="this.select()"><button aria-label="Aumentar '+label+'" onclick="changeVal(\''+id+'\',1)">+</button></div></div>'}
$('app').innerHTML='<div class="days">'+week().filter(j=>j!=null).map(j=>'<button class="'+(j===d?'on':'')+'" onclick="choose('+j+')"><small>'+dayLabel(j)+'</small>'+plans[j][1]+'</button>').join('')+'</div>'+mealBar(key())+feelingBar(key())+'<div class="grid"><section id="list"><div class="line"><h2>Ejercicios</h2><small>'+done+' de '+list.length+'</small></div><div class="track"><div style="width:'+100*done/list.length+'%"></div></div>'+list.map((e,j)=>'<button class="ex '+(j===i?'active':'')+'" onclick="choose(d,'+j+')"><span class="tile">'+icon(['pull','bench','db','up','fly','train'][j]||'train')+'</span><span>'+e+'<small>'+count(j)+' series · '+(special(j)?'1 rep':[adaptive()&&!custom(d)?Math.max(8,range(j)[0]):range(j)[0],range(j)[1]].join('–')+' reps')+'</small></span>'+(sets(j).length==count(j)?'<span style="margin-left:auto" class="done">'+icon('ok')+'</span>':'<span class="circle"></span>')+'</button>').join('')+'</section><section class="card"><button class="mint" id="mobile" onclick="$(\'list\').scrollIntoView()">Ejercicios · '+done+'/'+list.length+'</button><div class="eyebrow">'+(n===total?'Ejercicio completado':'Serie '+(n+1)+' de '+total)+'</div><h2>'+nameNow()+'</h2><div class="meta">'+(tech?'1 repetición · Lejos del fallo':(adaptive()?minimum():lo)+'–'+hi+' repeticiones &nbsp; · &nbsp; RIR objetivo '+a+(a===b?'':'–'+b))+'</div>'+(tech?'':profile())+'<div class="prev">'+icon('past')+'<span>'+(old.s.length?'Última sesión · '+fmt(old.date)+'<br>'+old.s.map(desc).join('<br>')+(!tech&&n===0?'<br><b class="mint">Objetivo de hoy · '+goalLabel(old.s)+'</b>':''):'Sin registros anteriores para este ejercicio')+'</span></div>'+s.map((x,j)=>'<div class="line record"><span>'+ (j+1)+'ª · '+desc(x)+resultNote(x)+'</span><button class="edit" onclick="render('+j+')">Editar</button></div>').join('')+
(n<total?'<div class="pair">'+field('kg','Peso (kg)')+(tech?'<div><p>1 repetición</p><input type="hidden" id="reps" value="1"></div>':field('reps','Repeticiones'))+'</div>'+(tech?'':'<div class="space label">RIR <small> · Repeticiones en reserva</small></div><div class="rir" role="group" aria-label="Repeticiones en reserva">'+[0,1,2,3,4].map(v=>'<button onclick="rir='+v+';forecast()">'+v+'</button>').join('')+'</div>')+'<div class="forecast" id="prediction" aria-live="polite"></div><button id="submit" class="primary" onclick="record()">'+icon('ok')+(n<s.length?'Guardar cambios':'Registrar serie')+'</button>'+(n<s.length?'<div class="line"><button class="edit" onclick="render()">Cancelar</button>'+(n===s.length-1?'<button class="edit" onclick="if(confirm(\'¿Eliminar esta serie?\'))removeLast()">Eliminar serie</button>':'')+'</div>':''):
'<div class="forecast">'+(tech?'Series técnicas registradas':'Próxima sesión · Primera serie<b>'+goalLabel(s)+'</b>')+'</div>'+(done===list.length?'<button class="primary" onclick="historyMode(true)">Ver sesión en el historial</button>':'<button class="primary" onclick="next()">Siguiente ejercicio</button>'))+'</section></div>'
let active=document.querySelector('.days .on');active.parentNode.scrollLeft=active.offsetLeft-active.parentNode.offsetLeft-30;if(n<total){$('kg').value=num(w);$('reps').value=num(r);forecast()}
}
function value(id){
 const raw=$(id).value.trim().replace(',','.')
 if(!raw)return 0
 return (id==='reps'?/^\d+$/:/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/).test(raw)?Number(raw):NaN
}
function changeVal(id,dir){let base=value(id)||0;$(id).value=num(Math.max(0,Math.round((base+dir*(id==='kg'?step():1))*100)/100));forecast()}
function forecast(){
if(!$('kg'))return
document.querySelectorAll('.rir button').forEach((el,j)=>{el.className=j===rir?'selected':'';el.setAttribute('aria-pressed',j===rir)})
let w=value('kg'),r=value('reps'),[lo,hi,a]=range(),old=previous().s,okW=w>0&&w<=2000,okR=Number.isInteger(r)&&r>0&&r<=200
$('submit').disabled=!(okW&&okR)
if(phone()){
 const entry=$('kg').dataset.goal
 const meta=document.querySelector('.targetLine')
 if(meta&&!meta.dataset.original)meta.dataset.original=meta.textContent
 if(meta)meta.textContent=entry&&(+entry!==w||+$('reps').dataset.goal!==r)?'Objetivo inicial · '+num(+entry)+' kg × '+$('reps').dataset.goal+' reps · RIR '+a:meta.dataset.original
 for(const id of ['kg','reps']){
 const el=$(id)
 el.style.fontSize=el.value.length>=6?'16px':el.value.length>=5?'18px':el.value.length>=4?'21px':''
 }
}
let msg=''
if(!okW&&$('kg').value.trim())msg='Indica un peso positivo de hasta 2000 kg con un máximo de dos decimales.'
else if(!okR&&$('reps').value.trim())msg='Indica un número entero de 1 a 200 repeticiones.'
else if(special())msg='Carga moderada. Detente si la fatiga altera la técnica.'
else if(n<count(i)-1){
let goal=okW&&okR?secondGoal({w,r,a:rir},old,n+1):null
msg=icon('graph')+' &nbsp; Siguiente serie'+(!okW?'<b>Introduce el peso y las repeticiones</b>':!okR?'<b>'+num(w)+' kg · Faltan las repeticiones</b>':goal.manual?'<b>Elige una carga menor para '+goal.r+' reps · RIR '+a+'</b>':('<b>'+num(goal.w)+' kg × '+goal.r+' reps · RIR '+a+'</b>'+(goal.lower?'Baja la carga para mantener el mínimo de '+minimum()+' reps.':goal.r<lo?'Estimación por debajo del rango. Prioriza el RIR objetivo.':'')))
}else {let pair=[...sets().slice(0,n),{w,r,a:rir}];msg='Próxima sesión · Primera serie<b>'+(okW&&okR?goalLabel(pair):'Completa la serie para ver el objetivo')+'</b>'}
$('prediction').innerHTML=msg
}
function record(){
if(!$('submit')||$('submit').disabled||n>=count(i))return
const w=value('kg'),r=value('reps')
if(!(w>0&&w<=2000&&r>0&&r<=200&&Number.isInteger(r))){forecast();return}
if(phone()){
 const now=performance.now()
 if(now-registeredAt<650)return
 registeredAt=now
}
let s=(db.log[key()]??={})[nameNow()]??=[]
const goal=s[n]?s[n].goal:plannedSet(n)
s[n]={w,r,a:special()?null:rir,...(goal?{goal}:{})}
if(!save()){registeredAt=-Infinity;return}
drafts.delete(draftKey());if(n===0)drafts.delete(key()+'_'+i+'_1');render();if(phone())window.scrollTo(0,0)
}
function removeLast(){sets().pop();if(!save())return
for(let j=0;j<count(i);j++)drafts.delete(key()+'_'+i+'_'+j)
render()}
function next(){if(phone()&&performance.now()-registeredAt<450)return;let list=plans[d][2];for(let j=1;j<=list.length;j++){let z=(i+j)%list.length;if(sets(z).length<count(z))return choose(d,z)}}
const templates=[[0,1,2,null,3,4,null],[5,6,7,8,9,10,null]]
let normal=templates[db.active===0?0:1]
const weekKey=()=>weekDate(0)+(normal===templates[0]?'':':full')
const cardio=()=>!plans[d][2].length
const weekday=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo']
const indexToday=()=> (new Date(day+'T12:00').getDay()+6)%7
function weekDate(j){
 const dt=new Date(day+'T12:00')
 dt.setDate(dt.getDate()+j-indexToday())
 return dt.toLocaleDateString('sv-SE')
}
function week(){return todayPlan()!=null?weekday.map((_,j)=>j===indexToday()?todayPlan():null):db.weeks?.[weekKey()]||normal}
function initial(){
 const w=week(),x=indexToday()
 return w[x]??w.slice(x).find(v=>v!=null)??w.find(v=>v!=null)
}
function dayLabel(j){let x=week().indexOf(j);return weekday[x]+' '+Number(weekDate(x).slice(-2))}
function planned(j){return !!db.cardio?.[weekDate(week().indexOf(j))+'_'+j]||Object.values(db.log[weekDate(week().indexOf(j))+'_'+j]||{}).some(s=>s.length)}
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
 $('warning').textContent=plans.some((_,j)=>w.indexOf(j)!==week().indexOf(j)&&planned(j))?'Ya hay sesiones registradas. Se conservarán en su fecha original.':''
}
function applyPlan(w){
 db.weeks??={}
 db.weeks[weekKey()]=w
 if(!save())return
 keepDraft()
 $('move').close()
 render()
}
function schedule(){
 $('schedule').querySelector('button').hidden=!!custom(d)
 $('schedule').querySelector('button').style.display=custom(d)?'none':''

 const w=week(),x=indexToday()
 $('schedule').style.display=hist?'none':'flex'
 $('status').textContent='Hoy · '+(w[x]==null?'Descanso':plans[w[x]][1])
 $('resetWeek').style.display=custom(d)||w.join()===normal.join()?'none':'block'
}
function refreshDay(){
 if(document.hidden||day===dateKey())return
 day=dateKey()
 document.querySelectorAll('dialog[open]').forEach(x=>x.close())
 drafts.clear();weightDraft=null;d=initial();i=0;render()
}
document.addEventListener('visibilitychange',refreshDay)
if(typeof window!=='undefined'){
 window.addEventListener('pageshow',refreshDay)
 window.addEventListener('focus',refreshDay)
 window.setInterval(refreshDay,30000)
}
// Cada sesión se identifica por la fecha real y el bloque de la rutina.
const feelings={low:'Cansado',normal:'Normal',high:'Con energía'}
function feelingBar(k){
 const state=db.energy?.[k]
 return `<div class="energyBlock" id="energy-${k}"><small>${hist?'Energía antes del entreno':'¿Cómo te encuentras hoy?'}</small><div class="energyPick" role="group" aria-label="Energía antes del entrenamiento">${Object.entries(feelings).map(([v,t])=>`<button type="button" aria-pressed="${v===state}" onclick="setFeeling('${k}','${v}')">${t}</button>`).join('')}</div></div>`
}
function sessionLabel(k){
 const food=mealNames[db.meals?.[k]],mood=feelings[db.energy?.[k]]
 return [food,mood].filter(Boolean).join(' · ')||'Comida y energía'
}
function updateSessionLabel(){
 if($('mealState'))$('mealState').innerHTML=sessionLabel(key())+icon('down')
}
function setFeeling(k,v){
 if(!Object.prototype.hasOwnProperty.call(feelings,v))return
 db.energy??={}
 if(db.energy[k]===v)delete db.energy[k]
 else db.energy[k]=v
 if(!save())return
 $('energy-'+k).outerHTML=feelingBar(k)
 updateSessionLabel()
}
function energyReport(all){
 const marked=all.filter(x=>x.energy)
 if(!marked.length)return ''
 return '<section><h2>Energía y rendimiento</h2><p class="muted">Fuerza estimada media en la primera serie del ejercicio seleccionado. Solo se incluyen sesiones con energía registrada.</p>'+Object.entries(feelings).map(([v,t])=>{
 const g=marked.filter(x=>x.energy===v)
 return '<div class="line record"><span>'+t+' <small>('+g.length+')</small></span><b>'+(g.length?decimal(avg(g.map(x=>x.force)))+' kg':'—')+'</b></div>'
 }).join('')+'<small>El número entre paréntesis indica cuántas sesiones hay en cada grupo. Estas medias no modifican tus cargas.</small></section>'
}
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
 if(!save())return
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
 return {date,s,kg:weight.kg,n:weight.n,force,ratio:force&&weight.kg?force/weight.kg:null,food:db.meals?.[k],energy:db.energy?.[k]}
}
function metricRows(label){
 const {name,group}=metricInfo.get(label)||{name:label}
 return Object.keys(db.log).sort().filter(k=>custom(+k.split("_")[1])?.group===group&&db.log[k][name]?.length&&age(day,k.slice(0,10))>=0&&(!period||age(day,k.slice(0,10))<period)).map(k=>performanceRow(k,db.log[k][name][0])).filter(x=>x.force)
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
 const absolute=all.length>1&&all[0].date!==all.at(-1).date
 const forceSummary=absolute&&!matched?' Cambio de fuerza estimada desde el '+fmt(all[0].date)+' · '+signed(all.at(-1).force-all[0].force)+' kg.':''
 const msg=!all.length?'Registra el ejercicio para comenzar.':!matched?'Se necesitan dos sesiones con pesaje reciente para comparar la fuerza relativa.':`Del ${fmt(a.date)} al ${fmt(b.date)}, tu peso medio cambió ${signed(b.kg-a.kg)} kg y tu fuerza estimada ${signed(b.force-a.force)} kg.`
 $('app').innerHTML=`<div id="analysis"><div class="line controls"><button class="edit" onclick="historyMode('weight')">Volver a Peso</button><button class="reportBtn" onclick="window.print()">Imprimir / PDF</button></div>
 <section><div class="line controls"><label class="metricPick"><span>${name}${icon('down')}</span><select aria-label="Ejercicio" onchange="metricIndex=+this.value;reportView()">${metricNames.map((x,j)=>`<option value="${j}" ${j===metricIndex?'selected':''}>${x}</option>`).join('')}</select></label><select aria-label="Periodo" onchange="period=+this.value;reportView()">${[28,90,180,0].map(v=>`<option value="${v}" ${period===v?'selected':''}>${v?v+' días':'Todo el historial'}</option>`).join('')}</select></div>
 <h2 class="paper">${name} · ${period?period+' días':'Todo el historial'} · ${fmt(day)}</h2>
 <p class="forecast">${weekly()}</p><div class="meters">${metrics.map(([k,label,unit,p])=>`<div><small>${label}</small><b>${b?decimal(b[k],p)+unit:k==='force'&&all.length?decimal(all.at(-1).force,p)+unit:'—'}</b><small>${matched?'Inicio · '+decimal(a[k],p)+unit:!b&&k==='force'&&all.length?fmt(all.at(-1).date):b?'Último dato comparable':'Sin pesaje reciente'}</small></div>`).join('')}</div>
 <p>${msg}${forceSummary}</p>${changeChart(rows)}<p class="muted">Los cambios comparan la primera y la última sesión con pesaje reciente. El peso es la media de los registros del día y los seis anteriores. Los días vacíos no cuentan.</p></section>
 <section><h2>Ayunas y comida</h2><p class="muted">Medias de la primera serie de ${name.toLowerCase()} en el periodo elegido.</p>
 <div class="mealStats">${Object.entries(mealNames).map(([v,t])=>{const g=group(v),withKg=g.filter(x=>x.kg);return `<div><b>${t}</b><p>${g.length} sesiones</p><strong>${g.length?decimal(avg(g.map(x=>x.force)))+' kg':'—'}</strong><small>Fuerza estimada</small><p>Relativa · ${withKg.length?decimal(avg(withKg.map(x=>x.ratio)),3)+'×':'—'}<br><small>${withKg.length} con peso</small></p></div>`}).join('')}</div>
 <small>${Math.min(group('fast').length,group('fed').length)<3?'Hay pocos datos para comparar. ':''}Las sesiones sin marcar quedan fuera de estas medias. Las diferencias pueden coincidir con cambios de carga, descanso o progreso y no demuestran causalidad.</small></section>
 ${energyReport(all)}<section><h2>Sesiones · ${all.length}</h2><p class="muted">La fuerza estimada usa la primera serie y la fórmula de Epley con RIR. Es una referencia aproximada, especialmente con muchas repeticiones. La relativa divide esa estimación por tu peso medio. Mantén el mismo criterio de carga en cada ejercicio.</p>
 <div class="scroll"><table><thead><tr><th>Fecha</th><th>Antes</th><th>Primera serie</th><th>Peso medio</th><th>Fuerza est.</th><th>Relativa</th></tr></thead><tbody>${all.reverse().map(x=>`<tr><td>${fmt(x.date)}</td><td>${mealNames[x.food]||'Sin marcar'}${x.energy?'<br><small>'+feelings[x.energy]+'</small>':''}</td><td>${desc(x.s)}</td><td>${x.kg?decimal(x.kg)+' kg':'—'}</td><td>${decimal(x.force)} kg</td><td>${x.ratio?decimal(x.ratio,3)+'×':'—'}</td></tr>`).join('')}</tbody></table></div></section></div>`
}
function installReport(){
 if(!document.head)return
 const style=document.createElement('style')
 style.textContent=`
 .energyBlock{margin:0 0 16px}.energyBlock small{display:block;margin-bottom:6px}
 .energyPick{display:flex;gap:6px;max-width:480px}
 .energyPick button{flex:1;justify-content:center;min-height:44px;background:#191f23;border:1px solid #364047;border-radius:12px;color:#c5cfd4;font-size:14px;font-weight:600}
 .energyPick button[aria-pressed=true]{color:var(--mint);background:#19392f;border-color:#40816e}
 .energyPick button[aria-pressed=true]:before{content:'✓';margin-right:-5px}
 .trainingPage .energyBlock{margin:0}
 @media screen and (max-width:860px) and (max-height:800px){
 .trainingPage:has(>.energyBlock) .lastSet.emptyPast:not(.warning){display:none}

 .trainingPage:has(>.energyBlock) .focusBox .detailsSmall{display:flex;color:var(--mint);min-height:44px;width:44px;justify-content:center;position:absolute;right:4px;bottom:0}
 .trainingPage:has(>.energyBlock) .focusBox{position:relative;padding-right:36px}
 .trainingPage:has(>.energyBlock) .energyBlock small{display:none}
 }
 .detailsSmall{display:none}
 #panel .energyBlock{margin:16px 0}
 @media(max-width:390px){.energyPick button{font-size:13px;gap:6px}.energyPick button[aria-pressed=true]:before{content:none}}
 .foodbar,.foodbar>div,.legend,#analysis .line{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
 .foodbar{justify-content:space-between;margin:14px 0 20px;font-size:15px}
 .foodbar>div{gap:7px}.foodbar button,.reportBtn{border:1px solid #3c494d;padding:11px 15px;border-radius:11px;font-size:14px;font-weight:bold}
 .foodbar [aria-pressed=true],.reportBtn{background:#19392f;color:var(--mint);border-color:#40816e}
 .reportBtn{margin:0 0 16px}.foodbar [aria-pressed=true]::before{content:'✓'}
 #analysis section{margin-bottom:18px;line-height:1.45}#analysis select{max-width:100%;min-width:0}
 .meters,.mealStats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
 .mealStats{grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin-bottom:14px}.meters>div,.mealStats>div{padding:16px;border-radius:12px;background:#20282c}
 .meters b,.mealStats strong{display:block;font-size:clamp(18px,3vw,26px);color:var(--mint)}
 .legend{font-size:14px}.evo{width:100%;height:auto;max-height:350px;stroke:none;fill:#bfcbd1;font:14px Arial}
 .scroll{overflow:auto}#analysis table{border-collapse:collapse;width:100%;font-size:14px;text-align:left;white-space:nowrap}#analysis td,#analysis th{padding:12px 10px;border-bottom:1px solid #405057}.paper{display:none}
 @media(max-width:620px){.foodbar{gap:8px}.foodbar>div{width:100%}.foodbar button{flex:1;justify-content:center;padding:11px 5px}
 .meters{grid-template-columns:1fr}.meters>div{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:9px}.meters small{font-size:13px}.mealStats>div{padding:10px}#analysis section{padding:14px}#analysis select{width:100%}}
 @media print{body{color-scheme:light}body,body *{background:white!important;color:black!important}header,.heading,.controls,#analysis .controls,#schedule,#err{display:none!important}.paper{display:block}main{width:100%}#analysis section{border:none;padding:0;break-inside:avoid}#analysis section:last-child{break-inside:auto}.scroll{overflow:visible}#analysis table{white-space:normal;font-size:10pt}#analysis td,#analysis th{padding:6px}tr{break-inside:avoid}.evo{fill:black;max-height:230px}.evo polyline{stroke-width:3}.legend b{border-bottom:3px solid #84b8ff}.legend b:nth-child(2){border-color:#66efbc}.legend b:last-child{border-color:#f4be73}}
 `
 document.head.append(style)
}

// Interfaz compacta. Se monta sobre la misma base de datos y el mismo motor.
const compact=typeof matchMedia==='function'?matchMedia('(max-width: 860px), (pointer:coarse) and (max-width:980px)'):null
const phone=()=>compact?.matches
let registeredAt=-Infinity
const drafts=new Map()
function resumePhone(){
 if(!phone())return
 try{
  const pointer=JSON.parse(localStorage.getItem('pulso-last-screen'))
  if(pointer?.date===day&&week().includes(pointer.plan)&&pointer.plan!=null&&Number.isInteger(pointer.plan)&&Number.isInteger(pointer.exercise)&&(plans[pointer.plan]?.[2][pointer.exercise]||plans[pointer.plan]?.[1]==="Cardio")){
   d=pointer.plan;i=pointer.exercise
  }
 }catch{}
}
const draftKey=()=>key()+'_'+i+'_'+n
const mobileTabs=[['train','Entreno',false],['scale','Peso','weight'],['curve','Progreso','report'],['menu','Rutinas','routines'],['past','Historial',true]]
Object.assign(icons,{
 scale:'M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3M7 8Q12 4 17 8L15 12H9ZM12 12L14 8',
 curve:'M3 4V20H21M6 15L11 10L14 13L21 5',
 menu:'M9 6H21M9 12H21M9 18H21M3 6H4M3 12H4M3 18H4',
 down:'M6 9L12 15L18 9',close:'M6 6L18 18M6 18L18 6',
 cup:'M3 9H17V14Q17 19 12 19H8Q3 19 3 14ZM17 10H19A3 3 0 0 1 19 16H17M7 3V5M12 3V5',
 fork:'M3 3V8Q3 11 6 11T9 8V3M6 3V21M19 21V3Q14 5 14 13H19',
 info:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 11V16M12 7V7.5',
 out:'M12 3V16M7 11L12 16L17 11M4 16V21H20V16',
 pen:'M4 16L16 4Q18 2 20 4T20 8L8 20L3 21ZM14 6L18 10',
 more:'M5 12V12.2M12 12V12.2M19 12V12.2'
})
function keepDraft(){
 if(hist||!$('kg')||n!==sets().length)return
 drafts.set(draftKey(),{w:$('kg').value,r:$('reps').value,a:rir})
}
function phoneTab(tab){
 if(hist===tab){window.scrollTo(0,0);return}
 if(tab==='report'&&!hist&&metricNames.includes(metricLabel()))metricIndex=metricNames.indexOf(metricLabel())
 historyMode(tab)
 window.scrollTo(0,0)
}
function topBar(){
 if(!document.head)return
 document.body.classList.toggle('training',!hist)
 $('dock').innerHTML=mobileTabs.map(([symbol,text,tab],j)=>`<button onclick="phoneTab(mobileTabs[${j}][2])" ${hist===tab?'aria-current="page"':''}>${icon(symbol)}${text}</button>`).join('')
 const short=new Date(day+'T12:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}).replaceAll('.','')
 $('phoneTop').innerHTML=`<strong class="logo">${document.querySelector('nav .logo').innerHTML}</strong><span class="shortDate">${short}</span>${!hist?`<button aria-label="Ajustes" onclick="$('settings').showModal()">${icon('config')}</button>`:`<button aria-label="Exportar" onclick="$('exportBox').showModal()">${icon('out')}</button>`}`
}
function openPanel(title,content){
 const dialog=$('panel')
 dialog.innerHTML=`<div class="line sheetTop"><h2 id="panelLabel">${title}</h2><button aria-label="Cerrar" onclick="$('panel').close()">${icon('close')}</button></div>${content}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function pickPlan(x,j){
 $('panel').close();choose(x,j);window.scrollTo(0,0)
}
function weekPanel(){
 if(custom(d))return openPanel('Solo hoy', `<p>${plans[d][1]}</p><button class="primary" onclick="$('panel').close();useToday(null)">Volver al plan semanal</button>`)

 const rows=week().map((x,j)=>{
 const label=weekday[j]+' '+Number(weekDate(j).slice(-2))
 const date=`<small>${label}${j===indexToday()?' · Hoy':''}</small>`
 return x==null?`<div class="option rest">${date}Descanso</div>`:`<button class="option ${d===x?'picked':''}" onclick="pickPlan(${x})">${date}${plans[x][1]}${x===d?icon('ok'):''}</button>`
 }).join('')
 openPanel('Esta semana',rows+`<button class="primary space" onclick="$('panel').close();showPlan()">Cambiar día de ${plans[d][1]}</button>${week().join()!==normal.join()?`<button class="edit" onclick="$('panel').close();applyPlan(normal)">Restablecer semana</button>`:''}<p class="muted">Las series se guardan con la fecha de hoy.</p>`)
}
function exercisePanel(){
 openPanel(plans[d][1],plans[d][2].map((e,j)=>{
 const len=sets(j).length,full=len===count(j)
 return `<button class="option exercise ${i===j?'picked':''}" onclick="pickPlan(d,${j})"><span class="numBadge">${full?icon('ok'):j+1}</span><span>${e}<small>${len} de ${count(j)} series · ${special(j)?'1 rep':[adaptive()&&!custom(d)?Math.max(8,range(j)[0]):range(j)[0],range(j)[1]].join('–')+' reps'}</small></span></button>`
 }).join(''))
}
function exerciseNotes(){
 const old=previous(),s=sets()
 const goal=n<sets().length?sets()[n].goal:n<count(i)?plannedSet(n):null
 openPanel(nameNow(),(goal?'<p class="mint">Objetivo de la serie · '+num(goal.w)+' kg × '+goal.r+' reps · RIR '+goal.a+'</p>':'')+(old.s.length?`<p>Última sesión · ${fmt(old.date)}</p>`+old.s.map((x,j)=>`<div class="record">${j+1}ª · ${desc(x)}${resultNote(x)}</div>`).join(''):'<p>Sin registros anteriores</p>')+
 (s.length?'<p>Hoy</p>'+s.map((x,j)=>`<div class="line record"><span>${j+1}ª · ${desc(x)}${resultNote(x)}</span><button class="edit" onclick="$('panel').close();editPhone(${j})">Editar</button></div>`).join(''):'')+
 (special()?'<p>Series técnicas sin progresión automática.</p>':profile()+`<button class="edit" onclick="$('panel').close();phoneTab('report')">${icon('curve')}Ver peso y fuerza</button>`))
 const detail=$('panel').querySelector('details')
 if(detail)detail.open=true
}
function editPhone(j){keepDraft();render(j);window.scrollTo(0,0)}
function phoneMeal(){
 const k=key(),v=db.meals?.[k]
 return `<div id="mealPick">${Object.entries(mealNames).map(([m,title])=>`<button aria-pressed="${v===m}" onclick="toggleMeal('${m}')">${icon(m==='fast'?'cup':'fork')}${title}</button>`).join('')}</div>`
}
function toggleMeal(v){
 const k=key()
 db.meals??={}
 if(db.meals[k]===v)delete db.meals[k]
 else db.meals[k]=v
 if(!save())return
 $('mealPick').outerHTML=phoneMeal();updateSessionLabel()
}
function phoneNumber(id,label){
 return `<div class="counter"><label for="${id}">${label}</label><div class="step"><button aria-label="Reducir ${label}" onclick="changeVal('${id}',-1)">−</button><input id="${id}" autocomplete="off" inputmode="${id==='kg'?'decimal':'numeric'}" enterkeyhint="done" placeholder="–" onfocus="this.select()" oninput="forecast()" onkeydown="if(event.key==='Enter')this.blur()"><button aria-label="Aumentar ${label}" onclick="changeVal('${id}',1)">+</button></div></div>`
}
function phoneRender(w,r){
 try{localStorage.setItem('pulso-last-screen',JSON.stringify({date:day,plan:d,exercise:i}))}catch{}
 const list=plans[d][2],s=sets(),old=previous(),[lo,hi,a,b]=range(),tech=special(),total=count(i),editing=n<s.length,complete=n===total
 const before=old.s[n]||old.s[0],last=old.s.length>0,meal=db.meals?.[key()]
 const progress=list.map((_,j)=>`<i class="${j===i?'now':''}"><span style="width:${100*sets(j).length/count(j)}%"></span></i>`).join('')
 const finished=list.every((_,j)=>sets(j).length===count(j))
 const showSummary=complete||s.length>0
 const mealChosen=list.some((_,j)=>sets(j).length>0)
 const dayText=custom(d)?'Solo hoy · Volver al plan':week()[indexToday()]===d?'':week()[indexToday()]==null?'Hoy descansas · '+dayLabel(d):dayLabel(d)
 const title=complete?'Completado':(editing?'Editar serie ':'Serie ')+(n+1)+' de '+total
 const need=tech?'1 repetición · Técnica':(adaptive()?minimum():lo)+'–'+hi+' reps · RIR '+a+(a===b?'':'–'+b)
 const target=editing?s[n]?.goal:complete?null:plannedSet(n)
 const lastText=last?(old.s[n]?'Anterior':'Anterior · Serie 1')+' · '+desc(before):'Detalles y progresión'

 const alert=!tech&&adaptive()&&!!profile(true)
 const hint=target?.lower&&!editing?'Baja a '+num(target.w)+' kg · '+target.r+' reps · RIR '+a:''
 const summary=s.map((x,j)=>`<button class="setEdit" aria-label="Editar serie ${j+1}, ${desc(x)}" onclick="editPhone(${j})">${icon('ok')}<b>${j+1}ª</b>${desc(x)}${icon('pen')}</button>`).join('')
 $('app').innerHTML=`<div class="trainingPage ${editing?'isEditing':''} ${showSummary?'hasSets':''}">
 <div class="planLine"><button onclick="weekPanel()" aria-label="Rutina y calendario, ${plans[d][1]}"><span>${dayText?'<small>'+dayText+'</small>':''}${plans[d][1]}</span>${icon('down')}</button><button onclick="exercisePanel()">${icon('menu')}Ejercicios</button></div>
 <div class="segments" aria-hidden="true">${progress}</div>
 ${!showSummary&&!mealChosen?phoneMeal()+feelingBar(key()):`<button class="mealTiny" id="mealState" onclick="openPanel('Antes de entrenar',phoneMeal()+feelingBar(key()))">${sessionLabel(key())} ${icon('down')}</button>`}
 <div class="focusBox">
 <div class="line"><small class="counterTag">EJERCICIO ${i+1} / ${list.length}</small><strong class="pill">${title}</strong></div>
 ${!last&&!alert&&!showSummary&&!mealChosen?`<button class="detailsSmall" aria-label="Detalles y progresión" onclick="exerciseNotes()">${icon('info')}</button>`:''}
 <h2>${nameNow()}</h2><div class="targetLine">${need}</div>
 <button class="lastSet ${!last?'emptyPast':''} ${alert?'warning':''}" onclick="exerciseNotes()">${icon('past')}<span>${alert?'Revisar recuperación · ':''}${hint||lastText}</span>${icon('info')}</button>
 ${showSummary?summary:''}
 </div>
 ${complete?`<div class="forecast">${tech?'Series técnicas registradas':'Próxima sesión<b>'+goalLabel(s)+'</b>'}</div>
 <button class="primary mobileSave" onclick="${finished?'phoneTab(true)':'next()'}">${finished?'Ver sesión en el historial':'Siguiente ejercicio'}</button>`:
 `<div class="entryGrid ${tech?'onlyKg':''}">${phoneNumber('kg','Peso (kg)')}${tech?'<input type="hidden" id="reps" value="1">':phoneNumber('reps','Repeticiones')}</div>
 ${tech?'':`<div class="reserve"><div class="line"><b>RIR</b><small>Repeticiones en reserva</small></div><div class="rir" role="group" aria-label="Repeticiones en reserva">${[0,1,2,3,4].map(v=>`<button onclick="rir=${v};forecast()">${v}</button>`).join('')}</div></div>`}
 <div class="forecast" id="prediction" aria-live="polite"></div>
 <button id="submit" class="primary mobileSave" onclick="record()">${icon('ok')}${editing?'Guardar cambios':'Registrar serie '+(n+1)}</button>
 ${editing?`<div class="line"><button class="edit" onclick="render()">Cancelar</button>${n===s.length-1?`<button class="danger" onclick="if(confirm('¿Eliminar esta serie?'))removeLast()">Eliminar serie</button>`:''}</div>`:''}`}
 </div>`
 if(!complete){
 $('kg').value=num(w)
 if(!tech)$('reps').value=num(r)
 if(target){
 $('kg').setAttribute('aria-description','Objetivo '+num(target.w)+' kg × '+target.r)
 $('kg').dataset.goal=target.w
 $('reps').dataset.goal=target.r
}
 forecast()
 }
}
function mobileInstall(){
 if(!document.head)return
 const view=document.querySelector('meta[name="viewport"]')
 view.content='width=device-width, initial-scale=1, viewport-fit=cover'
 document.head.insertAdjacentHTML('beforeend','<meta name="theme-color" content="#0c1012"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Pulso">')
 document.body.insertAdjacentHTML('afterbegin','<div id="phoneTop"></div><div id="dock" role="navigation" aria-label="Secciones"></div><dialog id="panel" aria-labelledby="panelLabel"></dialog>')
 document.querySelectorAll('dialog').forEach(el=>el.addEventListener('click',ev=>{
 if(ev.target===el){const box=el.getBoundingClientRect();if(ev.clientY<box.top||ev.clientY>box.bottom||ev.clientX<box.left||ev.clientX>box.right)el.close()}
 }))
 const style=document.createElement('style');style.textContent=mobileStyles();document.head.append(style)
 const redraw=()=>{
  if($('panel').open)$('panel').close()
  if(hist)return
  if(cardio()){render();return}
  const editing=n<sets().length,data=$('kg')?[ $('kg').value,$('reps').value,rir ]:null
  render(editing?n:undefined)
  if(data&&$('kg')){ $('kg').value=data[0];$('reps').value=data[1];rir=data[2];forecast() }
 }
 if(compact.addEventListener)compact.addEventListener('change',redraw)
 else compact.addListener(redraw)
 document.addEventListener('focusin',e=>{if(e.target.tagName==='INPUT'&&window.visualViewport&&window.visualViewport.height<window.innerHeight*.82)document.body.classList.add('typing')})
 window.visualViewport?.addEventListener('resize',()=>document.body.classList.toggle('typing',document.activeElement?.tagName==='INPUT'&&window.visualViewport.height<window.innerHeight*.82))
 document.addEventListener('focusout',()=>document.body.classList.remove('typing'))
}
function mobileStyles(){return `
.metricPick{min-width:0;font-weight:400}
.metricPick>span{display:none}
.metricPick select{max-width:100%}
#phoneTop,#dock{display:none}
#err:not(:empty){position:fixed;inset:auto 12px 12px;max-width:520px;margin:auto;display:flex;align-items:center;gap:12px;background:#572a30;padding:14px;color:#fff;border-radius:12px;z-index:20;line-height:1.35}
#err button{font-weight:bold;text-decoration:underline;min-height:44px}

@media screen and (max-width:860px), screen and (pointer:coarse) and (max-width:980px){
:root{--dock:calc(65px + env(safe-area-inset-bottom));--gut:max(16px,env(safe-area-inset-left),env(safe-area-inset-right));--panel:#191f23;--soft:#aab6bd;--rule:#30383e}
html{scroll-padding-bottom:calc(var(--dock) + 10px);-webkit-text-size-adjust:100%}
body{background:#0c1012;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums;padding-top:env(safe-area-inset-top)}
body:has(dialog[open]){overflow:hidden}
header,.training .heading,#schedule,.tools,.weigh+.reportBtn,#app>.reportBtn{display:none!important}
main,#phoneTop{width:calc(100% - var(--gut)*2);max-width:570px;margin:auto}
main{padding-bottom:calc(var(--dock) + 10px)}
#err:empty{display:none}
#phoneTop{display:flex;align-items:center;gap:12px;min-height:53px}
#phoneTop .logo{font-size:23px;letter-spacing:-1px;gap:5px}
#phoneTop .logo svg{display:block;width:31px;height:31px}
.shortDate{font-size:14px;color:var(--soft);text-transform:capitalize}
button,summary{touch-action:manipulation;-webkit-tap-highlight-color:transparent;min-height:44px}
button:active{opacity:.68}
button:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid var(--mint);outline-offset:1px}
#phoneTop button,dialog button[aria-label="Cerrar"]{width:44px;height:44px;justify-content:center;background:#1a2024;border-radius:50%;color:#e2e8eb}
#phoneTop button{background:transparent;margin-right:-10px}
#dock{position:fixed;inset:auto 0 0;z-index:9;background:#121719f7;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-top:1px solid #293033;height:var(--dock);display:flex;justify-content:center;padding:3px var(--gut) env(safe-area-inset-bottom)}
#dock button{flex:1;max-width:145px;justify-content:center;flex-direction:column;gap:4px;color:#b3bfc5;font-size:12px;font-weight:600;letter-spacing:.1px}
#dock svg{width:23px;height:23px}
#dock [aria-current]{color:var(--mint)}
.typing #dock{visibility:hidden}
.trainingPage{--gap:clamp(11px,calc(7dvh - 42px),19px);display:grid;grid-template-columns:minmax(0,1fr);gap:var(--gap)}
.planLine,.segments,#mealPick,.entryGrid{display:flex;align-items:center;gap:8px}
.planLine{justify-content:space-between}
.planLine button:first-child{font-size:clamp(20px,6.1vw,27px);font-weight:730;letter-spacing:-.7px;line-height:1.13;text-align:left;gap:5px;min-width:0}
.planLine button:first-child small{display:block;font-weight:500;letter-spacing:0;font-size:13px;margin-bottom:2px}
.planLine button:first-child svg{width:19px;color:var(--mint)}
.planLine button:last-child{font-size:14px;color:var(--mint);font-weight:600;gap:6px;flex-shrink:0}
.segments{gap:5px;margin-top:calc(4px - var(--gap))}
.segments i{flex:1;height:4px;border-radius:9px;background:#30393e;overflow:hidden}
.segments i.now{background:#447160}
.segments i span{display:block;background:var(--mint);height:100%}
#mealPick{background:#171d21;border-radius:14px;gap:3px;padding:3px}
#mealPick button{flex:1;justify-content:center;border-radius:11px;font-size:14px;font-weight:550;gap:7px;color:#c3cdd3}
#mealPick button[aria-pressed=true]{color:var(--mint);background:#204238}
#mealPick svg{width:18px}
.mealTiny{justify-self:start;color:#c1cbd2;font-size:14px;margin:-7px 0}
.mealTiny svg{width:15px}
.focusBox{background:linear-gradient(115deg,#1b2428,#161c21);border:1px solid #2b353a;border-radius:20px;padding:15px 16px 3px;overflow-wrap:anywhere}
.counterTag{font-size:12px;letter-spacing:1.3px;font-weight:650;color:#aebdc3}
.pill{display:inline-flex;font-size:13px;font-weight:650;background:#1c4035;color:var(--mint);border-radius:20px;padding:5px 10px}
.focusBox h2{margin:6px 0 4px;line-height:1.1;font-size:clamp(23px,6.6vw,29px);letter-spacing:-.8px;text-wrap:balance}
.targetLine{font-size:15px;font-weight:500;color:#d0dbe0;margin-bottom:12px}
.lastSet,.setEdit{border-top:1px solid var(--rule);width:100%;text-align:left;color:#b1bec5;gap:8px;font-size:14px;line-height:1.35}
.lastSet svg,.setEdit svg{width:17px}
.lastSet svg:last-child,.setEdit svg:last-child{margin-left:auto;color:var(--mint)}
.setEdit{color:white}
.setEdit svg:first-child{color:var(--mint)}
.warning,.danger{color:#ffb497}
.entryGrid{gap:10px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.entryGrid.onlyKg{grid-template-columns:1fr}
.counter{min-width:0;border-radius:17px;background:#1a2025;text-align:center;border:1px solid var(--rule);padding:11px 1px 3px}
.counter:focus-within{border-color:var(--mint)}
.counter label{font-size:14px;color:#bdc9ce;font-weight:550;display:block}
.counter .step{margin:0;height:54px;background:none;border:0}
.counter .step button{width:44px;min-width:44px;justify-content:center;font-size:26px;font-weight:450}
.counter input{appearance:none;-webkit-appearance:none;font-size:clamp(22px,6.7vw,32px);font-weight:680;letter-spacing:-.8px;padding:0;min-height:44px;border-radius:0;font-variant-numeric:tabular-nums}
.counter input:focus{outline:none}
.counter input::placeholder{color:#84949d}
.reserve .line{font-size:15px}
.reserve .rir{gap:8px}
.reserve .rir button{height:48px;margin-top:8px;font-size:18px;background:var(--panel);border-color:var(--rule)}
.reserve .rir button.selected{border-color:var(--mint);color:var(--mint);background:#19392f}
.trainingPage .forecast{margin:0;min-height:62px;padding:10px 14px;background:#132721;border-color:#264338;line-height:1.35;color:#88dabc;font-size:14px}
.trainingPage .forecast svg{width:16px;height:16px}
.trainingPage .forecast b{font-size:17px;margin-top:3px}
.primary{border-radius:16px;font-size:17px;min-height:54px;line-height:1.2;padding:8px;height:auto}
.primary:disabled{background:#293c37;color:#a2b9b1;opacity:1}
.mobileSave{position:relative;z-index:2;box-shadow:0 10px 8px #0c1012bd}
.isEditing .setEdit{display:none}
.isEditing .mealTiny{display:none}
.mobileSave:active{opacity:1;filter:brightness(.85)}
.typing .mobileSave{position:static}
.heading{margin:12px 0 18px}
h1{font-size:31px}
dialog{max-width:570px;width:100%;max-height:90dvh;max-height:min(90dvh,850px);padding:0 var(--gut) calc(18px + env(safe-area-inset-bottom));margin:auto auto 0;border-radius:25px 25px 0 0;border:1px solid var(--rule);overscroll-behavior:contain}
dialog::backdrop{background:#000a;backdrop-filter:blur(4px)}
dialog>.line:first-child{position:sticky;top:0;background:#161a1e;z-index:1;padding:13px 0}
dialog h2{font-size:22px}
dialog button[aria-label="Cerrar"]{background:#293237;flex-shrink:0}
dialog select{width:100%;min-height:48px;font-size:16px}
.option{width:100%;min-height:58px;display:flex;align-items:center;text-align:left;padding:9px 10px;border-bottom:1px solid var(--rule);gap:10px;font-weight:600}
.option.rest{color:#92a0a9;font-weight:400}
.option.picked{background:#19392f;color:var(--mint);border-radius:12px}
.option>small{width:38%;font-weight:500;flex-shrink:0}
.option>svg{margin-left:auto}
.exercise small{display:block;margin-top:4px;font-weight:450}
.numBadge{display:grid;place-items:center;background:#253034;border-radius:10px;height:36px;width:36px;flex-shrink:0}
#err:not(:empty){position:fixed;top:env(safe-area-inset-top);bottom:auto;background:#542530;color:white;padding:13px;z-index:11;border-radius:10px}
.weigh{grid-template-columns:minmax(0,1fr);gap:14px;padding:0}
.weigh input[type=date]{-webkit-appearance:none;appearance:none;display:block;min-height:53px;text-align:left;max-width:100%}
.weigh .record span{font-size:13px}
.weigh .record button{padding:6px}
.weigh .space{margin-top:14px}
.weigh section{padding:16px}
#app>details{padding:14px;margin:12px 0}
#app>details summary{line-height:1.4;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:10px}
#app>details summary:after{content:'+';color:var(--mint);font-size:21px}
#app>details[open] summary:after{content:'−'}
#app>details summary small{float:none;margin-left:auto;text-align:right;font-size:13px}
#app>details p{font-weight:650;margin-bottom:8px}
#analysis .line.controls:first-child .edit{display:none}
#analysis .line.controls:first-child{justify-content:flex-end}
#analysis .line.controls:first-child .reportBtn{margin:0}
#analysis .controls:first-child{margin-bottom:10px}
#analysis .metricPick{position:relative;width:100%;border-radius:10px}
#analysis .metricPick>span{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#262e32;padding:12px;border-radius:10px;line-height:1.35}
#analysis .metricPick:focus-within{outline:2px solid var(--mint)}
#analysis .metricPick select{position:absolute;inset:0;opacity:0;height:100%;width:100%}
#analysis .controls select{font-size:16px;width:100%;max-width:100%;padding:12px}
#analysis .mealStats>div{overflow-wrap:anywhere}
#analysis .meters>div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px}
#analysis .meters>div b{grid-column:2;grid-row:1/3}
#analysis .meters>div small:last-child{color:#9ba9b0}
#analysis .scroll{overflow:visible}
#analysis table,#analysis tbody{display:block;white-space:normal}
#analysis thead{display:none}
#analysis tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px 3px;padding:12px 0;border-top:1px solid var(--rule)}
#analysis td{display:block;padding:0;border:none;text-align:center;overflow-wrap:anywhere}
#analysis td:first-child,#analysis td:nth-child(3){grid-column:1/4;text-align:left;font-weight:bold}
#analysis td:first-child{grid-column:1/3}
#analysis td:nth-child(2){font-size:13px;color:var(--mint);text-align:right}
#analysis td:nth-child(n+4){background:#222a2e;padding:7px 0;border-radius:9px}
#analysis td:nth-child(n+4):before{display:block;font-size:12px;color:#b9c5cc;margin-bottom:3px}
#analysis td:nth-child(4):before{content:'Peso medio'}
#analysis td:nth-child(5):before{content:'Fuerza est.'}
#analysis td:nth-child(6):before{content:'Relativa'}
}
@media screen and (max-width:370px){
:root{--gut:12px}.counter input{font-size:20px}.counter .step button{min-width:40px;width:40px}.focusBox{padding-inline:12px}.entryGrid{gap:6px}
#mealPick button{font-size:13px}.planLine button:first-child{font-size:19px}
}
@media screen and (max-width:860px) and (min-height:720px) and (max-height:815px){
.trainingPage{--gap:9px}
.trainingPage .mealTiny{margin:-10px 0}
.focusBox{padding-top:10px}
.focusBox h2{font-size:23px}
.targetLine{margin-bottom:8px}
.counter .step{height:48px}
.counter{padding-top:8px}
.reserve .rir button{height:44px}
}
@media screen and (max-width:860px) and (max-height:719px){
.trainingPage{--gap:7px}.trainingPage .mealTiny{margin:-9px 0}
.trainingPage.hasSets:not(.isEditing){position:relative}
.hasSets:not(.isEditing) .mealTiny{max-width:calc(100% - 135px);font-size:12px!important;line-height:1.15;text-align:left;position:static;grid-area:3/1;align-self:start;z-index:1;margin:3px 0 0 15px;font-size:13px;gap:5px}
.hasSets:not(.isEditing) .focusBox .counterTag{visibility:hidden}
.hasSets:not(.isEditing) .focusBox{grid-area:3/1;margin-top:3px}
.hasSets:not(.isEditing) .focusBox h2{margin-top:7px}
.trainingPage .forecast b{font-size:16px}#phoneTop{min-height:44px}.focusBox{padding-top:9px}.focusBox h2{font-size:22px;margin-top:3px}.counter{padding-top:7px}.counter .step{height:46px}.targetLine{margin-bottom:7px}.reserve .rir button{height:44px;margin-top:5px}.trainingPage .forecast{padding:7px 10px;min-height:54px}.mobileSave{min-height:48px}
}
@media print{#phoneTop,#dock{display:none!important}}
`}

document.head.insertAdjacentHTML('beforeend',`<style>
#panel .option{width:100%;display:flex;gap:12px;padding:12px;align-items:center;text-align:left}
#panel .option.picked{color:var(--mint)}
#app .days{grid-template-columns:repeat(auto-fit,minmax(125px,1fr))}
#app .preset{margin:0 auto 18px;max-width:740px;padding:20px;border:1px solid var(--edge);border-radius:20px;background:#161c20}
#app .preset.active{border-color:#3e846e}
.preset h2{margin:6px 0 12px;font-size:23px}
.preset p{line-height:1.45;color:#bcc6cc}
.preset summary{display:flex;justify-content:space-between;align-items:center;font-size:16px;cursor:pointer}
.preset summary:after{content:'+';color:var(--mint)}
.preset details[open] summary:after{content:'−'}
.preset .lift{border-top:1px solid var(--edge);padding:10px 0;line-height:1.45}
.preset .lift small{display:block;color:var(--mint)}
.preset input,.preset select{width:100%;margin:8px 0 16px;font-size:17px;padding:12px}
.preset .primary{width:100%;margin-top:12px}
#dock button{min-width:0;padding-inline:0}
@media(max-width:365px){#dock button{font-size:10px}}
</style>`)
const baseMetrics=metricNames.slice(),metricInfo=new Map()
const todayPlan=()=>db.once?.day===day&&custom(db.once.id)?db.once.id:null
const metricLabel=()=>custom(d)?[...metricInfo].find(([,v])=>v.group===custom(d).group&&v.name===nameNow())?.[0]:nameNow()
function syncPlans(){
 plans.length=11
 metricNames.splice(0,metricNames.length,...baseMetrics)
 metricInfo.clear()
 const groups=new Map()
 for(const p of db.personal||[]){
  plans.push(['Hoy',p.name,p.rows.map(r=>r.name),''])
  groups.set(p.group,p.name)
 }
 for(const p of db.personal||[])for(const row of p.rows){
  const label=row.name+' · '+groups.get(p.group)+' (#'+(p.group-10)+')'
  if(!metricInfo.has(label)){
   metricInfo.set(label,{name:row.name,group:p.group})
   metricNames.push(label)
  }
 }
 metricIndex=0
}
function useToday(id){
 if(!hist)keepDraft()
 if(id==null)delete db.once
 else db.once={day,id}
 if(!save())return
 d=initial();i=0;n=0
 const pending=plans[d][2].findIndex((_,j)=>sets(j).length<count(j))
 if(pending>=0)i=pending
 if(hist)phoneTab(false);else render()
 window.scrollTo(0,0)
}
function personalList(){
 const cards=(db.personal||[]).map((p,j)=>{
  if(p.archived)return ''
  const id=j+11,active=todayPlan()===id
  return `<article class="mine"><details><summary>${p.name}</summary>${p.rows.map(({name,sets,range:[l,h,a,b]})=>`<div class="lift">${name}<small>${sets} × ${l===h?l:l+'–'+h} · RIR ${a===b?a:a+'–'+b}</small></div>`).join('')}</details>
  <small>${p.rows.length} ${p.rows.length===1?'ejercicio':'ejercicios'} · ${p.rows.reduce((v,r)=>v+r.sets,0)} series</small>
  <button class="primary" onclick="useToday(${id})">${active?'Continuar entreno':'Entrenar solo hoy'}</button>
  <div class="editBtns"><button onclick="editor(${id})">Editar</button><button onclick="editor(${id},true)">Duplicar</button><button onclick="dropRoutine(${id})">Eliminar</button></div></article>`
 }).join('')
 return `<section class="preset library"><h2>Mis rutinas</h2>
 ${todayPlan()!=null?`<p class="mint">Solo hoy · ${plans[todayPlan()][1]}</p><button class="backPlan" onclick="useToday(null)">Volver al plan semanal</button>`:'<p>Guarda un entreno para cada gimnasio. Cada rutina recuerda sus propias cargas.</p>'}
 <button class="primary" onclick="editor()">＋ Crear rutina</button>${cards}</section>`
}
function dropRoutine(id){
 if(!confirm('¿Eliminar «'+custom(id).name+'» de Mis rutinas? Se conservarán las sesiones del historial.'))return
 custom(id).archived=true
 const reset=todayPlan()===id
 if(reset)delete db.once
 if(!save())return
 if(reset){d=initial();i=n=0}
 render()
}
const cleanText=v=>v.trim().replace(/\s+/g,' ')
function editor(id=null,copy=false){
 const p=custom(id)
 const options=[...new Set(plans.flatMap(x=>x[2]))].sort((a,b)=>a.localeCompare(b,'es'))
 openPanel(copy?'Duplicar rutina':p?'Editar rutina':'Crear rutina',`
 <form id="routineForm" novalidate>
 <label>Nombre de la rutina<input id="routineName" required maxlength="56" placeholder="Ej. Gimnasio de vacaciones" autocomplete="off"></label>
 <datalist id="moves">${options.map(x=>'<option value="'+x+'"></option>').join('')}</datalist>
 <details id="pasteBox"><summary class="mint">Pegar varios ejercicios</summary>
 <p>Un ejercicio por línea. Puedes añadir las series, las repeticiones y el RIR como en el ejemplo.</p>
 <textarea id="bulk" rows="4" placeholder="Press plano 3x8-12 RIR 1-2&#10;Remo en máquina&#10;Gemelos 2x15"></textarea>
 <button type="button" class="backPlan" onclick="pasteRows()">Añadir lista</button></details>
 ${!copy&&id!=null&&id===todayPlan()&&Object.values(db.log[key()]||{}).some(s=>s.length)?'<p>Ya has registrado series. Puedes terminar la sesión actual en Entreno. La versión editada se abrirá al volver a elegirla en Mis rutinas.</p>':''}
 <div id="entries"></div>
 <button type="button" class="backPlan" onclick="addEntry();$('entries').lastElementChild.querySelector('input').focus()">＋ Añadir ejercicio</button>
 <p class="muted">Escribe un valor o un rango, por ejemplo 8–12 reps y RIR 1–2. Elige de 1 a 12 series.</p>
 <div class="formSave"><div role="alert" id="formError"></div><button class="primary">Guardar rutina</button></div></form>`)
 $('routineName').value=p?(copy?p.name.slice(0,46)+' (copia)':p.name):''
 for(const row of p?.rows||[undefined])addEntry(row)
 $('routineForm').onsubmit=event=>{event.preventDefault();commitRoutine(copy?null:id)}
}
function pasteRows(){
 const lines=$('bulk').value.split(/\r?\n/).map(x=>x.replace(/^\s*(?:[-•*]|\d+[.)])\s+/,'').trim()).filter(Boolean)
 if(!lines.length){$('bulk').focus();return false}
 const parsed=[]
 for(const line of lines){
  const m=line.match(/^(.+?)\s+(\d+)\s*[x×]\s*(\d+(?:\s*[-–—]\s*\d+)?)(?:\s+RIR\s*:?\s*(\d+(?:\s*[-–—]\s*\d+)?))?$/i)
  const name=m?m[1]:line,sets=m?+m[2]:2,r=readInterval(m?.[3]||'8-13',1,200),a=readInterval(m?.[4]||'1-2',0,4)
  if(!a||!r||sets<1||sets>12||name.length>72||(!m&&/\d\s*[×x]\s*\d/i.test(line))){
   $('formError').textContent='Revisa la línea '+(parsed.length+1)+' de la lista. Ejemplo: Remo 3x8-12 RIR 1-2.'
   $('pasteBox').open=true;$('bulk').focus();return false
  }
  parsed.push({name,sets,range:[...r,...a]})
 }
 const first=$('entries').firstElementChild
 if(first&&!first.querySelector('input').value.trim()&&$('entries').childElementCount===1)first.remove()
 parsed.forEach(addEntry)
 $('formError').textContent='';$('bulk').value='';$('pasteBox').open=false
 return true
}
function numberEntries(){
 Array.from($('entries').children).forEach((el,j)=>{
  el.querySelector('b').textContent='Ejercicio '+(j+1)
  el.querySelector('.up').disabled=!j
  el.querySelector('.down').disabled=!el.nextElementSibling
  el.querySelector('.remove').disabled=$('entries').childElementCount===1
 })
}
function sortRow(button,dir){
 const el=button.closest('fieldset')
 if(dir===0)el.remove()
 else if(dir<0)el.previousElementSibling.before(el)
 else el.nextElementSibling.after(el)
 numberEntries()
}
function addEntry(row={name:'',sets:2,range:[8,13,1,2]}){
 const block=document.createElement('fieldset'),[l,h,a,b]=row.range
 block.innerHTML=`<div class="line"><b></b><div><button type="button" class="up" aria-label="Subir ejercicio" onclick="sortRow(this,-1)">↑</button><button type="button" class="down" aria-label="Bajar ejercicio" onclick="sortRow(this,1)">↓</button><button type="button" class="remove" aria-label="Quitar ejercicio" onclick="sortRow(this,0)">✕</button></div></div>
 <input aria-label="Nombre del ejercicio" list="moves" required maxlength="72" placeholder="Escribe o elige un ejercicio">
 <div class="fields"><label>Series<input type="number" inputmode="numeric" min="1" max="12" required value="${row.sets}"></label>
 <label>Reps<input required maxlength="12" value="${l===h?l:l+'-'+h}"></label>
 <label>RIR<input required maxlength="8" value="${a===b?a:a+'-'+b}"></label></div>`
 block.querySelector('input').value=row.name
 $('entries').append(block);numberEntries()
}
function readInterval(value,min,max){
 const m=value.trim().match(/^(\d+)(?:\s*[-–—]\s*(\d+))?$/)
 if(!m)return null
 const a=+m[1],b=+(m[2]??m[1])
 return a>=min&&b<=max&&a<=b?[a,b]:null
}
function commitRoutine(id){
 if($('bulk').value.trim()&&!pasteRows())return
 if(!$('routineForm').reportValidity())return
 const fail=(field,msg)=>{$('formError').textContent=msg;field.focus()}
 const name=cleanText($('routineName').value)
 const valid=x=>x&&!/[<>"&]/.test(x)&&!Object.hasOwn(Object.prototype,x)
 if(!valid(name))return fail($('routineName'),'Revisa el nombre. Evita los signos < > " y &.')
 const list=db.personal??=[]
 if(list.some((r,j)=>!r.archived&&j+11!==id&&r.name.toLowerCase()===name.toLowerCase()))return fail($('routineName'),'Ya tienes una rutina con ese nombre.')
 const rows=[]
 for(const block of $('entries').children){
  const [field,amount,reps,rirField]=block.querySelectorAll('input')
  const x=cleanText(field.value),r=readInterval(reps.value,1,200),a=readInterval(rirField.value,0,4)
  if(!valid(x))return fail(field,'Revisa el ejercicio. Evita los signos < > " y &.')
  if(rows.some(row=>row.name.toLowerCase()===x.toLowerCase()))return fail(field,'Ejercicio repetido. Agrupa las series o indica la variante.')
  if(!r)return fail(reps,'Usa entre 1 y 200 reps, de menor a mayor.')
  if(!a)return fail(rirField,'El RIR debe estar entre 0 y 4, de menor a mayor.')
  rows.push({name:x,sets:+amount.value,range:[...r,...a]})
 }
 const next=list.length+11,prior=custom(id)
 if(prior)prior.archived=true
 list.push({name,rows,group:prior?.group??next})
 const switchNow=id!=null&&todayPlan()===id&&!Object.values(db.log[key()]||{}).some(s=>s.length)
 if(switchNow)db.once.id=next
 if(!save()){$('formError').textContent='No se pudo guardar. Comprueba el almacenamiento o recarga si hay otra pestaña abierta.';return}
 syncPlans()
 if(switchNow){d=next;i=n=0}
 $('panel').close();render();window.scrollTo(0,0)
}
document.head.insertAdjacentHTML('beforeend',`<style>
#panel:has(#routineForm){width:min(540px,96vw);max-width:96vw;padding:16px;max-height:92dvh;background:#161c20;color:white;overflow:auto}
#routineForm input{display:block;width:100%;min-width:0;background:#101517;color:white;border:1px solid #445054;border-radius:10px;font-family:inherit;font-size:16px;padding:12px 9px;margin:6px 0 10px;text-align:left;height:46px}
#routineForm label{display:block;font-size:14px;color:#c0cccd;min-width:0}
#routineForm fieldset{margin:14px 0;min-width:0;padding:6px 12px;border:1px solid #384449;border-radius:16px}
#routineForm fieldset .line>div{display:flex;flex-flow:row nowrap}
#routineForm fieldset .line{flex-wrap:nowrap;font-size:15px}
#routineForm input{scroll-margin:105px 0}
#pasteBox{padding:10px 12px;margin:12px 0;background:#101517}
#pasteBox summary{font-size:15px;cursor:pointer}
#bulk{width:100%;padding:10px;border:1px solid #485958;border-radius:8px;font:16px/1.5 system-ui;background:#171f21;color:white;resize:vertical}
#routineForm .fields{display:grid;grid-template-columns:0.85fr 1.2fr 1fr;gap:8px}
#routineForm fieldset button{width:37px;min-height:42px;padding:0;justify-content:center;color:var(--mint);font-size:19px}
#routineForm fieldset button:disabled{opacity:.22}
#routineForm .formSave{position:sticky;bottom:-16px;background:#161c20;padding:10px 0 max(16px,env(safe-area-inset-bottom))}
#formError{color:#ffb1a3;line-height:1.4;margin-bottom:6px}
#routineForm .primary,.backPlan{width:100%;justify-content:center;min-height:48px}
.backPlan{color:var(--mint);background:#19362f;border-radius:12px}
.mine{margin-top:20px;padding-top:16px;border-top:1px solid #394245;overflow-wrap:anywhere}
.mine details{margin:0 0 8px;padding:0;background:transparent;border:none}
.mine .editBtns{display:flex;justify-content:space-between;margin-top:8px}
.mine .editBtns button{font-size:14px;color:#bfcccf;min-height:44px;padding:4px}
.mine .editBtns button:last-child{color:#ffafa2}
.personal .planLine button:first-child,.personal h2,.personal .ex,.personal .option,.personal .days button,summary,.lift{overflow-wrap:anywhere;white-space:normal}
.personal .focusBox h2{max-height:none;overflow:visible;display:block}
.personal .planLine button:first-child{height:auto}
</style>`)

function routines(){
 $('title').textContent='Rutinas'
 $('app').innerHTML=personalList()+[1,0].map(t=>{
  const active=normal===templates[t]
  const days=templates[t].map((id,j)=>{
   const label=weekday[j]
   if(id==null)return '<p>'+label+' · Descanso</p>'
   const [,title,list,ids]=plans[id]
   if(!list.length)return '<p>'+label+' · Cardio</p>'
   return '<details><summary>'+label+' · '+title+'</summary>'+list.map((name,z)=>{
    const [l,h,a,b]=ranges[ids[z]]
    return '<div class="lift">'+name+'<small>'+(l===1?'4 × 1 · Técnica':'2 × '+l+'–'+h+' · RIR '+a+(a===b?'':'–'+b))+'</small></div>'
   }).join('')+'</details>'
  }).join('')
  return `<section class="preset ${active?'active':''}"><small class="mint">${active?'ACTIVA':'GUARDADA'}</small><h2>${t?'Full body + cardio':'Torso / pierna'}</h2><p>${t?'3 días de pesas · 3 de cardio · 38 series':'5 días de pesas · Hombros y brazos incluidos'}</p>
  <button class="primary" onclick="activate(${t})">${active?(todayPlan()!=null?'Volver al plan semanal':'Ir al entreno'):'Activar rutina'}</button>
  <p>Semana base</p>${days}
  ${t?'<p>Dos series efectivas con recorrido completo y negativa controlada. Descansa de 2 a 4 minutos entre series.</p>':''}</section>`
 }).join('')
}
function activate(t){
 if(todayPlan()!=null){delete db.once;db.active=t;if(!save())return
 normal=templates[t];d=initial();i=n=0;return phoneTab(false)}

 if(normal!==templates[t]){
  db.active=t
  if(!save())return
  normal=templates[t];d=initial();i=0;n=0
 }
 phoneTab(false)
}
function cardioSummary(k){
 const v=db.cardio?.[k]
 return v?'<p class="mint">'+v.activity+' · '+v.minutes+' min</p>':''
}
const activities=['Cardio','Caminar','Correr','Bicicleta','Elíptica','Remo','Natación','Otra actividad']
function cardioView(){
 const k=key(),v=db.cardio?.[k]
 try{localStorage.setItem('pulso-last-screen',JSON.stringify({date:day,plan:d,exercise:0}))}catch{}
 $('config').style.display='none'
 const gear=$('phoneTop').querySelector('button')
 if(gear)gear.onclick=weekPanel
 if(gear){gear.innerHTML=icon('date');gear.setAttribute('aria-label','Esta semana')}
 $('app').innerHTML=`<section class="preset"><div class="line"><h2>Cardio</h2><button class="mint" onclick="weekPanel()">${dayLabel(d)} ▾</button></div>
 <p>${v?'Guardado · '+v.activity+' · '+v.minutes+' min':'Se registrará con la fecha de hoy.'}</p>
 <form onsubmit="saveCardio(event)"><label for="activity">Actividad</label><select id="activity">${activities.map(a=>'<option '+(a===v?.activity?'selected':'')+'>'+a+'</option>').join('')}</select>
 <label for="duration">Duración en minutos</label><input id="duration" type="number" inputmode="numeric" min="1" max="1440" required value="${v?.minutes||''}">
 <button class="primary">${v?'Actualizar':'Guardar cardio'}</button></form></section>`+mealBar(k)+feelingBar(k)
}
function saveCardio(event){
 event.preventDefault()
 db.cardio??={}
 db.cardio[key()]={activity:$('activity').value,minutes:+$('duration').value}
 if(save())render()
}

syncPlans()
installReport()
mobileInstall()
installMode()
d=initial()
resumePhone()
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
 db.body??={};db.body[k]=v;if(!save())return
 weightDraft=null;weightView(day,$('err').textContent||'Peso guardado · '+fmt(k))
}
function deleteWeight(k){
 if(!confirm('¿Borrar el peso del '+fmt(k)+'?'))return
 delete db.body[k];if(save()){weightDraft=null;weightView()}
}
function exportData(type){
 const routine=normal.filter(v=>v!=null).map(v=>plans[v]).map(([dia,sesion,ex,ids])=>({dia,sesion,ejercicios:ex.map((nombre,j)=>{
 const [min,max,a,b]=ranges[ids[j]]
 return {nombre,series:min===1?4:2,min,max,rir:min===1?'Lejos del fallo':a===b?String(a):a+'–'+b,paso:db.steps[nombre]??2.5}
 })}))
 if(type==='json')return JSON.stringify({version:6,activa:templates.indexOf(normal),energia:feelings,indicadores:Object.keys(db.log).flatMap(k=>Object.entries(db.log[k]).filter(([,series])=>series[0]?.a!=null).map(([nombre,series])=>({sesion:k,nombre,...performanceRow(k,series[0])}))),modo:modeLabel(),fecha:dateKey(),unidad:'kg',rutina:routine,semanaBase:normal,datos:{body:{},weeks:{},...db}},null,2)
 const rows=[['Tipo','Fecha','Peso corporal (kg)','Sesión','Ejercicio','Serie','Carga (kg)','Repeticiones','RIR','Día','Series previstas','Reps mín','Reps máx','RIR objetivo','Incremento (kg)','Modo','Objetivo kg','Objetivo reps','Objetivo RIR','Diferencia reps','Alimentación','Peso medio 7 días (kg)','Pesajes','Fuerza estimada (kg)','Fuerza relativa','Energía','Minutos']]
 rows.push(['Progresión',...Array(14).fill(''),modeLabel()])
 for(const k of Object.keys(db.body||{}).sort())rows.push(['Peso corporal',k,num(db.body[k])])
 for(const [k,v] of Object.entries(db.energy||{})){
 const [date,id]=k.split('_')
 rows.push(['Energía',date,'',plans[id][1],...Array(21).fill(''),feelings[v]])
 }
 for(const [k,v] of Object.entries(db.meals||{})){
 const [date,id]=k.split('_')
 rows.push(['Alimentación',date,'',plans[id][1],...Array(16).fill(''),mealNames[v]])
 }
 for(const k of Object.keys(db.log).sort()){
 const [date,id]=k.split('_')
 for(const [name,sets] of Object.entries(db.log[k]))sets.forEach((s,j)=>{const entry=performanceRow(k,s);rows.push(['Entreno',date,db.body?.[date]?num(db.body[date]):'',plans[id][1],name,j+1,num(s.w),s.r,s.a??'',...Array(6).fill(''),s.goal?.mode,s.goal?num(s.goal.w):'',s.goal?.r,s.goal?.a,s.goal?.w===s.w?s.r-s.goal.r:'',mealNames[entry.food],entry.kg?decimal(entry.kg,2):'',entry.n,!j&&entry.force?decimal(entry.force,2):'',!j&&entry.ratio?decimal(entry.ratio,4):'',feelings[entry.energy]])})
 }
 for(const [k,v] of Object.entries(db.cardio||{}))rows.push(['Cardio',k.slice(0,10),'','Cardio',v.activity,...Array(21).fill(''),v.minutes])
 for(const p of routine)if(!p.ejercicios.length)rows.push(['Rutina','','',p.sesion,...Array(5).fill(''),p.dia])
 for(const p of routine)for(const e of p.ejercicios)rows.push(['Rutina','','',p.sesion,e.nombre,'','','','',p.dia,e.series,e.min,e.max,e.rir,num(e.paso)])
 for(const [idx,p] of (db.personal||[]).entries())if(!p.archived)for(const row of p.rows){
 const [lo,hi,a,b]=row.range
 rows.push(['Rutina personal','','',p.name,row.name,'','','','','Solo hoy',row.sets,lo,hi,a===b?a:a+'–'+b,num(db.steps['@'+p.group+':'+row.name]||2.5)])
 }
 for(const [k,v] of Object.entries(db.steps))rows.push(['Ajuste','','','',k,'','','','','','','','','',num(v)])
 for(const [k,w] of Object.entries(db.weeks||{}))w.forEach((id,j)=>{
 const dt=new Date(k.slice(0,10)+'T12:00');dt.setDate(dt.getDate()+j)
 rows.push(['Calendario',dt.toLocaleDateString('sv-SE'),'',id==null?'Descanso':plans[id][1],'','','','','',weekday[j]])
 })
 return '\uFEFF'+rows.map(row=>rows[0].map((_,j)=>'"'+String(row[j]??'').replace(/^(?=[=+@-])/,"'").replaceAll('"','""')+'"').join(';')).join('\r\n')
}
function downloadData(type){
 if(storageBlocked){storageWarning('La copia local no se ha podido leer. No se exportará un archivo vacío.');return}
 const file=new Blob([exportData(type)],{type:type==='csv'?'text/csv;charset=utf-8':'application/json'})
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='Pulso-'+dateKey()+'.'+type
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
