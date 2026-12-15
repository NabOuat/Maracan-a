// Dessine la carte hors du fil d'affichage : saisie et défilement ne l'attendent jamais.
import {renderCard} from './playerCard'
onmessage=async({data:{n,carte,options,png}})=>{
 try{
  const t=await renderCard(carte,options)
  if(png)postMessage({n,r:await t.convertToBlob({type:'image/png'})})
  else{const r=t.transferToImageBitmap();postMessage({n,r},[r])}
 }catch(e){postMessage({n,e:String(e)})}
}
