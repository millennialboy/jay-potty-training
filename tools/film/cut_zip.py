"""Cut and grade the clips of the "Zips and buttons" film. Source ids are Pexels videos.
name: (file, start, length, crop filter or None, grade, source fps, out fps [source frames kept], reverse)
c1-c4.jpg are pictures of the cartoon steps, for the recap (shots of zip.html)."""
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
R='/home/user/film/zip/raw/';O='/home/user/jay-potty-training/film/zip/'
ROOM='eq=gamma=1.12:contrast=1.03:saturation=1.1,colorbalance=rm=.01:bm=-.01'
SAND='eq=gamma=1.2:saturation=.95'
C={'room':('5182804',0,15,None,ROOM,30,24,0),
'bag':('5184435',18.6,9.9,'crop=1080:607:0:1000','eq=gamma=1.35:contrast=1.05:saturation=1.1,colorbalance=rm=.02:bm=-.02',30,24,0),
'shoes':('5184433',0,7,'crop=800:450:60:1330','eq=gamma=1.12,colorbalance=rm=.03:gm=.01:bm=-.05',30,30,0),
'jeans':('7792882',0,12.5,None,'eq=gamma=1.1:saturation=.9',30,24,0),
'zipup':('4201601',0.2,4.3,None,'eq=gamma=.96',25,20,0),
'press':('8994976',0.4,2.9,'crop=1080:607:0:800',SAND,25,20,0),
'rip':('8994976',1.9,1.5,'crop=1080:607:0:800',SAND,25,20,1)}
def cut(n):
    f,a,d,c,g,src,fps,rev=C[n];v=[]
    if rev: v+=['reverse','setpts=PTS-STARTPTS']
    if c: v.append(c)
    if fps!=src: v.append(f'setpts=PTS*{src}/{fps}')
    v+=['scale=1280:720:flags=lanczos,setsar=1',g,'format=yuv420p']
    subprocess.run(['ffmpeg','-y','-loglevel','error','-threads','2','-ss',str(a),'-t',str(d),'-i',R+f+'.mp4','-an','-vf',','.join(v),'-r',str(fps),'-c:v','libx264','-threads','2','-preset','slow','-crf','25','-maxrate','1500k','-bufsize','3000k','-g',str(fps),'-movflags','+faststart',O+n+'.mp4'],check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',{'zipup':'2.5','press':'1.2','bag':'7'}.get(n,'0.05'),'-i',O+n+'.mp4','-frames:v','1','-q:v','4',O+n+'.jpg'],check=True)
if __name__=='__main__':
    with ThreadPoolExecutor(2) as p: list(p.map(cut,sys.argv[1:] or C))
