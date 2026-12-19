// Isolated DynamoDB Local integration. Never target a cloud table.
import assert from 'node:assert/strict'
import {DynamoDBClient,CreateTableCommand,GetItemCommand} from '@aws-sdk/client-dynamodb'
import {randomUUID} from 'node:crypto'
Object.assign(process.env,{AWS_REGION:'us-east-1',AWS_ACCESS_KEY_ID:'localtest',AWS_SECRET_ACCESS_KEY:'localtest',AWS_ENDPOINT_URL_DYNAMODB:'http://127.0.0.1:8000',TABLE:'Demo'+Date.now()})
const db=new DynamoDBClient({})
await db.send(new CreateTableCommand({TableName:process.env.TABLE,KeySchema:[{AttributeName:'id',KeyType:'HASH'}],AttributeDefinitions:[{AttributeName:'id',AttributeType:'S'}],BillingMode:'PAY_PER_REQUEST'}))
const {handler}=await import('./index.mjs')
const room=randomUUID(),q={route:0,start:9,back:16,people:4,money:8000,day:25}
const send=a=>handler({requestContext:{http:{method:'POST'}},body:JSON.stringify({room,a})})
const read=async()=>JSON.parse((await db.send(new GetItemCommand({TableName:process.env.TABLE,Key:{id:{S:room}},ConsistentRead:true}))).Item.data.S)
const saves=['A','B'].map(id=>({kind:'save',id,q,rev:0,requestId:randomUUID()}))
const results=await Promise.all(saves.map(send))
assert.deepEqual(results.map(r=>r.statusCode).sort(),[200,409])
const winner=saves[results.findIndex(r=>r.statusCode===200)]
assert.equal((await send(winner)).statusCode,200)
const first=await read()
assert.equal(first.rev,1)
assert.equal(Object.keys(first.plans).length,1)
console.log('DynamoDB Local · two simultaneous requests · one round trip saved · retry did not duplicate')
assert.equal((await send({kind:'weather',event:2,route:0,rev:1})).statusCode,200)
assert.equal((await send({...winner,requestId:randomUUID(),rev:2})).statusCode,409)
assert.equal((await read()).plans[winner.id].day,25)
assert.equal((await send({...winner,q:{...q,day:26},rev:2,requestId:randomUUID()})).statusCode,200)
const final=await read()
assert.equal(final.rev,3)
assert.equal(final.plans[winner.id].day,26)
console.log('DynamoDB Local · closure rejected · both legs moved together to 26 December',final.plans)
db.destroy()
