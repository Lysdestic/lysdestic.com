import{hangUp as e,i as t,n,r}from"./dialup.3gY1wzXh.js";var i=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;function a(e,t,n,r,a){let o=document.createElement(`canvas`);o.width=t,o.height=n,o.className=`w1-gif ${e}`,o.setAttribute(`aria-hidden`,`true`);let s=o.getContext(`2d`);if(!s)return o;let c=0;return a(s,c),i||window.setInterval(()=>{document.hidden||a(s,++c)},r),o}function o(e,t,n,r=0,i=0){t.forEach((t,a)=>{[...t].forEach((t,o)=>{let s=n[t];s&&(e.fillStyle=s,e.fillRect(r+o,i+a,1,1))})})}var s=[[0,0,0,0],[60,8,0,120],[110,16,0,200],[160,32,0,255],[200,56,0,255],[224,88,0,255],[240,128,0,255],[248,168,16,255],[255,208,40,255],[255,240,120,255],[255,255,220,255]];function c(){let e=s.length-1,t=new Float32Array(4680);t.fill(e,4420);let n=()=>{for(let e=0;e<17;e++)for(let n=0;n<260;n++){let r=(n+Math.floor(Math.random()*3)-1+260)%260,i=t[(e+1)*260+r]??0;t[e*260+n]=Math.max(0,i-Math.random()*1.35)}};for(let e=0;e<36;e++)n();return a(`w1-flames`,260,18,90,e=>{n();let r=e.createImageData(260,18);t.forEach((e,t)=>{r.data.set(s[Math.round(e)]??s[0],t*4)}),e.putImageData(r,0,0)})}var l=[`............#####...................`,`..##.#######.####....#....########..`,`.###########..##....###############.`,`..##########.......################.`,`....#########......##.#############.`,`.....#######......####.############.`,`.....######.......#..###.#########..`,`......####.......################...`,`.......###.......######.#.##.###....`,`.........##......########..#..#.....`,`..........####......#####......##...`,`..........#####.....####........#.#.`,`..........####......####.......####.`,`..........###.......###........####.`,`..........##.........#...........#.#`,`..........#.........................`,`....................................`,`######..############################`];function u(){return a(`w1-globe`,36,36,110,(e,t)=>{e.clearRect(0,0,36,36);for(let n=0;n<36;n++)for(let r=0;r<36;r++){let i=(r-18+.5)/17,a=(n-18+.5)/17,o=1-i*i-a*a;if(o<0)continue;let s=Math.sqrt(o),c=Math.atan2(i,s)/(Math.PI*2)-t/48,u=Math.floor((c%1+1)%1*36),d=Math.floor((Math.asin(a)/Math.PI+.5)*18),f=l[Math.min(d,17)]?.[u]===`#`,p=s*.6-i*.4-a*.4>.25;e.fillStyle=f?p?`#33cc33`:`#006600`:p?`#3366ff`:`#000099`,e.fillRect(r,n,1,1)}})}var d=[[`....##......`,`....##......`,`...###......`,`..#.###.....`,`..#..#.#....`,`...###..#...`,`...#.#...#..`,`..#...#..##.`,`..#...#.####`],[`...##.......`,`...##....##.`,`..####..##..`,`..#.#.##....`,`..#..##.....`,`...##.#.....`,`...#.#......`,`..#...#..#..`,`..#...#.####`]];function f(){return a(`w1-construction`,29,29,450,(e,t)=>{e.clearRect(0,0,29,29);for(let t=0;t<29;t++)for(let n=0;n<29;n++){let r=Math.abs(n-14)+Math.abs(t-14);r>14||(e.fillStyle=r===14||r===12?`#000`:`#fc0`,e.fillRect(n,t,1,1))}o(e,d[t%2]??[],{"#":`#000`},9,10)})}var p=[[`................`,`................`,`................`,`kkkkkkkkkkkkkkkk`,`kkwwwwwwwwwwwwkk`,`kwkwwwwwwwwwwkwk`,`kwwkkwwwwwwkkwwk`,`kwwwwkkwwkkwwwwk`,`kwwwwwwkkwwwwwwk`,`kwwwwwwwwwwwwwwk`,`kwwwwwwwwwwwwwwk`,`kkkkkkkkkkkkkkkk`],[`......kkkk......`,`....kkyyyykk....`,`..kkyyrrrryykk..`,`kkyyyyyyyyyyyykk`,`kkyyrrrrrrrryykk`,`kwkyyyyyyyyyykwk`,`kwwkkyyyyyykkwwk`,`kwwwwkkyykkwwwwk`,`kwwwwwwkkwwwwwwk`,`kwwwwwwwwwwwwwwk`,`kwwwwwwwwwwwwwwk`,`kkkkkkkkkkkkkkkk`]];function m(){return a(`w1-mail`,16,12,600,(e,t)=>{e.clearRect(0,0,16,12),o(e,p[t%2]??[],{k:`#336`,w:`#fff`,y:`#ff9`,r:`#c00`})})}var h=[`..bb....bb....`,`.bppbbbbppb...`,`.bbbbbbbbbb.b.`,`.bwkbbbbkwb.b.`,`.bbbbkkbbbbbb.`,`bbbwwwwwwbbb..`,`b.bwwwwwwb....`,`b.bwwwwwwb....`,`..bbwwwwbb....`,`..bbb..bbb....`,`.ppp....pp....`],g=h.map(e=>[...e].reverse().join(``));function _(e){return a(`w1-hamster`,14,13,220,(t,n)=>{let r=(n+e)%4;t.clearRect(0,0,14,13),o(t,r<2?h:g,{b:`#c84`,p:`#f9b`,w:`#fec`,k:`#000`},0,r%2==0?2:0)})}var v=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];async function y(e){e.loading=`eager`,await e.decode();let t=new URL(e.currentSrc||e.src);if(t.origin!==location.origin||t.pathname.endsWith(`.gif`))return;let n=Math.min(240,e.naturalWidth),r=Math.round(n/e.naturalWidth*e.naturalHeight),i=document.createElement(`canvas`);i.width=n,i.height=r;let a=i.getContext(`2d`);if(!a)return;a.drawImage(e,0,0,n,r);let o=a.getImageData(0,0,n,r),{data:s}=o;for(let e=0;e<s.length;e+=4){let t=e/4%n,r=((v[Math.floor(e/4/n)%4*4+t%4]??0)+.5)/16;for(let t=0;t<3;t++){let n=Math.floor((s[e+t]??0)/51+r);s[e+t]=Math.min(5,n)*51}s[e+3]=(s[e+3]??0)>127?255:0}a.putImageData(o,0,0),e.removeAttribute(`srcset`),e.src=i.toDataURL(),e.classList.add(`w1-loading`)}var b=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;function x(e,t){try{sessionStorage.setItem(e,t)}catch{}}function S(e){try{return sessionStorage.getItem(e)}catch{return null}}function C(e,t){let n=document.createElement(`div`);return n.className=e,n.innerHTML=t,n}function w(e){let t={construction:f,flames:c,globe:u,mail:m};e.querySelectorAll(`[data-gif]`).forEach(e=>{let n=t[e.dataset.gif??``];n&&e.replaceWith(n())})}function T(){let e=1337;try{e=Number(localStorage.getItem(`web1-hits`)??1336)+1,localStorage.setItem(`web1-hits`,String(e))}catch{}return String(e).padStart(6,`0`).replace(/\d/g,e=>`<b>${e}</b>`)}function E(e=new Date){let t=Date.UTC(e.getFullYear(),e.getMonth(),e.getDate());return Math.floor((t-Date.UTC(1993,8,1))/864e5)+1}var D=(e,t=``)=>b?`<div class="w1-marquee">${e}</div>`:`<marquee class="w1-marquee" ${t}>${e}</marquee>`;function O(){let e=C(`w1-top`,`
        <button type="button" class="w1-banner">
            <b>YOUR COMPUTER MAY NOT BE Y2K READY!!!</b>
            <span>Click here before it is TOO LATE &gt;&gt;</span>
        </button>
        <p class="w1-wordart"><span>Lysdestic's</span> <span>Homepage!!!</span></p>
        ${D(`*~*~* WeLcOmE tO mY hOmEpAgE!!! *~*~* You have reached the
            #1 source for BASS GUITAR on the entire Information Superhighway
            *~*~* Please sign my guestbook!! *~*~* No frames version coming
            soon *~*~*`,`scrollamount="7"`)}
        <i data-gif="flames"></i>`);return e.querySelector(`.w1-banner`).addEventListener(`click`,()=>{n({title:`Y2K Compliance Wizard`,html:`<p><big>⚠️</big> Scan complete. Your computer thinks it is
                <b>${1900+new Date().getFullYear()-2e3}</b>.</p>
                <p>Please fill your bathtub with water and try again.</p>`,buttons:[`Panic`,`Ignore`]})}),e}var k=[[`/`,`HoMe`],[`/media/`,`My BaNdZ`,`HOT!`],[`/about/`,`AbOuT mE`],[`/gear/`,`BaSs StUfF`],[`/blog/`,`My DiArY`,`NEW!`],[`/contact/`,`E-mAiL mE`]];function A(){let e=location.pathname.replace(/\/?$/,`/`),n=C(`w1-side`,`
        <i data-gif="globe"></i>
        <nav aria-label="Site"><ul>${k.map(([t,n,r])=>`
        <li><a href="${t}"${t===e?` aria-current="page"`:``}
            aria-label="${n.toLowerCase()}">${n}</a>
            ${r?`<b class="w1-badge w1-blink">${r}</b>`:``}</li>`).join(``)}</ul></nav>
        <hr>
        <p>You are visitor<br>
            <span class="w1-counter">${T()}</span><br>
            since 1/1/99</p>
        <hr>
        <div class="w1-midi">
            <p>♫ NOW PLAYING ♫</p>
            ${D(`bassline_FINAL2.mid`,`scrollamount="3"`)}
            <button type="button" data-music></button>
        </div>
        <hr>
        <a href="mailto:admin@lysdestic.com" aria-label="E-mail the webmaster">
            <i data-gif="mail"></i></a>
        <p><small>E-mail the WEBMASTER<br>(that's me!!)</small></p>
        <hr>
        <p class="w1-award">🏆<br>This site has won the<br><b>COOL SITE<br>
            OF THE DAY</b><br><small>(awarded by: me)</small></p>`),i=n.querySelector(`[data-music]`),a=S(`web1-music`)!==`off`,o=()=>{i.textContent=a?`■ STOP`:`► PLAY`,i.setAttribute(`aria-label`,a?`Stop music`:`Play music`),a?r():t()};return i.addEventListener(`click`,()=>{a=!a,x(`web1-music`,a?`on`:`off`),o()}),o(),window.addEventListener(`blur`,()=>{a&&document.activeElement?.tagName===`IFRAME`&&(a=!1,o())}),n}var j=[[`Y2K_Bunker_Dan`,`12/31/99`,`see u all on the other side`],[`~*StarGazer*~`,`11/02/99`,`first!!! (is this first?)`],[`NetscapeNavigatr`,`08/30/99`,`this page crashed my browser. 10/10 would crash again`],[`Mom`,`05/09/99`,`Very nice honey. How do I close this`],[`xX_BaSsPlAyEr_Xx`,`04/12/99`,`kewl page!!! check out mine (its down right now)`]];function M(){let e=C(`w1-extras`,`
        <i data-gif="flames"></i>
        <div class="w1-hamsters"></div>
        <div class="w1-under">
            <i data-gif="construction"></i>
            <p><b class="w1-blink">UNDER CONSTRUCTION</b><br>
                This page is not finished yet. Check back in 1997, 1998, 1999,
                2000, 2001...</p>
            <i data-gif="construction"></i>
        </div>
        <h2>~ My GuEsTbOoK ~</h2>
        <table border="4" cellpadding="6">${j.map(([e,t,n])=>`
        <tr><td><b>${e}</b><br><small>${t}</small></td>
            <td>${n}</td></tr>`).join(``)}</table>
        <p><button type="button" class="w1-sign">Sign my guestbook!</button></p>`);return e.querySelector(`.w1-hamsters`).append(...Array.from({length:9},(e,t)=>_(t))),e.querySelector(`.w1-sign`).addEventListener(`click`,()=>{n({title:`guestbook.cgi`,html:`<p><b>500 Internal Server Error</b></p>
                <p>chmod 755 guestbook.cgi and try again. The webmaster has
                been paged. On an actual pager.</p>`,buttons:[`OK`]})}),e}function N(){let e=C(`w1-bottom`,`
        <i data-gif="flames"></i>
        <div class="w1-webring">
            <b>The PDX Bass Players WebRing</b><br>
            [ <a href="#" data-ring="-1">&lt;&lt; Prev</a> |
            <a href="#" data-ring="random">Random</a> |
            <a href="#" data-ring="1">Next &gt;&gt;</a> ]<br>
            <small>(1 member and growing!)</small>
        </div>
        <div class="w1-buttons">
            <span class="w1-88 is-netscape"><b>N</b> Netscape NOW!</span>
            <span class="w1-88 is-notepad">Made with<br><b>Notepad</b></span>
            <span class="w1-88 is-ribbon"><b>🎗️</b> Free Speech Online</span>
            <span class="w1-88 is-linux">Powered by<br><b>LINUX</b></span>
            <span class="w1-88 is-y2k"><b>Y2K</b><br>COMPLIANT?</span>
            <span class="w1-88 is-html">Valid HTML<br><b>3.2</b> (probably)</span>
        </div>
        <p>Best viewed in <b>Netscape Navigator 4.0</b> at <b>800x600</b> with
            <b>256 colors</b> and your eyes closed.</p>
        <p>Last updated: <b>September ${E()}, 1993</b></p>`),t=k.map(([e])=>e),n=t.indexOf(location.pathname.replace(/\/?$/,`/`));return e.querySelectorAll(`[data-ring]`).forEach(e=>{let r=Number(e.dataset.ring),i=t.filter((e,t)=>t!==n);e.href=(Number.isNaN(r)?i[Math.floor(Math.random()*i.length)]:t[(Math.max(n,0)+r+t.length)%t.length])??`/`}),e}function P(){let t=C(`w1-status`,`<span aria-hidden="true"></span>
        <button type="button">Disconnect</button>`);t.querySelector(`button`).addEventListener(`click`,e);let n=t.querySelector(`span`),r=`Welcome to my homepage!!!   ...   Dont forget to bookmark this page (CTRL+D)   ...   Type +++ to hang up, my mom needs the phone   ...   `;if(n.textContent=r,!b){let e=0;window.setInterval(()=>{e=(e+1)%137,n.textContent=r.slice(e)+r.slice(0,e)},140)}return t}function F(){let e=`*~* ${document.title} *~* `;window.setInterval(()=>{e=e.slice(1)+e.charAt(0),document.title=e.replace(/^ /,`\xA0`)},350)}function I(){let e=[`#ff0`,`#0ff`,`#f0f`,`#0f0`,`#fff`],t=0;document.addEventListener(`pointermove`,n=>{if(n.timeStamp-t<45)return;t=n.timeStamp;let r=document.createElement(`span`);r.className=`w1-sparkle`,r.textContent=Math.random()<.5?`✦`:`*`,r.style.left=`${n.clientX+Math.random()*16-4}px`,r.style.top=`${n.clientY+Math.random()*16}px`,r.style.color=e[Math.floor(Math.random()*e.length)]??`#fff`,document.body.append(r),window.setTimeout(()=>r.remove(),800)})}function L(){document.addEventListener(`contextmenu`,e=>{e.preventDefault(),n({title:`Microsoft Internet Explorer`,html:`<p><big>🛑</big> <b>RIGHT CLICK IS DISABLED!!</b></p>
                    <p>All images on this page are © 1999 ME. Do NOT steal my
                    HTML!!!</p>`,buttons:[`Sorry`]})},{once:!0})}var R=[[`CONGRATULATIONS!!!`,`<p class="w1-winner">🎉 YOU ARE THE<br><b>1,000,000th</b><br>VISITOR!!! 🎉</p>
        <p>You have won: this window.</p>`,`CLAIM PRIZE`],[`WAIT!!! Before you go...`,`<p>You closed our popup. Would you like to subscribe to
        <b>more popups</b>?</p>`,`No`],[`Are you sure?`,`<p>This is the last one. Promise. Popup blockers get invented soon.</p>`,`OK fine`]];async function z(){if(!S(`web1-popups`)){x(`web1-popups`,`seen`);for(let[e,[t,r,i]]of R.entries())await n({title:t,html:r,buttons:[i],offset:e*45}).closed}}function B(){if(document.querySelector(`.w1-top`))return;let e=document.querySelector(`main`);if(!e)return;x(`web1`,`on`),document.documentElement.classList.add(`web1`),window.scrollTo({top:0,behavior:`instant`}),document.querySelector(`meta[name="viewport"]`)?.setAttribute(`content`,`width=800, initial-scale=${screen.width/800}`);let t=document.createElement(`meta`);t.name=`GENERATOR`,t.content=`Microsoft FrontPage 3.0`,document.head.append(t);let n=document.querySelector(`.site-footer`),r=[O(),A(),N(),P()];e.before(r[0],r[1]),n?.before(r[2]),document.body.append(r[3]),location.pathname===`/`&&e.append(M()),w(document.body),document.querySelectorAll(`main img`).forEach(e=>void y(e).catch(()=>{})),L(),b||(F(),I(),window.setTimeout(()=>void z(),15e3))}export{B as goBackTo1999};