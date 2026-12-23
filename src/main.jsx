import {createRoot} from 'react-dom/client'
import {useState,useEffect} from 'react'
import {RouterProvider,createRouter,createRootRoute,createRoute,createMemoryHistory,Outlet,Link,useParams,useSearch,useNavigate} from '@tanstack/react-router'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import {Menu,X,Play,Pause,SkipForward,SkipBack,Palette,Square,Star} from 'lucide-react'
import {tools} from './catalog'
import {Pix,Distance,Background,RadioScreen,Soon} from './tools'
import {PlayerProvider,usePlayer,stationMeta} from './player'
import './index.css'

const themes={ambar:'Âmbar',papel:'Papel',oceano:'Oceano',grafite:'Grafite',madrugada:'Madrugada',mata:'Mata'}
const read=()=>{try{const t=localStorage.getItem('qg-tema');return themes[t]?t:'ambar'}catch{return'ambar'}}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()

function Root(){
 const [theme,setTheme]=useState(read),[open,setOpen]=useState(false),[q,setQ]=useState('')
 const nav=useNavigate(),p=usePlayer(),{cat}=useSearch({strict:false})
 useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('qg-tema',theme)}catch{}},[theme])
 const pick=c=>{setOpen(false);nav({to:'/',search:c?{cat:c}:{}})}
 return <div className="h-full max-w-[760px] mx-auto flex flex-col border-x border-line">
  <header className="flex items-center gap-2 p-2 border-b border-line">
   <button aria-label="Menu" className="p-2" onClick={()=>setOpen(true)}><Menu/></button>
   <Link to="/" search={{}} className="font-bold text-lg flex-1">Quebra-Galho</Link>
   <Palette size={18} aria-hidden/>
   <select aria-label="Tema" value={theme} onChange={e=>setTheme(e.target.value)} style={{width:'auto',padding:8}}>{Object.entries(themes).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
  </header>
  <main className="flex-1 overflow-y-auto"><Outlet/></main>
  <aside aria-label="Rádio" className="px-3 py-2 bg-card border-t border-line space-y-1">
   <p className="text-sm min-w-0"><span className="block truncate font-bold">{p.station?p.station.name:'Rádio'}</span><span className="block text-xs text-mute truncate">{p.station?(p.on?'Tocando':(p.erro||'Pausada'))+' · '+(stationMeta(p.station)||'radio-browser.info')+(p.timerMin?` · desliga em ${p.timerMin} min`:''):'Escolha uma estação na ferramenta Rádio para ouvir'}</span></p>
   <div className="flex items-center gap-1">
    <button aria-label="Estação anterior" disabled={!p.station} className="p-2 disabled:opacity-40" onClick={()=>p.step(-1)}><SkipBack size={18}/></button>
    <button aria-label={p.on?'Pausar':'Tocar'} disabled={!p.station} className="p-2 rounded-full bg-acc text-on disabled:opacity-40" onClick={p.toggle}>{p.on?<Pause size={18}/>:<Play size={18}/>}</button>
    <button aria-label="Parar" disabled={!p.station} className="p-2 disabled:opacity-40" onClick={p.stop}><Square size={16}/></button>
    <button aria-label="Próxima estação" disabled={!p.station} className="p-2 disabled:opacity-40" onClick={()=>p.step(1)}><SkipForward size={18}/></button>
    <input type="range" aria-label="Volume" min="0" max="1" step="0.05" value={p.volume} onChange={e=>p.setVolume(Number(e.target.value))} className="flex-1 min-w-16"/>
    {p.station&&<button aria-label={p.isFav(p.station.stationuuid)?'Tirar dos favoritos':'Favoritar'} className="p-2" onClick={()=>p.toggleFav(p.station)}><Star size={18} className={p.isFav(p.station.stationuuid)?'text-acc':''} fill={p.isFav(p.station.stationuuid)?'currentColor':'none'}/></button>}
   </div>
  </aside>
  {open&&<div className="fixed inset-0 z-20 bg-black/50" onClick={()=>setOpen(false)}>
   <nav className="h-full w-72 max-w-[85%] bg-bg overflow-y-auto p-3 space-y-1" style={{marginLeft:'max(0px,calc(50% - 380px))'}} onClick={e=>e.stopPropagation()}>
    <button aria-label="Fechar menu" className="p-2" onClick={()=>setOpen(false)}><X/></button>
    <input type="search" placeholder="Buscar ferramenta" value={q} onChange={e=>setQ(e.target.value)}/>
    {q?tools.filter(t=>norm(t.name).includes(norm(q))).map(t=><Link key={t.id} to="/$id" params={{id:t.id}} onClick={()=>{setOpen(false);setQ('')}} className="flex gap-3 p-3"><t.Icon size={20}/>{t.name}</Link>)
     :[null,...new Set(tools.map(t=>t.cat))].map(c=><button key={c} onClick={()=>pick(c)} className={'block w-full text-left p-3 rounded-lg '+((cat??null)===c?'bg-acc text-on':'')}>{c??'Todas'}</button>)}
    {q&&!tools.some(t=>norm(t.name).includes(norm(q)))&&<p className="p-3 text-mute">Nenhuma ferramenta com esse nome.</p>}
   </nav></div>}
 </div>
}
function Home(){
 const {cat}=useSearch({strict:false})
 return <ul className="grid grid-cols-3 gap-2 p-2">{tools.filter(t=>!cat||t.cat===cat).map(t=><li key={t.id}>
  <Link to="/$id" params={{id:t.id}} className="h-24 flex flex-col items-center justify-center gap-2 rounded-xl bg-card border border-line px-1 text-center text-[13px] leading-tight"><t.Icon className="text-acc" size={28}/>{t.name}</Link></li>)}</ul>
}
const screens={pix:Pix,distancia:Distance,fundo:Background,radio:RadioScreen}
function Tool(){
 const {id}=useParams({strict:false}),C=screens[id]
 return C?<C key={id}/>:<Soon title={tools.find(t=>t.id===id)?.name??'Ferramenta não encontrada'}/>
}
const root=createRootRoute({component:Root})
const routeTree=root.addChildren([
 createRoute({getParentRoute:()=>root,path:'/',component:Home,validateSearch:s=>s.cat?{cat:String(s.cat)}:{}}),
 createRoute({getParentRoute:()=>root,path:'/$id',component:Tool})])
const fromHash=()=>'/'+location.hash.slice(1)
const router=createRouter({routeTree,history:createMemoryHistory({initialEntries:[fromHash()]})})
router.subscribe('onResolved',()=>{const h=router.state.location.pathname.slice(1);if(location.hash.slice(1)!==h){if(h)location.hash=h;else history.pushState(null,'',location.pathname+location.search)}})
const sync=()=>{if(router.state.location.pathname!==fromHash())router.navigate({to:fromHash()})}
addEventListener('hashchange',sync);addEventListener('popstate',sync)
createRoot(document.getElementById('root')).render(<QueryClientProvider client={new QueryClient()}><PlayerProvider><RouterProvider router={router}/></PlayerProvider></QueryClientProvider>)
