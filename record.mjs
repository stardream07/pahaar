// Record real interactions against the same Lambda handler and a disposable local table.
import {chromium} from 'playwright'
import {DynamoDBClient,CreateTableCommand,GetItemCommand} from '@aws-sdk/client-dynamodb'
import {mkdir,writeFile,rename,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
Object.assign(process.env,{AWS_REGION:'us-east-1',AWS_ACCESS_KEY_ID:'localtest',AWS_SECRET_ACCESS_KEY:'localtest',AWS_ENDPOINT_URL_DYNAMODB:'http://127.0.0.1:8000',TABLE:'Pahaar'+Date.now(),PORT:'3030'})
const db=new DynamoDBClient({})
await db.send(new CreateTableCommand({TableName:process.env.TABLE,KeySchema:[{AttributeName:'id',KeyType:'HASH'}],AttributeDefinitions:[{AttributeName:'id',AttributeType:'S'}],BillingMode:'PAY_PER_REQUEST'}))
process.argv.push('--local')
await import('./index.mjs')
await mkdir('stills',{recursive:true})
const browser=await chromium.launch()
const size={width:1920,height:1080}
const p=await browser.newPage({viewport:size,recordVideo:{dir:'raw',size},locale:'en-IN',timezoneId:'Asia/Kolkata'})
p.setDefaultTimeout(8000)
const clip=p.video()
const base='http://127.0.0.1:3030/'
const log=[],errors=[]
p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
p.on('response',res=>{
 if(!res.url().endsWith('/state'))return
 const {room,a}=res.request().postDataJSON()
 if(a?.kind)log.push({room,a,status:res.status()})
})
p.on('dialog',d=>d.accept())
await p.route('https://api.open-meteo.com/**',r=>r.fulfill({json:{current:{temperature_2m:-4,visibility:300,snowfall:0.6,time:Math.floor(Date.now()/1000)}}}))

const stage=await readFile('stage.html','utf8')
const lengths=JSON.parse(await readFile('spoken/timing.json','utf8'))
const captions=JSON.parse(await readFile('spoken/captions.json','utf8'))
const timeline=[]
await p.route(base+'record',r=>r.fulfill({contentType:'text/html',body:stage}))
const f=p.frameLocator('iframe'),loc=s=>f.locator(s).first(),x=k=>loc('[data-x="'+k+'"]'),j=k=>loc('[data-j="'+k+'"]')
const shot=async name=>p.screenshot({path:'stills/'+name+'.jpg',quality:88})
const read=async room=>JSON.parse((await db.send(new GetItemCommand({TableName:process.env.TABLE,Key:{id:{S:room}},ConsistentRead:true}))).Item.data.S)
const fade=async (selector,opacity)=>p.evaluate(([s,v])=>document.querySelector(s).style.opacity=v,[selector,opacity])
const zoom=(ratio=1,x=0,y=0)=>p.evaluate(([scale,x,y])=>{
 document.querySelector('iframe').style.transform='translate('+((1-scale)*x)+'px,'+((1-scale)*y)+'px) scale('+scale+')'
},[ratio,x,y])
const weatherFlag=enabled=>p.evaluate(v=>document.querySelector('#badge').style.display=v?'block':'none',enabled)
let t0
async function cue(key,chapter,action=async()=>{},breath=.82){
 const duration=lengths[key]
 assert(Number.isFinite(duration))
 const start=performance.now(),at=(start-t0)/1000+.23
 timeline.push({key,at,duration})
 console.log('Scene',key,at.toFixed(2),duration)
 await p.evaluate(({chapter,parts,pct})=>{
  document.querySelector('#chapter').textContent=chapter
  document.querySelector('#progress').style.width=pct+'%'
  for(const [sec,line] of parts)setTimeout(()=>{
   const w=document.querySelector('#words')
   w.style.fontSize='24px'
   w.textContent=line
   if(w.scrollHeight>40)w.style.fontSize='22px'
  },sec*1000+130)
 },{chapter,parts:captions[key],pct:100*timeline.length/Object.keys(lengths).length})
 await action(duration)
 const gap=(duration+breath)*1000-(performance.now()-start)
 if(gap>0)await wait(gap)
 await p.evaluate(()=>document.querySelector('#words').textContent='')
}
async function title(label,html,credit){
 await fade('.quote',0);await wait(295)
 await p.evaluate(([a,b,c])=>{
  document.querySelector('.note').textContent=a
  document.querySelector('.quote h1').innerHTML=b
  document.querySelector('.credit').textContent=c
  document.querySelector('.quote').style.opacity=1
 },[label,html,credit])
}
async function point(el){
 const b=await el.boundingBox()
 if(!b)throw Error('Missing focus point')
 await p.evaluate(({x,y,width,height})=>{
   const dot=document.querySelector('#pin')
   dot.style.transform='translate('+((x+width*.72)*.75)+'px,'+((y+height*.64)*.75)+'px)'
   dot.style.opacity='.94'
 },b)
 await wait(450)
}
async function click(el){
 await el.waitFor()
 await el.scrollIntoViewIfNeeded()
 await point(el)
 await el.click()
 await fade('#pin',0)
 await wait(520)
}
const center=async el=>{
 await el.evaluate(node=>node.scrollIntoView({block:'center',behavior:'smooth'}))
 await wait(870)
}
try{
 await p.goto(base+'record',{waitUntil:'domcontentloaded'})
 await loc('#origin').waitFor()
 await p.evaluate(async()=>{
   const a=document.querySelector('iframe').contentDocument.querySelector('#pa')
   document.body.style.setProperty('--land',a.style.getPropertyValue('--land'))
   document.body.style.setProperty('--mob',a.style.getPropertyValue('--mob'))
   await Promise.race([Promise.all([document.fonts.ready,a.ownerDocument.fonts.ready]),new Promise(r=>setTimeout(r,5000))])
 })
 await wait(700)
 t0=performance.now()
 await p.evaluate(()=>document.querySelector('#land').animate([
   {transform:'scale(1.18)',transformOrigin:'85% 16%'},{transform:'scale(1.04)',transformOrigin:'78% 28%'}
 ],{duration:9600,fill:'both',easing:'ease-in-out'}))
 await wait(520)
 await cue('snow','01   /   HOME',async()=>{await wait(1800);await shot('01-opening')},1.1)
 await cue('visitor','01   /   HOME',async()=>{
   await title('A family visiting','Where can we<br>see <em>the snow?</em>','Himachal Pradesh   /   Winter')
 })
 await cue('home','01   /   HOME',async()=>{
   await p.evaluate(()=>document.querySelector('#land').animate([
    {transform:'scale(1.04)',transformOrigin:'78% 28%'},{transform:'scale(1.54)',transformOrigin:'56% 100%'}
   ],{duration:2400,fill:'both',easing:'ease-in-out'}))
   await title('A resident returning','Will I get<br><em>home tonight?</em>','Himachal Pradesh   /   Winter')
   await wait(2200);await shot('02-bus')
 })
 await cue('why','01   /   HOME',async()=>{
   await title('Shimla   /   The holiday rush','One road.<br><em>Two journeys.</em>','Traffic queues     /     Rising room rates     /     Winter closures')
   await p.evaluate(()=>document.querySelector('#land').animate([
    {transform:'scale(1.54)',transformOrigin:'56% 100%'},{transform:'scale(1.2)',transformOrigin:'87% 60%'}
   ],{duration:7600,fill:'both',easing:'ease-in-out'}))
 })
 await cue('brand','02   /   PAHAAR',async()=>{
    await fade('#art',0)
    await wait(1800)
    await shot('03-welcome')
 })
 await cue('friends','02   /   FIND A GETAWAY',async()=>{
    await click(j('find'))
    await loc('#wish [name=origin]').fill('Chandigarh')
    await loc('#wish [name=budget]').fill('15000')
    await loc('#wish [name=party]').selectOption('Friends')
    await wait(850)
    await center(loc('#wish [value=Snow]'))
    await loc('#wish [value=Snow]').check()
    await wait(400)
    await loc('#wish [value=Photography]').check()
    await wait(600)
    await shot('03a-friends')
    await click(loc('#wish button[type=submit]'))
    assert.match(await loc('.pick h3').innerText(),/Kufri/)
    await shot('03b-shortlist')
 })
 await cue('matches','02   /   FIND A GETAWAY',async()=>{
    await wait(1300)
    await j('find').click()
    await loc('#wish [name=group]').fill('2')
    for(const [key,opt] of [['party','Couple'],['pace','Relaxed'],['crowd','Quiet']])await loc('#wish [name='+key+']').selectOption(opt)
    for(const tag of ['Snow','Photography'])await loc('#wish [value='+tag+']').uncheck()
    for(const tag of ['Nature','Peace'])await loc('#wish [value='+tag+']').check()
    await click(loc('#wish button[type=submit]'))
    assert.match(await loc('.pick').innerText(),/Tirthan/)
    await shot('03c-quiet')
    await wait(1350)
 })
 await cue('search','02   /   A FAMILY TRIP',async()=>{
    await j('home').click()
    for(const [sel,v] of [['#origin','Delhi'],['#dest','Kufri']]){
      const field=loc(sel)
      await field.fill('')
      await field.pressSequentially(v,{delay:110})
      await wait(340)
      await field.press('Tab')
    }
    await click(loc('.journeyGo'))
    await loc('.express').waitFor()
 })
 await cue('preferences','02   /   A FAMILY TRIP',async()=>{
    await loc('[data-f=pace]').selectOption('Relaxed')
    await wait(950)
    await shot('04-family')
    await click(loc('.express'))
    await f.getByText(/8 h to base/).first().waitFor()
    await weatherFlag(true)
    await center(loc('#arrive'))
    await shot('04b-arrive')
 })
 await cue('days','02   /   THREE DAYS',async()=>{
    await center(loc('article .timeline'))
    await wait(1700)
    await shot('04c-kufri')
    await center(loc('#return0'))
    await wait(800)
    await center(loc('#goingHome'))
    await shot('04d-home')
 })
 await cue('plan','02   /   TRIP COSTS',async()=>{
    await loc('.ledger').evaluate(e=>e.scrollIntoView({block:'start',behavior:'smooth'}))
    await wait(1600)
    await shot('05-costs')
    await wait(2600)
    await loc('.passHead').evaluate(e=>e.ownerDocument.defaultView.scrollTo({top:0,behavior:'smooth'}))
    await wait(900)
 })
 await cue('return','03   /   VAAPSI',async()=>{
    await click(j('remember'))
    await f.getByText(/Itinerary saved on this device/).waitFor()
    await wait(1100)
    await center(loc('#return0'))
    await shot('06-route')
 })
 await cue('weather','03   /   VAAPSI',async()=>{
    await click(j('updates:0'))
    await f.getByText(/0.3 km visibility/).first().waitFor()
    await wait(1050)
    await center(loc('#observations'))
    await shot('07-report')
    await wait(850)
    await click(x('plan'))
 })
 await cue('closure','03   /   CHANGED PLANS',async()=>{
    await click(x('lab'))
    await click(x('weather2'))
    await f.locator('h2').filter({hasText:/closed/}).first().waitFor()
    await wait(900)
    await click(j('resume'))
    await center(loc('.replan'))
    await shot('07a-closure')
 })
 await cue('replan','03   /   CHANGED PLANS',async()=>{
    await center(loc('.choices'))
    await wait(1900)
    await shot('07b-replan')
 })
 await cue('confirm','03   /   CHANGED PLANS',async()=>{
    await click(j('accept'))
    await f.getByText(/Both directions moved together/).first().waitFor()
    await wait(1300)
    await shot('07c-newday')
 })
 const raceStart=log.length
 await cue('race','04   /   LAST SLOT',async()=>{
    await click(j('simulation'))
    await center(j('race'))
    await click(j('race'))
    await j('close').waitFor()
    await weatherFlag(false)
    await wait(1500)
    await shot('08-race')
 })
 const saves=log.slice(raceStart).filter(x=>x.a.kind==='save')
 assert.deepEqual(saves.map(x=>x.status).sort(),[200,409])
 const {room}=saves[0]
 assert.equal(saves[1].room,room)
 const initial=await read(room)
 const winner=Object.keys(initial.plans)[0]
 assert.equal(Object.keys(initial.plans).length,1)
 assert.equal(initial.plans[winner].day,25)
 const both=initial.plans[winner]
 const rows=[...saves.sort((a,b)=>a.a.id.localeCompare(b.a.id)).map(s=>['Family '+s.a.id+'   /   25 December','HTTP '+s.status+(s.status===200?'   ·   Saved':'   ·   Conflict')]),['Saved round trips',String(Object.keys(initial.plans).length)+'   ·   revision '+initial.rev],['Family '+winner+'   /   stored journey',both.day+' Dec     ·     0'+both.start+':00 out    /    '+both.back+':00 back']]
 await cue('proof','05   /   AWS',async duration=>{
    await p.evaluate(rows=>{
     const list=document.querySelector('#rows')
     rows.forEach(([a,b],i)=>{
        const r=document.createElement('div'),v=document.createElement('strong')
        r.textContent=a;v.textContent=b;r.append(v);r.style.opacity=0;list.append(r)
        setTimeout(()=>r.style.opacity=1,[350,800,3400,5600][i])
     })
     document.querySelector('#proof').style.opacity=1
    },rows)
    await wait(7100)
    await shot('09-proof')
    await wait(Math.max(0,(duration-7.3)*1000))
    await fade('#proof',0)
 },1.15)
 await cue('compare','06   /   ONE NIGHT AND A CAR',async()=>{
    await click(j('close'))
    await j('switch').waitFor()
    assert.equal((await read(room)).plans[winner].day,25)
    const prices=await loc('.comparePair').innerText()
    assert.match(prices,/7,400/);assert.match(prices,/5,900/);assert.match(prices,/1,500/)
    await center(loc('.comparePair'))
    await zoom(1.42,1350,706)
    await wait(1750)
    await shot('11-prices')
    await zoom()
    await wait(650)
    await click(j('switch'))
    await f.getByText('26 December confirmed').waitFor()
    await shot('12-newday')
 })
 const final=await read(room)
 assert.equal(Object.keys(final.plans).length,1)
 assert.equal(final.plans[winner].day,26)
 assert.equal(final.rev,initial.rev+2)
 assert.deepEqual(errors,[])
 await cue('locals','07   /   RESIDENTS',async()=>{
    await click(x('residents'))
    await f.getByText(/5 still unresolved/).first().waitFor()
    await wait(1300)
    await shot('13-residents')
 })
 await cue('move','07   /   RESIDENTS',async()=>{
    await zoom(1.38,1320,225)
    await wait(5500)
    await zoom()
 })
 await cue('result','07   /   RESIDENTS',async()=>{
    const slider=loc('#moveCars')
    await center(slider)
    for(let i=0;i<5;i++){await slider.press('ArrowRight');await wait(690)}
    await f.getByText(/0 still unresolved/).first().waitFor()
    await shot('14-result')
 })
 await cue('end','08   /   HOME',async()=>{
    await p.evaluate(()=>{
      const land=document.querySelector('#land')
      land.getAnimations().forEach(a=>a.cancel())
      land.animate([{transform:'scale(1.46)',transformOrigin:'86% 68%'},{transform:'scale(1)',transformOrigin:'86% 68%'}],{duration:11400,fill:'both',easing:'ease-out'})
    })
    await title('Himachal Pradesh   /   Winter','One road.<br><em>Two families.</em>','Winter simulation · Sample prices and road reports')
    await fade('#art',1)
 })
 await cue('sign','08   /   HOME',async()=>{
    await title('P A H A A R','Come for the snow.<br>Plan the <em>way home.</em>','Winter Hacks 2026     /     Original illustration & synthetic narration')
    await wait(1500)
    await shot('15-home')
 },2.25)
 const seconds=(performance.now()-t0)/1000
 console.log('Spoken scenes',timeline.length,'Finished duration',seconds)
 assert.equal(timeline.length,Object.keys(lengths).length)
 assert(seconds<176)
 await p.close()
 await rename(await clip.path(),'film.webm')
 await writeFile('edit.json',JSON.stringify({timeline,seconds}))
 await writeFile('result.json',JSON.stringify({requests:saves.map(s=>({family:s.a.id,status:s.status})),before:initial.plans,after:final.plans},null,2))
 await browser.close()
 db.destroy()
 process.exit(0)
}catch(err){
 console.error(err)
 await shot('failure').catch(()=>{})
 await browser.close()
 process.exit(1)
}
