const $=id=>document.getElementById(id)
const labels={auto:['Automático','Seleciona, prepara e publica nos horários habituais.'],semi:['Semiautomático','Prepara a seleção e aguarda sua aprovação para publicar.'],manual:['Manual','Você escolhe os produtos, a ordem e quando liberar o lote.']}
const tabs={live:'Vitrine',batch:'Revisão e publicação',pick:'Escolher produtos',schedule:'Agenda',log:'Histórico'}
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const price=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),date=d=>d.split('-').reverse().join('/'),when=t=>new Date(t).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})
let state,ids=[],tab='live',busy=false
const main=document.querySelector('main')
function loginScreen(msg=''){
 main.hidden=true;$('auth').hidden=false;$('err').textContent=msg
 state=null;ids=[];tab='live';$('view').replaceChildren();$('summary').textContent=''
}
async function request(payload){
 const r=await fetch('/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),cache:'no-store'})
 const obj=await r.json()
 if(!r.ok){
  if(r.status===401)loginScreen(payload.op==='login'?obj.error:'')
  throw Error(obj.error||'Serviço indisponível.')
 }
 return obj
}
$('login').onsubmit=async e=>{
 e.preventDefault()
 const button=e.currentTarget.querySelector('button')
 button.disabled=true;$('err').textContent='Entrando…'
 try{
  await request({op:'login',user:$('user').value.trim(),password:$('pass').value})
  $('pass').value='';await api()
 }catch(ex){$('err').textContent=ex.message}
 finally{button.disabled=false}
}
async function api(payload){
 if(busy)return
 busy=true
 $('message').textContent=payload?'Aguardando confirmação do computador…':''
 try{
  let data=await request(payload?{...payload,version:state.version}:{op:'view'})
  if(data.closed){loginScreen('Sessão encerrada.');return}
  if(data.id){
   const id=data.id
   for(let n=0;n<48;n++){
    await new Promise(resolve=>setTimeout(resolve,1600))
    data=await request({op:'view'})
    if(data.done===id)break
   }
   if(data.done!==id)throw Error('Sem confirmação. Atualize e confira o histórico antes de repetir.')
   if(data.result)throw Error(data.result)
  }
  state=data;ids=[...data.draft]
  $('auth').hidden=true;main.hidden=false
  $('sync').innerHTML='<span></span><button id="out">Sair</button>'
  $('sync').firstChild.textContent=(data.online?'● Conectado':'Computador offline · apenas consulta')+' · '+when(data.seen)
  $('out').onclick=()=>api({op:'exit'})
  if(payload?.op==='mode')tab=data.mode==='manual'?'pick':data.mode==='semi'?'batch':'live'
  if(payload?.op==='prepare')tab='batch'
  render()
  $('message').textContent=payload?data.events[0]?.event||'Alteração salva.':data.pending?'Há uma operação pendente. Atualize em alguns segundos.':''
 }catch(e){
  const msg=e.message==='Failed to fetch'?'Falha de conexão. Confira o histórico antes de repetir.':e.message
  if(main.hidden){if(msg!=='Entre no painel.')$('err').textContent=msg}
  else $('message').textContent=msg
 }finally{busy=false}
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})

