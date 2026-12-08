#!/usr/bin/env python3
"""EverProsperous: make the "Install the app" window identical to the David's Application Store sites —
the same six options, the same file names and formats (.url, .mobileconfig, .apk, .webloc, -install.sh,
Chromebook) and the same manual instructions. Run from an app's root. Safe to run twice."""
import json, re, struct, sys
MARK = "EP-DOWNLOADS-V1"
srv = open("src/lib/ep-stripe.server.js").read()
EP = json.loads(re.search(r"export const EP = (\{[\s\S]*?\n\});", srv).group(1))
key = "everprosperous-" + EP["slug"]
origin = EP["canonical"].rstrip("/")

# favicon.ico for the Windows shortcut (a PNG inside an ICO container, which Windows Vista+ reads)
try:
    png = open("public/share/icon.png", "rb").read()
    ico = struct.pack("<HHH", 0, 1, 1) + struct.pack("<BBBBHHII", 0, 0, 0, 0, 1, 32, len(png), 22) + png
    open("public/favicon.ico", "wb").write(ico)
except FileNotFoundError:
    print("no share/icon.png — favicon skipped")

p = "public/index.html"
s = open(p).read()
if MARK in s:
    print("already patched", key); sys.exit(0)
a = s.find("function shortcut(os){")
b = s.find("function openInstall(){", a)
c = s.find("/* ---------- modal system ---------- */", b)
if min(a, b, c) < 0: sys.exit("install code not found")

