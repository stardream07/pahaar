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
   crowd:'Any',stayFinal:true,retreat:[],flags:[],tags:[],stops:[],must:[],exclude:[],locks:[],custom:[],plan:[],money:{},out:9,back:16,seed:0})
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
   return same+(d.crowd==='Quiet'&&v.intimate.includes(p.id)?22:0)+(d.crowd==='Lively'&&p.tags.includes('shopping')?11:0)+18*d.tags.filter(t=>matches(p,t)).length+(p.tags.includes('hiking')?(d.flags.length?-25:d.pace==='Adventurous'?5:-2):0)
      +(d.party==='Family'&&p.tags.includes('wildlife')?3:0)+(d.party==='Couple'&&p.tags.includes('views')?3:0)
      +(d.party==='Friends'&&p.tags.includes('adventure')?3:0)+(d.party==='Solo'&&p.tags.includes('art')?3:0)
      +(d.mode==='Bus'&&p.area===q.area?5:0)
 }
 function suggestions(anchor,avoid){
   return cat.places.filter(p=>!p.manualOnly&&!avoid.includes(p.id)&&p.id!==d.base&&!d.exclude.includes(p.id)&&p.district===get(anchor).district&&(!d.flags.length||!p.tags.includes('hiking')))
   .sort((a,b)=>score(b,anchor)-score(a,anchor)||a.id.localeCompare(b.id))
 }
 function conflicts(){
   const n=d.stops.filter(k=>!d.auto?.includes(k)||d.must.includes(k)||d.locks.includes(k)).length,issues=[]
   if(d.shortDays)issues.push('This trip needs at least 3 days. Add '+(3-d.shortDays)+' travel day(s) for check-in, sightseeing and getting home.')
   if(d.party==='Solo'&&d.group!==1||d.party==='Couple'&&d.group!==2)issues.push('Change group size to '+(d.party==='Solo'?1:2)+' or choose a different group type.')

   if(d.exclude.includes(d.base))issues.push('Restore the starting point or change your base.')
   if(d.stops.includes(d.base))issues.push('Your starting point is already included. Remove it from the stops or change the base.')
   if(d.stops.some(k=>d.exclude.includes(k)))issues.push('Restore or remove the excluded stop before planning.')
   if(n>d.days*limit())issues.push('At this pace, add '+(Math.ceil(n/limit())-d.days)+' day(s) or remove '+(n-d.days*limit())+' stops.')
   if(d.plan.slice(d.days).flat().some(k=>d.locks.includes(k)))issues.push('Unlock the later days before shortening this trip.')
   if(d.plan.some(list=>list.filter(k=>d.locks.includes(k)).length>limit()))issues.push('Unlock a stop or increase the daily pace.')
   return issues
 }
 function generate(){
   const signature=JSON.stringify([d.crowd,d.party,d.tags,d.flags,d.mode,d.pace,d.days,d.base])
   const renew=signature!==d.generatedFor
   const auto=renew?(d.auto||[]).filter(k=>!d.must.includes(k)&&!d.locks.includes(k)):[]
   let remaining=d.stops.filter(k=>!d.locks.includes(k)&&!auto.includes(k))
   let days=Array.from({length:d.days},(_,i)=>(d.plan[i]||[]).filter(k=>d.locks.includes(k)))
   let samePreset=d.stops.length&&d.preset&&d.plan.length===d.days&&d.plan.every(a=>a.length<=limit())&&d.plan.flat().length===d.stops.length&&d.plan.flat().every(k=>d.stops.includes(k))
   if(samePreset&&!auto.length)return
   d.auto=[];d.generatedFor=signature
   days.forEach((list,i)=>{
     const want=Math.min(limit(),Math.ceil((remaining.length+days.slice(i).flat().length)/(days.length-i)))
     while(remaining.length&&list.length<Math.max(want,remaining.length-days.slice(i+1).reduce((s,a)=>s+limit()-a.length,0))){
       let anchor=list.at(-1)||d.base
       remaining.sort((a,b)=>Number(d.must.includes(b))-Number(d.must.includes(a))||score(get(b),anchor)-score(get(a),anchor))
       list.push(remaining.shift())
     }
   })
   days.forEach((list,i)=>{
     if(!list.length&&!get(d.base).manualOnly&&!d.retreat.includes(i)){
       const used=days.flat(),hasOuting=used.some(k=>v.corridor(d.base,k)>=0)
       const candidates=suggestions(hasOuting?d.base:(days[i-1]?.at(-1)||d.base),used)
         .filter(p=>!(p.id==='himalayan-nature-park-kufri'&&used.includes('kufri')))
       if(hasOuting)candidates.sort((a,b)=>Number(b.area===get(d.base).area)-Number(a.area===get(d.base).area))
       const pick=candidates.find(p=>{
         const route=pairs.findIndex(([base,k])=>base===d.base&&k===p.id)
         if(route<0||!['Car','Shared'].includes(d.mode)||d.group>6||!['2026-12-25','2026-12-26'].includes(date(i)))return true
         return !K.check(state,'A',{route,start:d.out,back:d.back,people:d.group,money:d.budget,shared:d.mode==='Shared'},+date(i).slice(-2)).issue
       })
       if(pick){
         list.push(pick.id);d.auto.push(pick.id)
         // Keep a modelled excursion intact. Otherwise group by catalogue area.
         if(!pairs.some(([base,k])=>base===d.base&&k===pick.id)){
           const nearby=candidates.filter(p=>p.area===pick.area&&p.id!==pick.id)
           for(const p of nearby.slice(0,limit()-1)){list.push(p.id);d.auto.push(p.id)}
         }
       }
     }
   })
   d.plan.forEach((list,i)=>{if(list.slice().sort().join()!==days[i]?.slice().sort().join())clearVisitCosts(i)})
   d.plan=days;d.stops=days.flat();d.preset='edited';if(!get(d.base).manualOnly&&days.some(x=>!x.length))notice='Open days need a manually selected stop. Add one in Edit stops or change the base.'
 }
 const costKey=(i,j)=>i+'-'+j+(j===1&&d.mode!=='Car'?'-'+d.mode:'')
 function estimate(delta=0,plan=d.plan,retreat=d.retreat,money=d.money){
   const inter=travel.costs(),connection=travel.timing(delta)
   const days=plan.map((list,i)=>{
     let day=date(i,delta),idx=pairs.findIndex(([a,b])=>a===d.base&&list.length===1&&list[0]===b)
     const supported=idx>=0&&['2026-12-25','2026-12-26'].includes(day)&&d.group<=6&&['Car','Shared'].includes(d.mode)
     const q={shared:d.mode==='Shared',route:idx,start:d.out,back:d.back,day:+day.slice(-2),money:Number.MAX_SAFE_INTEGER,people:d.group}
     const check=supported?K.check(state,'A',q,q.day):null
     const overnight=i<plan.length-1||(connection.away?!connection.sameEvening:d.stayFinal)
     const homeDay=retreat.includes(i)&&!list.length
     const fields=['Stay','Local transport','Meals','Activities',...(d.mode==='Car'?['Parking']:[])].map((key,j)=>{
       const raw=money[costKey(i,j)]
       const skipped=(!overnight&&j===0)||(homeDay&&[1,3,4].includes(j))
       if(skipped)return {key,value:0,own:true,model:0,skipped:true}
       const room=pairs.findIndex(([b])=>b===d.base)
       const model=j===0&&room>=0&&v.supported(day)?K.routes[room].room[q.day-25]*Math.ceil(d.group/4):check&&j===1&&!q.shared?check.cost-check.stay:undefined
       const own=raw!=null&&raw!==''
       return {key,value:own?Number(raw):model,own,model}
     })
     return {day,list,check,fields,q,overnight,homeDay,subtotal:fields.reduce((s,f)=>s+(f.value??0),0)}
   })
   const extras=[]
   function extra(k,label,optional=false){
     const val=money[k]
     extras.push({k,label,optional,value:val!==undefined&&val!==''?Number(val):optional?0:null})
   }
   if(connection.away){
     extra('arrival','Arrival night')
     extra('firstFood','Meals on the way up')
     extra('lastFood','Meals on the way home')
     if(d.travelPlan.travel==='Car'&&d.travelPlan.roadCost==='')extra('park','Parking on travel days')
   }
   extra('reserve','Contingency',true)
   const unknown=inter.items.filter(f=>f.value==null).map(f=>f.label)
    .concat(extras.filter(f=>f.value==null).map(f=>f.label),days.flatMap(a=>a.fields.filter(f=>f.value==null).map(f=>f.key)))
   const total=days.reduce((s,a)=>s+a.subtotal,inter.total)+extras.reduce((s,f)=>s+(f.value??0),0)
   const known=inter.known||extras.some(f=>!f.optional&&f.value!=null||f.value>0)||days.some(a=>a.fields.some(f=>!f.skipped&&f.value!=null))
   return {days,inter,connection,total,extras,unknown:[...new Set(unknown)],partial:!!unknown.length,known}
 }
 function pickList(){
   const xs=[...cat.places,...d.custom].filter(p=>(!district||p.district===district)&&(!interest||matches(p,interest))&&[p.name,p.area,p.district,...p.aliases].some(s=>norm(s).includes(norm(query))))
   return '<small aria-live="polite">'+xs.length+' matches · '+d.stops.length+' selected</small>'+xs.map(p=>{
     const k=p.id,chosen=d.stops.includes(k),ex=d.exclude.includes(k)
     return '<div class="jrow">'+button('stop:'+k,'<b>'+name(k)+'</b><small>'+esc(p.district)+' · '+(p.manualOnly?'Unverified · manual only':esc(p.area))+'</small>',chosen?'chosen':'',ex||k===d.base)+button('exclude:'+k,ex?'Restore':'Exclude','quiet',chosen||k===d.base)+'</div>'
   }).join('')
 }
 function discovery(){
   return '<div class="spread"><div class="paper">'+tag('01 / Discover')+'<h2>Where to?</h2>'+travel.from()+select('base','Your base in Himachal',placeOptions())+
   '<label>Search places, districts or aliases<input id="find" type="search" placeholder="Try McLeodganj" value="'+esc(query)+'"></label><div class="twins"><label>District<select id="district">'+options([['','All districts'],...districts],district)+'</select></label><label>Interest<select id="interest">'+options([['','All interests'],...Object.keys(interests)],interest)+'</select></label></div>'+
   '<div class="shortcut">'+button('forward','Personalise →','primary')+'</div><div id="matches">'+pickList()+'</div><details><summary>Add an unlisted Himachal stop</summary><input id="custom" maxlength="65" placeholder="Place name" aria-label="Custom place"><select id="customDistrict" aria-label="Himachal district">'+options(districts,district)+'</select>'+button('custom','Add unverified stop →')+'</details></div>'+
   '<section class="ink">'+tag('Himachal Pradesh · '+districts.length+' districts')+'<h2>Your winter route</h2>'+trail(d.stops.length?[d.base,...d.stops,d.base]:[d.base])+
   d.stops.map(k=>'<div class="jrow"><span>'+name(k)+(get(k).manualOnly?' · Unverified':'')+'</span>'+button('must:'+k,d.must.includes(k)?'✓ Must visit':'Mark essential')+button('stop:'+k,'Remove','',d.must.includes(k)||d.locks.includes(k))+'</div>').join('')+
   '<p>'+button('prefs','Personalise →','primary')+'</p><small>Leave stops empty to get suggestions near your base. Manual-only stops require explicit selection.</small>'+button('presets','Explore popular itineraries')+'</section></div>'
 }
 function trail(keys){
  return '<div class="railway" aria-label="Schematic route">'+keys.map((k,i)=>'<div><small>'+String(i+1).padStart(2,'0')+'</small><b>'+name(k)+'</b></div>').join('')+'</div><small>Schematic sequence · no distance scale</small>'
 }

 function alternative(est){
   if(!d.flex||d.plan.some(l=>l.length>limit()))return null
   const opts=[]
   for(let s=-d.flex;s<=d.flex;s++){
     if(!s)continue
     const alt=estimate(s)
     if(!alt.connection.issues.length&&!(d.travelPlan.boarding&&alt.connection.missing)&&alt.days.every((a,i)=>est.days[i].check?a.check&&!a.check.issue:!a.check||!a.check.issue)&&est.days.some(a=>a.check)&&
      (alt.total<est.total||est.days.some(a=>a.check?.issue))){
       // Compare the same line items. Lost coverage is never a saving.
       let difference=0
       const pending=new Set()
       alt.days.forEach((day,i)=>day.fields.forEach((f,j)=>{
         const before=est.days[i].fields[j]
         if(before.value!=null&&f.value!=null)difference+=f.value-before.value
         else if(before.value!=null||f.value!=null)pending.add(f.key.toLowerCase())
       }))
       if(est.days.some(a=>a.check?.issue)||difference<0&&!pending.size)
         opts.push({...alt,shift:s,difference,pending:[...pending]})
     }
   }
   return opts.sort((a,b)=>Number(a.total>d.budget)-Number(b.total>d.budget)||a.pending.length-b.pending.length||a.difference-b.difference||Math.abs(a.shift)-Math.abs(b.shift))[0]
 }
 function pricedTrip(est,i){
   const a=est.days[i],[stay,ride]=a.fields
   return {...a.q,money:d.budget,flex:d.flex?1:0,quote:{
     extra:est.total-(stay.value??0)-(ride.value??0),
     stay:stay.own?stay.value:null,ride:ride.own?ride.value:null,partial:est.partial
   }}
 }
 const sameJourney=(p,q)=>p&&q&&p.day===q.day&&p.route===q.route&&p.people===q.people&&p.start===q.start&&p.back===q.back&&!!p.shared===!!q.shared
 function linkedIndex(est){
   return est.days.findIndex(a=>a.check&&sameJourney(state.plans.A,a.q))
 }
 // The draft is autosaved locally. Saving a trip explicitly also checks the
 // modelled round trip against the shared revision, never the traveller's PII.
 const snapshot='pahaar-confirmed-v1'
 let previewRev,previewDate,moving=false,previewTrip
 function saved(){try{return JSON.parse(localStorage.getItem(snapshot))}catch{return null}}
 function remember(){try{localStorage.setItem(snapshot,JSON.stringify(d))}catch{storeError=true}}
 function restore(){
   const previous=saved()
   if(!previous||!confirm('Restore the saved itinerary? This will replace your working draft.'))return
   const t=d.travelPlan
   for(const k of Object.keys(d))delete d[k]
   Object.assign(d,empty(),previous,{travelPlan:Object.assign(t,travel.engine.defaults(),previous.travelPlan)})
   travel.updateEntry();show('trip')
 }
 function replacements(est,i){
   const a=est.days[i]
   if(!a?.check?.issue||a.list.some(k=>d.locks.includes(k)||d.must.includes(k)))return []
   const other=suggestions(d.base,d.stops).find(p=>p.area===get(d.base).area&&!pairs.some(([,stop])=>p.id===stop))
   return [other?.id,'rest'].map(k=>{
     if(!k)return
     const plan=d.plan.map((l,j)=>j===i?(k==='rest'?[]:[k]):[...l])
     const retreat=d.retreat.filter(j=>j!==i)
     if(k==='rest')retreat.push(i)
     const money={...d.money}
     clearVisitCosts(i,money)
     return {k,plan,retreat,money,est:estimate(0,plan,retreat,money)}
   })
 }
 async function confirmTrip(action,i,kind){
   if(busy||moving)return
   const current=estimate(),link=linkedIndex(current)
   const alt=action==='date'?alternative(current):null
   const choice=action==='replace'?replacements(current,i).find(x=>x?.k===kind):null
   if(previewRev!==state.rev||previewTrip!==JSON.stringify(d)||action==='date'&&(!alt||alt.days[0].day!==previewDate)||action==='replace'&&!choice){
    notice='Availability changed. Review the itinerary again.';return show()
   }
   const est=alt||choice?.est||current
   const idx=action==='save'?est.days.findIndex(a=>a.check):link
   const q=idx>=0&&est.days[idx].check?pricedTrip(est,idx):null
   const release=!!choice&&link===i
   const write=release||q&&(action==='save'||action==='date')
   if(action==='save'&&est.days.some(a=>a.check?.issue)){notice='Resolve the return warning first. Your draft is still here.';return show()}
   if((action==='save'||action==='date')&&est.connection.issues.length){notice=est.connection.issues[0];return show()}
   if(write&&!release&&(offline||est.total>d.budget)||release&&offline){
     notice=offline?'Reconnect before changing the saved trip.':'Known expenses exceed your budget. Review your costs before saving.';return show()
   }
   if(action==='save'&&(saved()||state.plans.A&&q)&&!confirm('Replace your saved itinerary'+(q?' and the simulated round trip':'')+' with this draft?'))return
   if(action==='replace'&&!confirm('Change only '+pretty(current.days[i].day)+'? This clears the replaced activity, parking and local travel quotes.'+(release?' The simulated round trip will be released.':'')))return
   if(write){
     moving=busy=true
     const oldNote=$('.note');if(oldNote)oldNote.remove()
     const form=main.querySelector('.edition')
     form?.setAttribute('inert','')
     try{
       state=await commit(release?{kind:'cancel',id:'A',rev:previewRev}:{kind:'save',id:'A',rev:previewRev,q})
       if(!release){forms.A=q;if(id==='A')day=q.day}
     }catch{
       notice=action==='date'?'Could not confirm the switch. Your draft date is unchanged.':'The saved trip changed or the connection failed. Review the latest trip and try again.'
       return show()
     }finally{moving=busy=false;form?.removeAttribute('inert')}
   }
   if(alt){d.start=alt.days[0].day;notice='New draft date confirmed. '+(write?'Both directions moved together.':'Review your transfers and quotes.')}
   if(choice){
     Object.assign(d,{plan:choice.plan,retreat:choice.retreat,money:choice.money,stops:choice.plan.flat(),preset:'edited'})
     notice='Only '+pretty(current.days[i].day)+' changed. Other days are intact.'
   }
   if(action==='save')notice=write?'Itinerary saved on this device. Both directions checked in the simulation.':'Itinerary saved on this device. Confirm travel locally.'
   if(action==='save'||write&&saved()&&JSON.stringify(saved())===previewTrip)remember()
   travel.updateEntry();show('trip')
 }
 function itinerary(){
   const est=estimate(),alt=alternative(est)
   previewRev=state.rev;previewDate=alt?.days[0].day;previewTrip=JSON.stringify(d)
   return view.render(est,alt,!!saved())
 }
 function presets(){
   return '<div class="spread"><section class="paper">'+tag('01 / Field notes')+'<h2>Popular itineraries</h2>'+cat.presets.map((p,i)=>'<div class="jrow">'+button('preset:'+i,'<b>'+esc(p.title)+'</b><small>'+p.days.length+(p.days.length===1?' day · ':' days · ')+p.days.flat().map(name).join(' → ')+'</small>')+'</div>').join('')+'</section><section class="ink"><h2>Begin with a route.</h2><p>Each idea starts and ends at its base. Selecting a preset replaces the current route. Review the stops before making a plan.</p>'+button('discover','Build my own trip →')+'</section></div>'
 }
 function show(where=step,focus=''){
   step=where;screen='journal';if(!['find','matches','presets'].includes(step))d.last=step;persist()
   main.innerHTML=disc+'<div class="bar">'+button('home','PAHAAR','word')+button('discover','Places')+button('resume','My trip')+button('simulation','Simulation Lab')+'</div><div class="journal">'+
    (notice||storeError?'<div class="note '+(/confirmed|saved on this device|intact/i.test(notice)?'saved':'')+'" tabindex="-1" role="alert">'+esc(notice)+(storeError?' Draft storage unavailable.':'')+'</div>':'')+
    (step==='find'?match.form():step==='matches'?match.matchesPage():step==='discover'?discovery():step==='presets'?presets():step==='prefs'?travel.preferences():itinerary())+'</div>'
   if(step==='trip'){watchSignals();view.sync();if(focus.startsWith('#journey')){const details=$('[data-editor="'+expanded+'"]');if(details)details.open=true}}
   if(step==='prefs')travel.syncGuide()
   const el=$('.note')||(focus&&$(focus))
   if(el)el.scrollIntoView({block:'nearest'})
   else if(focus!=='keep')root.scrollIntoView({block:'start'})
   if($('.note'))$('.note').focus({preventScroll:true})
 }
 function launch(next){
   if(next==='home')travel.updateEntry()
   screen=next;notice='';render();root.scrollIntoView()
 }
 function regenerate(i){
   if(get(d.base).manualOnly&&!d.plan[i].length){notice='Add a stop manually for this unverified base.';return}
   const list=d.plan[i],fixed=k=>d.must.includes(k)||d.locks.includes(k)||get(k).manualOnly
   const pool=suggestions(list[0]||d.base,d.stops)
   const next=list.map(k=>fixed(k)||!pool.length?k:pool.shift().id)
   if(!list.length&&pool.length)next.push(pool[0].id)
   if(next.join()===list.join())notice='No eligible replacement. Keep essential and locked stops or broaden the search.'
   d.plan[i]=next;d.stops=d.plan.flat();d.preset=''
 }
 function clearVisitCosts(i,money=d.money){
   for(const key of Object.keys(money))if(key===i+'-1'||key.startsWith(i+'-1-')||key===i+'-3'||key===i+'-4')delete money[key]
 }
 function edit(action,k){
   const i=['add','regen'].includes(action)?Number(k):d.plan.findIndex(a=>a.includes(k))
   if(i<0)return
   expanded=i;const list=d.plan[i],before=list.join(),j=list.indexOf(k)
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
   if(before!==d.plan[i].join()){
     if(action!=='up'&&action!=='down')clearVisitCosts(i)
     if(d.plan[i].length)d.retreat=d.retreat.filter(x=>x!==i)
     d.auto=d.auto?.filter(x=>!d.plan[i].includes(x)&&x!==k)
   }
   d.stops=d.plan.flat();d.preset='edited'
   show(step,'#journey'+i)
 }

 let replayRoom,rev,winner,demoBusy=false
 async function demo(action='demo'){
   const switchDay=action==='switch',before=action==='race'
   if(demoBusy)return
   demoBusy=true;screen='replay'
   const page=content=>{if(screen==='replay')main.innerHTML=disc+'<div class="bar">'+button('home','PAHAAR','word')+button('resume','My draft')+button('simulation','Interactive simulation')+'</div><div class="journal"><section class="story '+(content.startsWith('<div class="cut">')?'reel':'')+'">'+content+'</section></div>'}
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
    if(!switchDay&&action!=='close'){
     replayRoom=crypto.randomUUID()
     const replies=await Promise.all(['A','B'].map(id=>send({kind:'save',rev:0,id,q})))
     s=await send(null)
     if(replies.filter(Boolean).length!==1||Object.keys(s.plans).length!==1)throw Error()
     winner=Object.keys(s.plans)[0]
     if(!before)s=await send({kind:'weather',event:2,route:0,rev:s.rev})
    }else if(action==='close')s=await send({kind:'weather',event:2,route:0,rev})
    else s=await send({kind:'save',id:winner,q:{...q,day:26},rev})
    if(!s||!s.plans[winner]||s.plans[winner].day!==(switchDay?26:25))throw Error()
    rev=s.rev
    const first=K.check(K.fresh(),winner,q,25),next=K.check(s,winner,q,26),affected=K.check(s,winner,q,25)
    const loser=winner==='A'?'B':'A'
    const sky='<div class="postcard">'+tag('Christmas &nbsp; / &nbsp; Shimla to Kufri')+'<h2>One road home.</h2></div>'
    const race='<div class="race">'+tag('25 December &nbsp; / &nbsp; 16:00 return')+'<h3>Two families. One place.</h3>'+
     '<p>Both families leave at 09:00. There are '+first.out+' outward places but only '+first.back+' left on the way back.</p>'+
     vehicleLine(first.local,10-first.local-first.back,true)+
     '<small>Hatched · '+first.local+' local cars &nbsp; / &nbsp; Check mark · last visitor</small>'+
     '<div class="raceList">'+row('<b>Family '+winner+'</b>','<span>Both legs saved ✓</span>')+row('<b>Family '+loser+'</b>','<span>No return slot</span>')+'</div>'+
     '<p class="raceNote">Two simultaneous requests. Only one family could save the round trip.</p>'+
     '<button data-x="residents" class="localLink">Who gets home? Explore the reserve →</button></div>'
    const amount=first.cost-next.cost
    const options='<div class="comparePair">'+
     '<div><small>25 Dec · original</small><b>'+rs(first.cost)+'</b></div>'+
     '<div><small>26 Dec · next day</small><b>'+rs(next.cost)+'</b></div>'+
     '<div><small>'+(switchDay?'Saved':'You save')+'</small><b>'+rs(amount)+'</b></div>'+
     '<small>Same times, one night and one car. Meals and travel to Shimla excluded.</small></div>'
    const closed=affected.issue.startsWith('Return closed')&&!switchDay
    const subtitle=before?'Both directions fit.':switchDay?'26 December confirmed':'16:00 return interrupted'
    const hint=before?'Family '+winner+' has the last visitor place. Try closing the road for the evening.':switchDay?'Family '+winner+' now holds 26 December only. The original place has been released.':esc(affected.issue)+'. The morning journey stays open.'
    page('<div class="cut">'+sky+race+'</div><div class="detour">'+tag('VAAPSI &nbsp; / &nbsp; '+(switchDay?'26':'25')+' December 2026')+
     '<h2 tabindex="-1" class="'+(closed?'bad':'')+'">'+subtitle+'</h2><p>'+hint+'</p>'+
     route(closed,false,K.routes[0].stops)+
     '<small class="sourceLine">Demo road desk · '+(before?'08:00':'08:10')+' IST &nbsp; / &nbsp; Route schematic</small>'+
     (before?'<div class="comparePair single">'+row('<b>09:00 out · 16:00 back</b>','<b>'+rs(first.cost)+'</b>')+
     '<small>One night and one car. Meals and travel to Shimla excluded.</small></div>':options)+
     row(before?button('close','Simulate a return closure →','primary'):switchDay?'<b>Both legs moved together ✓</b>':button('switch','Confirm 26 December →','primary'),button('race','Replay ↻'))+'</div>')
    if(screen==='replay'&&action!=='demo'){
      const title=$('.detour h2')
      if(title){title.focus({preventScroll:true});if(innerWidth<=820&&action!=='race')title.scrollIntoView({block:'center'})}
    }
   }catch{page('<p role="alert">The simulation could not complete. Your draft is unchanged.</p>'+button('demo','Retry'))}
   finally{demoBusy=false}
 }
 function click(code){
   const [a,k,next]=code.split(':');notice=''
   if(a==='find')return match.begin($('#origin')?.value.trim())
   if(a==='choose')return match.choose(+k)
   if(a==='remember')return confirmTrip('save')
   if(a==='recover')return confirmTrip('replace',+k,next)
   if(a==='restore')return restore()
   if(a==='nearby'){
     const i=Number(k),list=d.plan[i]
     if(list.some(x=>d.must.includes(x)||d.locks.includes(x))||!get(next)||get(next).manualOnly)return
     d.plan[i]=[next];d.stops=d.plan.flat();d.preset='edited'
     clearVisitCosts(i)
     return show('trip','#journey'+i)
   }
   if(a==='see')return $('#return'+k)?.scrollIntoView({block:'start'})
   if(a==='transfer'){
     show('prefs')
     $('[data-journey="via"]').focus()
     return
   }
   if(['discover','presets'].includes(a))travel.carryOrigin()
   if(a==='timing'){
     show('prefs')
     $('.connect').open=true
     $('[data-journey="arrival"]').focus()
     return
   }
   if(a==='totals')return $('.ledger').scrollIntoView({block:'start'})
   if(a==='forward')return show('prefs')
   if(a==='home')return launch('home')
   if(['demo','switch','race','close'].includes(a)){root.scrollIntoView({block:'start'});return demo(a)}
   if(a==='simulation'){
     const pilot=d.plan.length&&estimate().days.find(x=>x.check)
     if(pilot){id='A';forms.A=pricedTrip(estimate(),estimate().days.findIndex(x=>x.check));day=pilot.q.day}
     return launch('plan')
   }
   if(a==='resume')return show(d.plan.length&&d.plan.length===d.days&&!d.shortDays?'trip':d.last==='trip'?'prefs':d.last||'discover')
   if(['discover','prefs','presets'].includes(a))return show(a)
   if(a==='preset'){
     if((d.stops.length||d.locks.length)&&!confirm('Replace this route and its expense entries with the selected preset?'))return
     const p=cat.presets[+k]
     Object.assign(d,{base:p.baseId,days:p.days.length,auto:[],plan:p.days.map(list=>[...list]),stops:p.days.flat(),must:[],locks:[],retreat:[],shortDays:undefined,stayFinal:true,money:{},preset:p.id})
     travel.updateRoute(p.days[0][0])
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
   if(a==='stop'){
     d.auto=d.auto?.filter(x=>x!==k);d.stops=toggle(d.stops,k)
     if(!d.stops.includes(k))d.plan=d.plan.map((list,i)=>{if(list.includes(k))clearVisitCosts(i);return list.filter(x=>x!==k)})
   }
   if(a==='generate'){
     if(!$('#details').reportValidity())return
     travel.redraw()
     let problems=conflicts()
     if(problems.length){notice=problems.join(' ');return show()}
     generate();expanded=0;return show('trip')
   }
   if(a==='accept')return confirmTrip('date')
   if(a==='updates'){
     const {q}=estimate().days[Number(k)]
     forms[id].route=q.route
     return launch('live')
   }
   if(a==='vaapsi'){
     const est=estimate()
     if(est.connection.issues.length){notice=est.connection.issues.join(' ');return show()}
     const {q}=est.days[Number(k)]
     id='A';forms.A=pricedTrip(est,Number(k));day=q.day
     return launch('plan')
   }
   if(['lock','up','down','remove','add','replace','regen'].includes(a))return edit(a,k)
   show(step,'keep')
 }
 const v=holiday(cat,passage(),K)
 const travel=journeyPanel({d,cat,get,name,esc,norm,persist,show,button,tag,select,input,options,date,pretty,choices,interests})
 const match=getaway({d,cat,travel,v,book:get,esc,name,button,options,pretty,interests,show,limit,generate,save:persist})
 const view=itineraryView({d,get,name,esc,cat,v,travel,button,pretty,date,options,placeOptions,input,costKey,suggestions,limit,replacements,region:match.region,matches,linkedIndex})
 root.addEventListener('click',e=>{
  if(moving){e.stopImmediatePropagation();e.preventDefault();return}
  const b=e.target.closest('button[data-j]')
  if(!b)return
  e.preventDefault();e.stopImmediatePropagation();click(b.dataset.j)
 },true)
 root.addEventListener('submit',e=>{if(e.target.id==='details'){e.preventDefault();click('generate')}})
 root.addEventListener('input',e=>{
   if(screen!=='journal')return
   e.stopImmediatePropagation()
   if(e.target.id==='find'){query=e.target.value;$('#matches').innerHTML=pickList()}
 },true)
 root.addEventListener('change',e=>{
   if(screen!=='journal'||e.target.form?.id==='wish')return
   e.stopImmediatePropagation()
   const el=e.target,{f,choice,cost,extraCost}=el.dataset
   notice=''
   if(el.id==='district'||el.id==='interest'){
     if(el.id==='district')district=el.value;else interest=el.value
     $('#matches').innerHTML=pickList();return
   }
   if(!el.checkValidity()){el.reportValidity();return}
   if(choice)d[choice]=toggle(d[choice],el.value)
   if(extraCost){d.money[extraCost]=el.value;return show(step,'#extras')}
   if(f){
     if((f==='days'||f==='start')&&step==='prefs'){travel.redraw();persist();return}
     d[f]=typeof d[f]==='number'?Number(el.value):el.value
     if(f==='base')travel.updateRoute(d.stops[0]||d.base)
     travel.redraw()
     if(f==='base'||step==='trip')return show(step,'keep')
   }
   if(cost){d.money[cost]=el.value;expanded=+cost.split('-')[0];return show(step,'#journey'+expanded)}
   persist()
 },true)
 function checkSwitch(q){
   if(!q.quote||!d.plan.length)return null
   const est=estimate(),i=est.days.findIndex(a=>a.check&&a.q.route===q.route)
   if(i<0)return null
   const delta=q.day-est.days[i].q.day
   if(!delta)return null
   const next=estimate(delta)
   if(Math.abs(delta)>d.flex||next.connection.issues.length||next.connection.missing||next.days.some(a=>!a.check||a.check.issue)||next.total>d.budget||!sameJourney(next.days[i].q,q)){
     throw Error('Review the dates, budget and connections in My draft before switching.')
   }
   return ()=>{d.start=next.days[0].day;persist();travel.updateEntry()}
 }
 return {checkSwitch,home:travel.home,resume:()=>show('trip'),refresh:()=>{if(screen==='journal'&&step==='trip'&&!moving&&!document.activeElement?.matches('input,select'))show(step,'keep')}}
}