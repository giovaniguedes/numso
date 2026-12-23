import {createContext,useContext,useEffect,useRef,useState} from 'react'
const C=createContext(null)
export const usePlayer=()=>useContext(C)
const FKEY='qg:radio:favoritos:v1'
const loadFavs=()=>{try{const f=JSON.parse(localStorage.getItem(FKEY));return Array.isArray(f)?f:[]}catch{return[]}}
export const stationMeta=s=>[s.country||s.countrycode||'',s.bitrate?`${s.bitrate} kbps`:'',(s.tags||'').split(',').map(t=>t.trim()).filter(Boolean).slice(0,3).join(' · ')].filter(Boolean).join(' · ')
export function PlayerProvider({children}){
 const audio=useRef(null)
 if(!audio.current&&typeof Audio!=='undefined'){audio.current=new Audio();audio.current.preload='none'}
 const [station,setStation]=useState(null),[list,setList]=useState([]),[on,setOn]=useState(false),[volume,setVolumeState]=useState(1),[timerMin,setTimerMin]=useState(0),[favs,setFavs]=useState(loadFavs),[erro,setErro]=useState('')
 const timer=useRef(null)
 useEffect(()=>{try{localStorage.setItem(FKEY,JSON.stringify(favs))}catch{}},[favs])
 useEffect(()=>{
  const a=audio.current;if(!a)return
  const p=()=>setOn(true),q=()=>setOn(false)
  a.addEventListener('play',p);a.addEventListener('pause',q);a.addEventListener('ended',q)
  return()=>{a.removeEventListener('play',p);a.removeEventListener('pause',q);a.removeEventListener('ended',q)}
 },[])
 const clearTimer=()=>{if(timer.current)clearTimeout(timer.current);timer.current=null;setTimerMin(0)}
 const setTimer=m=>{
  clearTimer()
  if(!m)return
  setTimerMin(m)
  timer.current=setTimeout(()=>{audio.current?.pause();setTimerMin(0)},m*60000)
 }
 const playStation=(s,l)=>{
  if(l)setList(l)
  const url=String(s.url_resolved||s.url||'')
  if(!url.startsWith('https://')){setErro('Esta estação não oferece transmissão HTTPS.');return}
  setErro('')
  const a=audio.current
  if(station&&s.stationuuid===station.stationuuid){a.paused?a.play():a.pause();return}
  setStation(s);a.src=url;a.play().catch(()=>setErro('Não deu para tocar esta estação agora.'))
 }
 const toggle=()=>{const a=audio.current;if(!station||!a.src)return;a.paused?a.play().catch(()=>setErro('Não deu para tocar esta estação agora.')):a.pause()}
 const stop=()=>{const a=audio.current;a.pause();a.removeAttribute('src');a.load();setStation(null);setOn(false);clearTimer()}
 const step=d=>{
  if(!station||!list.length)return
  const i=list.findIndex(s=>s.stationuuid===station.stationuuid)
  const n=i<0?(d>0?list[0]:list[list.length-1]):list[(i+d+list.length)%list.length]
  if(n&&n.stationuuid!==station.stationuuid)playStation(n)
 }
 useEffect(()=>{
  if(!('mediaSession' in navigator))return
  if(station)navigator.mediaSession.metadata=new MediaMetadata({title:station.name,artist:stationMeta(station)||'Quebra-Galho Rádio',album:'Quebra-Galho'})
  navigator.mediaSession.setActionHandler('play',()=>audio.current?.play())
  navigator.mediaSession.setActionHandler('pause',()=>audio.current?.pause())
  navigator.mediaSession.setActionHandler('previoustrack',()=>step(-1))
  navigator.mediaSession.setActionHandler('nexttrack',()=>step(1))
 })
 const setVolume=v=>{audio.current.volume=v;setVolumeState(v)}
 const isFav=u=>favs.some(f=>f.stationuuid===u)
 const toggleFav=s=>setFavs(f=>isFav(s.stationuuid)?f.filter(x=>x.stationuuid!==s.stationuuid):[...f,s])
 return <C.Provider value={{station,list,setQueue:setList,on,volume,timerMin,erro,setErro,favs,isFav,toggleFav,playStation,toggle,stop,step,setVolume,setTimer}}>{children}</C.Provider>
}
