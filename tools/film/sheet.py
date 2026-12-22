"""contact sheets from Pexels ids: sheet.py out.jpg id id ...  (first/mid/late frame of each, labelled)"""
import sys,subprocess,io,os,json
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
C='/home/user/film/urls.json'
U=json.load(open(C)) if os.path.exists(C) else {}
def ok(u):
    r=subprocess.run(['curl','-sI','-m','15','-o','/dev/null','-w','%{http_code}',u],capture_output=True,text=True).stdout
    return r=='200'
def find(i):
    if i in U: return U[i]
    c=[f'https://videos.pexels.com/video-files/{i}/{i}-{q}_{d}_{f}fps.mp4' for f in (25,24,30,50,60) for q,ds in (('hd',('1920_1080','1080_1920','1080_2048','2048_1080')),('uhd',('2560_1440','1440_2560','1440_2732','2732_1440'))) for d in ds]
    for k in range(0,len(c),8):   # one connection reused for each group of eight guesses
        r=subprocess.run(['curl','-sI','-m','15']+sum([['-o','/dev/null',u] for u in c[k:k+8]],[])+['-w','%{http_code}\n'],capture_output=True,text=True).stdout.split()
        for u,x in zip(c[k:k+8],r):
            if x=='200': return u
    return None
def frames(i):
    u=find(i)
    if not u: return i,None,0,[]
    d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',u],capture_output=True,text=True).stdout.strip()
    d=float(d or 0);out=[]
    for p in (.1,.5,.9):
        b=subprocess.run(['ffmpeg','-loglevel','error','-ss',f'{d*p:.2f}','-i',u,'-frames:v','1','-vf','scale=-2:200','-f','mjpeg','-'],capture_output=True).stdout
        if b: out.append(Image.open(io.BytesIO(b)).convert('RGB'))
    return i,u,d,out
if __name__=='__main__':
    ids=sys.argv[2:]
    with ThreadPoolExecutor(8) as p: R=list(p.map(frames,ids))
    if os.path.exists(C): U={**json.load(open(C)),**U}
    U.update({i:u for i,u,_,_ in R if u}); json.dump(U,open(C,'w'))
    cells=[]
    for i,u,d,fr in R:
        if not fr: print(i,'none');continue
        w=sum(min(f.width,300) for f in fr);c=Image.new('RGB',(w+6,224),'white');x=0
        for f in fr:
            f=f.crop((max(0,(f.width-300)//2),0,max(0,(f.width-300)//2)+min(f.width,300),200));c.paste(f,(x,22));x+=f.width
        ImageDraw.Draw(c).text((2,3),f'{i} {d:.0f}s {u.split("-")[-1]}',fill='black');cells.append(c)
    W=1850;rows=[];x=y=0;pos=[]
    for c in cells:
        if x+c.width>W: x=0;y+=228
        pos.append((x,y));x+=c.width
    S=Image.new('RGB',(W,y+228),'white')
    for c,q in zip(cells,pos): S.paste(c,q)
    S.save(sys.argv[1],quality=85);print(sys.argv[1],S.size)
