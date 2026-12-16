# Scan live sites (HTML + same-origin JS) for well-known trademarks / copyrighted names.
import re,sys,urllib.request,concurrent.futures as cf
TM=r"Candy ?Land|Candy Crush|Tetris|Wordle|Pok[eé]mon|Super Mario|\bMario\b|Minecraft|Disney|Pixar|Marvel|Monopoly|Scrabble|Boggle|Pac-?Man|\bLEGO\b|Lego\b|Netflix|Spotify|Starbucks|Coca-?Cola|Harry Potter|Star Wars|Hello Kitty|Barbie|Nintendo|PlayStation|Xbox|Angry Birds|Fortnite|Roblox|Sesame Street|Peppa|Frozen\b|Moana|Shazam|Google Maps|Waze|Duolingo|Headspace|Calm app|Kahoot|Quizlet|Grammarly|Photoshop|Lightroom|Instagram filter|Snapchat|TikTok|Zoom (meeting|call|app)|FaceTime|AirPlay|Chromecast|Uno\b|Jenga|Twister|Yahtzee|Battleship|Connect Four|Rubik"
def get(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'curl/8'}),timeout=20); return r.read().decode('utf-8','ignore')
    except Exception: return ''
def scan(host):
    base='https://'+host+'.base44.app'; html=get(base+'/')
    srcs=set(re.findall(r'src="(/[^"]+\.js)[^"]*"',html))
    alltxt=html+''.join(get(base+s) for s in list(srcs)[:40] if not s.startswith('/assets/') and 'noai' not in s)
    hits={}
    for m in re.finditer(TM,alltxt):
        k=m.group(0); 
        if k not in hits: hits[k]=alltxt[max(0,m.start()-60):m.end()+60].replace('\n',' ')
    return host,hits
hosts=sys.argv[1:]
with cf.ThreadPoolExecutor(8) as ex:
    for host,h in ex.map(scan,hosts):
        if h: print('##',host); [print('   ',k,'|',v[:150]) for k,v in list(h.items())[:12]]
