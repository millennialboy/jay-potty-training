"""Cut and grade the clips of the "Bedtime routine" film. Same table as cut_morning.py, which holds cut().
raw/tablet.mp4 and tabletoff.mp4 (dark screen only, forwards then backwards) are Pexels 7341924 with a drawn game, a pause sign and a dark screen tracked onto the tablet (cut_bedtime_tablet.py)."""
import sys
from concurrent.futures import ThreadPoolExecutor
import cut_morning as m
R,M=m.R,m.M
m.O='/home/user/jay-potty-training/film/bedtime/'
NIGHT="eq=gamma=.8:saturation=.6,curves=all='0/0 1/.42',colorbalance=rs=-.05:bs=.08:rm=-.08:bm=.1:rh=-.05:bh=.07"
m.C={'night':(M+'7164570',5.2,3.6,None,'eq=gamma=.92:saturation=.82',20,0),
'room':(M+'7164570',10.4,8,None,'eq=gamma=.92:saturation=.82',30,0),
'tablet':(M+'tablet',0,5.5,None,'eq=gamma=.9:saturation=.95,colorbalance=rm=.03:bm=-.04',20,0),
'tabletoff':(M+'tabletoff',0,3.5,None,'eq=gamma=.9:saturation=.95,colorbalance=rm=.03:bm=-.04',20,0),
'basket':(M+'4555174',.2,4.8,(1080,608,1010,1552),'eq=gamma=1.25:saturation=.9,colorbalance=rm=.03:bm=-.03',25,0),
'door':m.C['door'],'toilet':m.C['toilet'],'sink':m.C['sink'],'wet':m.C['wet'],'paste':m.C['paste'],
'rinse':(M+'5422186',8.8,3.1,None,m.BRUSH,25,0),
'lay':(M+'8346823',10.9,7.7,(2700,1519,350,641),m.WHITE,20,1),
'lamp':(M+'4623153',3,8,(2160,1215,0,1000),'eq=gamma=1.05:saturation=.95',25,0),
'dark':(M+'7749078',0,12,None,NIGHT,30,0)}
with ThreadPoolExecutor(2) as p: list(p.map(m.cut,sys.argv[1:] or m.C))
