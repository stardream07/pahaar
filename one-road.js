// A schematic, never a GPS trace. Both directions meet all three station bars.
function route(block,unknown,stops){
 const [start,via,end]=stops
 const colour=unknown?'#FFD073':'#F6F4ED'
 const up='M55 125 C140 125 141 54 265 54 S399 105 497 63'
 const back='M497 88 C399 130 389 79 265 79 S140 150 55 150'
 const stations=[[55,125,start],[265,54,via],[497,63,end]]
 const line=(d,c,cls='',dash='')=>'<path d="'+d+'" stroke="'+c+'" class="'+cls+'" '+(dash?'stroke-dasharray="'+dash+'"':'pathLength="1"')+'/>'
 const direction=block?'Return closed between '+end+' and '+via:unknown?'Return needs confirmation':'Out and back'
 return '<svg class="route" viewBox="0 0 552 194" role="img" aria-label="Route schematic. '+stops.join(' to ')+'. '+direction+'">'+
 '<g fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">'+
 line(up,'#8AD9FA','trace')+line(back,'#65818c','','2 9')+
 (block?line('M497 88 C460 104 436 106 406 103','#FF9188','trace ret')+
 '<g transform="translate(392 102)"><circle r="15" fill="#FF9188" stroke="#0B202B" stroke-width="3"/><path d="M-7 0h14" stroke="#0B202B"/></g>':
 line(back,colour,unknown?'':'trace ret',unknown?'10 8':''))+
 '<path d="M153 83l13 2-6 12" stroke="#8AD9FA"/>'+
 (block?'':'<path d="M167 98l-6 13 14 2" stroke="'+colour+'"/>')+
 stations.map(([x,y],i)=>'<g transform="translate('+x+' '+y+')"><rect x="-8" y="-8" width="16" height="41" rx="8" fill="#0b202b" stroke="#f6f4ed" stroke-width="2"/><circle r="4" fill="#8ad9fa"/><circle r="4" cy="25" fill="'+(block&&i===2?'#ff9188':block?'#69828e':colour)+'"/></g>').join('')+
 '</g><g font-size="21" font-weight="600" fill="#F6F4ED">'+
 stations.map(([x,y,label],i)=>'<text text-anchor="'+['start','middle','end'][i]+'" x="'+[22,x,531][i]+'" y="'+(i?y-22:186)+'">'+label+'</text>').join('')+
 (block?'<text x="390" y="151" fill="#ff9188" text-anchor="middle">Return closed</text>':unknown?'<text x="382" y="151" text-anchor="middle" fill="#ffd073">Unconfirmed</text>':'')+'</g></svg>'
}

function vehicleLine(local,visitors,highlight=false){
 const slot=(i)=>{
   const kind=i<local?'resident':i<local+visitors?'visitor':highlight&&i===9?'last':'empty'
   return '<svg viewBox="0 0 44 27" class="'+kind+'" focusable="false">'+
    (kind==='empty'?'<rect x="3" y="5" width="38" height="18" rx="3" fill="none" stroke="currentColor" stroke-dasharray="3 3"/>':
     '<path fill="currentColor" d="M2 20V10Q2 7 6 7l5-5h17l7 8 6 2 1 8H2Z"/>'+
     '<path fill="var(--road)" d="M12 5h6v5H7Zm9 0h6l4 5H21Z"/>'+
     [10,33].map(x=>'<circle cx="'+x+'" cy="20" r="4.5" stroke="var(--road)" fill="currentColor"/>').join('')+
     (kind==='resident'?'<path d="M9 12l-3 4m9-4-4 5m10-5-5 6m11-6-5 6m10-6-5 6" stroke="var(--road)" stroke-width="1.5"/>':'')+
     (kind==='last'?'<path d="M17 14l4 4 8-8" stroke="var(--road)" stroke-width="2" fill="none"/>':''))+'</svg>'
 }
 return '<div class="cars" aria-hidden="true">'+Array.from({length:10},(_,i)=>slot(i)).join('')+'</div>'
}

function impactReplay(n){
 const z=K.replay(n),waiting=K.replay(0).miss
 const residents=3,arrivals=12,capacity=10
 const firstCars=Math.min(arrivals,capacity),firstLocals=Math.min(residents,capacity-firstCars)
 function lane(label,local,cars,note){
   return '<div class="impactLane">'+row('<b>'+label+'</b>','<span>'+local+' local · '+cars+' visitor</span>')+vehicleLine(local,cars)+'<small>'+note+'</small></div>'
 }
 return '<section class="experiment" aria-label="Resident capacity example">'+tag('What if? &nbsp; / &nbsp; 10 cars per window')+
 '<h3>Who gets home today?</h3><p>On Christmas Day, 12 visitor cars reach the road before 3 local cars.</p>'+
 lane('25 Dec · First come',firstLocals,firstCars,(residents-firstLocals)+' local cars and '+(arrivals-firstCars)+' visitors have to wait.')+
 lane('25 Dec · With a reserve',residents,z.load[0]-residents,'All 3 local cars fit. '+waiting+' visitors need another day.')+
 '<label for="moveCars">Visitors choosing 26 December <output for="moveCars">'+n+' of '+waiting+'</output></label>'+
 '<input id="moveCars" type="range" min="0" max="'+waiting+'" data-move="1" value="'+n+'">'+
 '<div class="tomorrow">'+lane('26 Dec · With a reserve',residents,z.load[1]-residents,'Hatched cars are local. Outlines are places left.')+
 '<p role="status">'+(waiting-z.miss)+' visitor trips moved · '+z.miss+' still unresolved</p></div>'+
 '<small>Separate simulation. Your saved trip stays unchanged.</small></section>'
}
function residentPage(){
 main.innerHTML=disc+'<div class="bar">'+btn('home','PAHAAR','word')+'<button data-j="resume">My draft</button>'+btn('lab','Trip simulation →')+'</div>'+
 '<div class="localStudy"><section><div>'+tag('Himachal Pradesh &nbsp; / &nbsp; 25 December')+'<h2>The road home<br><em>belongs to both.</em></h2>'+
 '<p>What changes when we hold three places for people who live here? Move the slider to see the effect of five families changing their plans.</p></div></section>'+
 impactReplay(n)+'</div>'
}
function roadTicket(q,r,closed,old,stops){
 const leg=(direction,time,text)=>'<div><small>'+direction+'</small><b>'+String(time).padStart(2,'0')+':00</b><span>'+text+'</span></div>'
 const available=(cars,seats)=>old?'Unconfirmed':q.shared?(r.out<0||r.back<0?'Over capacity':seats+' seats'):Math.max(0,cars)+' car '+(cars===1?'slot':'slots')
 return '<div class="roadTicket">'+route(closed,old,stops)+
 '<div class="windows">'+leg('Out · '+stops[0],q.start,available(r.out,r.sharedOut))+leg('Back · '+stops[2],q.back,closed?'Road closed':available(r.back,r.sharedBack))+'</div></div>'
}
