// Pure arithmetic shared between the web view and the Node tests.
// The input clock always means Indian local time, independent of the browser zone.
export function passage(){
  const locations = {
    'Delhi':['New Delhi|NCR','Dwarka'],
    'Chandigarh':['Chandigarh|Chandigarh Tricity'],
    'Maharashtra':['Mumbai|Bombay','Pune|Poona','Nagpur','Nashik','Thane','Navi Mumbai','Aurangabad|Chhatrapati Sambhajinagar','Kolhapur'],
    'Karnataka':['Bengaluru|Bangalore','Mysuru|Mysore','Mangaluru|Mangalore','Hubballi|Hubli','Belagavi|Belgaum'],
    'West Bengal':['Kolkata|Calcutta','Siliguri','Howrah','Durgapur','Darjeeling'],
    'Tamil Nadu':['Chennai|Madras','Coimbatore','Madurai','Salem','Tiruchirappalli|Trichy'],
    'Telangana':['Hyderabad','Warangal','Secunderabad'],
    'Gujarat':['Ahmedabad|Amdavad','Surat','Vadodara|Baroda','Rajkot','Gandhinagar'],
    'Punjab':['Amritsar','Ludhiana','Jalandhar','Pathankot','Mohali|SAS Nagar','Patiala','Bathinda','Zirakpur'],
    'Haryana':['Gurugram|Gurgaon','Faridabad','Panchkula','Ambala','Kalka','Karnal','Panipat','Hisar','Sonipat'],
    'Himachal Pradesh':['Shimla|Simla','Manali','Dharamshala|Dharamsala','Mandi','Solan','Kullu','Chamba','Kangra','Una','Hamirpur','Bilaspur','Nahan','Palampur','Rampur Bushahr'],
    'Rajasthan':['Jaipur','Udaipur','Jodhpur','Kota','Ajmer','Bikaner'],
    'Uttar Pradesh':['Lucknow','Noida','Ghaziabad','Kanpur','Agra','Meerut','Varanasi|Banaras','Prayagraj|Allahabad','Gorakhpur','Mathura','Bareilly'],
    'Andhra Pradesh':['Visakhapatnam|Vizag','Vijayawada','Tirupati','Amaravati','Guntur'],
    'Arunachal Pradesh':['Itanagar','Tawang'],
    'Assam':['Guwahati|Gauhati','Dispur','Silchar','Dibrugarh'],
    'Bihar':['Patna','Gaya','Muzaffarpur','Bhagalpur'],
    'Chhattisgarh':['Raipur','Bhilai','Bilaspur'],
    'Goa':['Panaji|Panjim|Goa','Margao'],
    'Jharkhand':['Ranchi','Jamshedpur','Dhanbad'],
    'Kerala':['Kochi|Cochin|Ernakulam','Thiruvananthapuram|Trivandrum','Kozhikode|Calicut','Thrissur','Kannur'],
    'Madhya Pradesh':['Bhopal','Indore','Gwalior','Jabalpur','Ujjain'],
    'Manipur':['Imphal'],'Meghalaya':['Shillong'],'Mizoram':['Aizawl'],'Nagaland':['Kohima','Dimapur'],
    'Odisha':['Bhubaneswar','Cuttack','Puri','Rourkela'],'Sikkim':['Gangtok'],'Tripura':['Agartala'],
    'Uttarakhand':['Dehradun','Haridwar','Rishikesh','Haldwani','Nainital','Roorkee'],
    'Andaman and Nicobar Islands':['Sri Vijaya Puram|Port Blair'],
    'Dadra and Nagar Haveli and Daman and Diu':['Daman','Diu','Silvassa'],
    'Jammu and Kashmir':['Jammu','Srinagar','Katra'],'Ladakh':['Leh','Kargil'],
    'Lakshadweep':['Kavaratti','Agatti'],'Puducherry':['Puducherry|Pondicherry']
  }
  const cities=Object.entries(locations).flatMap(([state,list])=>list.map(item=>{
    const [name,...aliases]=item.split('|')
    return {name,state,aliases}
  }))
  const defaults=()=>({origin:'',target:'',travel:'Car',via:'',fares:{},roadKm:'',mileage:'',fuel:'',tolls:'',roadCost:'',duration:'',returnHours:'',boarding:'',lastRide:'',buffer:'',arrival:''})
  const moneyKeys=['roadCost','tolls','roadKm','mileage','fuel','duration','returnHours','lastRide','buffer','boarding','arrival']
  const filled=v=>v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(+v)&&+v>=0
  function costs(t,count){
    const drive=t.travel==='Car',items=[]
    const add=(label,value,detail)=>items.push({label,value,detail})
    if(drive){
      if(filled(t.roadCost))add('Round-trip driving cost',+t.roadCost,'Your group total')
      else{
        const ready=+t.roadKm>0&&+t.fuel>0&&+t.mileage>0
        add('Fuel · both ways',ready?Math.ceil(t.roadKm*t.fuel/t.mileage):null,ready?t.roadKm+' km total':'Enter total km, fuel rate and mileage')
        add('Tolls & parking',filled(t.tolls)?+t.tolls:null,'Both directions')
      }
    }else{
      const multiplier=t.travel==='Taxi'?1:count
      for(const k of ['out','back']){
        const f=t.fares[k]
        add(k==='out'?'Outward fare':'Return fare',filled(f)?+f*multiplier:null,multiplier===1?'Your quote':multiplier+' tickets')
      }
      if(t.via.trim())add('Gateway transfers',filled(t.fares.transfer)?+t.fares.transfer:null,'Group · both ways')
    }
    return {items,total:items.reduce((s,x)=>s+(x.value??0),0),partial:items.some(x=>x.value===null),known:items.some(x=>x.value!==null)}
  }
  const clock=(day,h)=>Date.parse(day+'T'+String(h).padStart(2,'0')+':00:00+05:30')
  const local=v=>v?Date.parse(v+':00+05:30'):NaN
  const pretty=ms=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(ms)
  function timing(t,first,last,out,back){
    const start=clock(first,out),leave=clock(last,back),fixed=local(t.boarding),arrival=local(t.arrival)
    const reach=filled(t.lastRide)?leave+60000*t.lastRide:null
    const before=filled(t.duration)?(Number.isFinite(arrival)?arrival:start)-t.duration*3600000:null
    const end=Number.isFinite(fixed)?fixed:reach
    const home=filled(t.returnHours)&&end!=null?end+3600000*t.returnHours:null
    const issues=[]
    if(arrival>start)issues.push('Arrival at the base is '+Math.ceil((arrival-start)/60000)+' min after your first outing. Start later or move the first day.')
    if(Number.isFinite(fixed)&&fixed<=leave)issues.push('Your onward departure is at or before the time you leave the last stop. Change the return window or departure.')
    let spare=null
    if(Number.isFinite(fixed)&&reach!==null&&filled(t.buffer)){
      spare=Math.floor((fixed-reach)/60000)-Number(t.buffer)
      if(spare<0&&fixed>leave)issues.push('You are '+(-spare)+' min short. Leave the last stop by '+pretty(fixed-(+t.lastRide+Number(t.buffer))*60000)+' or book a later departure.')
    }
    return {start,leave,reach,before,home,spare,issues,missing:Number.isFinite(fixed)&&spare===null}
  }
  function gateways(district,mode){
    const west=['Kangra','Chamba'].includes(district),north=['Kullu','Lahaul and Spiti'].includes(district)
    if(mode==='Car'||mode==='Taxi')return []
    if(mode==='Flight')return west?['Kangra Airport, Gaggal','Chandigarh Airport']:north?['Kullu Manali Airport, Bhuntar','Chandigarh Airport']:['Chandigarh Airport','Shimla Airport']
    if(mode==='Train')return west?['Pathankot','Chandigarh']:['Shimla','Solan','Kinnaur'].includes(district)?['Kalka','Chandigarh']:['Chandigarh','Kalka']
    return west?['Pathankot','Chandigarh']:['Chandigarh','Delhi']
  }
  return {cities,defaults,costs,pretty,timing,gateways,filled,moneyKeys}
}
