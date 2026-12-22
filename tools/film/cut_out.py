"""Cut and grade the clips of the "Find the toilet" film (cut_busy.py uses the same helpers).
Video: name: (pexels id, start, length, crop w,h,x,y or None, extra filter + grade, out fps [all source frames kept], source fps)
Photo: name: (pexels photo id, seconds, first crop x,y,w, last crop x,y,w, grade)   a slow camera move over a still photo"""
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
R='/home/user/film/ob/raw/';F='/home/user/jay-potty-training/film/'
MALL='eq=gamma=.98:saturation=.82,colorbalance=rm=-.02:bm=.05:bh=.04'
WATCH='eq=saturation=.95:gamma=.97,colorbalance=rm=.03:gm=.005:bm=-.045:rh=.02:bh=-.04'
WARM='eq=saturation=.9:gamma=1.0,colorbalance=rm=.025:bm=-.03:rh=.015:bh=-.03'
WALK='eq=gamma=1.1:contrast=1.03:saturation=.95,colorbalance=rm=.01:bm=-.03'
V={'walk':('5183601',0,8.5,None,WALK,30,30),
'mall':('4750061',19.4,6.5,(1095,616,185,90),MALL,20,30),
'path':('4750084',28.2,5.3,(1560,878,150,202),MALL,17,25),
'watch':('9130464',0,13,None,WATCH,30,30),
'soft':('4750061',5.5,14,None,'gblur=sigma=26,'+MALL,25,30),
'staff':('6685167',8,8,(2060,1160,1780,1000),'eq=gamma=.95:saturation=.95',20,30)}
P={'sign':('L16978884',9,(0,860,2240),(330,1010,1520),WARM),
'lift':('L10386682',5,(0,490,1400),(60,530,1270),'eq=saturation=.95'),
'stalls':('L13181569',16,(0,130,2300),(260,250,1640),WARM+',eq=gamma=.93')}
CRF,RATE='24','1800'
def enc(inp,vf,fps,o,stdin=None):
    c=['ffmpeg','-y','-loglevel','error','-threads','2',*inp,'-an','-vf',vf+',format=yuv420p','-r',str(fps),'-c:v','libx264','-threads','2','-preset','slow','-crf',CRF,'-maxrate',RATE+'k','-bufsize','3600k','-g',str(fps),'-movflags','+faststart',o+'.mp4']
    p=subprocess.Popen(c,stdin=subprocess.PIPE if stdin else None)
    if stdin:
        for b in stdin: p.stdin.write(b)
        p.stdin.close()
    if p.wait(): raise SystemExit(o)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','0.05','-i',o+'.mp4','-frames:v','1','-q:v','4',o+'.jpg'],check=True)
def video(o,s):
    f,a,d,c,g,fps,src=s;v=[]
    if c: v.append('crop=%s:%s:%s:%s'%tuple(c))
    if fps!=src: v.append(f'setpts=PTS*{src}/{fps}')
    enc(['-ss',str(a),'-t',str(d),'-i',R+f+'.mp4'],','.join(v+['scale=1280:720:flags=lanczos',g]),fps,o)
def photo(o,s):
    from PIL import Image
    f,d,a,b,g=s;im=Image.open(R+f+'.jpg').convert('RGB');n=int(d*30)
    def gen():
        for i in range(n):
            t=i/(n-1);x,y,w=[p+(q-p)*t for p,q in zip(a,b)];k=w/1280
            yield im.transform((1280,720),Image.AFFINE,(k,0,x,0,k,y),Image.BICUBIC).tobytes()
    enc(['-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','30','-i','-'],g,30,o,gen())
def run(les,V,P):
    import os;os.makedirs(F+les,exist_ok=True);names=sys.argv[1:] or [*V,*P]
    with ThreadPoolExecutor(2) as p: list(p.map(lambda n:(video if n in V else photo)(F+les+'/'+n,(V if n in V else P)[n]),names))
if __name__=='__main__': run('out',V,P)
