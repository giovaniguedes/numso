import {Calculator,QrCode,ScanQrCode,Link2,Eraser,Mic,ScanText,Image,Files,Gauge,Radio,Tv,BookA,Pill,HeartPulse,Route,CloudSun,SunMoon,Globe,Earth,Crown,ListChecks,Layers,Puzzle,GraduationCap,Shuffle,KeyRound,Type,Fuel,BedDouble,Flame,Receipt,Ticket,Waves,Plane} from 'lucide-react'
const g=(cat,...l)=>l.map(([id,name,Icon])=>({id,name,Icon,cat}))
export const tools=[
...g('Dia a dia',['calculadora','Calculadora',Calculator],['sorteador','Sorteador',Shuffle],['sono','Sono',BedDouble],['churrasco','Churrasco',Flame],['streaming','Onde assistir',Tv],['loterias','Loterias',Ticket]),
...g('Dinheiro',['pix','QR Pix',QrCode],['combustivel','Álcool ou gasolina',Fuel],['recibo','Recibo',Receipt]),
...g('Arquivos',['fundo','Remover fundo',Eraser],['converter','Converter imagem',Image],['pdf','Juntar PDF',Files],['ocr','Texto da imagem',ScanText],['transcrever','Transcrever',Mic]),
...g('Internet',['qrcode','Gerar QR',ScanQrCode],['link','Encurtar link',Link2],['velocidade','Velocidade',Gauge],['senhas','Senhas',KeyRound]),
...g('Mapas e tempo',['distancia','Distância',Route],['voos','Voos ao vivo',Plane],['clima','Clima',CloudSun],['sol-lua','Sol e lua',SunMoon],['fuso','Fuso horário',Globe],['mundi','Mapa-múndi',Earth]),
...g('Saúde',['farmacia','Farmácia perto',Pill],['socorros','Primeiros socorros',HeartPulse]),
...g('Estudo',['dicionario','Dicionário',BookA],['flashcards','Flashcards',Layers],['enem','Simulado ENEM',GraduationCap],['contador','Contar palavras',Type]),
...g('Jogos',['xadrez','Xadrez',Crown],['quiz','Quiz',ListChecks],['palavras','Jogos de palavras',Puzzle]),
...g('Som',['radio','Rádio',Radio],['relaxar','Sons para relaxar',Waves]),
]
