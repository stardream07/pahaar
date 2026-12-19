import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
await mkdir('screenshots',{recursive:true})
const browser=await chromium.launch()
try{
 for (const [width,height] of [[1440,900],[1024,768],[390,844],[360,800]]) {
  const errors=[]
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale:'en-IN',timezoneId:'Asia/Kolkata'})
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  p.setDefaultTimeout(6200)
  const first=selector=>p.locator(selector).first()
  const j=key=>first('[data-j="'+key+'"]').click()
  const x=key=>first('[data-x="'+key+'"]').click()
  const shot=async key=>{
    await p.evaluate(()=>document.fonts.ready)
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    assert(overflow<=1,key+': horizontal overflow '+overflow+' on '+width)
    await p.screenshot({path:'screenshots/'+width+'-winter-'+key+'.png'})
    if(process.env.PAHAAR_REVIEW==='yes'){
      const img=await p.screenshot({type:'jpeg',quality:50})
      console.log('FRAME-'+key+width)
      for(const line of img.toString('base64').match(/.{1,3000}/g))console.log(line)
      console.log('FRAME-END')
    }
  }
  await p.route('https://api.open-meteo.com/**',r=>r.fulfill({json:{current:{temperature_2m:-4,visibility:300,snowfall:0.6,time:Math.floor(Date.now()/1000)}}}))
  await p.goto('http://127.0.0.1:3030/')
  await shot('home')
  await p.locator('#origin').fill('Delhi')
  await p.locator('#dest').fill('Kufri')
  await first('.journeyGo').click()
  await shot('prefs')
  if(width>820)await first('.express').click()
  else await j('generate')
  await p.getByText(/Visibility · 300 m/).first().waitFor()
  await shot('plan')
  await j('vaapsi:0')
  await shot('route')
  await j('race')
  await first('[data-j=close]').waitFor()
  await shot('race')
  assert.match(await first('.raceList').innerText(),/Both legs saved/)
  await j('close')
  await first('[data-j=switch]').waitFor()
  await shot('closed')
  assert.equal(await first('.detour svg').getAttribute('aria-label').then(t=>t.includes('Kufri and Dhalli')),true)
  assert.match(await first('.comparePair').innerText(),/1,500/)
  await j('switch')
  await p.getByText('26 December confirmed').waitFor()
  await shot('newday')
  await x('residents')
  await first('#moveCars').press('End')
  await p.getByText(/0 still unresolved/).waitFor()
  await shot('locals')
  await j('resume')
  await p.locator('.passHead').getByText(/25 Dec 2026/).waitFor()
  assert.deepEqual(errors,[])
  console.log('Story flow passed',width)
  await p.close()
 }
}finally{await browser.close()}
