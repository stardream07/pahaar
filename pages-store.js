// GitHub Pages has no server. Keep the model's full state transition inside one
// IndexedDB transaction, including its version check, across same-origin tabs.
function createBrowserState(engine){
  let db
  function open(){
    return db??=new Promise((resolve,reject)=>{
      const req=indexedDB.open('pahaar-winter-demo-v1',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('rooms')
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>{db=null;reject(req.error)}
    })
  }
  function mutate(connection,key,write,apply){
    return new Promise((resolve,reject)=>{
      const tx=connection.transaction('rooms',write?'readwrite':'readonly')
      const store=tx.objectStore('rooms'),request=store.get(key)
      let result,reason
      request.onsuccess=()=>{
        try{
          result=apply(request.result)
          if(write)store.put(result,key)
        }catch(e){reason=e;tx.abort()}
      }
      tx.oncomplete=()=>resolve(result)
      tx.onabort=()=>reject(reason||tx.error||Error('Save interrupted'))
    })
  }
  return async function browserState({body,signal}){
    const {room,a,bulletin,post}=JSON.parse(body)
    const connection=await open()
    signal?.throwIfAborted()
    if(bulletin!==undefined){
      const data=await mutate(connection,'notes:'+bulletin,!!post,previous=>{
        const now=Date.now()
        const items=(previous?.items||[]).filter(x=>now-x.time<3600000)
        const duplicate=!!post&&items.some(x=>x.kind===post.kind&&x.leg===post.leg&&now-x.time<600000)
        if(post&&!duplicate)items.unshift({kind:post.kind,leg:post.leg,time:now})
        return {now,items:items.slice(0,48),duplicate}
      })
      return Response.json(data)
    }
    if(!/^[a-f0-9-]{36}$/i.test(room))return Response.json({},{status:400})
    try{
      const data=await mutate(connection,'room:'+room,!!a,(current=engine.fresh())=>{
        if(!a||a.requestId&&a.requestId===current.last)return current
        return {...engine.apply(current,a),last:a.requestId||''}
      })
      return Response.json(data)
    }catch(e){
      if(e instanceof DOMException)throw e
      return Response.json({},{status:409})
    }
  }
}