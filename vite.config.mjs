import {defineConfig,loadEnv} from 'vite'
import {inbox} from './inbox.mjs'
function setup(server){
 const api=inbox()
 server.middlewares.use(api.handler)
 server.httpServer?.once('close',api.close)
}
// Les aperçus de partage demandent une adresse complète : VITE_SITE_URL, sans barre finale.
export default defineConfig(({mode})=>({plugins:[{name:'community',configureServer:setup,configurePreviewServer:setup,
 transformIndexHtml:html=>html.replaceAll('__SITE__',(loadEnv(mode,process.cwd()).VITE_SITE_URL||'').replace(/\/$/,''))}]}))
