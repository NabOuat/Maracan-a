import {defineConfig,loadEnv} from 'vite'
// La base n'est chargée que pour les serveurs locaux, jamais pendant la construction.
async function setup(server){
 const api=(await import('./inbox.mjs')).inbox()
 server.middlewares.use(api.handler)
 server.httpServer?.once('close',api.close)
}
// Les aperçus de partage demandent une adresse complète : VITE_SITE_URL, sans barre finale, ou l'adresse de production donnée par Vercel.
export default defineConfig(({mode})=>({plugins:[{name:'community',configureServer:setup,configurePreviewServer:setup,
 transformIndexHtml:html=>html.replaceAll('__SITE__',(loadEnv(mode,process.cwd()).VITE_SITE_URL||(process.env.VERCEL_PROJECT_PRODUCTION_URL?'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL:'')).replace(/\/$/,''))}]}))
