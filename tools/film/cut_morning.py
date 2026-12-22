"""Cut and grade the clips of the "Morning routine" film. Source ids are Pexels videos (4K versions where the crop is tight).
name: (file, start, length, crop w,h,x,y or None, grade, out fps [source frames kept], reverse)"""
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
R='/home/user/film/raw/';M='/home/user/film/mb/raw/';O='/home/user/jay-potty-training/film/morning/'
ROOM='eq=gamma=1.12:contrast=1.03:saturation=1.1,colorbalance=rm=.01:bm=-.01'
BATH='eq=gamma=.90:saturation=.78:contrast=1.0,colorbalance=rm=-.02:bm=.02'
BASIN='eq=gamma=1.22:saturation=.85:contrast=1.04,colorbalance=rm=-.02:bm=.03'
BRUSH='eq=saturation=.82:gamma=.97'
WARM='eq=gamma=1.15:saturation=.85,colorbalance=rm=.01:bm=-.02'
WHITE='eq=gamma=.86:saturation=1.05,colorbalance=rm=.02:bm=-.03'
C={'bed':(M+'7749078',0,12,None,WHITE,30,0),
'ring':(M+'7164568',2,7,(1600,900,200,90),WARM,30,0),
'off':(M+'7164569',3.55,4.4,(1280,720,300,300),'eq=gamma=1.35:saturation=.85',30,0),
'door':(R+'bath4k',0,9,None,BATH,30,0),
'toilet':(R+'bath4k',6.5,10.4,(1920,1080,860,1080),BATH,24,0),
'sink':(R+'bath4k',6.5,10.4,(1760,990,2080,900),BATH,24,0),
'towel':(R+'bath4k',0,8,(1280,720,2060,560),BATH,30,0),
'cup':(M+'9786447',0,4.4,(2160,1215,0,1230),BASIN,20,0),
'splash':(M+'9786454',.6,4.9,(2160,1215,0,1000),BASIN,22,0),
'clothes':(M+'8346823',10.9,5.9,(2700,1519,350,641),WHITE,25,0),
'bowl':(M+'8503214',5.6,4.5,(720,405,560,675),WHITE,25,0),
'drink':(M+'855732',2.2,5.6,(1440,810,60,140),'eq=saturation=.75:gamma=1.05',30,0),
'wet':(M+'5422184',.1,2.6,None,BRUSH,25,0),
'paste':(M+'5422184',3.0,1.9,None,BRUSH,20,0),
'pack':(R+'5182805',9.6,8,(880,495,690,585),ROOM,26,0),
'walk':(R+'5183601',0,5.5,None,'eq=gamma=1.05:saturation=1.0',30,0)}
def cut(n):
    f,a,d,c,g,fps,rev=C[n];v=[]
    src=eval(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=r_frame_rate','-of','csv=p=0',f+'.mp4'],capture_output=True,text=True).stdout.strip().strip(','))
    if c: v.append('crop=%d:%d:%d:%d'%c)
    v+=['scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos','crop=1280:720']
    if rev: v.append('reverse')
    if abs(fps-src)>.1: v.append(f'setpts=PTS*{src}/{fps}')
    v+=[g,'format=yuv420p']
    subprocess.run(['ffmpeg','-y','-loglevel','error','-threads','2','-ss',str(a),'-t',str(d),'-i',f+'.mp4','-an','-vf',','.join(v),'-r',str(fps),'-threads','2','-c:v','libx264','-preset','slow','-crf','24','-maxrate','1800k','-bufsize','3600k','-g',str(fps),'-movflags','+faststart',O+n+'.mp4'],check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','0.05','-i',O+n+'.mp4','-frames:v','1','-q:v','4',O+n+'.jpg'],check=True)
if __name__=='__main__':
    with ThreadPoolExecutor(2) as p: list(p.map(cut,sys.argv[1:] or C))
