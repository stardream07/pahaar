// Record real interactions against the same Lambda handler and a disposable local table.
import {chromium} from 'playwright'
import {DynamoDBClient,CreateTableCommand,GetItemCommand} from '@aws-sdk/client-dynamodb'
import {mkdir,writeFile,rename} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
Object.assign(process.env,{AWS_REGION:'us-east-1',AWS_ACCESS_KEY_ID:'localtest',AWS_SECRET_ACCESS_KEY:'localtest',AWS_ENDPOINT_URL_DYNAMODB:'http://127.0.0.1:8000',TABLE:'Pahaar'+Date.now(),PORT:'3030'})
const db=new DynamoDBClient({})
await db.send(new CreateTableCommand({TableName:process.env.TABLE,KeySchema:[{AttributeName:'id',KeyType:'HASH'}],AttributeDefinitions:[{AttributeName:'id',AttributeType:'S'}],BillingMode:'PAY_PER_REQUEST'}))
process.argv.push('--local')
await import('./index.mjs')
await mkdir('stills',{recursive:true})
const browser=await chromium.launch()
const size={width:1600,height:900}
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
await p.route(base+'record',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><meta charset=utf-8><style>
*{box-sizing:border-box}body{background:#0b202b;color:#f6f4ed;margin:0;font:26px Arial,sans-serif;overflow:hidden}
iframe{display:block;border:none;width:100%;height:774px}
footer{height:126px;border-top:2px solid #ffc187;display:flex;align-items:center;padding:0 54px;gap:40px}
strong{font-size:18px;color:#ffc187;letter-spacing:3px;min-width:220px}#story{line-height:1.38;font-size:29px}
#pin{position:absolute;pointer-events:none;width:22px;height:22px;top:0;left:0;background:#ffc187;border:3px solid #0b202b;box-shadow:0 0 0 2px white;border-radius:50%;transition:transform .38s ease;opacity:0}
#proof{position:absolute;inset:0 0 126px;display:none;background:#0b202b;padding:88px 120px}
h1{font:normal 72px Georgia;margin:24px 0 44px}
#proof div{display:flex;justify-content:space-between;font-size:32px;border-top:1px solid #45606c;padding:22px 0}
b{color:#8ad9fa}
small{display:block;font-size:23px;color:#c3d5dc;margin-top:32px}
</style><iframe src="/"></iframe><div id="pin"></div><section id="proof"><strong>AWS SDK FOR JAVASCRIPT &nbsp; / &nbsp; DYNAMODB LOCAL</strong><h1>One place on the way home.</h1><section id="rows"></section><small>Lambda handler running locally · Conditional transaction · Consistent read</small></section><footer><strong id="chapter">01 &nbsp; / &nbsp; HOME</strong><span id="story">For one family, snow is a holiday. For another, this is the road home.</span></footer>`}))
const f=p.frameLocator('iframe'),loc=s=>f.locator(s).first(),x=k=>loc('[data-x="'+k+'"]'),j=k=>loc('[data-j="'+k+'"]')
async function say(chapter,story){
 console.log(chapter,story)
 await p.evaluate(({chapter,story})=>{
 document.querySelector('#chapter').textContent=chapter
 document.querySelector('#story').textContent=story
 document.querySelector('#pin').style.opacity=0
 },{chapter,story})
}
async function center(el){
 await el.waitFor()
 await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'smooth'}))
 await wait(950)
}
async function click(el){
 await el.waitFor()
 await el.scrollIntoViewIfNeeded()
 const b=await el.boundingBox()
 await p.evaluate(({x,y,width,height})=>{
 const dot=document.querySelector('#pin')
 dot.style.transform='translate('+(x+width/2-11)+'px,'+(y+height/2-11)+'px)'
 dot.style.opacity=1
 },b)
 await wait(500)
 await el.click()
 await p.evaluate(()=>document.querySelector('#pin').style.opacity=0)
 await wait(680)
}
const shot=async name=>{await p.screenshot({path:'stills/'+name+'.jpg',quality:90})}
const read=async room=>JSON.parse((await db.send(new GetItemCommand({TableName:process.env.TABLE,Key:{id:{S:room}},ConsistentRead:true}))).Item.data.S)
try{
 await p.goto(base+'record',{waitUntil:'domcontentloaded'})
 await loc('#origin').waitFor()
 await wait(4300)
 await shot('01-home')
 await say('02  /  THE TRIP','Start anywhere in India. This family is travelling from Delhi to Kufri, via Shimla.')
 for(const [sel,v] of [['#origin','Delhi'],['#dest','Kufri']]){
 const field=loc(sel)
 await field.fill('')
 await field.pressSequentially(v,{delay:125})
 await wait(550)
 }
 await click(loc('.journeyGo'))
 await loc('[data-f=mode]').selectOption('Car')
 await wait(2100)
 await say('02  /  THE TRIP','Budget for the journey to the hills. Then check the mountain road in both directions.')
 await click(loc('.connect summary'))
 await loc('[data-f=back]').selectOption('16')
 await wait(2300)
 await click(j('generate'))
 await f.getByText(/8 h to base/).first().waitFor()
 await wait(2300)
 await shot('02-itinerary')
 await say('03  /  VAAPSI','Can we get back this evening? A morning slot alone cannot answer that.')
 await click(j('vaapsi:0'))
 await center(loc('.map svg'))
 await wait(3500)
 await shot('03-vaapsi')
 await say('04  /  THE ROAD','A simulated snow and low-visibility warning prompts a recheck. It cannot confirm a road closure.')
 await click(x('live'))
 await f.getByText(/0.3 km visibility/).first().waitFor()
 await center(loc('#observations'))
 await wait(4100)
 await shot('04-weather')
 await say('05  /  RESIDENTS','On the same road, who gets home if visitor cars take every place first?')
 await click(x('plan'))
 await click(x('lab'))
 const slider=loc('[data-move]')
 await slider.press('Home')
 await center(loc('.experiment'))
 await f.getByText(/5 still unresolved/).first().waitFor()
 await wait(3000)
 await say('05  /  RESIDENTS','Reserve three of ten places for residents. Five visitors need a different day.')
 await wait(3900)
 await say('05  /  RESIDENTS','As each family agrees to move, watch the next day fill. The local reserve stays intact.')
 for(let i=0;i<5;i++){await slider.press('ArrowRight');await wait(620)}
 await f.getByText(/0 still unresolved/).first().waitFor()
 await wait(2300)
 await shot('05-residents')
 await say('06  /  CHRISTMAS','Now try two families at once. Both can leave at 09:00. Only one can return at 16:00.')
 await click(x('home'))
 await wait(1400)
 await click(j('demo'))
 await j('switch').waitFor()
 await center(loc('.race'))
 await wait(4600)
 await shot('06-race')
 const saves=log.filter(x=>x.a.kind==='save')
 assert.deepEqual(saves.map(x=>x.status).sort(),[200,409])
 const {room}=saves[0]
 assert.equal(saves[1].room,room)
 const initial=await read(room)
 const winner=Object.keys(initial.plans)[0]
 assert.equal(Object.keys(initial.plans).length,1)
 assert.equal(initial.plans[winner].day,25)
 await say('07  /  AWS','The AWS SDK sends a conditional write to DynamoDB Local. Only one request can claim this revision.')
 async function proof(state){
 const plan=state.plans[winner]
 const rows=[...saves.sort((a,b)=>a.a.id.localeCompare(b.a.id)).map(s=>['Family '+s.a.id+'   /   original request','HTTP '+s.status+(s.status===200?'   ·   Saved':'   ·   Conflict')]),['Plans in DynamoDB Local',Object.keys(state.plans).length+'   ·   revision '+state.rev],['Family '+winner+'   /   stored journey',plan.day+' Dec     ·     '+plan.start+':00 out    /    '+plan.back+':00 back']]
 await p.evaluate(rows=>{
 const list=document.querySelector('#rows')
 list.replaceChildren()
 for(const [a,b] of rows){const r=document.createElement('div'),v=document.createElement('b');r.textContent=a;v.textContent=b;r.append(v);list.append(r)}
 document.querySelector('#proof').style.display='block'
 },rows)
 }
 const back=()=>p.evaluate(()=>document.querySelector('#proof').style.display='none')
 await proof(initial)
 await shot('07-aws')
 await wait(6600)
 await say('08  /  CLOSURE','The simulated return road closes before Dhalli. The original trip is still on file.')
 await back()
 await center(loc('.detour svg'))
 await wait(5000)
 await shot('08-closure')
 await say('08  /  CLOSURE','Same family, car and times. Move one day later and the sample stay and ride cost ₹1,500 less.')
 await center(loc('.comparePair'))
 const prices=await loc('.comparePair').innerText()
 assert.match(prices,/7,400/);assert.match(prices,/5,900/)
 await wait(5000)
 await say('09  /  CHOICE','The family decides. Only confirmation moves both journeys to 26 December.')
 await click(j('switch'))
 await f.getByText('26 December confirmed').waitFor()
 await center(loc('.detour svg'))
 await wait(4200)
 await shot('09-confirmed')
 const final=await read(room)
 assert.equal(Object.keys(final.plans).length,1)
 assert.equal(final.plans[winner].day,26)
 assert.equal(final.rev,initial.rev+1)
 assert.deepEqual(errors,[])
 await say('09  /  CHOICE','One transaction updated both legs. There is still just one saved plan.')
 await proof(final)
 await wait(5000)
 await p.evaluate(()=>document.querySelector('iframe').src='/')
 await loc('#origin').waitFor()
 await wait(850)
 await say('PAHAAR','Come for the snow. Plan the way home.')
 await back()
 await wait(4900)
 await writeFile('result.json',JSON.stringify({requests:saves.map(s=>({family:s.a.id,status:s.status})),before:initial.plans,after:final.plans},null,2))
 await p.close()
 await rename(await clip.path(),'film.webm')
 await browser.close()
 db.destroy()
 process.exit(0)
}catch(e){
 console.error(e)
 await shot('failure').catch(()=>{})
 await browser.close()
 process.exit(1)
}
