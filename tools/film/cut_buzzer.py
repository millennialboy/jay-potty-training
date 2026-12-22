"""Cut and grade the clips of the "Toilet buzzer" film. Source ids are Pexels videos.
name: (file, start, length, crop w,h,x,y or None, grade, out fps [source frames kept], reverse)"""
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
R='/home/user/film/raw/';O='/home/user/jay-potty-training/film/buzzer/'
ROOM='eq=gamma=1.12:contrast=1.03:saturation=1.1,colorbalance=rm=.01:bm=-.01'
BATH='eq=gamma=.90:saturation=.78:contrast=1.0,colorbalance=rm=-.02:bm=.02'
DESK='eq=gamma=1.06:contrast=1.03:saturation=1.0,colorbalance=rm=.015:gm=.012:bm=-.05:bh=-.03'
WATCH='eq=saturation=.95:gamma=.97,colorbalance=rm=.03:gm=.005:bm=-.045:rh=.02:bh=-.04'
C={'room':('5182804',0,15,None,ROOM,24,0),
'read':('5182688',0,13.5,None,ROOM,30,0),
'page':('5182803',.6,8,(1200,675,700,405),DESK,30,0),
'watch':('9130464',0,13,None,WATCH,30,0),
'down':('5182805',2.95,2.85,(1030,580,600,500),ROOM,20,1),
'write':('5182683',0,16,(1000,562,430,518),DESK,30,0),
'door':('bath4k',0,9,None,BATH,30,0),
'inside':('bath4k',7,10,None,BATH,30,0),
'toilet':('bath4k',6.5,10.4,(1920,1080,860,1080),BATH,24,0),
'sink':('bath4k',6.5,10.4,(1760,990,2080,900),BATH,24,0)}
def cut(n):
    f,a,d,c,g,fps,rev=C[n];v=[]
    if rev: v.append('reverse')
    if c: v.append('crop=%d:%d:%d:%d'%c)
    if fps!=30: v.append(f'setpts=PTS*30/{fps}')
    v+=['scale=1280:720:flags=lanczos',g,'format=yuv420p']
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(a),'-t',str(d),'-i',R+f+'.mp4','-an','-vf',','.join(v),'-r',str(fps),'-c:v','libx264','-preset','slow','-crf','24','-maxrate','1800k','-bufsize','3600k','-g',str(fps),'-movflags','+faststart',O+n+'.mp4'],check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','0.05','-i',O+n+'.mp4','-frames:v','1','-q:v','4',O+n+'.jpg'],check=True)
with ThreadPoolExecutor(4) as p: list(p.map(cut,sys.argv[1:] or C))
