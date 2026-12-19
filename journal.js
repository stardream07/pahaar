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
   const n=d.stops.filter(k=>!d.auto?.includes(k)||d.must.includes(k)||d.locks.includes(k)).length,issues=[]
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
   const signature=JSON.stringify([d.party,d.tags,d.flags,d.mode,d.pace,d.days,d.base])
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
     if(!list.length&&!get(d.base).manualOnly){
       const candidates=suggestions(days[i-1]?.at(-1)||d.base,days.flat())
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
   d.plan=days;d.stops=days.flat();d.preset='edited';if(!get(d.base).manualOnly&&days.some(x=>!x.length))notice='Open days need a manually selected stop. Add one in Edit stops or change the base.'
 }
 const costKey=(i,j)=>i+'-'+j+(j===1&&d.mode!=='Car'?'-'+d.mode:'')
 function estimate(delta=0){
   const days=d.plan.map((list,i)=>{
     let day=date(i,delta),idx=pairs.findIndex(([a,b])=>a===d.base&&list.length===1&&list[0]===b)
     const supported=idx>=0&&['2026-12-25','2026-12-26'].includes(day)&&d.group<=6&&['Car','Shared'].includes(d.mode)
     const q={shared:d.mode==='Shared',route:idx,start:d.out,back:d.back,day:+day.slice(-2),money:Number.MAX_SAFE_INTEGER,people:d.group}
     const check=supported?K.check(state,'A',q,q.day):null
     const fields=['Stay','Transport','Food','Activities'].map((key,j)=>{
       const raw=d.money[costKey(i,j)]
       const model=check?[check.stay,q.shared?undefined:check.cost-check.stay][j]:undefined
       const own=raw!=null&&raw!==''
       return {key,value:own?Number(raw):model,own,model}
     })
     return {day,list,check,fields,q,subtotal:fields.reduce((s,f)=>s+(f.value??0),0)}
   })
   const inter=travel.costs(),connection=travel.timing(delta)
   return {days,inter,connection,total:days.reduce((s,a)=>s+a.subtotal,inter.total),partial:inter.partial||days.some(a=>a.fields.some(f=>f.value==null)),known:inter.known||days.some(a=>a.fields.some(f=>f.value!=null))}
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

 function localIdea(k){
   const personal={
    'the-ridge':'Take a slow loop around the Ridge and frame the skyline before heading back',
    'mall-road-shimla':'Browse local crafts along Mall Road and plan a warm lunch break',
    'viceregal-lodge':'Look for the stonework and timber details of the former lodge',
    'kufri':'Check snow access locally, then pick one viewpoint and agree on a return meeting point',
    'solang-valley':'Check the return pickup first, then choose a valley viewpoint or a locally guided activity',
    'khajjiar':'Plan a quiet circuit near the meadow edge and leave time for the ride back',
    'old-manali':'Explore the village lanes on foot where conditions allow, keeping homes and entrances clear',
    'hidimba-devi-temple':'Visit the temple respectfully and look for the detail in its carved wood',
    'mcleod-ganj':'Look for Tibetan craft and pause for lunch before the return journey',
    'st-john-in-the-wilderness':'Look at the church architecture and its setting among the deodars',
    'kangra-art-museum':'Look for the miniature paintings and ask about their local history',
    'jibhi-waterfall':'Check path access with your host before setting out for the falls',
    'tirthan-valley':'Ask your host about a short riverside visit and arrange your ride back in advance'
   }
   return personal[k]
 }
 function inTown(a,i){
    const place=get(d.base),list=a.list
    if(!list.length||place.manualOnly||list.some(k=>get(k).manualOnly))return ''
    const across=list.some(k=>get(k).area!==place.area)
    const other=suggestions(d.base,d.stops).find(p=>p.area===place.area&&!p.tags.includes('hiking')&&!pairs.some(([base,k])=>base===d.base&&k===p.id))
    if(!other||(!across&&!a.check))return ''
    const fixed=list.some(k=>d.must.includes(k)||d.locks.includes(k))
    const why=d.tags.find(t=>matches(other,t))
    return '<details class="nearby"><summary>Prefer a day near '+name(d.base)+'?</summary>'+
     '<p>'+idea(other.id,0)+'</p><small>Listed in '+esc(place.area)+'. '+(why?'Matches your interest in '+esc(why.toLowerCase())+'. ':'')+
     'Check local access, transport and costs. This replaces the day’s stops and clears its local transfer estimate.</small>'+
     (fixed?'<small>Keep this as a backup. Unlock or unmark essential stops to switch.</small>':button('nearby:'+i+':'+other.id,'Use this local day instead →'))+'</details>'
 }
 function localAction(a){
    const manual=get(d.base).manualOnly||a.list.some(k=>get(k).manualOnly)
    const last=get(a.list.at(-1)),where=get(d.base),source=cat.sources[last?.source||where.source]
    return '<b>Needs confirmation</b><p>'+(manual?'This stop needs a manual access check.':'No return-capacity model for this combination.')+
     ' Confirm the outward journey, latest pickup and route back to '+name(d.base)+' before departure.</p>'+
     '<small>Check both directions with your operator. The simulation only covers three pilot routes on 25–26 December 2026.</small><div class="tripLinks">'+
     (source?'<a target="_blank" rel="noopener noreferrer" href="'+esc(source)+'">Regional guide ↗</a>':'')+
     '<a target="_blank" rel="noopener noreferrer" href="https://hpsdma.hp.gov.in/">State advisories ↗</a></div>'
 }
 function idea(k,slot){
   if(!k)return slot===2?'Return to '+name(d.base)+' and review tomorrow’s plans.':d.flags.length?'Rest break and accessible transfer check.':'Leave a buffer for weather and the return journey.'
   const p=get(k),tag=d.tags.find(t=>matches(p,t))
   const activity={Snow:'Check local snow access before a short visit',Nature:'Look for a nature viewpoint',Heritage:'Explore local history',Spirituality:'Plan a quiet visit respecting local customs',Adventure:'Ask about guided winter activities',Photography:'Frame a winter photo study',Shopping:'Browse local crafts',Peace:'Allow time for a quiet pause'}
   const why=p.manualOnly?'Manual stop · access unverified':d.must.includes(k)?'Must visit':tag?'Matches '+tag.toLowerCase():p.area
   return '<b>'+name(k)+'</b> · '+(p.manualOnly?'Confirm access with a local operator before including this stop':activity[tag]||localIdea(k)||activity[Object.keys(interests).find(t=>matches(p,t))]||'Check local access before a visit')+'. <small>'+esc(why)+' · '+esc(d.party)+' visit</small>'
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
   const costs=a.fields.map((f,j)=>'<label>'+f.key+' · '+(f.own?'Yours':f.model==null?'Unknown':'Sample')+'<input type="number" min="0" max="99999999" step="1" data-cost="'+costKey(i,j)+'" value="'+esc(d.money[costKey(i,j)]??'')+'" placeholder="'+(f.model??'Enter ₹')+'"></label>').join('')
   const overflow=list.length>limit()
   return '<article id="journey'+i+'">'+tag('Day '+(i+1)+' / '+pretty(a.day))+'<h3>'+(list.map(name).join(' → ')||(get(d.base).manualOnly?name(d.base):'Open day'))+'</h3>'+
    (overflow?'<p role="alert">Over pace by '+(list.length-limit())+' stop(s). Remove a stop or increase the pace.</p>':'')+
    (new Set([d.base,...list].map(k=>get(k).district)).size>1?'<p>Multiple districts today. Consider splitting this day.</p>':'')+
    ['Morning','Afternoon','Evening'].map((label,j)=>'<div class="slot"><small>'+label+'</small><div>'+(j===0&&!list.length&&get(d.base).manualOnly?'Confirm winter access before planning a visit to '+name(d.base)+'.':j===1&&list.length===1?'Break for lunch near '+name(list[0])+'. '+(d.flags.length?'Keep time for rest and assistance.':'Check the return road before going farther.'):j===2&&!list[j]?'Leave '+name(list.at(-1)||d.base)+' at '+d.back+':00 for '+name(d.base)+'.'+(i<d.days-1?' Review tomorrow’s plan.':''):idea(list[j],j))+'</div></div>').join('')+
    '<p>Stay near '+name(d.base)+' · '+esc(d.mode)+' transfers. Travel times and access need confirmation.'+(d.flags.length?' Check step-free routes, rest stops and assistance.':'')+'</p>'+
    (manual?'<p>Unverified stop · confirm winter access locally.</p>':'')+
    '<div class="check" id="return'+i+'">'+tag('VAAPSI · '+d.out+':00 out / '+d.back+':00 return')+
    (c?'<p class="'+(closed?'bad':issues?'old':'')+'">'+esc(issues||'Both directions fit the simulation')+'</p>'+
      (d.plan.length===1?'':route(closed,issues.startsWith('Report'),K.routes[a.q.route].stops))+
      '<small>Demo road desk · '+(issues.startsWith('Report')?'Expired 07:45':c.event?'08:10':'08:00')+' IST · '+(issues.startsWith('Report')?'unconfirmed':Math.max(0,c.out))+' outward / '+(closed?'closed':issues.startsWith('Report')?'unconfirmed':Math.max(0,c.back))+' return car slots</small>'+
      travel.impact(a,i)+(d.plan.length>1?button('vaapsi:'+i,'Open VAAPSI simulation →','primary'):'')+button('updates:'+i,'Live updates ↗','reports'):
      localAction(a))+'</div>'+inTown(a,i)+
    '<details '+(expanded===i?'open':'')+'><summary>Edit stops and expenses · '+(a.fields.some(f=>f.value!=null)?rs(a.subtotal):'Unpriced')+'</summary>'+editor+
    '<label>Pick a stop to add or replace with<select id="candidate'+i+'"><option value="">Choose a place</option>'+options(choices,'')+'</select></label>'+
    row(button('add:'+i,'Add stop','',list.length>=3),button('regen:'+i,'Regenerate day'))+
    '<div class="twins">'+costs+'</div><small>Enter group totals in rupees. Clear a field to restore its sample or unknown status.</small></details>'+
    '</article>'
 }
 function alternative(est){
   if(!d.flex||d.plan.some(l=>l.length>limit()))return null
   const opts=[]
   for(let s=-d.flex;s<=d.flex;s++){
     if(!s)continue
     const alt=estimate(s)
     if(!alt.connection.issues.length&&!alt.connection.missing&&alt.days.every((a,i)=>a.check&&!a.check.issue&&est.days[i].check)&&
      (alt.total<est.total||est.days.some(a=>a.check?.issue)))opts.push({...alt,shift:s})
   }
   return opts.sort((a,b)=>Number(a.total>d.budget)-Number(b.total>d.budget)||a.total-b.total||Math.abs(a.shift)-Math.abs(b.shift))[0]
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
 let previewRev,previewDate,moving=false
 async function acceptDate(){
   const current=estimate(),opt=alternative(current),i=linkedIndex(current)
   if(!opt||previewRev!==state.rev||previewDate!==opt.days[0].day){
     notice='Availability changed. Review the dates again.';return show()
   }
   if(i>=0){
     if(offline||busy||opt.total>d.budget){
       notice=opt.total>d.budget?'The new plan exceeds your budget. Edit the estimate before switching.':'Reconnect and retry before moving a saved trip.'
       return show()
     }
     const q=pricedTrip(opt,i)
     moving=busy=true
     const control=$('[data-j="accept"]')
     control.textContent='Checking both directions…'
     control.disabled=true
     try{
       state=await commit({kind:'save',id:'A',rev:previewRev,q})
       forms.A=q
       if(id==='A')day=q.day
     }catch{
       notice='Could not confirm the switch. Your draft date is unchanged. Check the saved plan before retrying.'
       return show()
     }finally{moving=busy=false}
   }
   d.start=opt.days[0].day
   notice='New draft date confirmed. '+(i>=0?'Family A moved both legs to '+pretty(d.start)+'.':state.plans.A?'The separate simulation plan is unchanged.':'No simulation reservation was made.')
   show()
 }
 function itinerary(){
   let est=estimate(),alt=alternative(est),gap=d.budget-est.total
   previewRev=state.rev;previewDate=alt?.days[0].day
   const capacity=days=>Math.max(0,Math.min(...days.map(a=>a.check.issue?.startsWith('Return closed')?0:Math.min(a.check.out,a.check.back))))
   return '<div class="spread pages"><div class="paper">'+travel.outward(est)+'<section class="chapters">'+travel.caution(est)+travel.access(est)+
   est.days.map(dayView).join('')+travel.homeward(est)+'</section></div><section class="ink">'+travel.passageBoard(est)+'<div class="ledger">'+tag('Travel journal · group total')+
   '<h2>'+(est.known?rs(est.total):'Unpriced')+'</h2><p>'+(est.partial?'Partial estimate · unknown costs excluded':'All categories included')+'</p>'+travel.ledger(est)+
   input('budget','Budget · ₹','number','min="0" max="99999999"')+
   '<p role="status">'+(gap<0?'Over by '+rs(-gap)+'. Reduce costs or raise the budget by this amount.':!est.known?'Enter expenses to calculate your balance.':rs(gap)+' remaining'+(est.partial?' before missing costs.':'.'))+'</p>'+
   (alt?'<div class="rule">'+tag('Compare dates')+'<h3>'+pretty(alt.days[0].day)+' · '+rs(alt.total)+'</h3><p>'+rs(Math.abs(est.total-alt.total))+(alt.total<est.total?' less':alt.total===est.total?' difference':' more')+' · '+Math.abs(alt.shift)+(Math.abs(alt.shift)===1?' day ':' days ')+(alt.shift>0?'later':'earlier')+'. Minimum simulated capacity changes from '+(est.days.some(a=>a.check.issue?.startsWith('Report'))?'unknown':capacity(est.days))+' to '+capacity(alt.days)+' car slots. '+(alt.partial?'Partial estimates. ':'')+(alt.inter.items.length?'Uses the same travel quotes. Recheck before switching. ':'')+(alt.total>d.budget?'Still over budget.':'')+'</p>'+button('accept',linkedIndex(est)>=0?'Move saved round trip & draft →':'Confirm date change →','primary')+'</div>':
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
    (step==='discover'?discovery():step==='presets'?presets():step==='prefs'?travel.preferences():itinerary())+'</div>'
   if(step==='trip')watchSignals()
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
   if(action!=='lock')d.auto=d.auto?.filter(x=>!list.includes(x)&&x!==k)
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
   if(a==='nearby'){
     const i=Number(k),list=d.plan[i]
     if(list.some(x=>d.must.includes(x)||d.locks.includes(x))||!get(next)||get(next).manualOnly)return
     d.plan[i]=[next];d.stops=d.plan.flat();d.preset='edited'
     for(const key of Object.keys(d.money))if(key===i+'-1'||key.startsWith(i+'-1-'))delete d.money[key]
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
   if(a==='simulation')return launch('plan')
   if(a==='resume')return show(d.last||'discover')
   if(['discover','prefs','presets'].includes(a))return show(a)
   if(a==='preset'){
     if((d.stops.length||d.locks.length)&&!confirm('Replace this route and its expense entries with the selected preset?'))return
     const p=cat.presets[+k]
     Object.assign(d,{base:p.baseId,days:p.days.length,auto:[],plan:p.days.map(list=>[...list]),stops:p.days.flat(),must:[],locks:[],money:{},preset:p.id})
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
   if(a==='stop'){d.auto=d.auto?.filter(x=>x!==k);d.stops=toggle(d.stops,k);if(!d.stops.includes(k))d.plan=d.plan.map(list=>list.filter(x=>x!==k))}
   if(a==='generate'){
     if(!$('#details').reportValidity())return
     let problems=conflicts()
     if(problems.length){notice=problems.join(' ');return show()}
     generate();expanded=0;return show('trip')
   }
   if(a==='accept')return acceptDate()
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
 const travel=journeyPanel({d,cat,get,name,esc,norm,persist,show,button,tag,select,input,options,date,pretty,choices,interests})
 root.addEventListener('click',e=>{
  if(moving){e.stopImmediatePropagation();e.preventDefault();return}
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
 return {checkSwitch,home:travel.home,resume:()=>show('trip'),refresh:()=>{if(screen==='journal'&&step==='trip'&&!main.contains(document.activeElement))show(step,'keep')}}
}