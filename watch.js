// Session-only subscriptions. No permission request until a user chooses a route.
const watched=new Map(),watchErrors=new Map()
function watchControl(i){
 const active=watched.has(i)
 return '<div class="watch"><button type="button" data-watch="'+i+'" aria-pressed="'+active+'">'+(active?'Stop alerts':'Alert me for 2 hours')+'</button><small>'+(watchErrors.get(i)||(active?'Watching '+K.routes[i].stops[2]+' while this tab runs.':'Browser alerts for new weather warnings and community reports. Keep this tab open. Background checks may be delayed.'))+'</small></div>'
}
function paintWatch(i){
 for(const b of main.querySelectorAll('[data-watch="'+i+'"]'))b.parentElement.outerHTML=watchControl(i)
}
function dispatchAlert(i){
 const watch=watched.get(i)
 if(!watch)return
 if(Date.now()>=watch.until||Notification.permission!=='granted'){
   watched.delete(i);paintWatch(i);return
 }
 const w=weatherCache[i],f=feeds[i],now=Date.now(),lines=[]
 if(w&&!w.error&&Math.abs(now-w.time*1000)<3600000){
   const snow=w.snowfall>0,low=w.visibility<1000
   if(snow&&!watch.snow)lines.push('Snowfall in weather model')
   if(low&&!watch.low)lines.push('Visibility below 1 km in model')
   watch.snow=snow;watch.low=low
 }
 if(f&&!f.error&&now-f.checked<90000){
   const latest=f.items.find(x=>x.time>watch.last&&f.now+now-f.checked-x.time<3600000)
   if(latest){watch.last=latest.time;lines.push('Unverified · '+observation[latest.kind]+' near '+segment(i,latest.leg))}
 }
 if(!lines.length)return
 try{
   const n=new Notification('PAHAAR · Review your return from '+K.routes[i].stops[2],{body:lines.join(' · ')+'. Confirm access locally.',tag:'pahaar-'+i})
   n.onclick=()=>{window.focus();if(activeRoute()===i){screen='live';render()}n.close()}
 }catch{watched.delete(i);watchErrors.set(i,'Notifications unavailable. Check Live updates.');paintWatch(i)}
}
root.addEventListener('click',async e=>{
 const b=e.target.closest('[data-watch]')
 if(!b)return
 const i=Number(b.dataset.watch)
 watchErrors.delete(i)
 if(watched.has(i)){watched.delete(i);paintWatch(i);return}
 b.disabled=true
 try{
   if(!window.Notification||await Notification.requestPermission()!=='granted')throw Error()
   watched.set(i,{until:Date.now()+7200000,last:0})
   dispatchAlert(i);weather(i,false);reports(i)
 }catch{watchErrors.set(i,'Browser alerts unavailable. In-page warnings still work.')}
 paintWatch(i)
})
setInterval(()=>{
 for(const i of watched.keys()){
   dispatchAlert(i)
   if(!watched.has(i))continue
   weather(i,false)
   if(!feeds[i]?.checked||Date.now()-feeds[i].checked>=29000)reports(i)
 }
},30000)

function impactReplay(n){
 const z=K.replay(n),waiting=K.replay(0).miss
 function lane(label,local,cars){
   return '<div class="impactLane">'+row('<span>'+label+'</span>','<b>'+local+' local · '+cars+' visitor</b>')+
     '<div class="units" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(i<local?'local':i<local+cars?'':'free')+'"></i>').join('')+'</div></div>'
 }
 const arrivals=12,residents=3,capacity=10
 const firstCars=Math.min(arrivals,capacity),firstLocals=Math.min(residents,capacity-firstCars)
 return '<section class="experiment rule">'+tag('Modelled comparison · one return window')+
 '<h3>Who gets home today?</h3><p>12 visitor cars arrive before 3 local cars. Only 10 can pass per day. The next day also needs 3 local places.</p>'+
 lane('25 Dec · first come',firstLocals,firstCars)+
 '<small>'+(residents-firstLocals)+' residents and '+(arrivals-firstCars)+' visitors miss this window.</small>'+
 lane('25 Dec · protected',residents,z.load[0]-residents)+
 '<small>All 3 local journeys fit. '+waiting+' visitor cars need another day.</small>'+
 '<label>Visitor cars accepting another day · '+n+' of '+waiting+'<input type="range" min="0" max="'+waiting+'" data-move="1" value="'+n+'"></label>'+
 lane('26 Dec · protected',residents,z.load[1]-residents)+
 '<p role="status">'+(waiting-z.miss)+' visitor trips moved · '+z.miss+' still unresolved</p><small>Illustrative demand only. This comparison runs separately from your saved trip.</small></section>'
}
