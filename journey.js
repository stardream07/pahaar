// The door-to-door layer uses the journal's existing draft and trip engine.
function journeyPanel({d,cat,get,name,esc,norm,persist,show,button,tag,select,input,options,date,pretty,choices,interests}){
 const engine=passage(),v=holiday(cat,engine,K)
 d.travelPlan={...engine.defaults(),...d.travelPlan}
 const t=d.travelPlan
 const $=s=>main.querySelector(s)
 const htmlIcon=(path,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">'+path+'</svg>'
 const pin=htmlIcon('<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>')
 const cross=htmlIcon('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>')
 const arrow=htmlIcon('<path d="M3 12h17m-6-6 6 6-6 6"/>')
 const logo='<svg width="50" height="29" viewBox="0 0 60 32" aria-hidden="true"><path d="M1 29 18 8l6 8L35 2l23 27M13 29 24 16M28 11l6 4 5-5 7 8M9 19l8-2 5 3" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg>'
 const mark=logo+'<span>PAHAAR</span>'
 const travelModes=['Car','Train','Flight','Bus','Taxi']
 const popular=['shimla','kufri','manali','solang-valley','mcleod-ganj','jibhi','khajjiar','dalhousie']
 const pairs={'kufri':'shimla','solang-valley':'manali','mcleod-ganj':'dharamshala','khajjiar':'dalhousie','tirthan-valley':'jibhi'}
 const byArea={'Shimla town':'shimla','Kufri and Dhalli':'shimla','Manali':'manali','Solang and upper Beas':'manali','Dharamshala and McLeod Ganj':'dharamshala','Dalhousie and Khajjiar':'dalhousie','Kasauli and Barog':'kasauli','Spiti Valley':'kaza','Palampur':'palampur','Parvati Valley':'kasol','Mandi and Rewalsar':'mandi','Chamba':'chamba','Banjar and Tirthan':'jibhi','Hamirpur':'hamirpur','Bilaspur':'bilaspur','Una':'una'}
 const dayTrips={shimla:'kufri',manali:'solang-valley',dalhousie:'khajjiar',dharamshala:'mcleod-ganj',jibhi:'tirthan-valley'}
 const isLocal=()=>!t.origin.trim()||norm(t.origin.split(',')[0])===norm(get(d.base).name)
 const transferNeeded=()=>!isLocal()&&!t.via.trim()&&['Flight','Train'].includes(t.travel)
 const transferLabel=()=>t.travel==='Flight'?'Choose an airport':'Choose a station'
 const pathToHill=()=>[t.origin,transferNeeded()?transferLabel():t.via,get(d.base).name].filter(Boolean).filter((v,i,a)=>!i||norm(v)!==norm(a[i-1]))
 const hlabel=k=>get(k)?.name||''
 const targetName=()=>hlabel(t.target===d.base||d.stops.includes(t.target)?t.target:d.stops[0])||hlabel(d.base)
 const stamp=()=>'<span class="stamp">HIMACHAL PRADESH &nbsp; / &nbsp; WINTER</span>'
 let results=[],active=-1,picked='',originText='',targetText=''
 if(t.origin||t.target||d.stops.length)updateEntry()
 function home(){
   return '<div class="door firstlight"><div class="scene" aria-hidden="true"><div class="mist"></div><div class="light"></div><div class="coach"></div></div>'+
    '<header class="ridgehead"><span class="brand">'+mark+'</span><nav><button data-x="live"><i class="beacon"></i>Live updates</button>'+button('resume',htmlIcon('<path d="M6 3h12v18l-6-4-6 4Z"/>',17)+'My draft')+'</nav></header>'+
    '<div class="departure">'+stamp()+'<h1>Come for the snow.<br>Plan the <em>way home.</em></h1><p class="reason">Choose your stops, plan each day and find your way home.</p>'+
    '<form id="searchTrip" class="ticket" autocomplete="off">'+
    searchBox('origin','From',cross,'Anywhere in India',originText)+
    '<span class="joiner" aria-hidden="true">→</span>'+searchBox('dest','To',pin,'Where in Himachal?',targetText)+
    '<button class="primary journeyGo" type="submit">Plan my own trip '+arrow+'</button></form>'+
    '<div id="directions-error" role="alert"></div><div class="paths">'+button('find','Find my perfect getaway ↗')+button('presets','Explore popular itineraries ↗')+'</div></div>'+
    '<div class="edge"><span>Winter simulation · Sample prices and road reports</span>'+button('discover','Browse all '+cat.places.length+' places')+button('simulation','Simulation Lab ↗')+'</div></div>'
 }
 function searchBox(k,label,icon,example,val){
  return '<div class="stopbox"><label for="'+k+'">'+icon+'<span>'+label+'</span></label><input id="'+k+'" value="'+esc(val)+'" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="'+k+'List" placeholder="'+example+'" maxlength="85" required><div id="'+k+'List" class="picker" role="listbox" hidden></div></div>'
 }
 function matchesFor(k,v){
   const q=norm(v)
   const data=k==='origin'?engine.cities:[...cat.places,...d.custom]
   let found=data.map(p=>{
    let keys=[p.name,...p.aliases].map(norm)
    const rank=!q?(k==='origin'?0:popular.indexOf(p.id)>=0?popular.indexOf(p.id):100):keys.includes(q)?0:keys.some(s=>s.startsWith(q))?1:keys.some(s=>s.includes(q))?2:norm([p.name,p.district,p.area,p.state].join(' ')).includes(q)?3:99
    return {...p,rank}
   }).filter(p=>p.rank<90).sort((a,b)=>a.rank-b.rank).slice(0,6)
   if(k==='origin'&&q&&!found.some(p=>p.rank===0))found.push({name:v,state:'Use this starting point in India',typed:true})
   if(k==='dest'&&q&&!found.some(p=>p.rank===0))found.push({name:v,district:'Add a custom Himachal stop',customEntry:true})
   return found
 }
 function close(){
   for(const node of main.querySelectorAll('.picker'))node.hidden=true
   for(const node of main.querySelectorAll('[role=combobox]')){node.setAttribute('aria-expanded','false');node.removeAttribute('aria-activedescendant')}
   active=-1
 }
 function open(el){
   close()
   const k=el.id,b=$('#'+k+'List')
   results=matchesFor(k,el.value.trim())
   b.innerHTML=results.length?results.map((p,i)=>'<button type="button" role="option" aria-selected="false" id="opt'+i+'" data-index="'+i+'" tabindex="-1">'+(k==='origin'?cross:pin)+'<span>'+esc(p.name)+'<small>'+esc(p.state||p.district)+(p.manualOnly?' · Unverified':'')+'</small></span></button>').join(''):'<p>Try another spelling or use Browse all places to add a custom stop.</p>'
   b.hidden=false;el.setAttribute('aria-expanded','true')
   b.classList.toggle('above',(innerWidth<=780&&k==='dest'&&el.getBoundingClientRect().top>240)||(innerHeight-el.getBoundingClientRect().bottom<240&&el.getBoundingClientRect().top>255))
 }
 function choose(k,p){
   if(!p)return
   if(p.customEntry)return addUnlisted(p.name)
   if(k==='origin'){
     originText=p.typed?p.name:(p.name===p.state?p.name:p.name+', '+p.state)
     $('#origin').value=originText
   }else{targetText=p.name;picked=p.id;$('#dest').value=p.name}
   close()
   if(k==='origin'&&!$('#dest').value)$('#dest').focus()
   else $('.journeyGo').focus()
 }
 function addUnlisted(v){
   close()
   const districts=[...new Set(cat.places.map(p=>p.district))].sort()
   $('#directions-error').innerHTML='<label>Unverified stop · choose the Himachal district for '+esc(v)+'<select id="newDistrict">'+options([['','Select district'],...districts],'')+'</select></label><button type="button" id="addUnlisted">Add to my trip →</button>'
   $('#newDistrict').focus()
   $('#addUnlisted').onclick=()=>{
     const area=$('#newDistrict').value
     if(!area)return $('#newDistrict').focus()
     const place={id:'custom-'+crypto.randomUUID(),name:v,district:area,area,aliases:[],tags:[],manualOnly:true}
     d.custom.push(place);picked=place.id;$('#dest').value=v;$('#directions-error').textContent=''
     if($('#origin').value.trim())$('#searchTrip').requestSubmit()
     else $('#origin').focus()
   }
 }
 function search(e){
   e.preventDefault()
   const origin=$('#origin').value.trim(),dest=$('#dest').value.trim()
   const to=get(picked)||matchesFor('dest',dest).find(p=>p.rank===0)
   if(!to&&norm(dest))return addUnlisted(dest)
   if(!norm(origin)||!to){$('#directions-error').textContent=!norm(origin)?'Enter your starting town or city.':'Select a Himachal destination, or add an unlisted stop under Browse all places.';return}
   const base=pairs[to.id]||byArea[to.area]||(to.id.startsWith('custom-')?cat.places.find(p=>p.district===to.district&&!p.manualOnly)?.id:null)||to.id
   const changed=to.id!==d.base&&!d.stops.includes(to.id)
   const originChanged=norm(t.origin)!==norm(origin)
   if(changed&&(d.plan.length||d.stops.length)&&!confirm('Start this route instead of your existing draft? This clears its stops, connection times and price entries.'))return
   if(!changed){
     if(originChanged&&costs().known&&!confirm('Change origin and clear your previous travel quotes and connection times?'))return
     if(originChanged)updateRoute(to.id)
     t.origin=origin;t.target=to.id
   }else{
     Object.assign(t,engine.defaults(),{origin,target:to.id,quotes:{}})
     Object.assign(d,{base,stops:base===to.id?[]:[to.id],plan:[],money:{},must:[],exclude:[],locks:[],auto:[],preset:''})
     d.retreat=[];d.money={};delete d.shortDays;delete d.dayTrip;d.stayFinal=true
   }
   originText=origin;targetText=to.name;persist();show('prefs')
 }
 root.addEventListener('focusin',e=>{if(e.target.matches('.stopbox input'))open(e.target);else if(screen==='home'&&!e.target.closest('.picker'))close()})
 root.addEventListener('pointerdown',e=>{
   const opt=e.target.closest('[data-index]')
   if(opt){if(e.pointerType==='mouse')e.preventDefault();return}
   if(screen==='home'&&!e.target.closest('.stopbox'))close()
 })
 root.addEventListener('input',e=>{
   if(!e.target.matches('.stopbox input'))return
   if(e.target.id==='dest'){picked='';targetText=e.target.value}else originText=e.target.value
   $('#directions-error').textContent='';open(e.target)
 })
 root.addEventListener('click',e=>{
   const opt=e.target.closest('[data-index]')
   if(opt)choose(opt.closest('.stopbox').querySelector('input').id,results[Number(opt.dataset.index)])
 })
 root.addEventListener('keydown',e=>{
   const el=e.target
   if(!el.matches('.stopbox input'))return
   if(e.key==='Escape')return close()
   if(e.key==='Enter'&&el.id==='origin'&&active===-1){e.preventDefault();$('#dest').focus();return}
   if(e.key==='Enter'&&active!==-1){e.preventDefault();choose(el.id,results[active]);return}
   if(!['ArrowDown','ArrowUp'].includes(e.key))return
   e.preventDefault()
   const b=$('#'+el.id+'List')
   if(b.hidden)open(el)
   if(!results.length)return
   active=active<0?(e.key==='ArrowUp'?results.length-1:0):(active+(e.key==='ArrowDown'?1:-1)+results.length)%results.length
   b.querySelectorAll('[role=option]').forEach((o,i)=>o.setAttribute('aria-selected',String(i===active)))
   el.setAttribute('aria-activedescendant','opt'+active);$('#opt'+active).scrollIntoView({block:'nearest'})
 })
 root.addEventListener('submit',e=>{if(e.target.id==='searchTrip')search(e)},true)
 function carryOrigin(){
   if(screen!=='home'||!$('#origin'))return
   const town=$('#origin').value.trim()
   if(town&&town!==t.origin){
     if(costs().known||t.boarding||t.arrival)return
     t.origin=town;originText=town;persist()
   }
 }
 function updateEntry(){
   originText=t.origin;targetText=targetName();picked=d.stops.includes(t.target)||t.target===d.base?t.target:d.stops[0]||d.base
 }
 function field(key,title,type='text',example='',attrs=''){
   const max=['duration','returnHours'].includes(key)?720:['lastRide','buffer'].includes(key)?4320:9999999
   const v=key.startsWith('fare-')?t.fares[key.slice(5)]:t[key]
   return '<label>'+title+'<input data-journey="'+key+'" type="'+type+'" placeholder="'+esc(example)+'" value="'+esc(v??'')+'" '+(type==='number'?'min="0" max="'+max+'" step="'+(max===720?'any':'1')+'"':type==='datetime-local'?'min="2019-01-01T00:00" max="2100-12-31T23:59"':'maxlength="85"')+' '+attrs+'></label>'
 }
 const from=()=>field('origin','From · any Indian town or city','text','Already at the base? leave blank','list="india"')+
    '<datalist id="india">'+engine.cities.map(c=>'<option value="'+esc(c.name+', '+c.state)+'"></option>').join('')+'</datalist>'
 const modes=()=>'<div class="modes" aria-label="Travel to the hills">'+travelModes.map(m=>'<button type="button" data-mode="'+m+'" aria-pressed="'+(m===t.travel)+'">'+m+'</button>').join('')+'</div>'
 function transport(){
    const drive=t.travel==='Car'
    const via=engine.gateways(get(d.base).district,t.travel)
    const hint=via.length?field('via',t.travel==='Flight'?'Arrival airport':t.travel==='Train'?'Arrival station':'Change at · optional','text','Enter a station, airport or city')+
       '<div class="via">Consider '+via.map(c=>'<button type="button" data-via="'+esc(c)+'">'+esc(c)+'</button>').join(' / ')+'</div><small>Possible connections only. Check schedules with your operator.</small>':''
    const who=t.travel==='Taxi'?'group':'person'
    const amount=drive?field('roadCost','Driving total incl. tolls & parking · ₹','number','Your group estimate')+
      '<details class="fuel"><summary>Calculate fuel and tolls instead</summary><small>Leave driving total blank to use these figures. Exclude day trips.</small><div class="twins">'+field('roadKm','Return trip km','number','Both ways')+field('mileage','Mileage · km/L','number')+field('fuel','Fuel · ₹/L','number')+field('tolls','Tolls · ₹','number')+'</div></details>':
      '<div class="twins">'+field('fare-out','Outward ₹ / '+who,'number','If known')+field('fare-back','Return ₹ / '+who,'number','If known')+'</div><div id="transfer" '+(!t.via?'hidden':'')+'>'+field('fare-transfer','Gateway ⇄ base · group ₹','number','Include both directions')+'</div>'
    return hint+'<div id="reference">'+guide()+'</div><details class="quotes" '+(t.roadCost||t.roadKm||t.fares.out!==undefined||t.duration?'open':'')+'><summary>Add travel costs &amp; journey time</summary>'+amount+'<div class="twins">'+field('duration','Hours to base','number','Door to base')+field('returnHours','Hours home','number','Base to door')+'</div></details>'
 }
 function transportFields(){
    return '<div id="transit" '+(isLocal()?'hidden':'')+'><h3>Getting to the hills</h3>'+modes()+'<div id="transportFields">'+transport()+'</div></div>'
 }
 function reference(){
   return !isLocal()&&!t.via.trim()&&!get(d.base).manualOnly&&engine.lookup(t.origin,base(),t.travel)
 }
 function tripInputs(){
   const r=reference()
   if(!r)return t
   return {...t,roadKm:t.roadKm||2*r.km,duration:t.duration||r.hours||'',returnHours:t.returnHours||r.hours||''}
 }
 function guide(){
   if(transferNeeded())return '<div class="guide"><small>Choose a transfer to complete the route. Check service in both directions and include any transfer costs.</small></div>'
   if(t.via.trim()&&!get(d.base).manualOnly){
     const car=engine.lookup(t.via,base(),'Car'),bus=engine.lookup(t.via,base(),'Bus')
     if(car)return '<div class="guide"><b>'+esc(t.via)+' → '+name(d.base)+' · ≈ '+car.km+' km</b><small>'+
         (car.hours?car.hours+' h by car · '+bus.hours+' h by bus. ':'')+link(car.source,'Road guide')+' · Include this transfer in your total journey hours.</small></div>'
   }
   const r=reference()
   if(!r)return ''
   const hours=r.hours?(Math.floor(r.hours)+' h'+(r.hours%1?' '+Math.round(60*(r.hours%1))+' min':'')):''
   return '<div class="guide"><b>≈ '+r.km+' km'+(hours?' · '+hours:'')+' each way</b>'+
   '<small>'+link(r.source,r.source.includes('hpshimla')?'Shimla district guide':'Himachal Tourism')+' · Planning estimate only. Winter delays, stops and city transfers are extra. Override below.</small></div>'
 }
 function syncGuide(){
   if(!$('#reference'))return
   $('#reference').innerHTML=guide()
   const r=reference()
   for(const [k,defaultText] of [['roadKm','Both ways'],['duration','Door to base'],['returnHours','Base to door']]){
     const node=$('[data-journey="'+k+'"]')
     if(node)node.placeholder=r&&(k==='roadKm'||r.hours)?'Guide · '+(k==='roadKm'?r.km*2:r.hours):defaultText
   }
 }
 function passageBoard(est){
    const day=est.days.find(a=>a.check?.issue)||est.days.find(a=>!a.check)||est.days.at(-1),c=day.check
    const why=c?.issue||est.connection.issues[0]
    const unknown=transferNeeded()||est.connection.missing||est.days.some(a=>!a.check)
    const go=c&&!why&&!unknown
    const title=why?(why.startsWith('Return closed')?'The return road is closed.':why.startsWith('Report')?'The report has expired.':est.connection.issues.length?'Your timings overlap.':'This window is full.'):go?'A '+d.back+':00 return fits.':'Check the way back.'
    const dest=day.list.at(-1)
    const short=why?esc(why):unknown?'Check access and transfer times before setting out. Keep the return flexible.':
    'From '+(dest?name(dest):name(d.base))+' to '+name(d.base)+' · '+(day.q.shared?c.sharedBack+' shuttle seats':Math.max(0,c.back)+' visitor car '+(c.back===1?'slot':'slots'))+' before your plan. '+c.local+' local places protected.'
    const idx=est.days.indexOf(day)
    const routeCheck=c?roadTicket(day.q,c,why?.startsWith('Return closed'),why?.startsWith('Report'),K.routes[day.q.route].stops)+
     '<small class="sourceLine">Schematic · Demo road desk · '+(why?.startsWith('Report')?'Expired 07:45':c.event?'08:10':'08:00')+' IST</small>':''
    return '<section class="vaapsiTop">'+tag('VAAPSI &nbsp; / &nbsp; '+pretty(day.day))+
      '<h3 class="'+(why?.startsWith('Return closed')?'bad':why||unknown?'old':'')+'">'+title+'</h3><p>'+short+'</p>'+routeCheck+
      '<div class="jump">'+(c?button('vaapsi:'+idx,'Check both directions →','primary'):'')+button('see:'+idx,'Return details')+button('totals','Budget &amp; dates ↓')+'</div>'+
      [...new Set(est.days.map(a=>a.q.route).filter(i=>i>=0))].map(advisory).join('')+'</section>'
 }
 function costs(){
   return isLocal()?{total:0,items:[],known:false,partial:false}:engine.costs(tripInputs(),d.group)
 }
 function timing(delta=0,back=d.back){
   return v.schedule(t,base(),date(0,delta),d.days,d.out,back,d.pace)
 }
 const timeLabel=v=>v==null?'Needs a travel time':engine.pretty(v)
 const link=(href,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">'+label+' ↗</a>'
 const mapLink=(a,b,title,mode='driving')=>link('https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(a+', India')+'&destination='+encodeURIComponent(b+', India')+'&travelmode='+mode,title)
 const base=()=>get(d.base).name
 const shortOrigin=()=>t.origin.split(',')[0].trim()
 function planningLinks(){
   const where=base()+', Himachal Pradesh',via=t.via.trim()
   const links=[]
   if(!isLocal()){
     if(t.travel==='Train')links.push(link('https://www.irctc.co.in/','Check trains'))
     if(t.travel==='Bus')links.push(link('https://online.hrtchp.com/','HRTC buses'))
     if(t.travel==='Flight')links.push(link('https://himachaltourism.gov.in/how-to-reach/','Airport guide'))
     if(t.travel!=='Flight'&&!transferNeeded())links.push(mapLink(t.origin,via||where,'Check '+esc(shortOrigin())+' → '+esc(via||base()),['Train','Bus'].includes(t.travel)?'transit':'driving'))
     if(via)links.push(mapLink(via,where,'Check transfer to '+name(d.base)))
   }
   const first=d.plan[0]?.[0]||d.stops[0]
   if(first&&get(first)&&!get(first).manualOnly&&!get(d.base).manualOnly)links.push(mapLink(where,get(first).name+', Himachal Pradesh','Check '+name(d.base)+' → '+name(first)))
   return links.length?'<div class="tripLinks">'+links.join('')+'</div>':''
 }
 function summary(){
    const town=esc(shortOrigin()||base()),goal=esc(targetName()),local=isLocal()
    const legs=local?[]:[[esc(t.origin),'Home · '+esc(t.travel)]]
    if(transferNeeded())legs.push([transferLabel(),'Transfer needed'])
    if(!local&&t.via)legs.push([esc(t.via),'Transfer · confirm both ways'])
    legs.push([name(d.base),'Himachal base · '+pretty(date(local?0:-1))])
    if(d.stops.length)legs.push([d.stops.map(name).join(' → '),d.stops.length===1?'Selected stop':'Selected stops'])
    legs.push([local?name(d.base):town,'Return via '+name(d.base)+' · '+pretty(date(d.days-(local?1:0)))])
    const fare=costs(),clock=timing()
    return '<div class="counterfoil">'+tag('Round trip &nbsp; / &nbsp; '+d.group+' travelling')+'<h2>'+town+' <em>→</em> '+goal+'</h2>'+
    '<ol class="viaLine">'+legs.map(([title,desc])=>'<li><small>'+desc+'</small><b>'+title+'</b></li>').join('')+'</ol>'+
    (clock.issues.length?'<p class="old">'+esc(clock.issues[0])+'</p>':'')+
    (fare.known?'<p>'+rs(fare.total)+' '+(fare.partial?'so far ':'')+'to reach the hills &amp; return</p>':'')+
    '<small>Route outline · winter access needs local confirmation.</small>'+planningLinks()+'</div>'
 }
 function calendarGuide(){
   const away=!isLocal()
   return d.shortDays?'Keep at least three days for travel, a full outing and getting home.':
    (away?'Arrival and check-in · ':'')+d.days+' sightseeing day'+(d.days===1?'':'s')+' · '+(away?'Home ':'Finish ')+pretty(date(d.days-(away?0:1)))+
     (isLocal()?'<label class="overnight"><input type="checkbox" data-stay '+(d.stayFinal?'checked':'')+'> Include a stay on the final night</label>':'')
 }
 function preferences(){
   const extra=dayTrips[d.base]
   const oneMore=extra&&!d.stops.includes(extra)&&!d.exclude.includes(extra)
   return '<div class="spread tailoring"><form class="paper" id="details">'+tag('02 &nbsp; / &nbsp; Personalise')+'<h2>When can you go?</h2>'+
    '<div class="twins">'+from()+'<div class="selected"><small>To · Himachal Pradesh</small>'+button('discover',esc(targetName())+' ↗')+'</div></div>'+
    '<div class="stopsLine">Base in <b>'+name(d.base)+'</b>'+ (d.stops.length?' · '+d.stops.map(name).join(' → '):get(d.base).manualOnly?' · Unverified stop':' · Suggest local stops')+' '+button('discover','Edit stops')+
    (oneMore?'<button type="button" data-extra="'+extra+'">+ Include '+name(extra)+'</button>':'')+'</div>'+
    '<div class="twins basics">'+'<label>Departure date<input data-f="start" type="date" required min="2020-01-01" max="2099-12-31" value="'+date(isLocal()?0:-1)+'"></label>'+
    '<label>Total days · including travel<input data-f="days" type="number" min="1" max="30" value="'+(d.shortDays??(d.days+(isLocal()?0:2)))+'" required></label>'+
    input('group','Travellers','number','min="1" max="99"')+select('party','Group',['Solo','Couple','Family','Friends'])+
    input('budget','Group budget · ₹','number','min="0" max="99999999"')+
    select('flex','Date flexibility',[[0,'Fixed'],[1,'± 1 day'],[2,'± 2 days'],[3,'± 3 days']])+'</div>'+
    '<div id="calendarGuide">'+calendarGuide()+'</div>'+transportFields()+
    '<h3>In the mountains</h3><div class="twins">'+select('mode','Local travel',['Car',['Shared','Shared shuttle'],'Bus','Taxi','Mixed'])+
    select('pace','Your pace',['Relaxed','Balanced','Adventurous'])+select('crowd','Atmosphere',['Any','Quiet','Lively'])+'</div>'+
    '<small>Relaxed · one stop a day. Balanced · two. Adventurous · three.</small>'+
    '<details class="connect" '+(t.arrival||t.boarding||t.lastRide!==''?'open':'')+'><summary>Check my return connection</summary>'+
    '<small>All times in IST. Include transfers between the base and your station or airport in your journey home.</small>'+
    '<div class="twins">'+select('out','Leave '+name(d.base),[[9,'09:00'],[10,'10:00']])+select('back','Leave final stop',[[14,'14:00'],[16,'16:00'],[18,'18:00']])+'</div>'+
    '<div id="connections" '+(isLocal()?'hidden':'')+'>'+field('arrival','Arrive in '+name(d.base)+' · optional','datetime-local')+
    field('boarding','Fixed departure home from '+name(d.base),'datetime-local')+
    '<div class="twins">'+field('lastRide','Final stop to base · min','number','Last day')+field('buffer','Extra time · min','number','Before departure')+'</div></div></details>'+
    '<details '+(d.tags.length||d.flags.length?'open':'')+'><summary>Interests &amp; access needs</summary>'+choices('tags',Object.keys(interests))+
    '<div class="rule">'+choices('flags',['Children','Older travellers','Limited mobility'])+'</div><small>Access needs limit days to two stops and filter out hiking suggestions. Verify accessibility locally.</small></details>'+
    '<button type="submit" class="primary write" data-j="generate">Build my itinerary '+arrow+'</button></form>'+
    '<section class="ink ticketSide"><div class="stub"><div class="trainArt" aria-hidden="true"></div><div id="preview">'+summary()+'</div><button type="submit" form="details" class="primary express" data-j="generate">Build my itinerary '+arrow+'</button></div></section></div>'
 }
 function outward(est){
   const local=isLocal()
   return '<header class="passHead">'+tag('03 &nbsp; / &nbsp; Your travel journal')+
   '<h2>'+(local?name(d.base)+' &amp; beyond':esc(shortOrigin())+' <em>→</em> '+esc(targetName()))+'</h2>'+
   '<small>'+pretty(d.start)+' · '+d.days+(d.days===1?' day':' days')+' · '+d.group+(d.group===1?' traveller':' travellers')+' · '+esc(d.pace)+'</small>'+
   '<div class="tripDigest">'+row('<span>'+(est.partial?'Known costs':'Estimated total')+'</span>','<strong>'+(est.known?rs(est.total):'Unpriced')+'</strong>')+
   '<small>'+(est.total>d.budget?'Above your '+rs(d.budget)+' budget':est.partial?'Partial estimate · '+rs(d.budget)+' budget':'Within your '+rs(d.budget)+' budget')+'</small>'+button('totals','Check expenses ↓')+'</div>'+
   '<div class="tools">'+button('prefs','Edit journey')+'<button type="button" data-print>Print or save PDF ↗</button></div></header>'
 }
 function access(est){
   const a=est.connection,local=isLocal()
   const startHour=a.before==null?null:(new Date(a.before+19800000)).getUTCHours()
   const night=!t.arrival&&startHour!==null&&(startHour<6||startHour>=22)
   return (!local?'<div class="intercity">'+tag('Getting there · '+esc(t.travel))+'<h3>'+pathToHill().map(esc).join(' → ')+'</h3>'+
   (transferNeeded()?'<p>Transfer unknown. '+button('transfer','Choose a station or airport →')+'</p>':'')+
   (a.before==null?'<small>Add journey hours in Edit journey to work out when to leave home.</small>':'<p>Estimated start from '+esc(shortOrigin())+' · <b>'+timeLabel(a.before)+'</b> IST · '+esc(tripInputs().duration)+' h to base.</p>')+
   (night?'<p class="night">That means travelling overnight. Consider arriving the day before and check the extra stay cost. '+button('timing','Edit arrival →')+'</p>':'')+
   (t.arrival?'<p>Planned arrival · '+esc(t.arrival.replace('T',' '))+' IST</p>':'')+
   (reference()?'<small>'+link(reference().source,'Road guide')+' · ≈ '+reference().km+' km each way'+(t.duration?' · Using your journey time':'')+'. Allow extra time for winter delays.</small>':'')+'<p>First outing from '+name(d.base)+' at '+d.out+':00 IST.</p>'+planningLinks()+'</div>':planningLinks())
 }
 function caution(est){
   const issue=est.connection.issues[0]||est.days.find(a=>a.check?.issue)?.check.issue
   if(!issue)return ''
   const other=[18,16,14].find(h=>h<d.back&&canLeave(h,est))
   return '<div class="warning" role="alert">'+
     (other?'<button type="button" data-earlier="'+other+'">Confirm '+other+':00 return instead · same sample cost →</button>':button('prefs','Review travel times →'))+'</div>'
 }
 function canLeave(h,est){
   return !timing(0,h).issues.length&&est.days.length===1&&est.days.every(a=>a.check&&!K.check(state,'A',{...a.q,back:h},a.q.day).issue)
 }
 function homeward(est){
   if(isLocal())return ''
   const c=est.connection
   const issue=est.days.some(a=>!a.check||a.check.issue)
   return '<section class="returnHome">'+tag('VAAPSI / All the way home')+'<h3>'+pathToHill().reverse().map(esc).join(' → ')+'</h3>'+
    '<p>Leave the last stop at '+d.back+':00 on '+pretty(date(d.days-1))+'. '+(c.reach==null?'Add the ride time back to '+name(d.base)+'.':'Reach '+name(d.base)+' around '+timeLabel(c.reach)+'.')+'</p>'+
    (t.boarding?'<p>Depart '+name(d.base)+' at '+esc(t.boarding.replace('T',' '))+' IST.</p>':'')+
    (c.missing?'<p>Add transfer minutes and a buffer to check your connection.</p>':'')+
    (c.spare!=null&&c.spare>=0&&!c.issues.length?'<b>'+c.spare+' min to spare after your '+esc(t.buffer)+' min buffer.</b>':'')+
    (c.issues.length?'<b>'+esc(c.issues.join(' '))+'</b>':c.home!=null?'<p>Target arrival home · '+timeLabel(c.home)+' IST</p>':'')+
    '<small>Based on your inputs and available route guides. '+(issue?'Some road segments need confirmation. ':'')+'Check services and winter restrictions before leaving.</small>'+button('prefs','Change my connection →')+'</section>'
 }
 function ledger(est){
   if(!est.inter.items.length)return ''
   return '<div class="charges">'+tag('Home ⇄ '+name(d.base))+
   est.inter.items.map(x=>row('<span>'+x.label+'<small>'+esc(x.detail)+'</small></span>',x.value==null?'Unknown':rs(x.value))).join('')+
   row('<span>In Himachal</span>',est.days.some(a=>a.fields.some(f=>f.value!=null))?rs(est.total-est.inter.total):'Unknown')+
   button('prefs','Edit fares ↗')+'</div>'
 }
 function impact(a,i){
   if(!a.check)return ''
   const c=a.check,q=a.q,sh=K.check(state,'A',{...q,shared:true},q.day)
   const blocked=c.issue.startsWith('Report')||c.issue.startsWith('Return closed')
   const change=q.shared?'Car':'Shared'
   const other=q.shared?K.check(state,'A',{...q,shared:false},q.day):sh
   return '<div class="impact rule">'+tag('Room for residents')+
   '<div class="units" role="img" aria-label="'+c.local+' places for residents out of 10 modelled road places">'+
    Array.from({length:10},(_,i)=>'<i class="'+(i<c.local?'local':blocked?'free':i>=10-Math.max(0,c.back-(q.shared||c.issue?0:1))?'free':'')+'"></i>').join('')+'</div>'+
    '<small>Hatched · '+c.local+' local places, including 3 protected. '+(blocked?'Return capacity unconfirmed.':'Solid · visitor traffic with this plan. Outline · spare.')+'</small>'+
    (blocked?'<p>Both car and shuttle need an open road and a fresh report.</p>':
    '<h3>'+(q.shared?'No extra car.':'Leave the car at the base.')+'</h3><p>One six-seat shuttle is already in the simulation. '+sh.sharedOut+' seats out, '+sh.sharedBack+' back. '+(sh.issue?esc(sh.issue)+'.':'Your group fits without adding a car in either direction.')+'</p>'+
    (other.issue?'<small>'+change+' · '+esc(other.issue)+'</small>':'<button type="button" data-ride="'+change+'">'+(q.shared?'Switch to car · '+rs(K.routes[q.route].fare):'Choose shared shuttle · fare unknown')+' →</button>'))+'</div>'
 }
 function redraw(){
   if($('#preview')){
     const total=$('[data-f="days"]'),dateField=$('[data-f="start"]')
     if(total&&dateField&&total.validity.valid&&dateField.validity.valid){
       const pad=isLocal()?0:1
       d.start=v.move(dateField.value,pad)
       const days=Number(total.value)-2*pad
       if(days<1)d.shortDays=Number(total.value)
       else{d.days=days;delete d.shortDays}
       $('#calendarGuide').innerHTML=calendarGuide()
     }
    syncGuide()
    $('#preview').innerHTML=summary()
    $('#transit').hidden=isLocal()
    $('#connections').hidden=isLocal()
    $('#transfer')&&($('#transfer').hidden=!t.via.trim())
   }
 }
 function updateRoute(target){
   Object.assign(t,engine.defaults(),{origin:t.origin,target,quotes:{}});updateEntry()
 }
 root.addEventListener('input',e=>{
   const el=e.target,k=el.dataset.journey
   if(el.hasAttribute('data-stay')){d.stayFinal=el.checked;persist();return}
   if(!k||screen!=='journal'||!el.checkValidity())return
   if(k.startsWith('fare-'))t.fares[k.slice(5)]=el.value
   else t[k]=el.value
   if(k==='origin')originText=t.origin
   redraw();persist()
 },true)
 root.addEventListener('click',e=>{
   const el=e.target.closest('button')
   if(!el||screen!=='journal')return
   const {mode,via,extra,earlier,ride}=el.dataset
   if(el.hasAttribute('data-print'))return window.print()
   if(mode&&mode!==t.travel){
     t.quotes??={}
     t.quotes[t.travel]={via:t.via,fares:t.fares,duration:t.duration,returnHours:t.returnHours}
     Object.assign(t,{travel:mode,via:'',fares:{},duration:'',returnHours:''},t.quotes[mode]||{})
     for(const b of main.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode))
     $('#transportFields').innerHTML=transport();persist();redraw()
   }
   if(via){t.via=via;$('[data-journey="via"]').value=via;persist();redraw()}
   if(extra){d.stops.push(extra);d.preset='';show('prefs','keep')}
   if(earlier){d.back=Number(earlier);show('trip','keep')}
   if(ride){
    if(d.plan.length>1&&!confirm('Apply this travel mode to every day? Other routes may need confirmation.'))return
    d.mode=ride;show('trip','#return0')
   }
 },true)
 return {home,from,carryOrigin,isLocal,planningLinks,tripInputs,engine,syncGuide,passageBoard,preferences,updateEntry,updateRoute,redraw,costs,timing,outward,access,homeward,ledger,impact,caution}
}
