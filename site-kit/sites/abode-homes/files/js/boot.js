/* Abode boot */
(function(){
 const cur=$('#cur');cur.innerHTML=Object.keys(CUR).map(k=>`<option ${S.prefs.cur===k?'selected':''}>${k}</option>`).join('');
 cur.onchange=()=>{S.prefs.cur=cur.value;save('prefs');window._keepF=true;window._keepScroll=true;render()};
 const un=$('#unit');un.value=S.prefs.unit;un.onchange=()=>{S.prefs.unit=un.value;save('prefs');window._keepF=true;window._keepScroll=true;render()};
 $('#burger').onclick=()=>$('#nav').classList.toggle('open');
 boostListings();updCounts();initAssistant();render();
})();
