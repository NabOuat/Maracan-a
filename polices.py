"""Polices du site : WOFF2 réduites au latin, depuis assets/polices."""
from fontTools import subset
for nom,sortie in(('Outfit.ttf','outfit'),('BarlowCondensed-BlackItalic.ttf','score')):
    subset.main(['../assets/polices/'+nom,'--unicodes=U+0020-007E,U+00A0-017F,U+0218-021B,U+1E00-1EFF,U+2010-2026,U+2039-203A,U+20AC,U+2192,U+2212','--layout-features=kern,liga,mark,mkmk,ccmp,locl','--flavor=woff2','--output-file=public/'+sortie+'.woff2'])
