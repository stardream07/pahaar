// The route, budget and timeline are projections of the same draft and revision.
function itineraryView({d,get,name,esc,cat,v,travel,button,pretty,date,options,placeOptions,input,costKey,suggestions,limit,replacements,region,matches,linkedIndex}){
 const g=fieldGuide(),t=d.travelPlan
 const link=(url,txt)=>'<a rel="noopener noreferrer" target="_blank" href="'+esc(url)+'">'+txt+' ↗</a>'
 const place=k=>get(k).name+', '+get(k).district+', Himachal Pradesh, India'
 const dir=(from,to,through=[],transit=false)=>'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(from)+'&destination='+encodeURIComponent(to)+(through.length?'&waypoints='+encodeURIComponent(through.join('|')):'')+(transit?'&travelmode=transit':'')
 const town=()=>esc(t.origin.split(',')[0]||get(d.base).name)
 const food=()=>g.food[get(d.base).district]||'steamed Himachali siddu'
 const stay=()=>esc(g.lodging[d.base]||get(d.base).name+' near the departure point')
 const time=ms=>ms==null?'Timing pending':travel.engine.pretty(ms)
 const localTime=h=>String(h).padStart(2,'0')+':00'
 const art=()=>v.atlas[d.base]??-1
 const partial=est=>est.partial?'Partial estimate':'Estimated total'
 const line=(when,heading,body)=>'<div class="event"><div class="when">'+when+'</div><div><b>'+heading+'</b>'+(body?'<p>'+body+'</p>':'')+'</div></div>'
 const tripLine=(i,a)=>a.homeDay?'Rest in '+name(d.base):a.list.map(name).join(' → ')||name(d.base)
 const paceNote=()=>d.flags.length?'<p class="tip">Confirm step-free entry, rest stops and assistance with your host. No accessibility rating is assumed.</p>':''
 function mapFor(a){
   if(!a||!a.list.length||a.homeDay)return '<p>'+name(d.base)+' · No excursion planned.</p>'
   const ids=[d.base,...a.list],known=ids.every(k=>g.coords[k]),manual=ids.some(k=>get(k).manualOnly)
   const loop=ids.concat(d.base)
   const pilot=a.q.route>=0,bad=a.check?.issue||'',closed=bad.startsWith('Return closed')
   const through=pilot?[K.routes[a.q.route].stops[1]+', Himachal Pradesh, India',place(a.list[0]),K.routes[a.q.route].stops[1]+', Himachal Pradesh, India']:a.list.map(place)
   const routeLink=manual?'':link(dir(place(d.base),place(d.base),through),'Open day route')
   if(pilot&&(closed||!known))return route(closed,!a.check||!!bad,K.routes[a.q.route].stops)+'<small>Route schematic · '+routeLink+'</small>'
   if(!known)return '<div class="sequence">'+loop.map(name).join(' → ')+'</div><small>Schematic · '+(manual?'Unverified stop':routeLink)+'</small>'
   const points=ids.map(k=>g.coords[k])
   const x=points.map(p=>p[1]*Math.cos(points[0][0]*Math.PI/180)),y=points.map(p=>-p[0])
   const project=arr=>arr.map(n=>n-(Math.max(...arr)+Math.min(...arr))/2)
   const scale=Math.min(254/(Math.max(...x)-Math.min(...x)||0.0001),88/(Math.max(...y)-Math.min(...y)||0.0001))
   const xy=ids.map((k,i)=>[176+project(x)[i]*scale,76+project(y)[i]*scale])
   const pins=xy.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="10" fill="'+(i?'#ffc187':'#8ad9fa')+'"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="12" font-weight="700" fill="#0b202b">'+(i||'B')+'</text>').join('')
   return '<svg class="locator" viewBox="0 0 352 150" role="img" aria-label="Approximate positions, north up. '+loop.map(name).join(' to ')+'">'+
     '<defs><pattern id="lines" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#91b5be" opacity=".22"/></pattern></defs><rect width="352" height="150" fill="url(#lines)"/><path d="M330 35v-18l-4 7m4-7 4 7" stroke="#fff" fill="none"/><text fill="#fff" x="326" y="13" font-size="10">N</text>'+
     '<polyline points="'+[...xy,xy[0]].map(pt=>pt.join(',')).join(' ')+'" fill="none" stroke="#8ad9fa" stroke-width="2.5" stroke-dasharray="5 4"/>'+pins+'</svg>'+
     '<div class="mapkey">'+ids.map((k,i)=>'<span>'+(i||'B')+' · '+name(k)+'</span>').join('')+'</div>'+
     '<small>Approximate stops · no road trace. '+(pilot?'Via '+esc(K.routes[a.q.route].stops[1])+' both ways. ':'')+routeLink+'</small><small>'+link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')+'</small>'
 }
 function ride(a,b){
   if(a===b)return ''
   if(get(a).manualOnly||get(b).manualOnly)return 'Confirm your pickup and journey time directly.'
   const data=travel.engine.lookup(get(a).name,get(b).name,d.mode)
   const km=g.distances[a+':'+b]||g.distances[b+':'+a]||data?.km
   return (km?'≈ '+km+' km · ':'')+(data?.hours?'≈ '+data.hours+' h':'Confirm transfer time')+' · '+link(dir(place(a),place(b),[],d.mode==='Bus'),'Directions')
 }
 function travelPage(est,inbound){
   const c=est.connection,back=inbound,via=c.transfer?(t.travel==='Train'?'Choose a station':'Choose an airport'):t.via
   const path=[t.origin,via,get(d.base).name].filter(Boolean).map(esc)
   if(back)path.reverse()
   const h=back?c.returnHours:c.hours,br=back?c.breakBack:c.breakOut
   const timeInfo=(h?h+' h '+(back?'home':'to base')+(br?' + '+br+' min for breaks':'')+(c.r?.km?' · ≈ '+c.r.km+' km':''):'Journey time unknown')+
    (c.r?' · '+link(c.r.source,'Guide'):'')+' · '+esc(t.travel)
   const quote=k=>est.extras.find(x=>x.k===k)?.value
   const cost=back?quote('lastFood'):quote('firstFood')
   const fixedFlight=['Train','Flight'].includes(t.travel)
   return '<section class="travelday" id="'+(back?'goingHome':'arrive')+'">'+tag((back&&c.sameEvening?'Evening departure':'Day '+(back?c.count:1))+' / '+pretty(back&&c.sameEvening?c.last:back?c.end:c.start))+
     '<h3>'+path.join(' → ')+'</h3><div class="timeline">'+
     line(back?c.sameEvening?'Travel':'Check-out':'Travel',!h&&!back?'Arrange departure from '+town():(back?'Leave '+name(d.base)+' · '+time(c.depart):'Leave '+town()+' · '+time(c.before)),timeInfo+
       (c.transfer?' · '+button('transfer','Select a transfer'):via?' · Include the '+esc(via)+' connection both ways.':'')+
       (fixedFlight?' Confirm service and boarding times with the operator.':'')+
       (!back?travel.planningLinks():!fixedFlight?'<br>'+link(dir(place(d.base),t.origin+', India',via?[via+', India']:[],t.travel==='Bus'),'Directions home'):''))
     +line('Meal break',back?(c.sameEvening?'Dinner before boarding':'Breakfast before leaving '+name(d.base)):'Break the journey to '+name(d.base),back?'Ask your host to pack '+food()+' if available.'+(c.sameEvening?'':' Allow a separate stop for lunch on longer drives.'):'Plan a meal and a stretch at an agreed stop. Ask ahead about early check-in or luggage storage.')
     +(back?line('Home',c.home?'Reach '+town()+' · '+time(c.home):'Confirm arrival in '+town(),'This is the final leg from '+name(d.base)+'. '+(c.home?'Allow for winter delays.':'Add the hours home in Edit journey.')):
       line('Check-in',c.at?'Reach '+name(d.base)+' · '+time(c.at):'Confirm arrival in '+name(d.base),'Stay around '+stay()+'. Keep '+(d.pace==='Relaxed'?'two hours':'90 minutes')+' to settle in and rest'+(c.ready?' until about '+time(c.ready):'')+'. No timed excursion today.')+
       line('Evening','Settle into '+name(d.base),'Ask your host about '+food()+' and confirm tomorrow’s pickup. If delayed, have dinner at your stay.'))+
     '</div><small>'+(back?'':'Arrival night · '+(quote('arrival')==null?'needs a quote':rs(quote('arrival')))+' / ')+'Meals · '+(cost==null?'needs a quote':rs(cost))+' · Travel costs in the group budget.</small></section>'
 }
 function editor(a,i){
   const list=a.list
   const controls=list.map((k,j)=>{
    const locked=d.locks.includes(k),must=d.must.includes(k)
    return '<div class="editrow"><strong>'+name(k)+(must?' · Essential':'')+'</strong>'+
      button('lock:'+k,locked?'Unlock':'Lock')+button('up:'+k,'Earlier','',locked||!j||d.locks.includes(list[j-1]))+button('down:'+k,'Later','',locked||j===list.length-1||d.locks.includes(list[j+1]))+
      button('replace:'+k,'Replace','',locked||must)+button('remove:'+k,'Remove','',locked||must)+'</div>'
   }).join('')
   const choices=placeOptions().filter(([k])=>!d.stops.includes(k)&&k!==d.base&&!d.exclude.includes(k))
   return '<details class="changes" data-editor="'+i+'"><summary>Edit day '+(i+1+(travel.isLocal()?0:1))+' · stops &amp; costs</summary>'+controls+
    '<label>Add or replace with<select id="candidate'+i+'"><option value="">Choose an attraction</option>'+options(choices,'')+'</select></label>'+
    row(button('add:'+i,'Add stop','',list.length>=3),button('regen:'+i,'Regenerate day'))+
    '<small>Lock stops to keep them. Changing attractions resets the local transport, parking and activity quotes.</small>'+
    '<div class="twins">'+a.fields.map((f,j)=>f.skipped?'':'<label>'+f.key+' · '+(f.own?'Your ₹':f.model==null?'Unknown ₹':'Sample ₹')+'<input type="number" min="0" max="99999999" step="1" data-cost="'+costKey(i,j)+'" value="'+esc(d.money[costKey(i,j)]??'')+'" placeholder="'+(f.model??'Enter ₹')+'"></label>').join('')+'</div>'+
    '<small>Group totals. A blank restores the sample if available. Use 0 only for costs you know are covered.</small></details>'
 }
 function check(a,i){
   const c=a.check,issue=c?.issue||'',close=issue.startsWith('Return closed'),old=issue.startsWith('Report')
   const text=a.homeDay?'No outing planned':!c||offline?'Needs confirmation':close?'The return road is closed.':old?'Report expired · Needs confirmation':issue?'Choose a different time':localTime(d.back)+' departure for '+name(d.base)
   const title=tag('VAAPSI / '+(c?'Simulated return':'Return check'))
   const transfer=t.lastRide!==''&&i===d.plan.length-1?' · '+esc(t.lastRide)+' min to base':' · Confirm drive time'
   const canSwitch=c&&!issue&&!K.check(state,'A',{...a.q,shared:!a.q.shared},a.q.day).issue
   return '<div id="return'+i+'" class="check '+(close?'disrupted':'')+'">'+title+
     '<b class="'+(close?'bad':old?'old':'')+'">'+text+'</b>'+
     (a.homeDay?'<p>Recheck tomorrow’s connection with your host.</p>':c?
      '<p>'+(issue?esc(issue)+'. '+(close?'The morning trip still fits. Review your options above.':'Review before leaving.'):'Depart '+name(a.list[0])+' via '+esc(K.routes[a.q.route].stops[1])+transfer+'.')+'</p>'+
      (close?route(true,false,K.routes[a.q.route].stops):'')+
      '<small>Demo road desk · '+(offline?'Offline':old?'Expired 07:45':c.event?'Updated 08:10':'Updated 08:00')+' IST · Check actual access locally.</small>'+
      (a.q.shared?'<small>No extra car · confirm shuttle fare.</small>':'')+
      (canSwitch?'<button type="button" data-ride="'+(a.q.shared?'Car':'Shared')+'">'+(a.q.shared?'Compare car · '+rs(K.routes[a.q.route].fare):'Use shared shuttle · fare unknown')+' →</button>':'')+
      button('updates:'+i,'Live updates ↗','reports'):
      '<p>Confirm access, pickup and the last ride back to '+name(d.base)+'. '+(a.list.length?ride(a.list.at(-1),d.base):'')+'</p>')+'</div>'
 }
 function day(a,i,n){
   const list=a.list,manual=get(d.base).manualOnly||list.some(k=>get(k).manualOnly)
   const fallback=suggestions(d.base,d.stops).find(p=>p.area===get(d.base).area)
   const visit=(k,j)=>{
     const p=get(k),from=list[j-1]||d.base
     const why=d.tags.find(t=>matches(p,t))
     const reason=p.manualOnly?'Manual stop':d.locks.includes(k)?'Locked':d.must.includes(k)?'Essential':why?'For '+why.toLowerCase():p.area
     const dur=p.manualOnly?'':(list.length===1?'90':d.pace==='Relaxed'?'75':'45')+' min'
     return line(j===0?'Morning':j===1?'After lunch':'If time allows',name(k)+(dur?' · '+dur:''),esc(g.describe(p,d.tags))+
       '<small>'+esc(reason)+' · '+name(from)+' → '+name(k)+' · '+ride(from,k)+'</small>')
   }
   const rest=a.homeDay||!list.length
   const afternoon=g.afternoons[list[0]]
   const pause=afternoon?line('Afternoon',afternoon[0],afternoon[1]):
    line('Afternoon',d.tags.includes('Photography')?'A second frame of '+name(list[0]):'Tea before your pickup',d.tags.includes('Photography')?'Revisit the morning composition in different light. Save a few minutes to pack the camera before pickup.':'Meet at the agreed departure point with time to rest. Confirm the ride back to '+name(d.base)+' before ordering tea.')
   const alt=fallback&&!manual?'<p><b>'+name(fallback.id)+'</b> · '+esc(g.describe(fallback,d.tags))+'</p><small>Check local access and prices before switching.</small>':'<p>Ask your host to show you how '+food()+' is made. Confirm any charge first.</p>'
   const source=cat.sources[get(list[0]||d.base).source]
   const evening=a.overnight?'Stay around '+stay()+'.':'No overnight stay included.'
   return '<article id="journey'+i+'" data-local="'+i+'">'+tag('Day '+n+' / '+pretty(a.day))+
     '<h3>'+tripLine(i,a)+'</h3>'+(list.length?'<a class="dayroute" href="#locator" data-go="'+i+'">View day route →</a>':'')+
     (list.length>limit()?'<p role="alert">Over pace by '+(list.length-limit())+' stop(s). Add a day or remove a stop.</p>':'')+
     (new Set([d.base,...list].map(k=>get(k).district)).size>1?'<p role="alert">Different districts. Split the day or confirm both transfer times before travelling.</p>':'')+
     (manual?'<p class="tip">Unverified stop · confirm access directly.</p>':'')+
     '<div class="timeline">'+(rest?line('Morning','Slow morning in '+name(d.base),'Select your favourite trip photos and make a shared album over tea at your stay.'):
      line(localTime(d.out),'Leave '+name(d.base)+' by '+esc(d.mode==='Shared'?'shared shuttle':d.mode.toLowerCase()),a.q.route>=0?'Via '+K.routes[a.q.route].stops[1]+' · Check the return pickup before leaving.':'Confirm the first transfer with your host.')+visit(list[0],0))+
     line('Midday','A pause for '+food(),'Ask about availability '+(list.length?'near '+name(list[0]):'at your stay')+'. Leave '+(d.pace==='Relaxed'||d.flags.length?'an hour':'45 minutes')+' to eat and rest.')+
     (list.length>1?list.slice(1).map((k,j)=>visit(k,j+1)).join(''):rest?line('Afternoon','Plan the next leg together','Compare your route notes with the local forecast. Keep the rest of the day free at your stay.'):
     pause)+
     line(rest?'Evening':localTime(d.back),rest?'Evening in '+name(d.base):'Return to '+name(d.base),(rest?'':'Depart '+name(list.at(-1))+'. ')+evening+(rest?' No paid activities or rides assumed.':' '+(i===d.days-1&&!travel.isLocal()?'The journey to '+town()+' is separate.':'')))+'</div>'+
     check(a,i)+'<p class="daycost">'+(a.fields.some(f=>!f.skipped&&f.value!=null)?rs(a.subtotal)+(a.fields.some(f=>f.value==null)?' known':' total'):'Needs quotes')+' · '+a.fields.filter(f=>!f.skipped).map(f=>f.key.toLowerCase()+' '+(f.value==null?'?':rs(f.value))).join(' / ')+'</p>'+
     editor(a,i)+'<details class="nearby"><summary>Another idea for this day</summary>'+alt+
     (fallback&&!manual&&list.length&&!list.some(k=>d.locks.includes(k)||d.must.includes(k))?button('nearby:'+i+':'+fallback.id,'Use '+name(fallback.id)+' instead →'):'')+
     (source?link(source,'Regional guide'):'')+'</details></article>'
 }
 function compare(est,alt,i){
   const a=est.days[i],bad=a?.check?.issue,close=bad?.startsWith('Return closed')
   if(!bad&&!alt)return ''
   const delta=x=>{const n=x.total-est.total;return (n===0?'No change to known costs':rs(Math.abs(n))+(n>0?' more':' less')+' in known costs')+(x.partial?' · partial estimate':'')+(x.total>d.budget?' · still over by '+rs(x.total-d.budget):'')}
   const options=bad?replacements(est,i):[]
   const intact=est.days.filter((_,j)=>i!==j).flatMap(x=>x.list).map(name)
   const comparison=alt?.pending.length?
     (alt.difference===0?'Same price':rs(Math.abs(alt.difference))+(alt.difference<0?' less':' more'))+' for comparable items only. Reprice '+alt.pending.join(', ')+' before comparing totals':
     alt?rs(est.total)+' → '+rs(alt.total)+' · '+delta(alt):''
   const replace=(opt,label)=>{
    if(!opt)return '<section><b>'+label+'</b><p>Unlock the affected stop or unmark it as essential to change it.</p></section>'
    const rest=opt.k==='rest'
    return '<section><b>'+label+'</b><p>'+(rest?'Keep a rest day at your stay in '+name(d.base)+' with a photo album session. Assumes no local ride, parking or paid activities.':name(a.list[0])+' → '+name(opt.k)+'. '+esc(g.describe(get(opt.k),d.tags))+' Confirm new ride and admission prices.')+'</p>'+
     '<small>'+(rest?delta(opt.est)+' · Check meals and remaining costs.':(est.total>opt.est.total?rs(est.total-opt.est.total)+' removed from the estimate. ':'')+'No confirmed savings until the replacement is priced.')+'</small>'+button('recover:'+i+':'+opt.k,rest?'Choose the rest day →':'Review replacement →')+'</section>'
   }
   const confirm=alt?'<p>'+pretty(a.day)+' → '+pretty(alt.days[i].day)+' · '+Math.abs(alt.shift)+' day'+(Math.abs(alt.shift)>1?'s':'')+(alt.shift>0?' later':' earlier')+'. Same stops and times. '+(est.connection.away?'Leave home '+pretty(alt.connection.start)+' and return '+pretty(alt.connection.end)+'. ':'')+'All dates move together.</p>'+
    '<small>'+comparison+'. Recheck your travel quotes.</small>'+
    button('accept',linkedIndex(est)>=0?'Confirm both directions →':'Confirm date change →',bad?'':'changeDate'):
    '<p>No checked date fits the current flexibility and connections. Change the dates or wait for a fresh report.</p>'+button('prefs','Review dates')
   return '<section class="replan '+(close?'breakdown':'')+'">'+tag('VAAPSI / '+pretty(a.day))+
    '<h3>'+(close?'Your return road has closed.':bad?'Your return needs a review.':'A less expensive date')+'</h3>'+
    (bad?'<p>'+esc(bad)+' · simulation. '+name(a.list[0])+' is affected. '+(intact.length?'Replacing it keeps '+intact.join(', ')+' on the original dates. ':'')+'Your saved trip stays as it is until you confirm.</p>'+
     '<div class="choices">'+replace(options[0],'Keep my dates')+'<section><b>Keep my destination</b>'+confirm+'</section>'+replace(options[1],'Keep my budget')+'</div>':confirm)+'</section>'
 }
 function ledger(est,alt){
   const gap=d.budget-est.total
   return '<section class="ledger" id="expenses">'+tag('Budget / Whole group')+
     '<h2>'+(est.known?rs(est.total):'Unpriced')+'</h2><p>'+partial(est)+' · '+d.group+' travelling</p>'+
     input('budget','Total budget · ₹','number','min="0" max="99999999"')+
     '<p role="status">'+(gap<0?'Over by '+rs(-gap)+(est.partial?' before missing costs.':'.'):!est.known?'Enter group expenses to calculate the balance.':rs(gap)+(est.partial?' left before missing costs.':' remaining.'))+'</p>'+
     (est.partial?'<p><b>Still missing</b><br>'+est.unknown.map(esc).join(' · ')+'.</p>':'')+
     '<div class="charges">'+est.inter.items.map(x=>row('<span>'+x.label+'<small>'+esc(x.detail)+'</small></span>',x.value==null?'Unknown':rs(x.value))).join('')+
     (est.connection.away?button('prefs','Edit fares, fuel and tolls →'):'')+
     est.days.map((a,i)=>row('<a href="#journey'+i+'" data-edit="'+i+'">'+pretty(a.day)+' · Edit costs</a>',a.fields.some(f=>!f.skipped&&f.value!=null)?rs(a.subtotal):'Unknown')).join('')+
     '</div><div class="twins" id="extras">'+est.extras.map(f=>'<label>'+f.label+' ₹<input type="number" data-extra-cost="'+f.k+'" min="0" max="99999999" step="1" value="'+esc(d.money[f.k]??'')+'" placeholder="'+(f.optional?'Optional':'Unknown')+'"></label>').join('')+
     '</div><small>Group totals in rupees. Modelled nights allow one room per four people. Local car estimates cover one vehicle. Confirm rates and occupancy. Enter zero only if covered.</small>'+
     '<div class="rule"><b>Ways to spend less</b><p>'+(alt&&!alt.pending.length&&alt.difference<0?'Moving the trip reduces comparable costs by '+rs(-alt.difference)+'. ':'')+(d.mode==='Car'?'Compare a shared pickup against the car and parking. Ask for the group fare before switching.':'Compare return tickets and check whether your stay includes meals.')+'</p></div></section>'
 }
 let model,last=-1,observer
 function routePanel(i){
   const a=model.days[i],offset=model.connection.away?2:1
   const routeSelect=model.days.length>1?'<label class="mapControl">Local route<select data-map-day>'+options(model.days.map((x,j)=>[j,'Day '+(j+offset)+' · '+pretty(x.day)]),i)+'</select></label>':tag('From '+name(d.base)+' · '+pretty(a.day))
   return routeSelect+mapFor(a)+
     '<a href="#journey'+i+'" class="backToDay" data-go="'+i+'">See day '+(i+offset)+' in the itinerary ↑</a>'+
     (a.check?advisory(a.q.route):a.homeDay?'':'<p>Needs confirmation · Check local transport and winter access.</p>')+
     (a.check?button('vaapsi:'+i,'Open Simulation Lab ↗','labLink'):'')
 }
 function sync(){
   observer?.disconnect()
   observer=new IntersectionObserver(entries=>{
    const best=entries.find(e=>e.isIntersecting)
    if(best&&!main.querySelector('[data-map-day]:focus'))locate(Number(best.target.dataset.local))
   },{rootMargin:'-12% 0px -42% 0px'})
   main.querySelectorAll('[data-local]').forEach(el=>observer.observe(el))
 }
 function locate(i){
   const host=main.querySelector('#locator')
   if(!host||i===last)return
   last=i
   host.innerHTML=routePanel(i)
   watchSignals()
 }
 root.addEventListener('change',e=>{
   if(!e.target.matches('[data-map-day]'))return
   locate(Number(e.target.value))
   main.querySelector('[data-map-day]')?.focus({preventScroll:true})
 },true)
 root.addEventListener('click',e=>{
   const a=e.target.closest('[data-edit],[data-go]')
   if(!a)return
   e.preventDefault()
   const i=a.dataset.edit??a.dataset.go
   if(a.dataset.edit!=null)main.querySelector('[data-editor="'+i+'"]').open=true
   if(Number.isInteger(+i))locate(+i)
   const block=main.querySelector(a.dataset.edit!=null?'[data-editor="'+i+'"]':a.getAttribute('href'))
   block?.scrollIntoView({block:'start'})
 })
 function render(est,alt,hasSave){
   model=est
   const c=est.connection,offset=c.away?1:0
   const affected=est.days.findIndex(x=>x.check?.issue),i=affected>=0?affected:Math.max(0,est.days.findIndex(x=>x.check))
   last=i
   const a=est.days[i],target=d.stops.includes(t.target)||t.target===d.base?t.target:d.stops[0]||d.base
   const gap=d.budget-est.total
   const banner=c.issues.length?'<section class="advice" role="alert">'+esc(c.issues.join(' '))+
     travel.caution(est)+'</section>':c.spare!=null?'<p>'+c.spare+' min to spare after your connection buffer.</p>':c.missing?'<p class="tip">Needs confirmation · Add missing travel times and connections in Edit journey before relying on this schedule.</p>':''
   const nav=(id,text,key)=>'<a data-go="'+key+'" href="#'+id+'">'+text+'</a>'
   const sum=(est.known?rs(est.total):'Unpriced')+' · '+(gap<0?'Over by '+rs(-gap):partial(est))
   return '<div class="edition"><div class="paper routebook"><header class="passHead">'+tag('Your itinerary / '+d.party+' · '+d.pace)+
     '<h2>'+(c.away?town()+' <em>→</em> ':'')+name(target)+'</h2>'+
     '<p>'+pretty(c.start)+' – '+pretty(c.end)+' · '+c.count+' day'+(c.count===1?'':'s')+' · '+d.group+' travelling</p>'+
     (c.away?'<small>'+name(d.base)+' base · First outing '+pretty(d.start)+'</small>':'')+
     '<div class="mainActions">'+button('remember','Save itinerary','primary',!!a.check?.issue||!!c.issues.length)+button('prefs','Edit journey')+button('totals',sum+' ↓')+'</div></header>'+
     '<div class="mobileArt">'+region(art())+'</div>'+banner+paceNote()+
     (affected>=0?compare(est,alt,i):'')+
     '<nav class="daynav" aria-label="Jump to a day">'+(c.away?nav('arrive','Arrival','in'):'')+est.days.map((x,j)=>nav('journey'+j,'Day '+(j+1+offset),j)).join('')+
     (c.away?nav('goingHome','Home','out'):'')+nav('locator','Route','map')+'</nav>'+
     '<small>Suggested times in IST. Confirm transfers, opening hours and winter access.</small>'+
     (c.away?travelPage(est,false):'')+
     est.days.map((x,j)=>day(x,j,j+1+offset)).join('')+(c.away?travelPage(est,true):'')+
     (affected<0?compare(est,alt,i):'')+
     '<div class="footActions">'+(hasSave?button('restore','Restore saved itinerary'):'')+'<button data-print>Print / save PDF ↗</button>'+link('https://himachaltourism.gov.in/cusine/','Food guide')+'</div></div>'+
     '<aside class="notes">'+region(art())+'<div class="overview" id="locator">'+routePanel(i)+'</div>'+
     ledger(est,alt)+'</aside></div>'
 }
 return {render,sync}
}
