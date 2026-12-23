import {useEffect,useRef,useState} from 'react'
import {useQuery} from '@tanstack/react-query'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {LocateFixed,RefreshCw} from 'lucide-react'
import {Shell} from './tools'

const JF=[-21.764,-43.35]
const companhias={TAM:'LATAM',LAN:'LATAM',GLO:'GOL',AZU:'Azul',ITY:'ITA Airways',FAB:'Força Aérea Brasileira',ARG:'Aerolíneas Argentinas',CMP:'Copa Airlines',AVA:'Avianca',AAL:'American Airlines',UAL:'United Airlines',DAL:'Delta Air Lines',AFR:'Air France',KLM:'KLM',TAP:'TAP Air Portugal',IBE:'Iberia',BAW:'British Airways',DLH:'Lufthansa',ETH:'Ethiopian Airlines',QTR:'Qatar Airways',UAE:'Emirates',THY:'Turkish Airlines',ANZ:'Air New Zealand',VLG:'Vueling',RYR:'Ryanair',EZY:'easyJet'}
const companhia=cs=>{const p=(cs||'').slice(0,3).toUpperCase();return companhias[p]||''}
const hav=(a,b,c,d)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 12742*Math.asin(Math.sqrt(h))}
const icone=(track,sel)=>L.divIcon({className:'',iconSize:[26,26],iconAnchor:[13,13],html:`<svg width="26" height="26" viewBox="0 0 24 24" style="transform:rotate(${track||0}deg)"><path d="M12 2 L19 21 L12 17 L5 21 Z" fill="${sel?'#e11d48':'#2563eb'}" stroke="#fff" stroke-width="1.4"/></svg>`})
const fmtAlt=m=>m==null?'—':`${Math.round(m*3.28084).toLocaleString('pt-BR')} pés (${Math.round(m).toLocaleString('pt-BR')} m)`
const fmtVel=ms=>ms==null?'—':`${Math.round(ms*3.6).toLocaleString('pt-BR')} km/h`
const vertical=vr=>vr==null||vr===0?'nivelado':vr>0.5?'subindo':vr<-0.5?'descendo':'nivelado'

