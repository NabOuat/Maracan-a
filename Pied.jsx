import React,{useRef,useEffect} from 'react'
import {X,ArrowUp} from 'lucide-react'
import {confidentialite,contact,conservation} from './infos'

function Page({id,titre,t,children}){
 const ref=useRef()
 useEffect(()=>{
  const voir=()=>{if(location.hash==='#'+id)ref.current.showModal();else ref.current.close()}
  voir();addEventListener('hashchange',voir);return()=>removeEventListener('hashchange',voir)
 },[id])
 return <dialog ref={ref} className="page" onClose={()=>{if(location.hash==='#'+id)history.replaceState(null,'',' ')}} onClick={e=>{if(e.target===ref.current)ref.current.close()}}><div><button aria-label={t('Fermer','Close')} onClick={()=>ref.current.close()}><X/></button><h2>{titre}</h2>{children}</div></dialog>
}
export function Pied({t,logo}){
 return <><footer role="contentinfo"><div>{logo}<small>{t('Version alpha · Clubs, joueurs et compétitions fictifs','Alpha version · Fictional clubs, players and competitions')}</small></div>
 <nav aria-label={t('Pied de page','Footer')}>{contact&&<a href={'mailto:'+contact}>Contact</a>}{confidentialite&&<a href="#confidentialite">{t('Confidentialité','Privacy')}</a>}<a href="#credits">{t('Crédits','Credits')}</a><a href="#accueil">{t('Haut de page','Back to top')} <ArrowUp size={16}/></a></nav></footer>
 <Page id="credits" titre={t('Crédits','Credits')} t={t}>
 <p>{t('Carte de Babi : données','Babi map: data')} © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>, {t('licence ODbL.','ODbL licence.')}</p>
 <p>{t('Icônes des cartes : Lorc et Delapouite,','Card icons: Lorc and Delapouite,')} <a href="https://game-icons.net" target="_blank" rel="noreferrer">game-icons.net</a>, CC BY 3.0.</p>
 <p>{t('Polices','Fonts')} : Outfit, Barlow Condensed, SIL Open Font License.</p></Page>
 {confidentialite&&<Page id="confidentialite" titre={t('Confidentialité','Privacy')} t={t}>
 <p>{t('Ta carte est dessinée sur ton appareil. Rien n’est envoyé tant que tu ne proposes pas ta carte au jeu.','Your card is drawn on your device. Nothing is sent until you submit your card.')}</p>
 <p>{t('Si tu la proposes, nous conservons : pseudo, ville (si tu l’indiques), nationalité, club, poste et numéro. Nous nous en servons seulement pour étudier ta candidature.','If you submit it, we store: nickname, city (if given), nationality, club, position and number. We only use them to consider your application.')}</p>
 <p>{t('Les retours contiennent uniquement ton message et sa catégorie.','Feedback contains only your message and its category.')}</p>
 <p>{t(`Durée de conservation : ${conservation} mois.`,`Retention: ${conservation} months.`)}</p>
 <p>{t('Pour consulter ou effacer tes données, écris à','To access or delete your data, write to')} <a href={'mailto:'+contact}>{contact}</a>.</p></Page>}</>
}
