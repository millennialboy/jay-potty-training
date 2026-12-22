"""Draw a game, a pause sign and a dark screen onto the tablet in Pexels 7341924 (needs opencv-python-headless, numpy, Pillow).
Run in a scratch folder: ffmpeg -ss 12.4 -i 7341924.mp4 -t 7.4 -q:v 2 tab/%04d.jpg, then this script (writes tabo/%04d.png), then
ffmpeg -framerate 25 -i tabo/%04d.png tablet.mp4, and tabletoff.mp4 from frame 143 on, forwards then reversed."""
import cv2,numpy as np,glob,math,subprocess,os
from PIL import Image,ImageDraw
F=[cv2.imread(f) for f in sorted(glob.glob('tab/*.jpg'))]
S=1.024
Q=np.float32([(88,92),(845,-261),(1442,655),(775,1138)])*S
W,H=900,1200
A=cv2.getPerspectiveTransform(np.float32([(0,0),(W,0),(W,H),(0,H)]),Q)
g=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in F]
m=np.zeros_like(g[0]);cv2.fillConvexPoly(m,np.int32(Q),255)
p0=cv2.goodFeaturesToTrack(g[0],500,.02,12,mask=m);p=p0.copy();ok=np.ones(len(p),bool);Hs=[np.eye(3)]
for i in range(1,len(g)):
    n,s,_=cv2.calcOpticalFlowPyrLK(g[i-1],g[i],p,None,winSize=(31,31),maxLevel=4);ok&=s.ravel()==1;p=n
    h,inl=cv2.findHomography(p0[ok],p[ok],cv2.RANSAC,3);Hs.append(h)
    # refine directly against the first frame, to stop drift
    pr=cv2.perspectiveTransform(p0,h).astype(np.float32)
    n2,s2,_=cv2.calcOpticalFlowPyrLK(g[0],g[i],p0,pr.copy(),winSize=(25,25),maxLevel=2,flags=cv2.OPTFLOW_USE_INITIAL_FLOW);k=s2.ravel()==1
    h2,i2=cv2.findHomography(p0[k],n2[k],cv2.RANSAC,2.5)
    if h2 is not None and i2.sum()>40: Hs[-1]=h2;p=cv2.perspectiveTransform(p0,h2).astype(np.float32)
    if i%30==0: print(i,int(i2.sum()),k.sum())
N=len(F);PAUSE,OFF=int(N*.505),int(N*.775)
def art(i):
    im=Image.new('RGB',(W,H),'#8fd2f7');d=ImageDraw.Draw(im);t=min(i,PAUSE)/20
    d.ellipse((620,120,780,280),fill='#ffd86b')
    for x,y in((100,220),(480,360)):
        x=(x-t*18)%1100-150;d.ellipse((x,y,x+150,y+70),fill='#fff');d.ellipse((x+50,y-35,x+140,y+60),fill='#fff')
    for k in range(5): 
        x=(k*330-t*60)%1650-350;d.ellipse((x,760,x+460,1220),fill='#6cc38f')
    d.rectangle((0,960,W,H),fill='#3fae7c');d.rectangle((0,960,W,990),fill='#6fd6a4')
    for k in range(5):
        x=(k*300-t*150)%1500-200;y=640
        if x<270 and x>150:continue
        d.ellipse((x,y,x+80,y+80),fill='#ffc928',outline='#e0a400',width=8)
        d.rectangle((x+140,890,x+220,962),fill='#c08a5a',outline='#a8744a',width=6)
    y=880-abs(math.sin(t*2.6))*260
    d.ellipse((220,y,340,y+120),fill='#ff7a45',outline='#e5632f',width=6);d.ellipse((280,y+35,300,y+58),fill='#11313a');d.ellipse((314,y+35,332,y+58),fill='#11313a')
    if i>=PAUSE:
        im=Image.blend(im,Image.new('RGB',(W,H),'#11313a'),.45);d=ImageDraw.Draw(im);d.ellipse((290,440,610,760),fill='#fff')
        d.rounded_rectangle((375,520,430,680),12,fill='#ff7a45');d.rounded_rectangle((470,520,525,680),12,fill='#ff7a45')
    a=np.array(im)[:,:,::-1].astype(np.float32)
    if i>=OFF: a=a*max(0,1-(i-OFF+1)/3)+np.array((26,22,20))*min(1,(i-OFF+1)/3)
    return a
topm=np.zeros((H,W),np.float32);topm[-0:260,0:600]=1
os.makedirs('tabo',exist_ok=True)
for i,f in enumerate(F):
    M=Hs[i]@A;w=cv2.warpPerspective(art(i),M,(f.shape[1],f.shape[0]),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    q=np.zeros((H,W),np.float32);q[3:-3,3:-3]=1
    a=cv2.warpPerspective(q,M,(f.shape[1],f.shape[0]))
    fl=f.astype(np.float32);bl=cv2.GaussianBlur(fl,(5,5),0);skin=np.clip((bl[:,:,2]-bl[:,:,0]-6)/14,0,1);skin=cv2.GaussianBlur(skin,(3,3),0)*(1-cv2.warpPerspective(topm,M,(f.shape[1],f.shape[0])))
    a=(cv2.GaussianBlur(a,(3,3),0)*(1-skin))[:,:,None]
    w=w*.88+8
    cv2.imwrite(f'tabo/{i+1:04d}.png',np.clip(fl*(1-a)+w*a,0,255).astype(np.uint8))