export function VoosScreen(){
 const divRef=useRef(null),mapRef=useRef(null),layerRef=useRef(null)
 const [bbox,setBbox]=useState({lamin:-22.6,lomin:-44.3,lamax:-20.9,lomax:-42.4})
 const [ref,setRef]=useState({pos:JF,nome:'Juiz de Fora'})
 const [sel,setSel]=useState(null)
 const [msg,setMsg]=useState('')
 const {data,isLoading,isError,error,refetch,dataUpdatedAt}=useQuery({
  queryKey:['voos',bbox],
  queryFn:async()=>{
   const direta=`https://opensky-network.org/api/states/all?lamin=${bbox.lamin}&lomin=${bbox.lomin}&lamax=${bbox.lamax}&lomax=${bbox.lomax}`
   // A OpenSky não libera CORS para páginas de outro domínio: a busca tenta
   // direto e, se o navegador bloquear, passa por pontes públicas (dado
   // público, sem credencial). O caminho definitivo é um proxy na VM.
   const vias=[direta,
    `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(direta)}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(direta)}`]
   let ultimo=null
   for(const via of vias){
    try{
     const r=await fetch(via)
     if(!r.ok)throw new Error('HTTP '+r.status)
     const j=await r.json()
     if(!j||!('states' in j))throw new Error('resposta inesperada')
     return (j.states||[]).filter(s=>s[5]!=null&&s[6]!=null&&!s[8])
    }catch(e){ultimo=e}
   }
   throw ultimo||new Error('falha')
  },
  refetchInterval:30000,refetchIntervalInBackground:false,staleTime:20000,retry:1,
 })
 const voos=(data||[]).map(s=>({icao:s[0],cs:(s[1]||'').trim()||s[0].toUpperCase(),pais:s[2],lon:s[5],lat:s[6],alt:s[7],vel:s[9],rumo:s[10],vr:s[11],dist:hav(ref.pos[0],ref.pos[1],s[6],s[5])})).sort((a,b)=>a.dist-b.dist)
 const atual=voos.find(v=>v.icao===sel)
 useEffect(()=>{
  if(mapRef.current||!divRef.current)return
  const m=L.map(divRef.current,{scrollWheelZoom:true}).setView(JF,9)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:17}).addTo(m)
  layerRef.current=L.layerGroup().addTo(m)
  m.on('moveend',()=>{
   const b=m.getBounds()
   setBbox({lamin:+b.getSouth().toFixed(2),lomin:+b.getWest().toFixed(2),lamax:+b.getNorth().toFixed(2),lomax:+b.getEast().toFixed(2)})
  })
  mapRef.current=m
  return()=>{m.remove();mapRef.current=null}
 },[])
 useEffect(()=>{
  if(!layerRef.current)return
  layerRef.current.clearLayers()
  for(const v of voos){
   const mk=L.marker([v.lat,v.lon],{icon:icone(v.rumo,v.icao===sel)})
   mk.on('click',()=>setSel(v.icao))
   mk.addTo(layerRef.current)
  }
 },[dataUpdatedAt,sel])
 const localizar=()=>{
  if(!navigator.geolocation)return setMsg('Este aparelho/navegador não oferece localização.')
  setMsg('Buscando sua localização…')
  navigator.geolocation.getCurrentPosition(p=>{
   setMsg('')
   setRef({pos:[p.coords.latitude,p.coords.longitude],nome:'você'})
   mapRef.current?.setView([p.coords.latitude,p.coords.longitude],10)
  },()=>setMsg('Não deu para obter sua localização. O mapa segue onde estava.'),{timeout:10000})
 }
 return <Shell title="Voos ao vivo" use={()=>refetch()} useLabel="Atualizar" UseIcon={RefreshCw}>
  <div className="flex items-center gap-2">
   <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-line text-sm font-bold" onClick={localizar}><LocateFixed size={16}/>Minha localização</button>
   <p className="text-xs text-mute">{isLoading?'Buscando aviões…':voos.length?`${voos.length} ${voos.length===1?'aeronave':'aeronaves'} na área do mapa`:'Nenhuma aeronave na área do mapa agora'}</p>
  </div>
  {msg&&<p role="status" className="text-sm text-acc">{msg}</p>}
  {isError&&<p role="status" className="text-sm text-acc">{String(error?.message).includes('429')?'A fonte gratuita atingiu o limite por agora. Aguarde um pouco e toque em Atualizar.':'Não deu para carregar os voos agora. Toque em Atualizar para tentar de novo.'}</p>}
  <div ref={divRef} className="rounded-xl overflow-hidden border border-line" style={{height:'52vh',minHeight:300,zIndex:0}}/>
  {atual&&<div className="p-3 rounded-xl bg-card border border-acc space-y-1">
   <p className="font-bold text-lg">{atual.cs}{companhia(atual.cs)?` · ${companhia(atual.cs)}`:''}</p>
   <p className="text-sm text-mute">{atual.pais} · a {Math.round(atual.dist)} km de {ref.nome}</p>
   <p className="text-sm">Altitude: {fmtAlt(atual.alt)}</p>
   <p className="text-sm">Velocidade: {fmtVel(atual.vel)} · Rumo: {atual.rumo!=null?Math.round(atual.rumo)+'°':'—'} · {vertical(atual.vr)}</p>
   <button className="text-sm text-acc font-bold" onClick={()=>setSel(null)}>Fechar</button>
  </div>}
  {voos.length>0&&<ul className="divide-y divide-line rounded-xl border border-line">
   {voos.slice(0,20).map(v=><li key={v.icao}>
    <button className={'flex w-full items-center gap-3 p-3 text-left '+(v.icao===sel?'bg-card':'')} onClick={()=>setSel(v.icao)}>
     <span className="flex-1 min-w-0"><span className="block font-bold truncate">{v.cs}{companhia(v.cs)?` · ${companhia(v.cs)}`:''}</span>
     <span className="block text-xs text-mute truncate">{fmtAlt(v.alt)} · {fmtVel(v.vel)}</span></span>
     <span className="text-sm text-mute">{Math.round(v.dist)} km</span>
    </button></li>)}
  </ul>}
  <p className="text-xs text-mute">Posições ADS-B ao vivo (atualiza a cada 30 s enquanto esta tela está aberta). Dados: The OpenSky Network · Mapa © OpenStreetMap. Uso pessoal, sem garantia de precisão — não use para navegação.</p>
 </Shell>
}
