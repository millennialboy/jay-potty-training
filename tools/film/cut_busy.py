"""Cut and grade the clips of the "Busy toilets" film. Table format: see cut_out.py"""
import cut_out
from cut_out import run,V as OV,P as OP,MALL,WARM
cut_out.CRF,cut_out.RATE='25','1500'
Q='eq=gamma=1.6:contrast=1.08:brightness=.02:saturation=1.25,colorbalance=rm=.03:bm=-.03'
V={'mall':OV['mall'],
'crowd':('4750061',0,14,None,'gblur=sigma=14,'+MALL,21,30),
'queue':('6229552',6.3,4.6,(1260,708,600,372),Q,15,25),
'end':('5699940',4.4,2.8,(1080,608,0,300),'eq=gamma=1.15:saturation=.9',12,24),
'move':('5699940',.9,3.6,(1080,608,0,1010),'eq=gamma=1.15:saturation=.9',16,24),
'flush':('854680',1,6,None,'eq=saturation=.9',30,30),
'ears':('5184434',9.9,2.9,(700,394,280,"'228-(t*29)'"),'eq=gamma=1.1:saturation=1.05,colorbalance=rm=.01:bm=-.01',12,30),
'hands':('856001',8.5,8,None,'colorbalance=rm=.02:gm=-.02:bm=.15:gh=-.03:bh=.16,eq=gamma=1.05:saturation=.8',24,24)}
P={'wash':('L17461785',10,(0,160,2480),(200,330,1950),WARM),
'dryer':('L17461785',5,(20,800,960),(60,840,800),WARM),
'stalls':OP['stalls'],
'quiet':('L6899539',14,(640,40,1800),(660,60,1250),WARM+',eq=gamma=.9')}
def framed(n):
    # the headphones clip as a picture on the blurred washroom, so that the caption does not hide it
    import subprocess,os
    o=cut_out.F+'busy/'+n;os.rename(o+'.mp4',o+'_.mp4')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-loop','1','-i',cut_out.F+'busy/wash.jpg','-i',o+'_.mp4','-filter_complex','[0]gblur=sigma=18,fps=12[b];[1]scale=800:450,pad=816:466:8:8:white[c];[b][c]overlay=52:92:shortest=1,format=yuv420p','-r','12','-c:v','libx264','-preset','slow','-crf','23','-g','12','-movflags','+faststart',o+'.mp4'],check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','0.05','-i',o+'.mp4','-frames:v','1','-q:v','4',o+'.jpg'],check=True);os.remove(o+'_.mp4')
if __name__=='__main__':
    run('busy',V,P)
    import sys
    if len(sys.argv)<2 or 'ears' in sys.argv: framed('ears')
