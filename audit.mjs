import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
await mkdir('screenshots',{recursive:true})
try {
 for(const [width,height] of [[1440,900],[1024,768],[390,844],[360,800]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',err=>errors.push(String(err)))
  const click=async x=>p.locator('[data-x="'+x+'"]').first().click()
  const shot=async name=>{
   await p.evaluate(()=>document.fonts.ready)
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   assert(overflow<=1,'Horizontal overflow '+width+' '+name)
   await p.screenshot({path:'screenshots/'+width+'-'+name+'.png',fullPage:true})
  }
  await p.goto('http://127.0.0.1:3030/')
  await p.waitForLoadState('networkidle')
  await shot('01-home')
  await click('plan')
  await shot('02-planner')
  for(const [value,via] of [['1','Palchan'],['2','Lakkar Mandi'],['0','Dhalli']]){
   await p.locator('select[data-key=route]').selectOption(value)
   await p.locator('svg text').filter({hasText:via}).waitFor()
   await shot('route-'+value)
  }
  await click('save')
  await p.getByText('Family A · 25 Dec saved').waitFor()
  await p.reload()
  await p.waitForLoadState('networkidle')
  await click('plan')
  await p.getByText('Family A · 25 Dec saved').waitFor()
  await click('B')
  await p.locator('h2').filter({hasText:'Return full'}).waitFor()
  await shot('03-full')
  await click('A')
  await click('lab')
  async function event(i){
   if(width<=820)await p.locator('select[data-key=scenario]').selectOption(String(i))
   else await click('weather'+i)
  }
  await event(2)
  await p.locator('h2').filter({hasText:'closed'}).waitFor()
  await shot('04-closure')
  await click('plan')
  await click('pick26')
  await shot('05-alternative')
  await click('lab')
  await event(3)
  await p.locator('h2').filter({hasText:'unconfirmed'}).waitFor()
  await shot('06-stale')
  await event(4)
  await p.locator('h2').filter({hasText:'full'}).waitFor()
  await shot('07-local')
  await event(0)
  await p.locator('h2').filter({hasText:'fits'}).waitFor()
  await click('plan')
  await p.locator('input[data-key=money]').fill('100')
  await shot('08-budget')
  await p.route('**/state',r=>r.abort())
  await p.getByText(/Offline/).waitFor()
  await shot('09-offline')
  assert.deepEqual(errors,[])
  await p.close()
 }
} finally {await browser.close()}
