from pathlib import Path
import json,re,shutil
from functools import cache
from PIL import Image
root=Path(__file__).resolve().parent
data=root.parent/'data'
assets=root.parent/'assets'
@cache
def asset(src,kind,key):
    dest=root/'public'/kind
    dest.mkdir(exist_ok=True)
    if src.exists() and kind=='badges':
        im=Image.open(src).convert('RGBA');im.thumbnail((256,256),Image.LANCZOS)
        im.save(dest/(key+'.webp'),quality=84,method=6)
        return '/badges/'+key+'.webp'
    if src.exists() and kind=='fields':
        im=Image.open(src).convert('RGB');im.thumbnail((960,960),Image.LANCZOS)
        im.save(dest/(key+'.webp'),quality=74,method=6)
        return '/fields/'+key+'.webp'
    if src.exists():
        shutil.copyfile(src,dest/(key+src.suffix))
        return '/'+kind+'/'+key+src.suffix
def read(name):return (data/name).read_text(encoding='utf-8-sig')
nations={}
for k,name,abbr,flag in re.findall(r'"(\w+)": \{"nom": "([^"]+)", "sigle": "([^"]+)", "drapeau": "([^"]+)"',read('nationalites.gd')):
    nations[k]=[name,abbr,asset(assets/'externes/drapeaux'/(flag+'.png'),'flags',k),flag]
clubs={}
for code in 'ci sn cm fr en es it de'.split():
    league=json.loads(read('ligue_'+code+'.json'))
    clubs[code]=[]
    for div,keys in enumerate(league['divisions'].values(),1):
        for key in keys:
            d=league['clubs'].get(key)
            if not d:
                block=read('clubs.gd').split('"'+key+'": {')[1].split('"joueurs"')[0]
                d=dict(re.findall(r'"(\w+)": "([^"]+)"',block))
                rgb=block.split('"couleur": Color(')[1].split(')')[0]
                d['couleur']=''.join(f'{round(float(channel)*255):02x}' for channel in rgb.split(',')[:3])
            badge=asset(assets/'ui/clubs'/(key+'.png'),'badges',key)
            sid=key if key in ('marcory','port_bouet') else d['stade']
            field=asset(assets/'ui/stades'/(sid+'.jpg'),'fields',sid)
            clubs[code].append([key,d['court'],d['nom'],d.get('ville',d['court']),div,badge,field,d.get('sigle',d['court'][:3]),d.get('couleur','284adc'),d.get('devise','')])
    print(code,nations[code],len(clubs[code]))
# Devises traduites : les mêmes que dans le jeu.
po=(root.parent/'traductions/en.po').read_text(encoding='utf8')
devises={}
for k in {c[9] for v in clubs.values() for c in v if c[9]}:
    m=re.search(r'^msgid "'+re.escape(k)+r'"\r?\nmsgstr "(.+)"',po,re.M)
    if m:devises[k]=m[1]
print(len(nations),len(devises))
(root/'catalog.json').write_text(json.dumps(dict(nations=nations,clubs=clubs,devises=dict(sorted(devises.items()))),ensure_ascii=False),encoding='utf8')