const btn=(action,title,disabled=false)=>'<button class="primary" data-action="'+action+'" '+(disabled?'disabled':'')+'>'+title+'</button>'
function render(){
 const s=state
 $('date').textContent=date(s.day)+'  /  Brasília'
 $('summary').textContent='Modo '+labels[s.mode][0]+' · '+s.live.ofertas.length+' ofertas na última seleção publicada do Mercado Livre · '+s.items.length+' produtos elegíveis na coleta de hoje'
 $('modes').innerHTML=Object.entries(labels).map(([k,[name,desc]])=>'<button data-mode="'+k+'" aria-pressed="'+(k===s.mode)+'" class="mode '+(k===s.mode?'active':'')+'"><i></i><strong>'+name+'</strong><span>'+desc+'</span></button>').join('')
 $('nav').innerHTML=Object.entries(tabs).map(([id,title])=>'<button data-tab="'+id+'" class="'+(id===tab?'active':'')+'">'+title+'</button>').join('')
 const panel=(name,content)=>'<div class="panel"><h2>'+name+'</h2>'+content+'</div>'
 let content=''
 if(tab==='schedule'){
 const schedule=[['07:00','Coleta do painel de afiliados'],['07:05','Seleção de produtos'],['07:10','Artes e legendas'],['07:15','Publicação no site'],['07:30','Feed · 1 a 6'],['08:00','Stories · 1 a 6'],['10:35','Shopee · site'],['11:50','SHEIN · site e Instagram'],['14:00','Feed · 7 a 12'],['15:00','Stories · 7 a 12'],['15:15','Relatório']]
 content=panel('Rotina diária','<p>Horários previstos em Brasília. Em Mato Grosso, uma hora antes. Consulte o histórico para confirmar as execuções.</p>'+schedule.map(([t,n],j)=>'<div class="row schedule"><span><strong>'+t+'</strong>'+n+'</span><span class="sub">'+(j===0||j===8?'Agendado':j===1&&s.mode==='manual'?'Escolha manual':s.mode==='manual'&&j>=4&&!s.social?'Pausado':j>=3&&s.mode!=='auto'&&!s.approved||j===2&&s.mode==='manual'&&!s.approved?'Aguarda liberação':'Agendado')+'</span></div>').join(''))
 }else if(tab==='log'){
 content=panel('Atividade do painel',s.events.map(x=>'<div class="schedule">'+when(x.at)+' · '+esc(x.event)+'</div>').join('')||'<p>Nenhuma alteração registrada.</p>')+panel('Execução local · '+date(s.day),'<div class="log">'+esc(s.record||'Ainda sem registros.')+'</div>')
 }else{
 const pick=tab==='pick',review=tab==='batch'
 const list=pick?s.items:review?s.l?.ofertas||[]:s.live.ofertas
 let controls=''
 if(pick)controls=s.mode!=='manual'?'<div class="hint">Para montar uma seleção, escolha o modo Manual. A coleta diária continua disponível.</div>':s.locked?'<div class="hint">O lote de hoje está protegido. A próxima coleta estará disponível às 07h de Brasília.</div>':s.approved?'<div class="hint">Lote liberado. Suspenda a liberação em Revisão para editar.</div>':'<p>Marque até 12 produtos na ordem desejada. Remova e selecione novamente para mudar a posição. O rascunho vale só para hoje.</p><div class="tools"><strong id="count"></strong>'+btn('draft','Salvar seleção')+'<button data-action="clear">Limpar</button></div><label><input id="social" type="checkbox"> Incluir feed e Stories nos próximos horários da rotina</label><div class="tools">'+btn('prepare','Liberar seleção salva')+'</div>'
 if(review){
 controls='<div class="hint">'+(s.locked?'O lote de hoje já consta no repositório local. Confira o site e o histórico antes de qualquer nova ação.':!s.l?'Aguardando uma seleção de hoje.':s.mode==='auto'?'A rotina publica automaticamente após validar o lote.':s.approved?'Lote liberado · '+(s.social?'Site e redes':'Somente site'):'Publicação bloqueada até sua liberação.')+'</div><div class="tools">'
 if(!s.locked&&s.mode==='semi'&&s.l&&!s.approved)controls+=btn('approve','Aprovar site e redes')
 if(s.approved)controls+='<button data-action="revoke">Suspender próximos envios</button>'
 if(s.approved&&!s.locked)controls+=btn('publish','Publicar site agora')
 controls+='</div><p>Libere antes de 07h15 para a publicação agendada. Após esse horário use “Publicar site agora”. Redes sociais seguem os horários restantes, sem repetir publicações. Mudar de modo cancela a aprovação.</p>'
 }
 content=panel(pick?'Coleta de hoje':review?'Seleção do Mercado Livre':'Mercado Livre · '+date(s.live.data),controls+'<div class="tools"><input type="search" id="search" aria-label="Buscar produto" placeholder="Buscar produto ou número"><select id="category" aria-label="Categoria"><option value="">Todas as categorias</option>'+[...new Set(list.map(o=>o.categoria))].sort().map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></div><div id="rows"></div>')
 }
 if((tab==='live'||tab==='batch')&&Array.isArray(s.stores)){
  const stores=s.stores.map(o=>{
   const name=o.key==='shein'?'SHEIN':'Shopee'
   const status=o.count?o.count+' ofertas no lote de hoje':o.error?'Falha ao ler a coleta':!o.ready?'Aguardando coleta':s.mode==='auto'?'Seleção pronta para validação':o.approved?'Liberada para o site'+(o.social?' e Instagram':''):'Aguardando aprovação'
   const rows=o.items.map(t=>'<li>'+esc(t)+'</li>').join('')
   let controls=''
   if(s.mode!=='auto'&&o.ready){
    if(o.approved)controls=btn('stop-'+o.key,'Suspender próximos envios da '+name)
    else{
     if(!o.count)controls=btn('allow-'+o.key,'Aprovar site')
     if(o.key==='shein')controls+=btn('social-shein',o.count?'Aprovar Instagram':'Aprovar site e Instagram')
    }
   }
   return '<div class="schedule"><strong>'+name+'</strong> · '+status+(rows?'<details><summary>Conferir seleção</summary><ol>'+rows+'</ol></details>':'')+controls+'</div>'
  }).join('')
  content=panel('Publicação por loja',stores+'<p>As aprovações valem para a seleção de hoje, nos próximos horários. A revisão do Mercado Livre fica abaixo.</p>')+content
 }
 $('view').innerHTML=content
 if($('rows')){ $('search').oninput=rows;$('category').onchange=rows;rows() }
}
function rows(){
 const s=state,pick=tab==='pick',list=pick?s.items:tab==='batch'?s.l?.ofertas||[]:s.live.ofertas
 const q=$('search').value.toLowerCase().trim().replace(/^#/,'')
 if($('count'))$('count').textContent=ids.length+' / 12'
 $('rows').innerHTML=list.filter(o=>(!$('category').value||$('category').value===o.categoria)&&(!q||o.titulo.toLowerCase().includes(q)||String(o.numero)===q||o.id.toLowerCase().includes(q))).map(o=>{
 const pos=ids.indexOf(o.id),href=/^https:\/\/(www|produto)\.mercadolivre\.com\.br\//.test(o.link)?o.link:'#'
 return '<div class="product"><span class="num">'+(pick?(pos>=0?'#'+(pos+1):'·'):'#'+o.numero)+'</span><img alt="" loading="lazy" src="'+esc(o.imagem)+'"><a target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">'+esc(o.titulo)+'<small>'+esc(o.categoria)+'</small></a><div><small><s>'+price(o.precoAntigo)+'</s></small><b>'+price(o.preco)+'</b>'+(o.soPix?' Pix':'')+'</div><span class="pill">−'+o.desconto+'%</span>'+(pick&&$('count')?'<button class="act '+(pos>=0?'chosen':'')+'" data-id="'+esc(o.id)+'">'+(pos>=0?'Remover':'+ Escolher')+'</button>':'<span class="sub">'+(o.freteGratis?'Frete grátis':'')+'</span>')+'</div>'
 }).join('')||'<p class="empty">Nenhum produto disponível para esta seleção.</p>'
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el||busy||!state)return
 const {action,mode,id,tab:next}=el.dataset
 const dirty=JSON.stringify(ids)!==JSON.stringify(state.draft)
 if(next){tab=next;render();return}
 if(id){if(ids.includes(id))ids=ids.filter(v=>v!==id);else if(ids.length<12)ids.push(id);else return alert('Limite de 12 ofertas.');rows();return}
 if(action==='clear'){ids=[];rows();return}
 if(action==='draft')return api({op:'draft',ids})
 if(dirty)return alert('Salve a seleção em Escolher produtos antes de continuar.')
 if(action==='exit')return api({op:'exit'})
 if(/^(allow|stop|social)-(shein|shopee)$/.test(action)){
  const [kind,shop]=action.split('-')
  if(confirm(el.textContent+' · '+shop.toUpperCase()+' · '+date(state.day)+'?'))return api({op:kind==='stop'?'storeRevoke':'storeApprove',shop,social:kind==='social'})
  return
 }
 if(action==='refresh')return api()
 if(mode&&mode!==state.mode&&confirm('Ativar '+labels[mode][0]+'? '+labels[mode][1]+' A mudança vale para as próximas etapas e cancela aprovações anteriores.'))return api({op:'mode',mode})
 const msg={prepare:'Liberar as '+ids.length+' ofertas salvas para o site'+($('social')?.checked?' e as redes sociais':' apenas')+'? A rotina poderá publicar nos próximos horários.',approve:'Autorizar este lote para o site e as redes nos próximos horários?',revoke:'Suspender os próximos envios deste lote? Ações já iniciadas não serão desfeitas.',publish:'Enviar este lote agora para o site oficial pelo GitHub? Isso substituirá a vitrine anterior e iniciará a implantação na Cloudflare.'}
 if(msg[action]&&confirm(msg[action]))api({op:action,social:$('social')?.checked})
})
api()
