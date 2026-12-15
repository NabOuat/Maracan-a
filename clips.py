"""Vidéos du site depuis la bande-annonce : plans rapprochés seulement pour l'accueil."""
import subprocess as s
source='../build/trailer/quartiers01/master.avi'
cuts=[(10.1,3.2),(19,1.6),(24.3,3),(30.1,1.5),(37.4,.9),(47.1,3.3)]
def accueil(sortie,vue,crf):
 args=['ffmpeg','-v','error','-y']
 for a,b in cuts:args+=['-ss',str(a),'-t',str(b),'-i',source]
 n=len(cuts)
 filtres=';'.join(f'[{i}:v]crop=1920:940:0:70,{vue},fps=24,setsar=1,format=yuv420p,setpts=PTS-STARTPTS[v{i}]' for i in range(n))
 s.run(args+['-filter_complex',filtres+';'+''.join(f'[v{i}]' for i in range(n))+f'concat=n={n}:v=1:a=0[out]','-map','[out]','-an','-c:v','libx264','-crf',str(crf),'-preset','slow','-movflags','+faststart','public/'+sortie],check=True)
accueil('court.mp4','scale=1280:628',28)
accueil('court-mobile.mp4','crop=1254:940,scale=512:384',33)
s.run(['ffmpeg','-v','error','-y','-i',source,'-vf','scale=1280:720,format=yuv420p','-c:v','libx264','-crf','27','-preset','slow','-c:a','aac','-b:a','128k','-movflags','+faststart','public/derbys.mp4'],check=True)
