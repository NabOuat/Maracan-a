const rgb=c=>[0,2,4].map(i=>parseInt(c.replace('#','').slice(i,i+2),16)/255)
const hex=v=>'#'+v.map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')
export const lum=c=>{const [r,g,b]=rgb(c);return .2126*r+.7152*g+.0722*b}
export const sombre=(c,k)=>hex(rgb(c).map(x=>x*(1-k)))
// Texte posé sur une couleur de club, claire ou foncée.
export const texteSur=c=>lum(c)>.45?'#16171c':'#fff8e9'
// Couleur de club assombrie jusqu'à être lue sur un fond clair.
export function surClair(c,max=.42){c=hex(rgb(c));while(lum(c)>max)c=sombre(c,.12);return c}
// Écusson du club, ou écusson de secours à ses couleurs quand le jeu n'en a pas encore.
export function ecusson(team){
 if(team[5])return team[5]
 const c=hex(rgb(team[8])),t=texteSur(c),motif=[...team[0]].reduce((n,x)=>n+x.charCodeAt(0),0)%3
 const dessin=['M0 62L100 30V52L0 84Z','M22 0H38V100H22ZM62 0H78V100H62Z','M50 0H100V100H50Z'][motif]
 return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="256" height="256"><clipPath id="a"><path d="M50 7 87 16V52Q87 79 50 93 13 79 13 52V16Z"/></clipPath><path d="M50 2 92 12V52Q92 83 50 98 8 83 8 52V12Z" fill="#16171c"/><g clip-path="url(#a)"><path d="M0 0H100V100H0Z" fill="${c}"/><path d="${dessin}" fill="${sombre(c,.28)}"/><path d="M0 0H100V24H0Z" fill="#fff8e9"/></g><circle cx="50" cy="17" r="4.5" fill="#16171c"/><text x="50" y="66" text-anchor="middle" font-family="Outfit,Arial,sans-serif" font-weight="900" font-size="${team[7].length>3?24:30}" fill="${t}" stroke="${t==='#16171c'?c:'#16171c'}" stroke-width="3" paint-order="stroke">${team[7]}</text></svg>`)
}
