import json,sys
R=json.load(open('/tmp/pw/human.json'))
for r in R:
    if 'fatal' in r: print(r['n'],'FATAL',r['fatal']);continue
    d=r.get('desk',{});ph=r.get('phone',{})
    iss=[]
    if r['err']: iss.append('ERR%d:%s'%(len(r['err']),r['err'][0][:90]))
    if r['net']: iss.append('NET:'+';'.join(sorted(set(r['net']))[:3]))
    for k,v in (('d',d),('p',ph)):
        if v.get('badText'): iss.append(k+'bad:'+','.join(v['badText']))
        if v.get('ukSpell'): iss.append(k+'uk:'+','.join(v['ukSpell']))
        if v.get('brokenImg'): iss.append(k+'img:%d'%v['brokenImg'])
        if v.get('unlabeledBtn'): iss.append(k+'nolabelBtn:%d'%v['unlabeledBtn'])
        if v.get('deadHash'): iss.append(k+'dead:'+','.join(v['deadHash'][:3]))
        if v.get('tiny',0)>5: iss.append(k+'tiny:%d'%v['tiny'])
        if v.get('overflowX',0)>4: iss.append(k+'ovX:%d'%v['overflowX'])
        if v.get('h1',1)==0: iss.append(k+'noH1')
        if v.get('inputsNoLabel',0)>2: iss.append(k+'inNoLbl:%d'%v['inputsNoLabel'])
        if v.get('bigOverlay'): iss.append(k+'overlayStuck:'+','.join(v['bigOverlay']))
    for k in ('deskPopup','phonePopup'):
        if r.get(k): iss.append(k[:4]+'Popup:'+','.join(r[k]))
    au=r.get('afterUse',{})
    if au.get('badText'): iss.append('afterUseBad:'+','.join(au['badText']))
    st=' | '.join(s for s in r['steps'])
    print(r['n'], 'load %.1fs/%.1fs'%(r.get('deskLoad',0)/1000,r.get('phoneLoad',0)/1000), '||', st, '||', ' ; '.join(iss))
