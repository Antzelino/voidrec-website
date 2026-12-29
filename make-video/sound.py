"""Makes media/sound.flac and media/sound-no-music.flac: the game's own sound, soft clicks, and quiet music made here from
sine waves (no samples, so nobody else's rights). Only needed again when the times in scenes.js change. Needs numpy.
usage: py make-video/sound.py"""
import json,pathlib,re,subprocess,numpy as np
D=pathlib.Path(__file__).parent; M=D/'media'
SR=48000; T={k:float(v) for k,v in re.findall(r'(\w+):([\d.]+)',re.search(r'window\.T=\{(.*?)\}',(D/'scenes.js').read_text(encoding='utf-8'))[1])}; L=json.loads((M/'app.json').read_text()); N=int(T['total']*SR); rng=np.random.default_rng(3)
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','2','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout,np.int16).reshape(-1,2)/32768.
def sm(x): x=np.clip(x,0,1); return x*x*(3-2*x)
t=np.arange(N)/SR; game=rd(M/'game.flac'); game*=10**(-19/20)/np.sqrt((game[480000:800000]**2).mean()); game=np.tanh(game*1.1)/1.1; mus=np.zeros((N,2)); fx=np.zeros((N,2)); gm=np.zeros((N,2))
def put(dst,at,snd,g=1.):
    i=int(at*SR); snd=snd if snd.ndim==2 else np.stack([snd,snd],1)
    if i<0: snd=snd[-i:]; i=0
    n=min(len(snd),N-i)
    if n>0: dst[i:i+n]+=snd[:n]*g
def lp(x,fc):
    X=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(len(x),1/SR); H=1/(1+(f/fc)**4); return np.fft.irfft(X*(H if x.ndim==1 else H[:,None]),len(x),axis=0)
hz=lambda m:440*2**((m-69)/12)
# game sound: full in the opening, muffled when it asks, lower in the app
a=game[int(T['G0']/50*SR):int(T['G0']/50*SR)+int((T['logo']+.1)*SR)]; ta=np.arange(len(a))/SR; q=sm((ta-T['ask'])/.35)[:,None]
put(gm,0,(a*(1-q)+lp(a,420)*q*.55)*(1-sm((ta-T['logo']+.45)/.5))[:,None]*sm(ta/.25)[:,None],.9)
s0=int((L['at']-1730)*SR); b=game[max(0,s0):s0+int((T['why']-T['app']-L['play']+.2)*SR)]; tb=np.arange(len(b))/SR; end=T['why']-T['app']-L['play']
duck=1-.6*sm((tb-(L['clipclick']-L['play']-.4))/.9)
put(gm,T['app']+L['play'],b*(sm(tb/.08)*duck*(1-sm((tb-end+1.2)/1.1)))[:,None],.5)
# bed: D minor-ish, 92 bpm, starts with the name
beat=60/92; bar=4*beat; start=T['logo']+.05; ch=[(50,57,62,65,69),(46,53,62,65,70),(41,53,60,65,69),(48,55,60,64,67)]
nb=int((T['total']-start)/bar)+1
for i in range(nb):
    c=ch[i%4]; n=int((bar+1.6)*SR); x=np.arange(n)/SR; env=sm(x/.9)*(1-sm((x-bar)/1.5)); pad=np.zeros((n,2))
    for m in c[1:]:
        for d,p in ((-.045,.3),(.05,.7),(0,.5)):
            f=hz(m+d); w=sum(np.sin(2*np.pi*f*k*x+rng.random()*6)/k**2 for k in (1,2,3,4)); pad+=np.stack([w*(1-p),w*p],1)
    put(mus,start+i*bar,pad*env[:,None],.020)
    for bt in ((0,1.6),(2.5,.9)):
        n=int(bt[1]*SR); x=np.arange(n)/SR; f=hz(c[0]-12); put(mus,start+i*bar+bt[0]*beat,(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x))*sm(x/.012)*np.exp(-x*2.2)*(1-sm((x-bt[1]+.1)/.1)),.15)
    if i>=1:
        for k,s in enumerate((0,3,2,4,1,3,4,2)):      # plucks on the eighths, with an echo
            n=int(.9*SR); x=np.arange(n)/SR; f=hz(c[s]+12); w=(np.sin(2*np.pi*f*x)+.3*np.sin(4*np.pi*f*x)*np.exp(-x*9))*np.exp(-x*6.5)*sm(x/.004); p=.35+.3*(k%2)
            for e,(dl,g) in enumerate(((0,1),(.75*beat,.38),(1.5*beat,.15))): put(mus,start+i*bar+k*beat/2+dl,np.stack([w*(1-p),w*p] if e%2==0 else [w*p,w*(1-p)],1),.052*g)
    if i>=2:
        for k in (0,2):
            n=int(.32*SR); x=np.arange(n)/SR; put(mus,start+(i*4+k)*beat,np.sin(2*np.pi*(46*x+ 34*(1-np.exp(-x*28))/28*2))*np.exp(-x*11)*sm(x/.003),.26)
        for k in range(8):
            n=int(.05*SR); x=np.arange(n)/SR; h=rng.standard_normal(n); h=h-lp(h,6500); put(mus,start+i*bar+k*beat/2,h*np.exp(-x*90),.022 if k%2 else .010)
lvl=np.interp(t,[0,T['app']+L['play']-.3,T['app']+L['play']+.6,T['app']+L['clipclick'],T['app']+L['clipclick']+1.5,T['total']-2.2,T['total']-.1],[1,1,.42,.42,.85,1,0]); mus*=lvl[:,None]
def click():
    n=int(.05*SR); x=np.arange(n)/SR; return (np.sin(2*np.pi*1900*x)*np.exp(-x*220)+.5*np.sin(2*np.pi*700*x)*np.exp(-x*120))
for c in ('play','clipclick','createclick','copyclick'): put(fx,T['app']+L[c],click(),.13)
put(fx,T['note']+2.65,click(),.13)
for d,m in ((0,74),(.11,81)):
    n=int(.9*SR); x=np.arange(n)/SR; put(fx,T['note']+.42+d,np.sin(2*np.pi*hz(m)*x)*np.exp(-x*5.5)*sm(x/.004),.10)
def save(name,x):
    raw=(np.clip(x,-1,1)*32000).astype(np.int16).tobytes(); src=['ffmpeg','-hide_banner','-y','-f','s16le','-ar',str(SR),'-ac','2','-i','-']
    said=subprocess.run(src+['-af','ebur128','-f','null','-'],input=raw,capture_output=True).stderr.decode(); loud=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',said)[-1])
    subprocess.run(src+['-af',f'volume={-15-loud}dB,alimiter=limit=0.84:level=false,aresample={SR}','-sample_fmt','s16',M/name],input=raw,stderr=subprocess.DEVNULL,check=True); print(name,'was',loud,'LUFS, now -15')
save('sound.flac',gm+mus+fx); save('sound-no-music.flac',gm+fx)
