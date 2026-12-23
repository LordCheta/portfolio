# Cuts src/lib/fonts/allo-sharp.woff2 from Allo 1.2.5 (npm allo-font): roundness
# fixed at 0, Latin and the symbols used by Icon.svelte. Needs fonttools and brotli.
# python cut-font.py AlloVariable.woff2 allo-sharp.woff2

import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
f=TTFont(sys.argv[1]); f=instancer.instantiateVariableFont(f,{'ROND':0,'opsz':(9,14,32)})
o=subset.Options(); o.layout_features=['*']; o.flavor='woff2'; o.name_IDs=['*']
s=subset.Subsetter(o); s.populate(unicodes=[*range(0x20,0x180),*range(0x2010,0x2030),0x2032,0x2033,0x20ac,0x20a6,0x20bf,0x2122,*range(0x2190,0x219a),0x21ba,0x21bb,0x2212,0x2260,0x2264,0x2265,0x2248,0x25b6,0x25b8,0x26a0,0x2713,0x2715]); s.subset(f)
f.flavor='woff2'; f.save(sys.argv[2])
