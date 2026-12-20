import {readFile,mkdir,writeFile,copyFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {handler} from './index.mjs'

// Generate the same HTML and winter engine used by the Lambda distribution.
const result=await handler({rawPath:'/',requestContext:{http:{method:'GET'}}})
assert.equal(result.statusCode,200)
const storage=await readFile('pages-store.js','utf8')
let html=result.body
const init='const K=winter(),main=root.querySelector(\'main\')'
assert.ok(html.includes(init))
assert.equal(html.split("fetch('./state',").length,4)
html=html.replace(init,()=>init+'\n'+storage+'\nconst browserState=createBrowserState(K)\n')
  .replaceAll("fetch('./state',","browserState(")
  .replace('const room=location.hash.slice(1)||crypto.randomUUID()',`const room=/^[a-f0-9-]{36}$/i.test(location.hash.slice(1))?location.hash.slice(1):crypto.randomUUID()`)
  .replace('Your report is visible to everyone on this route for one hour.','These notes stay in this browser and are shown here for one hour.')
  .replace('Share observation →','Save local observation →')
  .replace('Observation shared with this route.','Saved in this browser only.')
  .replaceAll('Community observations','Observations on this device')
  .replaceAll('Community · Unverified','This device · Unverified')
  .replaceAll('community reports','notes on this device')
  .replace("tag('Simulation Lab')","tag('Simulation Lab · This browser only')")
  .replace('Two simultaneous requests. Only one family could save the round trip.','Two simultaneous requests in this browser. Only one family could save the round trip.')
  .replace('<title>','<meta name="description" content="Plan a winter trip in Himachal Pradesh, compare costs and check the way home. Interactive winter simulation."><meta name="referrer" content="no-referrer"><title>')
assert.ok(!html.includes("fetch('./state'"))
await mkdir('public-site',{recursive:true})
await writeFile('public-site/index.html',html)
for(const file of ['train.webp','himachal.webp'])await copyFile(file,'public-site/'+file)
console.log('PAHAAR site built with local simulation storage')
