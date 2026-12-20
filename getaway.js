// Keep exploration separate from the trip until the traveller picks a route.
function getaway({d,cat,travel,v,book,esc,name,button,options,pretty,interests,show,limit,generate,save}){
 const guide=fieldGuide()
 let request
 const key='pahaar-getaway-1'
 const region=(n)=>n<0?'<div class="print generic" aria-hidden="true"></div>':'<div class="print" aria-hidden="true" style="--x:'+n%2+';--y:'+Math.floor(n/2)+'"></div>'
 function begin(origin){
   try{request=JSON.parse(localStorage.getItem(key))}catch{}
   if(!request||!request.travelPlan){
    request={...structuredClone(d),start:v.move(d.start,travel.isLocal()?0:-1),days:d.days+(travel.isLocal()?0:2)}
    if(!request.travelPlan.origin){request.days=Math.max(3,request.days);request.start=v.move(d.start,-1)}
   }
   if(origin)request.travelPlan.origin=origin
   request.exclude=[...d.exclude]
   return show('find')
 }
 function form(){
   if(!request){begin();return ''}
   const t=request.travelPlan
   const field=(k,label,type,attrs='')=>'<label>'+label+'<input name="'+k+'" type="'+type+'" required value="'+esc(request[k])+'" '+attrs+'></label>'
   const drop=(k,label,items)=>'<label>'+label+'<select name="'+k+'">'+options(items,k==='travel'?t.travel:request[k])+'</select></label>'
   const list=(k,choices)=>'<div class="checks">'+choices.map(c=>'<label><input type="checkbox" name="'+k+'" value="'+c+'" '+(request[k].includes(c)?'checked':'')+'>'+c+'</label>').join('')+'</div>'
   return '<div class="spread quest"><form id="wish" class="paper">'+tag('01 / Find my perfect getaway')+
   '<h2>What pulls you<br>to the hills?</h2><div class="twins"><label>Leaving from<input name="origin" maxlength="85" required placeholder="Any Indian town" list="towns" value="'+esc(t.origin)+'"></label>'+
   '<datalist id="towns">'+travel.engine.cities.map(c=>'<option value="'+esc(c.name)+'"></option>').join('')+'</datalist>'+
   field('start','Departure','date','min="2020-01-01" max="2099-12-31"')+field('days','Days including travel','number','min="1" max="30"')+field('budget','Total budget · ₹','number','min="0" max="99999999"')+
   drop('party','Travelling as',['Solo','Couple','Family','Friends'])+field('group','People','number','min="1" max="99"')+
   drop('travel','To Himachal',['Car','Bus','Train','Flight','Taxi'])+drop('mode','Local travel',['Car',['Shared','Shared shuttle'],'Taxi','Bus','Mixed'])+
   drop('pace','Pace',['Relaxed','Balanced','Adventurous'])+drop('crowd','Atmosphere',[['Any','No preference'],['Quiet','Quiet villages'],['Lively','Lively towns']])+'</div>'+
   '<h3>Things you love</h3>'+list('tags',Object.keys(interests))+
   '<h3>Comfort &amp; access</h3>'+list('flags',['Children','Older travellers','Limited mobility'])+
   '<small>We reduce busy days. Confirm gradients, step-free entry and assistance locally.</small><p id="wishError" role="alert"></p>'+
   '<button class="primary" type="submit">Find my matches →</button></form>'+
   '<aside class="questSide">'+region(2)+'<div>'+tag('Himachal Pradesh')+'<h2>Somewhere<br>to slow down.</h2><p>Start with the days you have. We’ll leave time to reach the hills and come home.</p><small>Changing these answers leaves your existing trip untouched.</small></div></aside></div>'
 }
 function read(form){
   const f=new FormData(form)
   for(const k of ['start','days','group','budget','party','pace','mode','crowd'])request[k]=['days','group','budget'].includes(k)?Number(f.get(k)):f.get(k)
   for(const k of ['flags','tags'])request[k]=f.getAll(k)
   request.travelPlan={...travel.engine.defaults(),origin:f.get('origin').trim(),travel:f.get('travel')}
   request.exclude=[...d.exclude]
   try{localStorage.setItem(key,JSON.stringify(request))}catch{}
 }
 root.addEventListener('change',e=>{if(e.target.form?.id==='wish'&&e.target.form.checkValidity())read(e.target.form)},true)
 root.addEventListener('submit',e=>{
  if(e.target.id!=='wish')return
  e.preventDefault()
  const f=e.target
  read(f)
  const expect={Couple:2,Solo:1}[request.party]
  const error=!request.travelPlan.origin?'Enter a departure city.':expect&&request.group!==expect?'Choose '+expect+' traveller'+(expect>1?'s':'')+' or change the group type.':!v.recommend(request,state).length?(request.days<3?'Allow three days for arrival, sightseeing and the return. Try increasing the duration.':'No route fits these preferences. Try a different travel mode or restore excluded stops.'):''
  if(error){f.querySelector('#wishError').textContent=error;return}
  show('matches')
 })
 let results=[]
 function matchesPage(){
   results=v.recommend(request,state)
   const q=request,t=q.travelPlan
   return '<section class="paper matches">'+tag('02 / Your shortlist')+'<div class="headline"><h2>From '+esc(t.origin.split(',')[0])+' to the hills.</h2>'+button('find','Change answers')+'</div>'+
    '<p>'+pretty(q.start)+' · '+q.days+' days · '+q.group+' travelling · '+rs(q.budget)+' for everyone</p>'+
    results.map((r,i)=>{
     const why=r.fit.length?r.fit.join(' & ').toLowerCase():r.crowd==='quiet'?'time away from busy centres':r.crowd==='town'?'local history and culture':'a first winter trip'
     const fit=q.crowd==='Quiet'&&r.crowd==='quiet'?'A slower setting matches your preference for quiet. ':q.pace==='Relaxed'?'One main stop gives you time to rest. ':r.ref?.hours?'Your journey fits around a full day out. ':''
     const dayOf=pretty(r.day)
     return '<section class="pick">'+region(r.art)+'<div>'+tag('0'+(i+1)+' / '+name(r.base)+' · '+(r.crowd==='quiet'?'Slower pace':r.crowd==='town'?'Local culture':'Winter favourite'))+
      '<h3>'+name(r.stop)+'</h3><strong>'+esc(r.title)+'</strong><p>For '+esc(why)+' · '+esc(guide.describe(book(r.stop),q.tags))+'</p>'+
      '<p class="tip">'+esc(fit+r.winter)+(q.flags.length?' Check steps and transport assistance directly.':'')+'</p>'+
      '<small>'+r.days+' sightseeing day'+(r.days>1?'s':'')+' from '+dayOf+(r.ref?' · ≈ '+r.ref.km+' km to '+name(r.base)+(r.ref.hours?' · '+r.ref.hours+' h each way':''):' · Check travel time')+'</small>'+
      '<p class="estimate">'+(r.quote!=null?'<b>'+rs(r.quote)+'</b> sample · '+(r.nights===1?'one night':r.nights+' nights')+(r.car?' + one local car trip':' only')+'<small>Partial estimate. Check meals, activities, transfers and any other nights.</small>':'<b>Needs quotes</b><small>Budget guide · '+rs(Math.floor(q.budget/q.days/q.group))+' per person per day including travel. This is your spending limit.</small>')+'</p>'+
      button('choose:'+i,'Plan '+name(r.stop)+' →',i?'underline':'primary')+'</div></section>'
    }).join('')+'<small>Illustrations show the region. Atmosphere is an editorial match. Crowds, snow, opening hours and access are unconfirmed.</small></section>'
 }
 function choose(i){
   const r=results[i]
   if(!r)return
   if(d.plan.length&&!confirm('Replace the working draft with '+book(r.stop).name+'? Your saved itinerary stays unchanged.'))return
   const {party,pace,group,mode,budget,crowd,tags,flags,travelPlan}=request
   Object.assign(d,{party,pace,group,mode,budget,crowd,tags,flags,out:request.out,back:request.back,start:r.day,days:r.days,base:r.base,stops:[r.stop],plan:[],locks:[],must:[],auto:[],money:{},retreat:[],preset:'',shortDays:undefined,stayFinal:true})
   Object.assign(d.travelPlan,travelPlan,{target:r.stop,quotes:{}})
   generate()
   travel.updateEntry();save();show('trip')
 }
 return {begin,form,matchesPage,choose,region}
}
