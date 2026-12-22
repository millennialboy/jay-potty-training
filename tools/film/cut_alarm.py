"""Cut and grade the clips of the "Body alarm" film. Source ids are Pexels videos (bath4k = 15887134).
name: (file, start, length, crop filter or None, grade, source fps, out fps [source frames kept], reverse)"""
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
R='/home/user/film/alarm/raw/';O='/home/user/jay-potty-training/film/alarm/'
OUT='eq=gamma=1.05:contrast=1.02:saturation=1.0,colorbalance=rm=.03:gm=.01:bm=-.05:rh=.01:bh=-.03'
BATH='eq=gamma=.90:saturation=.78:contrast=1.0,colorbalance=rm=-.02:bm=.02'
LID='colorchannelmixer=rr=.86:gg=1.0:bb=1.40,eq=saturation=.45:gamma=1.22:contrast=1.06'
C={'walk':('5183601',0,5,None,OUT,30,30,0),
'path':('5183601',13.5,6,None,OUT,30,30,0),
'game':('5184433',0,14,'crop=800:450:110:703',OUT,30,24,0),
'hands':('5184433',0,14,'crop=680:383:170:707',OUT,30,24,0),
'tell':('5184346',0,8.9,'crop=1400:787:480:293',OUT,30,24,0),
'leave':('5184352',4,4.1,None,'eq=gamma=1.25:contrast=1.02',30,30,0),
'door':('bath4k',0,9,None,BATH,30,24,0),
'inside':('bath4k',7,10,None,BATH,30,24,0),
'toilet':('bath4k',6.5,10.4,'crop=1920:1080:860:1080',BATH,30,24,0),
'lid':('7593981',1.3,5.0,'crop=1440:1180:0:1290',LID,24,18,1),
'clock':('7555164',0,8,'crop=1536:864:80:216','eq=saturation=.95',24,24,0),
'bed':('7749078',0,6,None,'eq=gamma=.92:saturation=.95',30,30,0),
'meal':('8107405',3,6,'crop=1920:1080:64:0','eq=saturation=.9:gamma=.97',25,25,0),
'night':('6114429',1,8,'crop=1080:607:0:900','null',25,25,1)}
def cut(n):
    f,a,d,c,g,src,fps,rev=C[n];v=[]
    if rev: v+=['reverse','setpts=PTS-STARTPTS']
    if c: v.append(c)
    if fps!=src: v.append(f'setpts=PTS*{src}/{fps}')
    # the lid clip is upright: it plays in a white frame over the blurred bathroom, so that lid and seat both show
    if n=='lid': v+=['scale=684:560:flags=lanczos,setsar=1',g,'pad=700:576:8:8:white[p];movie='+O+'toilet.jpg,scale=1280:720,boxblur=12,eq=brightness=-.06[q];[q][p]overlay=384:44','format=yuv420p']
    else: v+=['scale=1280:720:flags=lanczos,setsar=1',g,'format=yuv420p']
    subprocess.run(['ffmpeg','-y','-loglevel','error','-threads','2','-ss',str(a),'-t',str(d),'-i',R+f+'.mp4','-an','-vf',','.join(v),'-r',str(fps),'-c:v','libx264','-threads','2','-preset','slow','-crf','26','-maxrate','1200k','-bufsize','2400k','-g',str(fps),'-movflags','+faststart',O+n+'.mp4'],check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',{'lid':'3','night':'1'}.get(n,'0.05'),'-i',O+n+'.mp4','-frames:v','1','-q:v','4',O+n+'.jpg'],check=True)
if __name__=='__main__':
    with ThreadPoolExecutor(2) as p: list(p.map(cut,sys.argv[1:] or C))
