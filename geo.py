"""Carte de Babi : communes et lagune depuis les données OpenStreetMap (ODbL) du projet Abidjan_OpenWorld.
Port-Bouët, la côte et les ponts ne sont pas dans ces fichiers : ils sont tracés à la main."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent
osm=root.parents[1]/'Abidjan_OpenWorld/tools/osm_raw'
X0,Y0,K=-4.1,5.47,4000
px=lambda p:(round((min(-3.7,max(-4.3,p[0]))-X0)*K,1),round((Y0-p[1])*K,1))
def rings(members):
    segs=[[(p['lon'],p['lat']) for p in m['geometry'] if p] for m in members if m.get('geometry')]
    out=[]
    while segs:
        r=segs.pop(0)
        while r[0]!=r[-1]:
            i=next((i for i,s in enumerate(segs) if r[-1] in(s[0],s[-1])),None)
            if i is None:break
            s=segs.pop(i);r+=(s if s[0]==r[-1] else s[::-1])[1:]
        out.append(r)
    return out
def simple(pts,tol):
    if len(pts)<3:return pts
    (ax,ay),(bx,by)=pts[0],pts[-1];dx,dy=bx-ax,by-ay;n=(dx*dx+dy*dy)**.5
    d=[abs(dy*(x-ax)-dx*(y-ay))/n if n else ((x-ax)**2+(y-ay)**2)**.5 for x,y in pts]
    i=max(range(len(pts)),key=d.__getitem__)
    return [pts[0],pts[-1]] if d[i]<tol else simple(pts[:i+1],tol)[:-1]+simple(pts[i:],tol)
def path(r,tol=2.2,fermer=True):
    p=simple([px(q) for q in r],tol)
    return 'M'+' '.join(f'{x:g},{y:g}' for x,y in p)+('Z' if fermer else '')
def taille(r):
    p=[px(q) for q in r];return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:])))/2
ids={'Treichville':'treichville','Le Plateau':'plateau','Marcory':'marcory','Cocody':'cocody','Koumassi':'koumassi',
     'Attécoubé':'attecoube','Adjamé':'adjame','Yopougon':'yopougon','Abobo':'abobo'}
communes={}
for e in json.loads((osm/'communes.json').read_text(encoding='utf8'))['elements']:
    k=ids.get(e['tags'].get('name'))
    if k:communes[k]=path(rings([m for m in e['members'] if m['type']=='way'])[0])
lagune=next(e for e in json.loads((osm/'abidjan.json').read_text(encoding='utf8'))['elements'] if e['type']=='relation' and e.get('tags',{}).get('name')=='Lagune Ébrié')
contours=rings([m for m in lagune['members'] if m['role']=='outer'])+[r for r in rings([m for m in lagune['members'] if m['role']=='inner']) if taille(r)>120]
cote=[(-4.3,5.212),(-4.112,5.2345),(-4.034,5.2435),(-3.985,5.2465),(-3.95,5.2475),(-3.905,5.244),(-3.8,5.222),(-3.7,5.196)]
communes={'port_bouet':path([(-4.034,5.2435),(-4.032,5.268),(-4.005,5.288),(-3.96,5.285),(-3.93,5.3),(-3.872,5.29),(-3.865,5.23),(-3.95,5.23),(-4.034,5.2435)],0),**communes}
ponts=[[(-4.04,5.337),(-4.029,5.3425)],[(-4.019,5.3145),(-4.014,5.3108)],[(-4.0115,5.3175),(-4.003,5.3148)],[(-4.013,5.3245),(-4.0075,5.3285)],[(-3.9825,5.329),(-3.9845,5.311)],[(-3.9965,5.2815),(-3.9955,5.277)]]
(root/'babi.json').write_text(json.dumps(dict(
    communes=communes,
    lagune=''.join(path(r) for r in contours)+path([(-4.0155,5.268),(-4.0115,5.268),(-4.008,5.244),(-4.012,5.244),(-4.0155,5.268)],0),
    ocean=path(cote,0,False)+' 1600,1900 -800,1900Z',
    cote=path(cote,0,False),
    ponts=[path(p,0,False) for p in ponts]),ensure_ascii=False),encoding='utf8')
