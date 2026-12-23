import {useState} from 'react'
import {useRouter} from '@tanstack/react-router'
import {useQuery} from '@tanstack/react-query'
import {ArrowLeft,Check,Trash2,Copy,Upload} from 'lucide-react'
import QR from 'qrcode'
import {usePlayer,stations} from './player'

export function Shell({title,use,useLabel='Usar',UseIcon=Check,clear,children}){
 const r=useRouter()
 const btn='flex-1 flex items-center justify-center gap-2 rounded-xl py-3 font-bold border border-line disabled:opacity-40'
 return <div className="min-h-full flex flex-col">
  <div className="flex-1 p-4 space-y-3"><h1 className="text-xl font-bold">{title}</h1>{children}</div>
  <div className="sticky bottom-0 flex gap-2 p-3 bg-bg border-t border-line">
   <button className={btn} onClick={()=>r.navigate({to:'/'})}><ArrowLeft size={18}/>Voltar</button>
   {clear&&<button className={btn} onClick={clear}><Trash2 size={18}/>Limpar</button>}
   {use&&<button className={btn+' bg-acc text-on'} onClick={use}><UseIcon size={18}/>{useLabel}</button>}
  </div></div>
}

const tlv=(id,v)=>id+String(v.length).padStart(2,'0')+v
const clean=(s,n)=>s.normalize('NFD').replace(/[^\x20-\x7e]|[\u0300-\u036f]/g,'').slice(0,n)
function crc(s){let c=0xffff;for(const ch of s){c^=ch.charCodeAt(0)<<8;for(let i=0;i<8;i++)c=(c&0x8000?(c<<1)^0x1021:c<<1)&0xffff}return c.toString(16).toUpperCase().padStart(4,'0')}
export function payload({key,name,city,value}){
 const v=Number(value.replace(',','.'))
 const p=tlv('00','01')+tlv('26',tlv('00','br.gov.bcb.pix')+tlv('01',key.trim()))+tlv('52','0000')+tlv('53','986')+(v>0?tlv('54',v.toFixed(2)):'')+tlv('58','BR')+tlv('59',clean(name,25))+tlv('60',clean(city,15))+tlv('62',tlv('05','***'))+'6304'
 return p+crc(p)
}
const empty={key:'',name:'',city:'',value:''}
export function Pix(){
 const [f,set]=useState(empty),[out,setOut]=useState(null),[msg,setMsg]=useState('')
 const field=(k,label)=><label className="block text-sm">{label}<input value={f[k]} inputMode={k==='value'?'decimal':undefined} onChange={e=>{set({...f,[k]:e.target.value});setOut(null);setMsg('')}}/></label>
 const gen=async()=>{if(!f.key.trim()||!f.name.trim()||!f.city.trim())return setMsg('Preencha chave, nome e cidade.')
  const code=payload(f);setOut({code,img:await QR.toDataURL(code,{width:480,margin:2})});setMsg('')}
 const copy=()=>navigator.clipboard.writeText(out.code).then(()=>setMsg('Código copiado.'),()=>setMsg('Não deu para copiar. Selecione o código abaixo.'))
 return <Shell title="QR Code Pix" clear={()=>{set(empty);setOut(null);setMsg('')}} use={out?copy:gen} useLabel={out?'Copiar código':'Gerar QR'} UseIcon={out?Copy:Check}>
  {field('key','Chave Pix (telefone com +55)')}{field('name','Nome de quem recebe')}{field('city','Cidade')}{field('value','Valor em R$ (opcional)')}
  <p role="status" className="text-sm text-acc">{msg}</p>
  {out&&<><img src={out.img} alt="QR Code Pix" className="mx-auto w-60 rounded-xl"/><p className="break-all text-xs text-mute select-all">{out.code}</p><p className="text-sm">Confira o nome no app do banco antes de pagar.</p></>}
 </Shell>
}

const cities={'Juiz de Fora':[-21.764,-43.35],'Belo Horizonte':[-19.917,-43.934],'Rio de Janeiro':[-22.907,-43.173],'São Paulo':[-23.55,-46.633]}
function line(a,b){const r=x=>x*Math.PI/180,[p,q]=cities[a],[s,t]=cities[b];const h=Math.sin(r(s-p)/2)**2+Math.cos(r(p))*Math.cos(r(s))*Math.sin(r(t-q)/2)**2;return 12742*Math.asin(Math.sqrt(h))}
export function Distance(){
 const [a,sa]=useState('Juiz de Fora'),[b,sb]=useState('Rio de Janeiro'),[go,setGo]=useState(null)
 const {data}=useQuery({queryKey:['dist',go],enabled:!!go,queryFn:async()=>{const l=line(...go);return{line:l,road:l*1.3}}})
 const sel=(v,s,label)=><label className="block text-sm">{label}<select value={v} onChange={e=>{s(e.target.value);setGo(null)}}>{Object.keys(cities).map(c=><option key={c}>{c}</option>)}</select></label>
 return <Shell title="Distância entre lugares" use={()=>setGo([a,b])} useLabel="Calcular" clear={()=>{setGo(null);sa('Juiz de Fora');sb('Rio de Janeiro')}}>
  {sel(a,sa,'De')}{sel(b,sb,'Para')}
  {data&&<div className="text-center py-4"><p className="text-sm text-mute">Por estrada (simulado)</p><p className="text-6xl font-bold text-acc">{Math.round(data.road)} km</p><p className="mt-2 text-mute">Linha reta: {Math.round(data.line)} km</p></div>}
 </Shell>
}

export function Background(){
 const [url,setUrl]=useState(null),[done,setDone]=useState(false),[n,setN]=useState(0)
 return <Shell title="Remover fundo" clear={url?()=>{setUrl(null);setDone(false);setN(n+1)}:null} use={url?()=>setDone(true):null} useLabel="Remover fundo">
  <label className="flex flex-col items-center gap-2 border-2 border-dashed border-line rounded-xl p-6"><Upload/>Escolher imagem
   <input key={n} type="file" accept="image/*" className="sr-only" onChange={e=>{const file=e.target.files[0];if(!file)return;const rd=new FileReader();rd.onload=()=>{setUrl(rd.result);setDone(false)};rd.readAsDataURL(file)}}/></label>
  {url&&<img src={url} alt="Imagem escolhida" className="mx-auto max-h-72 rounded-xl" style={done?{background:'repeating-conic-gradient(#bbb 0 25%,#fff 0 50%) 0/20px 20px',padding:12}:undefined}/>}
  {done&&<p role="status" className="text-sm">Simulação: o fundo ainda não é removido neste protótipo.</p>}
 </Shell>
}

export function RadioScreen(){
 const p=usePlayer()
 return <Shell title="Rádio" use={p.toggle} useLabel={p.on?'Pausar':'Tocar'}>
  {stations.map((s,i)=><button key={s.name} onClick={()=>p.play(i)} className={'block w-full text-left p-4 rounded-xl border '+(i===p.i?'border-acc':'border-line')}>{s.name}</button>)}
 </Shell>
}
export const Soon=({title})=><Shell title={title}><p className="text-mute">Esta ferramenta ainda não faz parte do protótipo.</p></Shell>
