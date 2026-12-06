import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoRequest, initialDemo } from '../lib/demo/store.ts';

const post=(value:unknown,key='test'):RequestInit=>({method:'POST',body:JSON.stringify(value),headers:{'idempotency-key':key}});
test('demo opens seeded without login and reports every external provider disabled',()=>{
  const state=initialDemo(), snapshot=demoRequest(state,'dashboard') as any;
  assert.equal(snapshot.products.length,6);assert.equal(snapshot.conversations.length,2);assert.equal(snapshot.orders.length,2);
  assert.deepEqual(demoRequest(state,'session'),{authenticated:true,demo:true});
  assert.equal(snapshot.integrations.n8n,false);assert.equal(snapshot.integrations.cloudflare,false);assert.equal(snapshot.integrations.whatsappConfigured,false);
  assert.throws(()=>demoRequest(state,'ai',post({task:'extract_product',text:'R$10'})),/desativada/);
  assert.throws(()=>demoRequest(state,'ai/test',post({})),/desativada/);
  assert.throws(()=>demoRequest(state,'webhooks/whatsapp',post({})),/não está ativa/);
});
test('demo reservations, payment replay and transitions preserve physical stock',()=>{
  const state=initialDemo(), p=state.products[0], stock=p.stock;
  const payload={customerName:'Cliente fictício',items:[{productId:p.id,quantity:2}]};
  const o=demoRequest(state,'orders',post(payload)) as any;
  assert.equal((demoRequest(state,'dashboard') as any).products[0].available,stock-2);assert.equal(p.stock,stock);
  assert.equal((demoRequest(state,'orders',post(payload)) as any).id,o.id);
  assert.throws(()=>demoRequest(state,'orders',post({...payload,items:[{productId:p.id,quantity:stock}]},'over')),/Estoque insuficiente/);
  demoRequest(state,`checkout/${o.token}/pay`,post({delivery:'local',address:'Rua fictícia, 10'}));
  assert.equal(p.stock,stock-2);assert.equal(o.total,o.subtotal+state.settings.deliveryFee);
  demoRequest(state,`checkout/${o.token}/pay`,post({delivery:'pickup'}));assert.equal(p.stock,stock-2);
  assert.throws(()=>demoRequest(state,`orders/${o.id}`,{...post({status:'delivered'}),method:'PATCH'}),/não é permitida/);
  for(const status of ['preparing','delivered']) demoRequest(state,`orders/${o.id}`,{...post({status}),method:'PATCH'});
  assert.equal(o.status,'delivered');
});
test('demo expiration and cancellation release reservations without decrementing stock',()=>{
  const state=initialDemo(), p=state.products[0], stock=p.stock;
  const order=(key:string)=>demoRequest(state,'orders',post({customerName:'Teste',items:[{productId:p.id,quantity:1}]},key)) as any;
  const first=order('first');demoRequest(state,`orders/${first.id}`,{...post({status:'cancelled'}),method:'PATCH'});
  const second=order('second');second.expiresAt=new Date(0).toISOString();
  const snapshot=demoRequest(state,'dashboard') as any;
  assert.equal(second.status,'expired');assert.equal(snapshot.products[0].available,stock);assert.equal(p.stock,stock);
});
test('manual catalog batch validates before writing and supports idempotent replay',()=>{
  const state=initialDemo(), length=state.products.length;
  const product={name:'Produto de teste',sku:'TEST-1',description:'Fictício',category:'Teste',price:1000,stock:5};
  assert.throws(()=>demoRequest(state,'products/batch',post({products:[product,{...product,name:'Outro'}]})),/SKU/);
  assert.equal(state.products.length,length);
  const payload={products:[product]}, r=demoRequest(state,'products/batch',post(payload));
  assert.deepEqual(demoRequest(state,'products/batch',post(payload)),r);assert.equal(state.products.length,length+1);
  assert.throws(()=>demoRequest(state,'products/batch',post({products:[{...product,price:2000}]})),/chave/);
});
test('messages stay simulated, suggestions disclose keyword matching and reset restores the demo',()=>{
  const state=initialDemo(), c=state.conversations[0];
  const payload={text:'Resposta fictícia'};
  const result=demoRequest(state,`conversations/${c.id}/messages`,post(payload)) as any;
  assert.equal(result.status,'simulated');demoRequest(state,`conversations/${c.id}/messages`,post(payload));assert.equal(c.messages.length,2);
  const suggestion=demoRequest(state,'ai',post({task:'suggest',text:'Preciso de 2 cadernos'})) as any;
  assert.equal(suggestion.provider,'local');assert.match(suggestion.notice,/sem IA/);assert.ok(suggestion.items.some((i:any)=>i.quantity===2));
  demoRequest(state,'demo/reset',post({}));assert.equal(state.conversations[0].messages.length,1);assert.equal(Object.keys(state.replays).length,0);
});
test('browser adapter persists without fetch and rolls back a failed action',async()=>{
  const {browserDemo,storageKey}=await import('../lib/demo/browser.ts');
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'window'),oldFetch=globalThis.fetch;
  const locksDescriptor=Object.getOwnPropertyDescriptor(navigator,'locks');
  Object.defineProperty(navigator,'locks',{configurable:true,value:undefined});
  const storage=new Map<string,string>();
  Object.defineProperty(globalThis,'window',{configurable:true,value:{localStorage:{getItem:(key:string)=>storage.get(key)||null,setItem:(key:string,value:string)=>storage.set(key,value)}}});
  globalThis.fetch=()=>{throw new Error('Demo must not call a provider or backend');};
  try {
    const s=await browserDemo<any>('dashboard',{});assert.equal(s.products.length,6);assert.ok(storage.has(storageKey));
    const before=storage.get(storageKey);
    await assert.rejects(browserDemo('products',post({name:'Invalid'})));
    assert.equal(storage.get(storageKey),before);
    await browserDemo(`conversations/${s.conversations[0].id}/messages`,post({text:'Teste'}));
    const data=JSON.parse(storage.get(storageKey)!);assert.equal(data.conversations[0].messages.length,2);
  } finally {
    globalThis.fetch=oldFetch;
    if(locksDescriptor) Object.defineProperty(navigator,'locks',locksDescriptor);else delete (navigator as any).locks;
    if(descriptor) Object.defineProperty(globalThis,'window',descriptor);else delete (globalThis as any).window;
  }
});
