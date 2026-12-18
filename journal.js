// Journal runs inside the existing PAHAAR view, with the same winter engine.
function journal(cat) {
 const $=q=>main.querySelector(q), all=q=>[...main.querySelectorAll(q)]
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
 const norm=s=>s.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 const catalogue=new Map(cat.places.map(p=>[p.id,p]))
 const districts=[...new Set(cat.places.map(p=>p.district))].sort()
 const interests={Snow:['snow'],Nature:['nature','wildlife'],Heritage:['heritage','art'],Spirituality:['spiritual'],Adventure:['adventure','hiking'],Photography:['views','art'],Shopping:['shopping'],Peace:['nature','views']}
 const pairs=[['shimla','kufri'],['manali','solang-valley'],['dalhousie','khajjiar']]
 const key='pahaar-journal-1',empty=()=>({base:'shimla',start:'2026-12-25',days:1,flex:1,group:4,party:'Family',pace:'Balanced',mode:'Car',budget:8000,
   flags:[],tags:[],stops:[],must:[],exclude:[],locks:[],custom:[],plan:[],money:{},out:9,back:16,seed:0})
 let d=empty(),notice='',query='',district='',interest='',step='discover',storeError=false,expanded=0
 try{let v=JSON.parse(localStorage.getItem(key));if(v&&Array.isArray(v.plan)&&Array.isArray(v.custom))d={...d,...v}}catch{storeError=true}
 function persist(){try{localStorage.setItem(key,JSON.stringify(d))}catch{storeError=true}}
 const get=k=>catalogue.get(k)||d.custom.find(x=>x.id===k)
 const name=k=>esc(get(k)?.name||'Unknown')
 const date=(i,delta=0)=>{let t=new Date(d.start+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+i+delta);return t.toISOString().slice(0,10)}
 const pretty=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})
 const matches=(p,t)=>interests[t]?.some(x=>p.tags.includes(x))
 const limit=()=>Math.min(d.flags.length?2:3,{Relaxed:1,Balanced:2,Adventurous:3}[d.pace])
 const toggle=(a,k)=>a.includes(k)?a.filter(x=>x!==k):[...a,k]
 const placeOptions=()=>[...cat.places,...d.custom].map(p=>[p.id,p.name+' · '+p.district])
 const button=(a,t,cls='',disabled=false)=>'<button type="button" data-j="'+esc(a)+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
 const input=(k,label,type='text',attrs='')=>'<label>'+label+'<input data-f="'+k+'" type="'+type+'" value="'+esc(d[k])+'" '+attrs+' required></label>'
 const options=(values,v)=>values.map(a=>{let [k,t]=Array.isArray(a)?a:[a,a];return '<option value="'+esc(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(t)+'</option>'}).join('')
 const select=(k,label,values)=>'<label>'+label+'<select data-f="'+k+'">'+options(values,d[k])+'</select></label>'
 const choices=(k,a)=>'<div class="checks">'+a.map(v=>'<label><input type="checkbox" data-choice="'+k+'" value="'+v+'" '+(d[k].includes(v)?'checked':'')+'>'+v+'</label>').join('')+'</div>'
 function score(p,anchor){
   const q=get(anchor),same=p.area===q.area?10:p.district===q.district?4:0
   return same+18*d.tags.filter(t=>matches(p,t)).length+(p.tags.includes('hiking')?(d.flags.length?-25:d.pace==='Adventurous'?5:-2):0)
      +(d.party==='Family'&&p.tags.includes('wildlife')?3:0)+(d.party==='Couple'&&p.tags.includes('views')?3:0)
      +(d.party==='Friends'&&p.tags.includes('adventure')?3:0)+(d.party==='Solo'&&p.tags.includes('art')?3:0)
      +(d.mode==='Bus'&&p.area===q.area?5:0)
 }
 function suggestions(anchor,avoid){
   return cat.places.filter(p=>!p.manualOnly&&!avoid.includes(p.id)&&p.id!==d.base&&!d.exclude.includes(p.id)&&p.district===get(anchor).district&&(!d.flags.length||!p.tags.includes('hiking')))
   .sort((a,b)=>score(b,anchor)-score(a,anchor)||a.id.localeCompare(b.id))
 }
 function conflicts(){
   const n=d.stops.length,issues=[]
   if(d.party==='Solo'&&d.group!==1||d.party==='Couple'&&d.group!==2)issues.push('Change group size to '+(d.party==='Solo'?1:2)+' or choose a different group type.')
   if(get(d.base)?.manualOnly&&!d.stops.length)issues.push('Select a stop for this unverified base. It cannot be routed automatically.')
   if(d.exclude.includes(d.base))issues.push('Restore the starting point or change your base.')
   if(d.stops.includes(d.base))issues.push('Your starting point is already included. Remove it from the stops or change the base.')
   if(d.stops.some(k=>d.exclude.includes(k)))issues.push('Restore or remove the excluded stop before planning.')
   if(n>d.days*limit())issues.push('At this pace, add '+(Math.ceil(n/limit())-d.days)+' day(s) or remove '+(n-d.days*limit())+' stops.')
   if(d.plan.slice(d.days).flat().some(k=>d.locks.includes(k)))issues.push('Unlock the later days before shortening this trip.')
   if(d.plan.some(list=>list.filter(k=>d.locks.includes(k)).length>limit()))issues.push('Unlock a stop or increase the daily pace.')
   return issues
 }
 function generate(){
   let remaining=d.stops.filter(k=>!d.locks.includes(k))
   let days=Array.from({length:d.days},(_,i)=>(d.plan[i]||[]).filter(k=>d.locks.includes(k)))
   let samePreset=d.stops.length&&d.preset&&d.plan.length===d.days&&d.plan.every(a=>a.length<=limit())&&d.plan.flat().length===d.stops.length&&d.plan.flat().every(k=>d.stops.includes(k))
   if(samePreset)return
   days.forEach((list,i)=>{
     const want=Math.min(limit(),Math.ceil((remaining.length+days.slice(i).flat().length)/(days.length-i)))
     while(remaining.length&&list.length<Math.max(want,remaining.length-days.slice(i+1).reduce((s,a)=>s+limit()-a.length,0))){
       let anchor=list.at(-1)||d.base
       remaining.sort((a,b)=>Number(d.must.includes(b))-Number(d.must.includes(a))||score(get(b),anchor)-score(get(a),anchor))
       list.push(remaining.shift())
     }
   })
   days.forEach((list,i)=>{
     if(!list.length){
       const candidates=suggestions(days[i-1]?.at(-1)||d.base,days.flat())
       const pick=candidates.find(p=>{
         const route=pairs.findIndex(([base,k])=>base===d.base&&k===p.id)
         if(route<0||d.mode!=='Car'||d.group>6||!['2026-12-25','2026-12-26'].includes(date(i)))return true
         return !K.check(state,'A',{route,start:d.out,back:d.back,people:d.group,money:d.budget},+date(i).slice(-2)).issue
       })
       if(pick)list.push(pick.id)
     }
   })
   d.plan=days;d.stops=days.flat();d.preset='edited';if(days.some(x=>!x.length))notice='Open days need a manually selected stop. Add one in Edit stops or change the base.'
 }
 function estimate(delta=0){
   const days=d.plan.map((list,i)=>{
     let day=date(i,delta),idx=pairs.findIndex(([a,b])=>a===d.base&&list.length===1&&list[0]===b)
     const supported=idx>=0&&['2026-12-25','2026-12-26'].includes(day)&&d.group<=6&&d.mode==='Car'
     const q={route:idx,start:d.out,back:d.back,day:+day.slice(-2),money:Number.MAX_SAFE_INTEGER,people:d.group}
     const check=supported?K.check(state,'A',q,q.day):null
     const fields=['Stay','Transport','Food','Activities'].map((key,j)=>{
       const raw=d.money[i+'-'+j]
       const model=check?[check.stay,check.cost-check.stay][j]:undefined
       const own=raw!=null&&raw!==''
       return {key,value:own?Number(raw):model,own,model}
     })
     return {day,list,check,fields,q,subtotal:fields.reduce((s,f)=>s+(f.value??0),0)}
   })
   return {days,total:days.reduce((s,a)=>s+a.subtotal,0),partial:days.some(a=>a.fields.some(f=>f.value==null)),known:days.some(a=>a.fields.some(f=>f.value!=null))}
 }
 function pickList(){
   const xs=[...cat.places,...d.custom].filter(p=>(!district||p.district===district)&&(!interest||matches(p,interest))&&[p.name,p.area,p.district,...p.aliases].some(s=>norm(s).includes(norm(query))))
   return '<small aria-live="polite">'+xs.length+' matches · '+d.stops.length+' selected</small>'+xs.map(p=>{
     const k=p.id,chosen=d.stops.includes(k),ex=d.exclude.includes(k)
     return '<div class="jrow">'+button('stop:'+k,'<b>'+name(k)+'</b><small>'+esc(p.district)+' · '+(p.manualOnly?'Unverified · manual only':esc(p.area))+'</small>',chosen?'chosen':'',ex||k===d.base)+button('exclude:'+k,ex?'Restore':'Exclude','quiet',chosen||k===d.base)+'</div>'
   }).join('')
 }
 function discovery(){
   return '<div class="spread"><div class="paper">'+tag('01 / Discover')+'<h2>Where to?</h2>'+select('base','Start and return in Himachal',placeOptions())+
   '<label>Search places, districts or aliases<input id="find" type="search" placeholder="Try McLeodganj" value="'+esc(query)+'"></label><div class="twins"><label>District<select id="district">'+options([['','All districts'],...districts],district)+'</select></label><label>Interest<select id="interest">'+options([['','All interests'],...Object.keys(interests)],interest)+'</select></label></div>'+
   '<div class="shortcut">'+button('forward','Personalise →','primary')+'</div><div id="matches">'+pickList()+'</div><details><summary>Add an unlisted Himachal stop</summary><input id="custom" maxlength="65" placeholder="Place name" aria-label="Custom place"><select id="customDistrict" aria-label="Himachal district">'+options(districts,district)+'</select>'+button('custom','Add unverified stop →')+'</details></div>'+
   '<section class="ink">'+tag('Himachal Pradesh · '+districts.length+' districts')+'<h2>Your winter route</h2>'+trail(d.stops.length?[d.base,...d.stops,d.base]:[d.base])+
   d.stops.map(k=>'<div class="jrow"><span>'+name(k)+(get(k).manualOnly?' · Unverified':'')+'</span>'+button('must:'+k,d.must.includes(k)?'✓ Must visit':'Mark essential')+button('stop:'+k,'Remove','',d.must.includes(k)||d.locks.includes(k))+'</div>').join('')+
   '<p>'+button('prefs','Personalise →','primary')+'</p><small>Leave stops empty to get suggestions near your base. Manual-only stops require explicit selection.</small>'+button('presets','Explore popular itineraries')+'</section></div>'
 }
 function preferences(){
  return '<div class="spread"><form class="paper" id="details">'+tag('02 / Personalise')+'<h2>Set your rhythm.</h2><div class="twins">'+input('start','First day','date','min="2020-01-01" max="2099-12-31"')+input('days','Days','number','min="1" max="30"')+select('flex','Date flexibility',[[0,'Fixed'],[1,'± 1 day'],[2,'± 2 days'],[3,'± 3 days']])+input('budget','Total budget · ₹','number','min="0" max="99999999"')+input('group','Travellers','number','min="1" max="99"')+select('party','Group',['Solo','Couple','Family','Friends'])+select('mode','Travel by',['Car','Bus','Taxi','Mixed'])+select('pace','Pace',['Relaxed','Balanced','Adventurous'])+'</div>'+
   '<h3>What brings you here?</h3>'+choices('tags',Object.keys(interests))+'<details '+(d.flags.length?'open':'')+'><summary>Access needs and timing</summary>'+choices('flags',['Children','Older travellers','Limited mobility'])+'<div class="twins">'+select('out','Leave base',[[9,'09:00'],[10,'10:00']])+select('back','Return departure',[[14,'14:00'],[16,'16:00'],[18,'18:00']])+'</div></details><p>'+button('generate','Write my itinerary →','primary')+'</p></form>'+
   '<section class="ink">'+tag('Selected stops')+trail([d.base,...d.stops])+'<p>Relaxed days have one stop, balanced days two and adventurous days three. Access preferences cap days at two stops and filter hiking suggestions.</p><small>Accessibility and transfer times need local confirmation. Estimates cover the group from your chosen base.</small>'+button('discover','← Edit stops')+'</section></div>'
 }
 function trail(keys){
  return '<div class="railway" aria-label="Schematic route">'+keys.map((k,i)=>'<div><small>'+String(i+1).padStart(2,'0')+'</small><b>'+name(k)+'</b></div>').join('')+'</div><small>Schematic sequence · no distance scale</small>'
 }

 function idea(k,slot){
   if(!k)return slot===2?'Return to '+name(d.base)+' and review tomorrow’s plans.':d.flags.length?'Rest break and accessible transfer check.':'Leave a buffer for weather and the return journey.'
   const p=get(k),tag=d.tags.find(t=>matches(p,t))
   const activity={Snow:'Check local snow access before a short visit',Nature:'Look for a nature viewpoint',Heritage:'Explore local history',Spirituality:'Plan a quiet visit respecting local customs',Adventure:'Ask about guided winter activities',Photography:'Frame a winter photo study',Shopping:'Browse local crafts',Peace:'Allow time for a quiet pause'}
   const why=d.must.includes(k)?'Must visit':p.manualOnly?'Manual stop · access unverified':tag?'Matches '+tag.toLowerCase():p.area
   return '<b>'+name(k)+'</b> · '+(activity[tag]||activity[Object.keys(interests).find(t=>matches(p,t))]||'Check local access before a visit')+'. <small>'+esc(why)+' · '+esc(d.party)+' visit</small>'
 }
 function dayView(a,i){
   const list=a.list,c=a.check,manual=list.some(k=>get(k).manualOnly)||get(d.base).manualOnly
   const issues=c?.issue||'',closed=issues.startsWith('Return closed')
   const editor=list.map((k,j)=>{
    const lock=d.locks.includes(k),must=d.must.includes(k)
    return '<div class="jrow"><b>'+name(k)+(must?' · Essential':'')+'</b>'+button('lock:'+k,lock?'Unlock':'Lock')+
    button('up:'+k,'Earlier','',lock||!j||d.locks.includes(list[j-1]))+button('down:'+k,'Later','',lock||j===list.length-1||d.locks.includes(list[j+1]))+
    button('replace:'+k,'Replace','',lock||must)+button('remove:'+k,'Remove','',lock||must)+'</div>'
   }).join('')
   const choices=placeOptions().filter(([k])=>!d.stops.includes(k)&&k!==d.base&&!d.exclude.includes(k))
   const costs=a.fields.map((f,j)=>'<label>'+f.key+' · '+(f.own?'Yours':f.model==null?'Unknown':'Sample')+'<input type="number" min="0" max="99999999" step="1" data-cost="'+i+'-'+j+'" value="'+esc(d.money[i+'-'+j]??'')+'" placeholder="'+(f.model??'Enter ₹')+'"></label>').join('')
   const overflow=list.length>limit()
   return '<article id="journey'+i+'">'+tag('Day '+(i+1)+' / '+pretty(a.day))+'<h3>'+(list.map(name).join(' → ')||'Open day')+'</h3>'+
    (overflow?'<p role="alert">Over pace by '+(list.length-limit())+' stop(s). Remove a stop or increase the pace.</p>':'')+
    (new Set([d.base,...list].map(k=>get(k).district)).size>1?'<p>Multiple districts today. Consider splitting this day.</p>':'')+
    ['Morning','Afternoon','Evening'].map((label,j)=>'<div class="slot"><small>'+label+'</small><div>'+idea(list[j],j)+'</div></div>').join('')+
    '<p>Stay near '+name(d.base)+' · '+esc(d.mode)+' transfers. Travel times and access need confirmation.'+(d.flags.length?' Check step-free routes, rest stops and assistance.':'')+'</p>'+
    (manual?'<p>Unverified stop · confirm winter access locally.</p>':'')+
    '<details '+(expanded===i?'open':'')+'><summary>Edit stops and expenses · '+(a.fields.some(f=>f.value!=null)?rs(a.subtotal):'Unpriced')+'</summary>'+editor+
    '<label>Pick a stop to add or replace with<select id="candidate'+i+'"><option value="">Choose a place</option>'+options(choices,'')+'</select></label>'+
    row(button('add:'+i,'Add stop','',list.length>=3),button('regen:'+i,'Regenerate day'))+
    '<div class="twins">'+costs+'</div><small>Enter group totals in rupees. Clear a field to restore its sample or unknown status.</small></details>'+
    '<div class="check">'+tag('VAAPSI · '+d.out+':00 out / '+d.back+':00 return')+
    (c?'<p class="'+(closed?'bad':issues?'old':'')+'">'+esc(issues||'Both directions fit the simulation')+'</p>'+
      route(closed,issues.startsWith('Report'),K.routes[a.q.route].stops)+
      '<small>Demo road desk · '+(issues.startsWith('Report')?'Expired 07:45':c.event?'08:10':'08:00')+' IST · '+Math.max(0,c.out)+' outward / '+(closed?'closed':issues.startsWith('Report')?'unconfirmed':Math.max(0,c.back))+' return slots</small>'+
      button('vaapsi:'+i,'Open VAAPSI simulation →'):
      '<b>Needs confirmation</b><p>Check the route out and back with local authorities. No matching road and cost model for this journey.</p>')+'</div></article>'
 }
 function alternative(est){
   if(!d.flex||d.plan.some(l=>l.length>limit()))return null
   const opts=[]
   for(let s=-d.flex;s<=d.flex;s++){
     if(!s)continue
     const alt=estimate(s)
     if(alt.days.every((a,i)=>a.check&&!a.check.issue&&est.days[i].check)&&
      (alt.total<est.total||est.days.some(a=>a.check?.issue)))opts.push({...alt,shift:s})
   }
   return opts.sort((a,b)=>Number(a.total>d.budget)-Number(b.total>d.budget)||a.total-b.total||Math.abs(a.shift)-Math.abs(b.shift))[0]
 }
 function itinerary(){
   let est=estimate(),alt=alternative(est),gap=d.budget-est.total
   const capacity=days=>Math.max(0,Math.min(...days.map(a=>Math.min(a.check.out,a.check.back))))
   return '<div class="spread"><section class="paper">'+tag('03 / Your itinerary')+'<h2>'+name(d.base)+' &amp; beyond</h2>'+
   '<small>'+d.days+(d.days===1?' day':' days')+' · '+d.group+(d.group===1?' traveller':' travellers')+' · '+esc(d.pace)+'</small><div class="shortcut">'+button('totals','View budget & dates ↓')+'</div>'+
   est.days.map(dayView).join('')+'</section><section class="ink"><div class="ledger">'+tag('Travel journal · group total')+
   '<h2>'+(est.known?rs(est.total):'Unpriced')+'</h2><p>'+(est.partial?'Partial estimate · unknown costs excluded':'All four categories included')+'</p>'+
   input('budget','Budget · ₹','number','min="0" max="99999999"')+
   '<p role="status">'+(gap<0?'Over by '+rs(-gap)+'. Reduce costs or raise the budget by this amount.':!est.known?'Enter expenses to calculate your balance.':rs(gap)+' remaining'+(est.partial?' before missing costs.':'.'))+'</p>'+
   (alt?'<div class="rule">'+tag('Compare dates')+'<h3>'+pretty(alt.days[0].day)+' · '+rs(alt.total)+'</h3><p>'+rs(Math.abs(est.total-alt.total))+(alt.total<est.total?' less':alt.total===est.total?' difference':' more')+' · '+Math.abs(alt.shift)+' day(s) '+(alt.shift>0?'later':'earlier')+'. Minimum simulated capacity changes from '+capacity(est.days)+' to '+capacity(alt.days)+' round trips. '+(alt.partial?'Partial estimates. ':'')+(alt.total>d.budget?'Still over budget.':'')+'</p>'+button('accept','Confirm date change →','primary')+'</div>':
   '<small>'+(d.flex?'No cheaper confirmed comparison in this window. Try a different date or edit your stops.':'Dates are fixed. Edit flexibility to compare dates.')+'</small>')+
   '<div class="rule">'+button('prefs','Edit preferences')+' · '+button('discover','Change destinations')+'</div>'+trail([d.base,...d.plan.flat(),d.base])+'</div></section></div>'
 }
 function presets(){
   return '<div class="spread"><section class="paper">'+tag('01 / Field notes')+'<h2>Popular itineraries</h2>'+cat.presets.map((p,i)=>'<div class="jrow">'+button('preset:'+i,'<b>'+esc(p.title)+'</b><small>'+p.days.length+(p.days.length===1?' day · ':' days · ')+p.days.flat().map(name).join(' → ')+'</small>')+'</div>').join('')+'</section><section class="ink"><h2>Begin with a route.</h2><p>Each idea starts and ends at its base. Selecting a preset replaces the current route. Review the stops before making a plan.</p>'+button('discover','Build my own trip →')+'</section></div>'
 }
 function show(where=step,focus=''){
   step=where;screen='journal';if(step!=='presets')d.last=step;persist()
   main.innerHTML=disc+'<div class="bar">'+button('home','PAHAAR','word')+button('discover','Discover')+button('presets','Itineraries')+button('demo','Christmas demo')+'</div><div class="journal">'+
    (notice||storeError?'<div class="note" tabindex="-1" role="alert">'+esc(notice)+(storeError?' Draft storage unavailable.':'')+'</div>':'')+
    (step==='discover'?discovery():step==='presets'?presets():step==='prefs'?preferences():itinerary())+'</div>'
   const el=$('.note')||(focus&&$(focus))
   if(el)el.scrollIntoView({block:'nearest'})
   else if(focus!=='keep')root.scrollIntoView({block:'start'})
   if($('.note'))$('.note').focus({preventScroll:true})
 }
 function launch(next){
   screen=next;notice='';render();root.scrollIntoView()
 }
 function regenerate(i){
   const list=d.plan[i],fixed=k=>d.must.includes(k)||d.locks.includes(k)||get(k).manualOnly
   const pool=suggestions(list[0]||d.base,d.stops)
   const next=list.map(k=>fixed(k)||!pool.length?k:pool.shift().id)
   if(!list.length&&pool.length)next.push(pool[0].id)
   if(next.join()===list.join())notice='No eligible replacement. Keep essential and locked stops or broaden the search.'
   d.plan[i]=next;d.stops=d.plan.flat();d.preset=''
 }
 function edit(action,k){
   const i=['add','regen'].includes(action)?Number(k):d.plan.findIndex(a=>a.includes(k))
   if(i<0)return
   expanded=i;const list=d.plan[i],j=list.indexOf(k)
   if(action==='lock')d.locks=toggle(d.locks,k)
   if(action==='regen')regenerate(i)
   if(['up','down'].includes(action)){const to=j+(action==='up'?-1:1);[list[to],list[j]]=[list[j],list[to]]}
   if(action==='remove')list.splice(j,1)
   if(['add','replace'].includes(action)){
    const pick=$('#candidate'+i).value
    if(!pick)notice='Select a replacement or addition from the list first.'
    else if(action==='add')list.push(pick)
    else list[j]=pick
   }
   d.stops=d.plan.flat();d.preset='edited'
   show(step,'#journey'+i)
 }

 let replayRoom,rev,winner,demoBusy=false
 async function demo(switchDay=false){
   if(demoBusy)return
   demoBusy=true;screen='replay'
   const page=content=>{if(screen==='replay')main.innerHTML=disc+'<div class="bar">'+button('home','PAHAAR','word')+button('resume','My draft')+button('simulation','Interactive simulation')+'</div><div class="journal"><section class="story">'+content+'</section></div>'}
   page('<h2 role="status">Checking both journeys…</h2>')
   const q={route:0,people:4,start:9,back:16,money:8000,day:25}
   const send=async a=>{
     const res=await fetch('./state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room:replayRoom,a:a?{...a,requestId:crypto.randomUUID()}:null}),signal:AbortSignal.timeout(9000)})
     if(res.status===409)return null
     if(!res.ok)throw Error()
     return res.json()
   }
   try{
    let s
    if(!switchDay){
     replayRoom=crypto.randomUUID()
     const replies=await Promise.all(['A','B'].map(id=>send({kind:'save',rev:0,id,q})))
     s=await send(null)
     if(replies.filter(Boolean).length!==1||Object.keys(s.plans).length!==1)throw Error()
     winner=Object.keys(s.plans)[0]
     s=await send({kind:'weather',event:2,route:0,rev:s.rev})
    }else s=await send({kind:'save',id:winner,q:{...q,day:26},rev})
    rev=s.rev
    const first=K.check(K.fresh(),winner,q,25),next=K.check(s,winner,q,26),affected=K.check(s,winner,q,25)
    page(tag('25 December / Four travellers · Shimla')+'<h2>One road home.</h2><p>Two families asked for '+first.out+' outward places and the last '+first.back+' return place. Family '+winner+' saved the round trip. Family '+(winner==='A'?'B':'A')+' could not reserve it. Three places remained protected for residents.</p>'+
     route(!switchDay,false,K.routes[0].stops)+'<h3>'+(switchDay?'26 December confirmed':'16:00 return interrupted')+'</h3><p>'+esc(affected.issue)+'. The outward journey is unchanged.</p>'+
     '<p>25 Dec · '+rs(first.cost)+' → 26 Dec · '+rs(next.cost)+'<br>One day later at the same times. Save '+rs(first.cost-next.cost)+'.</p>'+
     (switchDay?'<p>Family '+winner+' now holds 26 December only.</p>':button('switch','Confirm 26 December','primary'))+' '+button('demo','Replay'))
   }catch{page('<p role="alert">The simulation could not complete. Your draft is unchanged.</p>'+button('demo','Retry'))}
   finally{demoBusy=false}
 }
 function click(code){
   const [a,k]=code.split(':');notice=''
   if(a==='totals')return $('.ledger').scrollIntoView({block:'start'})
   if(a==='forward')return show('prefs')
   if(a==='home')return launch('home')
   if(a==='demo'||a==='switch')return demo(a==='switch')
   if(a==='simulation')return launch('plan')
   if(a==='resume')return show(d.last||'discover')
   if(['discover','prefs','presets'].includes(a))return show(a)
   if(a==='preset'){
     if((d.stops.length||d.locks.length)&&!confirm('Replace this route and its expense entries with the selected preset?'))return
     const p=cat.presets[+k]
     Object.assign(d,{base:p.baseId,days:p.days.length,plan:p.days.map(list=>[...list]),stops:p.days.flat(),must:[],locks:[],money:{},preset:p.id})
     if(conflicts().length)notice=conflicts().join(' ')
     return show('discover')
   }
   if(a==='custom'){
     const v=$('#custom').value.trim(),area=$('#customDistrict').value
     if(!v||!norm(v))notice='Enter the name of a Himachal stop.'
     else{
       const found=[...cat.places,...d.custom].find(p=>p.district===area&&[p.name,...p.aliases].some(s=>norm(s)===norm(v)))
       const uid=found?.id||'custom-'+crypto.randomUUID()
       if(!found)d.custom.push({id:uid,name:v,district:area,area,aliases:[],tags:[],manualOnly:true})
       if(!d.stops.includes(uid)&&uid!==d.base&&!d.exclude.includes(uid))d.stops.push(uid)
       else notice='Already added, excluded or selected as the base.'
     }
   }
   if(a==='exclude')d.exclude=toggle(d.exclude,k)
   if(a==='must')d.must=toggle(d.must,k)
   if(a==='stop'){d.stops=toggle(d.stops,k);if(!d.stops.includes(k))d.plan=d.plan.map(list=>list.filter(x=>x!==k))}
   if(a==='generate'){
     if(!$('#details').reportValidity())return
     let problems=conflicts()
     if(problems.length){notice=problems.join(' ');return show()}
     generate();expanded=0;return show('trip')
   }
   if(a==='accept'){
     const opt=alternative(estimate())
     if(opt){d.start=opt.days[0].day;notice='New draft date confirmed. Existing simulation reservations have not moved.'}
     return show()
   }
   if(a==='vaapsi'){
     const {q}=estimate().days[Number(k)]
     id='A';forms.A={...q,money:d.budget,flex:d.flex?1:0};day=q.day
     return launch('plan')
   }
   if(['lock','up','down','remove','add','replace','regen'].includes(a))return edit(a,k)
   show(step,'keep')
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-j]')
  if(!b)return
  e.stopImmediatePropagation();click(b.dataset.j)
 },true)
 root.addEventListener('submit',e=>{if(e.target.id==='details'){e.preventDefault();click('generate')}})
 root.addEventListener('input',e=>{
   if(screen!=='journal')return
   e.stopImmediatePropagation()
   if(e.target.id==='find'){query=e.target.value;$('#matches').innerHTML=pickList()}
 },true)
 root.addEventListener('change',e=>{
   if(screen!=='journal')return
   e.stopImmediatePropagation()
   const el=e.target,{f,choice,cost}=el.dataset
   notice=''
   if(el.id==='district'||el.id==='interest'){
     if(el.id==='district')district=el.value;else interest=el.value
     $('#matches').innerHTML=pickList();return
   }
   if(!el.checkValidity()){el.reportValidity();return}
   if(choice)d[choice]=toggle(d[choice],el.value)
   if(f){
     d[f]=typeof d[f]==='number'?Number(el.value):el.value
     if(f==='base'||step==='trip')return show(step,'keep')
   }
   if(cost){d.money[cost]=el.value;expanded=+cost.split('-')[0];return show(step,'#journey'+expanded)}
   persist()
 },true)
 return {resume:()=>show('trip'),refresh:()=>{if(screen==='journal'&&step==='trip'&&!main.contains(document.activeElement))show(step,'keep')}}
}