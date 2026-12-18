import assert from 'node:assert/strict'
import {passage} from './passage.mjs'
const {lookup,defaults,timing,costs,cities}=passage()
const draft={...defaults(),origin:'Bengaluru',travel:'Train',via:'Kalka',fares:{out:600,back:720,transfer:1000}}
assert.equal(new Set(cities.map(c=>c.state)).size,36)
assert.equal(costs(draft,4).total,6280)
assert.equal(costs({...draft,travel:'Flight',via:''},4).partial,true)
assert.equal(costs({...draft,travel:'Taxi',via:''},4).total,1320)
assert.equal(costs({...draft,fares:{out:0}},4).partial,true)
const car={...defaults(),roadKm:740,mileage:10,fuel:100,tolls:0}
assert.equal(costs(car,4).total,7400)
assert.equal(costs({...car,roadCost:500},4).total,500)
assert.equal(costs({...car,mileage:0},4).partial,true)
assert.equal(lookup('New Delhi, Delhi','Shimla','Car').hours,8)
assert.equal(lookup('Kalka','Shimla','Bus').hours,3.25)
assert.equal(lookup('Chandigarh','Manali','Car').km,300)
assert.equal(lookup('Kochi','Manali','Flight'),undefined)
assert.equal(lookup('Not listed','Shimla','Car'),undefined)
const day='2026-12-25'
const route={...draft,duration:16,returnHours:16,lastRide:90,buffer:30,boarding:day+'T17:30'}
const run=(t,back=16)=>timing(t,day,day,9,back)
assert.equal(run(route).spare,-30)
assert.equal(run(route).issues.length,1)
assert.equal(run(route,14).spare,90)
assert.equal(run(route,14).issues.length,0)
assert.equal(run(route).before, Date.parse('2026-12-24T17:00:00+05:30'))
assert.equal(run(route).home, Date.parse('2026-12-26T09:30:00+05:30'))
assert.equal(run({...route,buffer:''}).missing,true)
assert.equal(run({...draft,arrival:day+'T11:00'}).issues.length,1)
assert.equal(run({...draft,boarding:day+'T14:00'}).issues.length,1)
console.log('Passage checks passed')