JS = r"""/* __MARK__: same install options and file formats as the David's Application Store sites */
var EPDL={key:__KEY__,origin:__ORIGIN__},EPNM=NAME.replace(/[\\/:*?"<>|]/g,''),EPNS=NAME.replace(/\s+/g,'');
function epDev(){var u=navigator.userAgent||'';if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return 'ios';if(/Android/.test(u))return 'android';if(/CrOS/.test(u))return 'chromeos';if(/Windows/.test(u))return 'win';if(/Macintosh|Mac OS X/.test(u))return 'mac';if(/Linux/.test(u))return 'linux';return 'win'}
async function epIcon64(){try{var r=await fetch('/share/icon.png');if(!r.ok)throw 0;var b=new Uint8Array(await r.arrayBuffer()),t='';for(var i=0;i<b.length;i+=8192)t+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(t)}catch(e){return iconPng()}}
async function shortcut(os){var O=EPDL.origin,u=O+'/?source=desktop';
 if(os==='win')return dlFile(EPNM+'.url','[InternetShortcut]\r\nURL='+u+'\r\nIconFile='+O+'/favicon.ico\r\nIconIndex=0\r\n','application/internet-shortcut');
 if(os==='mac')return dlFile(EPNM+'.webloc','<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>URL</key><string>'+xmlEsc(u)+'</string></dict></plist>\n','application/x-apple-plist');
 if(os==='linux'){var k=EPDL.key,N=NAME.replace(/[\n\r"]/g,'');return dlFile(EPNS+'-install.sh','#!/bin/sh\n# Installs a '+N+' launcher in your applications menu.\nset -e\nURL="'+u+'"\nDIR="$HOME/.local/share/applications"\nICON_DIR="$HOME/.local/share/icons"\nmkdir -p "$DIR" "$ICON_DIR"\n(curl -fsSL "'+O+'/share/icon.png" -o "$ICON_DIR/'+k+'.png" || wget -qO "$ICON_DIR/'+k+'.png" "'+O+'/share/icon.png") 2>/dev/null || true\nBROWSER="$(command -v google-chrome || command -v chromium || command -v chromium-browser || command -v microsoft-edge || true)"\nif [ -n "$BROWSER" ]; then EXEC="$BROWSER --app=$URL"; else EXEC="xdg-open $URL"; fi\ncat > "$DIR/'+k+'.desktop" <<EOF\n[Desktop Entry]\nType=Application\nName='+N+'\nExec=$EXEC\nIcon=$ICON_DIR/'+k+'.png\nTerminal=false\nCategories=Utility;\nEOF\nchmod +x "$DIR/'+k+'.desktop"\necho "'+N+' was added to your applications menu."\n','application/x-sh')}
 if(os==='ios'){var ic=await epIcon64(),id=EPDL.key;return dlFile(EPNM+'.mobileconfig','<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>PayloadContent</key><array><dict><key>FullScreen</key><true/><key>IsRemovable</key><true/><key>Label</key><string>'+xmlEsc(NAME)+'</string><key>URL</key><string>'+xmlEsc(u)+'</string>'+(ic?'<key>Icon</key><data>'+ic+'</data>':'')+'<key>PayloadType</key><string>com.apple.webClip.managed</string><key>PayloadVersion</key><integer>1</integer><key>PayloadIdentifier</key><string>com.everprosperous.'+id+'.webclip</string><key>PayloadUUID</key><string>'+uuid()+'</string><key>PayloadDisplayName</key><string>'+xmlEsc(NAME)+'</string></dict></array><key>PayloadDisplayName</key><string>'+xmlEsc(NAME)+'</string><key>PayloadIdentifier</key><string>com.everprosperous.'+id+'</string><key>PayloadType</key><string>Configuration</string><key>PayloadUUID</key><string>'+uuid()+'</string><key>PayloadVersion</key><integer>1</integer></dict></plist>\n','application/x-apple-aspen-config')}
 if(os==='android'){toast('Downloading '+EPNM+'.apk');location.href='https://github.com/DavidLi777/davids-app-installers/releases/latest/download/'+EPDL.key+'-android.apk';return}
}
function openInstall(){var os=epDev(),can=!!deferred,standalone=window.matchMedia&&matchMedia('(display-mode: standalone)').matches;
 var D={win:['🖥️','Download for Windows',EPNM+'.url','Save it to your Desktop (or pin it to Start). Double-click to open '+NAME+'.'],
 ios:['📱','Download for iPhone / iPad',EPNM+'.mobileconfig','After downloading, open Settings → Profile Downloaded → Install. '+NAME+' appears on your Home Screen.'],
 android:['🤖','Download for Android',EPNM+'.apk','Open the downloaded '+EPNM+'.apk and tap Install. If asked, allow installs from your browser.'],
 mac:['💻','Download for Mac',EPNM+'.webloc','Drag it to your Dock or Applications. In Safari you can also choose File → Add to Dock.'],
 linux:['🐧','Download for Linux',EPNS+'-install.sh','Run: sh '+EPNS+'-install.sh — adds '+NAME+' to your applications menu.'],
 chromeos:['💻','Install on Chromebook',can?'Install app':'Install from Chrome',NAME+' installs like any Chromebook app.']};
 var ORD=['win','ios','android','mac','linux','chromeos'];
 function row(k,rec){var x=D[k];return '<button class="ux-dlr'+(rec?' rec':'')+'" data-dl="'+k+'"><span class="ux-dli" style="font-size:22px;display:grid;place-items:center">'+x[0]+'</span><span class="ux-dlt"><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></span>'+I.dl+'</button>'}
 var man='<li><b>Chrome / Edge (Windows, Mac, Linux, Chromebook):</b> click the install icon in the address bar, or ⋮ → Install '+esc(NAME)+'.</li><li><b>Android (Chrome):</b> ⋮ → Install app. <b>Samsung Internet:</b> ☰ → Add page to → Home screen.</li><li><b>iPhone / iPad (Safari):</b> Share → Add to Home Screen.</li><li><b>Mac (Safari 17+):</b> File → Add to Dock.</li><li><b>Firefox:</b> bookmark the site or use the Windows/Mac/Linux file above.</li>';
 var prompt=async function(){if(!deferred)return;deferred.prompt();try{var r=await deferred.userChoice;toast(r.outcome==='accepted'?'Installing…':'Install dismissed')}catch(e){}deferred=null};
 modal({title:'Install the '+NAME+' app',body:(standalone?'<p class="ux-ok">'+esc(NAME)+' is already running as an installed app on this device.</p>':'')+
  '<p class="ux-mut" style="margin-top:-4px">Add '+esc(NAME)+' to your device for a full-screen, app-style experience.</p>'+
  '<div class="ux-dlk">✨ Recommended for your device</div>'+row(os,true)+'<p class="ux-mut" style="margin:8px 2px 14px">'+esc(D[os][3])+'</p>'+
  ((can&&(os==='win'||os==='mac'))?'<button class="ux-b" id="ux-inst-now" style="margin-bottom:14px">⬇ Or install as an app (opens in its own window)</button>':'')+
  '<div class="ux-dlk">✨ Other devices</div><div class="ux-dll">'+ORD.filter(function(k){return k!==os}).map(function(k){return row(k,false)}).join('')+'</div>'+
  '<details class="ux-man-add"><summary>▾ Or add it manually from your browser</summary><ul class="ux-mut" style="margin:10px 0 0;padding-left:20px;line-height:1.7">'+man+'</ul></details>'+
  (framed()?'<p class="ux-mut" style="margin-top:12px">Viewing this inside another page? Open it in its own tab for one-click install.</p>':''),
  foot:'<button class="ux-b full" data-ux="close">Close</button>',
  on:function(d){$$('[data-dl]',d).forEach(function(b){b.onclick=function(){var k=b.dataset.dl;if(k==='chromeos'){if(deferred)prompt();else{var m=$('.ux-man-add',d);if(m)m.open=true}return}shortcut(k)}});var n=$('#ux-inst-now',d);if(n)n.onclick=function(){prompt();n.remove()}}});
}
"""
JS = JS.replace("__MARK__", MARK).replace("__KEY__", json.dumps(key)).replace("__ORIGIN__", json.dumps(origin))
s = s[:a] + JS + " " + s[c:]
open(p, "w").write(s)
print("downloads patched", key, origin)
