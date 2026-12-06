import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout} from 'node:timers/promises';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:3467';
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','3467','-H','127.0.0.1'],{env:{...process.env,VERCEL:'1',SUPABASE_URL:'https://disabled.invalid',AI_PROVIDER:'n8n',N8N_AI_WEBHOOK_URL:'https://disabled.invalid',WHATSAPP_PROVIDER:'evolution'},stdio:['ignore','pipe','pipe']});
let diagnostic='';child.stderr.on('data',d=>diagnostic+=d.toString());
try {
 let ready=false;
 for(let i=0;i<100;i++){try{if((await fetch(base+'/api/health')).ok){ready=true;break;}}catch{}await setTimeout(100);}
 assert.ok(ready,'Server failed: '+diagnostic);
 assert.equal((await fetch(base)).status,200);
 for(const [path,method] of [['login','POST'],['logout','POST'],['dashboard','GET'],['session','GET'],['products','POST'],['ai','POST'],['webhooks/whatsapp','POST'],['checkout/old-token/pay','POST']]) {
  const r=await fetch(base+'/api/'+path,{method});assert.equal(r.status,410,path);assert.equal(r.headers.get('set-cookie'),null);assert.match((await r.json()).error,/inativo/);
 }
 console.log('OK: public demo page and retired APIs, including login, AI, webhook and data routes. Old environment values cannot reactivate integrations.');
} finally {if(child.exitCode===null&&child.signalCode===null){const exited=once(child,'exit');child.kill();await exited;}}
