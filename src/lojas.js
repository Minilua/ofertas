export function catalog(ml,sh,sn){
 const data=[ml,sh,sn].filter(x=>x?.ofertas?.length && /^\d{4}-\d\d-\d\d$/.test(x.data)).map(x=>x.data).sort().at(-1)
 if(!data)throw Error('Sem edição válida')
 const active=x=>x?.data===data?x.ofertas:[]
 const mercado=active(ml),shopee=active(sh),shein=active(sn)
 const base=[sh,sn].some(x=>x?.data===data&&x.reservaML===true)||!mercado.length?12:mercado.length
 if(mercado.length>12||shopee.length>6||shein.length>6)throw Error('Lote acima do limite')
 return {data,mercado,shopee,shein,base}
}
