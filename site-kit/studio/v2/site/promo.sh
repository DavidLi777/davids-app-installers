while read n u; do
 h=$(curl -s -A curl/8 $u/)
 python3 - "$n" <<PY
import re,sys,html
s=open('/dev/stdin').read() if False else """"""
PY
 echo "$h" > /tmp/h_$n.html
done < /tmp/a.txt
python3 - <<'PY'
import re,glob,html
for f in sorted(glob.glob('/tmp/h_*.html'),key=lambda x:int(re.findall(r'\d+',x)[0])):
    s=open(f,errors='ignore').read()
    s=re.sub(r'<script.*?</script>|<style.*?</style>','',s,flags=re.S)
    hs=[html.unescape(re.sub('<[^>]+>','',x)).strip() for x in re.findall(r'<h[12][^>]*>(.*?)</h[12]>',s,re.S)]
    t=html.unescape(re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',s)))
    kw={k:len(re.findall(k,t,re.I)) for k in ['why ','benefit','save time','testimonial','trusted','compare','free trial','faq','get started']}
    print(f.split('_')[1].split('.')[0],len(t),'|'.join(hs[:8])[:300],kw)
PY
