import {createContext,useContext,useRef,useState} from 'react'
export const stations=[{name:'Estação demo 1',hz:220},{name:'Estação demo 2',hz:277},{name:'Estação demo 3',hz:330}]
const C=createContext(null)
export const usePlayer=()=>useContext(C)
export function PlayerProvider({children}){
 const [i,setI]=useState(0),[on,setOn]=useState(false),a=useRef(null)
 const stop=()=>{a.current?.close();a.current=null}
 const play=n=>{stop();const x=new AudioContext(),o=x.createOscillator(),v=x.createGain();o.frequency.value=stations[n].hz;v.gain.value=.04;o.connect(v).connect(x.destination);o.start();a.current=x;setI(n);setOn(true)}
 const toggle=()=>{if(on){stop();setOn(false)}else play(i)}
 return <C.Provider value={{i,on,play,toggle}}>{children}</C.Provider>
}
