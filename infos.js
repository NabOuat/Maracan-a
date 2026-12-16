// Tout ce qui manque reste masqué sur le site. La version Lite est servie par le site (lite.mjs). Les valeurs viennent de .env.local (voir .env.example).
const env=import.meta.env
export const jeux={android:env.VITE_APK_URL||'',web:env.VITE_LITE_URL||'/lite/index.html',pc:env.VITE_ITCH_URL||''}
export const reseaux={telegram:env.VITE_TELEGRAM_URL,tiktok:env.VITE_TIKTOK_URL,facebook:env.VITE_FACEBOOK_URL,x:env.VITE_X_URL,instagram:env.VITE_INSTAGRAM_URL,youtube:env.VITE_YOUTUBE_URL}
// Page de confidentialité et candidatures : affichées quand le contact et la durée sont connus.
export const contact=env.VITE_CONTACT||'',conservation=+env.VITE_CONSERVATION_MOIS||0
export const confidentialite=!!contact&&conservation>0
// Vraies nouvelles seulement : {date:'2026-12-15',titre:['Français','English'],texte:['…','…'],image:'/volley.webp',lien:'#jouer'}
export const actualites=[]
// Version à ouvrir sur cet appareil. Rien sur iPhone tant que la version navigateur n'y a pas été essayée.
export const appareil=/android/i.test(navigator.userAgent)?'android':(/iPad|iPhone|iPod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'ios':'pc'
export const jouer=appareil==='android'?jeux.android||jeux.web:appareil==='pc'?jeux.pc||jeux.web:''
export const jouable=Object.values(jeux).some(Boolean)
