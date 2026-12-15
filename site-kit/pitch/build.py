import json,sys
sys.path.insert(0,'.')
import content_a, content_b, content_c, content_d
A=dict(content_a.A)
A.update(json.load(open('c37.json')))
json.dump(A,open('content.json','w'),ensure_ascii=False)
print(len(A), sorted(int(k) for k in A)[:8], '...')
