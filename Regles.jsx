import React,{useState} from 'react'
import {ChevronDown} from 'lucide-react'
// Petit terrain qui montre la règle ouverte : positions de ton équipe (le premier est le défenseur du but).
const places=[
 [[150,402],[85,318],[215,318],[70,205],[230,205],[150,130]],
 [[150,236],[150,402],[215,318],[70,205],[230,205],[150,130]],
 [[150,402],[95,300],[205,300],[326,205],[200,180],[130,140]]]
const eux=[[150,38],[90,112],[214,108],[112,186],[196,238]]
const ballons=[[168,118],[168,222],[210,262]]
export function Regles({t}){
 const [i,ouvrir]=useState(0)
 const regles=[[t('Les formats','Match formats'),t('À cinq ou à six par équipe, un joueur défend le but. Choisis ta formation avant le coup d’envoi.','Play with five or six players per team, including one goal defender. Set your formation before kick-off.')],
 [t('Le défenseur du but','The goal defender'),t('Il bloque debout, sans les mains et sans plonger. S’il monte, le coéquipier le plus proche vient couvrir le but.','Stay on your feet. No hands, no diving. When the defender goes forward, the closest teammate covers the goal.')],
 [t('Le carton bleu','The blue card'),t('Le joueur sanctionné quitte temporairement le terrain. À son équipe de tenir en infériorité numérique.','A blue card sends a player off temporarily. The rest of the team has to hold on until they return.')]]
 const va=([x,y])=>({transform:`translate(${x}px,${y}px)`})
 return <section id="jeu"><div><div className="kicker">{t('Le jeu','The game')}</div><h2>{t('Le maracana','Maracana')}<br/><em>{t('à l’ivoirienne.','Ivorian style.')}</em></h2>
 <div className="regles">{regles.map(([a,b],j)=><details key={a} open={i===j}><summary onClick={e=>{e.preventDefault();ouvrir(j)}}>{a}<ChevronDown/></summary><p>{b}</p></details>)}</div></div>
 <svg className="schema" viewBox="-6 -14 366 468" role="img" aria-label={t('Schéma : ','Diagram: ')+regles[i][0]}>
 <path d="M0 0H300V440H0Z" fill="#b5532a"/>
 <g fill="none" stroke="#fff8e9" strokeWidth="4"><path d="M0 0H300V440H0ZM0 220H300M85 0V62H215V0M85 440V378H215V440"/><circle cx="150" cy="220" r="42"/></g>
 <path d="M115 0V-12H185V0M115 440V452H185V440" fill="none" stroke="#ff5f8f" strokeWidth="5"/>
 {eux.map(p=><circle key={p} cx={p[0]} cy={p[1]} r="12" fill="#16171c" stroke="#fff8e9" strokeWidth="3"/>)}
 {places[i].map((p,j)=><g key={j} className="pion" style={va(p)}><circle r="15" fill={j?'#ff8a3c':'#fff8e9'} stroke="#16171c" strokeWidth="4" strokeDasharray={i===0&&j===5?'7 5':undefined}/>{j===3&&<rect className={'bleu'+(i===2?' on':'')} x="8" y="-34" width="17" height="24" rx="2" fill="#2f8bff" stroke="#fff" strokeWidth="2"/>}</g>)}
 <circle className="pion" r="6.5" style={va(ballons[i])} fill="#fff" stroke="#16171c" strokeWidth="2.5"/></svg></section>
}
