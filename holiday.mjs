// Dates are IST calendar dates. Preserve the pilot's first excursion date and
// array of local days in existing drafts. Only the UI deals in whole vacations.
export function holiday(cat,engine,K) {
 const by=new Map(cat.places.map(p=>[p.id,p]))
 const move=(s,n)=>{const t=new Date(s+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
 const normal=s=>s.split(',')[0].normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'').replace(/^simla$/,'shimla')
 const same=(a,b)=>normal(a)===normal(b)
 const local=(t,base)=>!t.origin.trim()||same(t.origin,base)
 const leading=(t,base)=>local(t,base)?0:1
 const pilot=[['shimla','kufri'],['manali','solang-valley'],['dalhousie','khajjiar']]
 const corridor=(b,id)=>pilot.findIndex(([base,k])=>base===b&&k===id)
 const supported=s=>s==='2026-12-25'||s==='2026-12-26'
 const stamp=(s,time)=>Date.parse(s+'T'+time+':00+05:30')
 const fixed=v=>v?Date.parse(v+':00+05:30'):null
 const rest=h=>h>=7?60:h>=4?30:0
 // A budget of time is a suggestion. Never deduce road speed from kilometres.
 function schedule(t,base,first,count,out,back,pace){
   const away=!local(t,base),last=move(first,count-1),start=move(first,away?-1:0),end=move(last,away?1:0)
   const frame={away,start,end,first,last,count:count+(away?2:0),issues:[],missing:false}
   if(!away)return frame
   const road=['Car','Taxi'].includes(t.travel)
   const r=!t.via&&engine.lookup(t.origin,base,t.travel)
   const hours=Number(t.duration||r?.hours)||null,returnHours=Number(t.returnHours||r?.hours)||null
   const unit=60000,slot=(h)=>h==null?null:Math.ceil(h*60)+(road?rest(h):0)
   const travel=slot(hours),ride=slot(returnHours)
   const arrival=fixed(t.arrival),onward=fixed(t.boarding)
   const before=arrival?travel?arrival-travel*unit:null:stamp(start,'07:30')
   const at=arrival??(travel?before+unit*travel:null)
   const ready=at?at+unit*(pace==='Relaxed'?120:90):null
   const depart=onward??stamp(end,'08:30'),home=ride?depart+ride*unit:null
   const excursion=engine.timing(t,first,last,out,back)
   const issues=frame.issues
   if(arrival&&arrival<stamp(start,'00:00')||before&&before<stamp(start,'00:00'))issues.push('The outbound journey starts before your dates. Add an arrival day or change the connection.')
   if(at&&ready>stamp(first,('0'+out).slice(-2)+':00')-8*60*unit)issues.push('Arrival leaves too little time for check-in and an overnight rest. Move the first outing back a day.')
   if(onward)issues.push(...excursion.issues.filter(x=>!x.startsWith('Arrival')))
   if(onward&&onward>stamp(end,'23:59')||home&&home>stamp(end,'23:59'))issues.push('You reach home after the last day. Allow an extra travel day or move the return earlier.')
   if(road&&((hours||0)>10||(returnHours||0)>10))issues.push('A drive exceeds ten hours. Add an overnight stop on each long leg or choose another mode. Split stays need separate quotes.')
   if(road&&before&&(before<stamp(start,'06:00')||at>stamp(start,'21:00')))issues.push('This would need a very early start or a late arrival. Change the arrival time or split the drive.')
   if(road&&home&&home>stamp(end,'21:00'))issues.push('The drive ends after 21:00. Review the departure or split the journey.')
   const transfer=!t.via.trim()&&['Flight','Train'].includes(t.travel)
   const sameEvening=!!onward&&onward<stamp(end,'00:00')
   if(sameEvening&&onward>=stamp(last,'00:00')&&pace==='Relaxed')issues.push('Your fixed connection cuts out the final overnight rest. Choose the following morning for a relaxed return.')
   return {...frame,r,hours,returnHours,at,before,ready,depart,home,transfer,sameEvening,
    missing:!hours||!returnHours||transfer||!!(onward&&excursion.missing),
    spare:excursion.spare,reach:excursion.reach,breakOut:road?rest(hours):0,breakBack:road?rest(returnHours):0}
 }
 // Sample coverage is deliberately narrower than catalogue coverage.
 const profiles=[
 ['shimla','kufri','Snow & cedar trails','classic','Check the Dhalli return before leaving Shimla. Snow is never assured.',0],
 ['manali','solang-valley','Peaks of the upper Beas','classic','Verify the Palchan road and any activity operator before paying.',1],
 ['jibhi','ghusaini','A village by the Tirthan','quiet','Check the valley transfer with your host. Leave high passes off this trip.',2],
 ['dharamshala','mcleod-ganj','Tibetan art & forest churches','classic','Check visiting hours and steep approaches in advance.',3],
 ['dalhousie','khajjiar','The meadow beyond Dalhousie','classic','Ask about the Lakkar Mandi return before you go.',4],
 ['palampur','palampur-tea-gardens','Tea country & Andretta','quiet','Stay on public paths and confirm garden or studio access.',5],
 ['chamba','bhuri-singh-museum','Miniatures & old Chamba','town','Verify museum hours and temple etiquette.',6],
 ['kasauli','barog','Pines along the railway','quiet','Check train timings separately and stay off the tracks.',7],
 ['shimla','mall-road-shimla','Woollens & the Gaiety Theatre','town','Check pedestrian access on the Mall and plan a warm break.',0],
 ['shimla','the-ridge','Old Shimla on foot','town','Confirm pedestrian access, lifts and steps near the Ridge.',0],
 ['dharamshala','norbulingka-institute','Craft & colour in Kangra','town','Confirm studio hours and permission for photos.',3],
 ['jibhi','tirthan-valley','A slow weekend in Banjar','quiet','Confirm winter access with your host before choosing a riverside walk.',2],
 ['manali','hidimba-devi-temple','Carved timber & village lanes','town','Ask about the steps and forest path before visiting.',1],
 ['palampur','andretta','The potters of Andretta','quiet','Ask before visiting working studios or photographing potters.',5],
 ['mandi','rewalsar-lake','Around Rewalsar Lake','quiet','Confirm the trip back to Mandi before setting out.',-1],
 ['kasol','manikaran','Parvati Valley shrines','town','Check winter transport along the Parvati before setting out.',-1],
 ['shimla','narkanda','An orchard town in winter','quiet','Check the road to Narkanda locally. Hatu Peak is not included.',-1]
 ]
 const atlas={shimla:0,manali:1,jibhi:2,dharamshala:3,dalhousie:4,palampur:5,chamba:6,kasauli:7}
 const tags={Snow:['snow'],Nature:['nature','wildlife'],Heritage:['heritage','art'],Spirituality:['spiritual'],Adventure:['adventure','hiking'],Photography:['views','art'],Shopping:['shopping'],Peace:['nature','views']}
 const matches=(p,t)=>tags[t]?.some(x=>p.tags.includes(x))
 const intimate=['jibhi','ghusaini','tirthan-valley','shoja','andretta','palampur-tea-gardens','barog','naggar']
 function recommend(d,state){
  const seen=new Set(),t=d.travelPlan
  return profiles.map(([base,stop,title,crowd,winter,art])=>{
    const from=by.get(base),p=by.get(stop)
    if(!from)return
    const away=leading(t,from.name),days=d.days-2*away
    if(!p||p.manualOnly||from.manualOnly||d.exclude.includes(stop)||d.exclude.includes(base)||days<1)return
    const route=corridor(base,stop),day=move(d.start,away)
    const fit=d.tags.filter(x=>matches(p,x)||x==='Peace'&&crowd==='quiet')
    if(d.tags.length&&!fit.length)return
    const ref=engine.lookup(t.origin,from.name,t.travel),check=route>=0&&supported(day)&&d.group<=6&&['Car','Shared'].includes(d.mode)?
       K.check(state,'A',{route,start:d.out,back:d.back,people:d.group,money:Number.MAX_SAFE_INTEGER,shared:d.mode==='Shared'},Number(day.slice(-2))):null
    // Apply the same known nights and occupancy as the itinerary, even off the pilot route.
    const region=pilot.findIndex(([key])=>key===base),car=!!check&&d.mode==='Car'
    let nights=0,stay=0
    for(let j=0;region>=0&&j<days;j++){
      const night=move(day,j)
      if(!supported(night))continue
      nights++
      stay+=K.routes[region].room[Number(night.slice(-2))-25]*Math.ceil(d.group/4)
    }
    const quote=nights?stay+(car?check.cost-check.stay:0):null
    if(quote>d.budget||check?.issue||ref?.hours>10&&['Car','Taxi'].includes(t.travel))return
    const low=d.budget/Math.max(1,d.days*d.group)<1250
    const score=fit.length*16+(fit.includes('Snow')?9:0)+(crowd==='quiet'&&d.tags.includes('Peace')?17:0)+
     (d.crowd==='Quiet'?(crowd==='quiet'?34:-20):d.crowd==='Lively'?(crowd==='classic'?23:-8):0)+
     (d.pace==='Relaxed'&&crowd!=='classic'?6:0)+(d.pace==='Adventurous'&&p.tags.includes('adventure')?12:0)+
     (d.party==='Couple'&&intimate.includes(stop)?8:0)+(d.party==='Friends'&&p.tags.includes('views')?4:0)+
     (d.party==='Family'&&route>=0?6:0)+(d.flags.length?(crowd==='town'?16:-8):0)+
     (t.travel==='Train'&&base==='kasauli'?12:t.travel==='Bus'&&crowd==='town'?8:0)+
     (low&&crowd==='town'?10:0)+(away?(ref?.hours?9:0)-Math.min(14,(ref?.km||0)/45):16)+(check?6:0)
    return {score,base,stop,title,crowd,winter,art,fit,ref,quote,nights,car,day,days,route,away}
  }).filter(Boolean).sort((a,b)=>b.score-a.score).filter(x=>!seen.has(x.base)&&seen.add(x.base)).slice(0,3)
 }
 return {move,same,local,leading,profile:profiles,atlas,stamp,schedule,corridor,supported,recommend,intimate}
}
