const machineHash='917a6f0f273d34c849c790e9e1f4fbfbccb4225f9cecc4e24bd70b436d5abdae'
// Only the verifier of a random 256-bit device key is part of the deployment.
const origin='https://achadinhosdodiabr.com.br'
const enc=new TextEncoder()
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)))
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)))
const equal=(x,y)=>{if(typeof x!=='string'||typeof y!=='string'||x.length!==y.length)return false;let n=0;for(let i=0;i<x.length;i++)n|=x.charCodeAt(i)^y.charCodeAt(i);return n===0}
const policy={'Cache-Control':'no-store, private','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'; connect-src 'self'; img-src 'self' https://http2.mlstatic.com; script-src 'self'; style-src 'self' 'unsafe-inline'"}
const json=(obj,status=200,more={})=>Response.json(obj,{status,headers:{...policy,...more}})
const fail=(status,error)=>json({error},status)
const cookie=(token='',age=0)=>({'Set-Cookie':'__Host-achadm='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age})
const schema=[
'CREATE TABLE IF NOT EXISTS hub (id INTEGER PRIMARY KEY, pass TEXT NOT NULL, salt TEXT NOT NULL, doc TEXT NOT NULL, version TEXT NOT NULL, seen INTEGER NOT NULL, job TEXT, jid TEXT, deadline INTEGER, result TEXT, done TEXT)',
'CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, expires INTEGER NOT NULL)',
'CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY, until INTEGER NOT NULL, hits INTEGER NOT NULL)']
async function verifyPassword(pass,salt){
 const key=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:100000,salt:enc.encode(salt)},key,256))
}
export async function onRequest({request:r,env}){
 try{
 const u=new URL(r.url)
 if(u.hostname==='www.achadinhosdodiabr.com.br'&&r.method==='GET')return Response.redirect(origin+'/admin',302)
 if(u.origin!==origin)return fail(404,'Indisponível')
 if(r.method==='GET'){
  const page=await env.ASSETS.fetch(origin+'/_painel')
  if(!page.ok)return fail(503,'Painel indisponível')
  return new Response(page.body,{headers:{...policy,'Content-Type':'text/html; charset=utf-8'}})
 }
 if(r.method!=='POST'||r.headers.get('content-type')!=='application/json')return fail(405,'Método não permitido')
 const db=env.ADMIN_DB,now=Date.now()
 if(!db)return fail(503,'Banco indisponível')
 const sql=(q,...args)=>args.length?db.prepare(q).bind(...args):db.prepare(q)
 const device=r.headers.get('Authorization')
 if(device){
  if(device.length!==50||!device.startsWith('Bearer ')||!equal(await sha(device.slice(7)),machineHash))return fail(403,'Não autorizado')
  const msg=await r.json()
  if(msg.init){
   await db.batch(schema.map(q=>sql(q)))
   await sql('INSERT OR IGNORE INTO hub (id,pass,salt,doc,version,seen) VALUES(1,?,?,?,?,?)',msg.pass,msg.salt,JSON.stringify(msg.doc),msg.doc.version,now).run()
  }
  if(msg.ack){
   await sql('UPDATE hub SET job=NULL,done=?,result=?,doc=?,version=?,seen=? WHERE id=1 AND jid=?',msg.ack,msg.error||'',JSON.stringify(msg.doc),msg.doc.version,now,msg.ack).run()
  }
  const row=msg.doc?await sql('UPDATE hub SET seen=?,doc=?,version=? WHERE id=1 RETURNING job,jid,deadline,version',now,JSON.stringify(msg.doc),msg.doc.version).first():await sql('UPDATE hub SET seen=? WHERE id=1 RETURNING job,jid,deadline,version',now).first()
  if(!row)return fail(503,'Inicialização pendente')
  return json({job:row.job&&row.deadline>now?JSON.parse(row.job):null,id:row.jid,deadline:row.deadline,version:row.version})
 }
 if(r.headers.get('Origin')!==origin||Number(r.headers.get('content-length')||0)>4096)return fail(403,'Origem inválida')
 const raw=await r.text()
 if(raw.length>4096)return fail(413,'Pedido muito longo')
 const a=JSON.parse(raw)
 if(a.op==='login'){
  const ip=await sha('ip:'+r.headers.get('CF-Connecting-IP'))
  const limit=await sql('INSERT INTO limits(id,until,hits) VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET hits=CASE WHEN until<? THEN 1 ELSE hits+1 END,until=CASE WHEN until<? THEN ? ELSE until END RETURNING hits',ip,now+600000,now,now,now+600000).first()
  if(limit.hits>10)return fail(429,'Aguarde 10 minutos antes de tentar novamente.')
  const acc=await sql('SELECT pass,salt FROM hub WHERE id=1').first()
  if(a.user!=='admin'||typeof a.password!=='string'||a.password.length!==24||!equal(await verifyPassword(a.password,acc.salt),acc.pass))return fail(401,'Login ou senha incorretos.')
  const token=random()
  await db.batch([sql('DELETE FROM sessions WHERE expires<=?',now),sql('DELETE FROM limits WHERE id=? OR until<=?',ip,now),sql('INSERT INTO sessions VALUES(?,?)',await sha(token),now+7200000)])
  return json({ok:true},200,cookie(token,7200))
 }
 const token=(r.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-achadm=([a-f0-9]{64})(?:;|$)/)?.[1]
 const sid=token&&await sha(token)
 if(!sid||!await sql('SELECT id FROM sessions WHERE id=? AND expires>?',sid,now).first())return fail(401,'Entre no painel.')
 if(a.op==='exit'){await sql('DELETE FROM sessions WHERE id=?',sid).run();return json({closed:true},200,cookie())}
 if(a.op==='view'){
  const row=await sql('SELECT doc,seen,jid,deadline,done,result FROM hub WHERE id=1').first()
  return json({...JSON.parse(row.doc),seen:row.seen,online:now-row.seen<35000,pending:row.deadline>now&&row.done!==row.jid,done:row.done,result:row.result})
 }
 if(!['mode','draft','prepare','approve','publish','revoke','storeApprove','storeRevoke'].includes(a.op)||!(/^[0-9a-f]{64}$/.test(a.version)))return fail(400,'Ação inválida')
 if(a.op==='mode'&&!['auto','semi','manual'].includes(a.mode))return fail(400,'Modo inválido')
 if(a.op==='draft'&&(!Array.isArray(a.ids)||a.ids.length>12||!a.ids.every(id=>/^MLBU?\d+$/.test(id))))return fail(400,'Seleção inválida')
 if(['storeApprove','storeRevoke'].includes(a.op)&&!['shopee','shein'].includes(a.shop))return fail(400,'Loja inválida')
 const id=random(),job=JSON.stringify({op:a.op,shop:a.shop,version:a.version,mode:a.mode,ids:a.ids,social:a.social===true})
 const result=await sql('UPDATE hub SET job=?,jid=?,deadline=? WHERE id=1 AND version=? AND seen>? AND (job IS NULL OR deadline<?) RETURNING jid',job,id,now+60000,a.version,now-35000,now).first()
 return result?json({id},202):fail(409,'Atualize o painel. Confira se o computador está conectado e se há outra operação em curso.')
 }catch{return fail(503,'Serviço indisponível. Tente novamente em instantes.')}
}
