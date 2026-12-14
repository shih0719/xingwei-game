// 星尾夜巡｜畫面：過場動畫、畫布繪圖、造型、版面、HUD、分頁、對話框
const easeOut=x=>1-Math.pow(1-clamp(x,0,1),3);
function drawDots(cx,y,stage){
  const pos=(stage-1)%10, gap=24, x0=cx-gap*4.5;
  for(let i=0;i<10;i++){ const x=x0+i*gap, boss=i===4||i===9, done=i<pos, cur=i===pos;
    ctx.fillStyle=done?'#6ff3d6':cur?(boss?'#ff6b81':'#ffffff'):'rgba(255,255,255,.18)';
    const r=cur?6+Math.sin(R.time*10)*1.2:4.5;
    ctx.beginPath(); if(boss){ ctx.moveTo(x,y-r-1.5); ctx.lineTo(x+r+1.5,y); ctx.lineTo(x,y+r+1.5); ctx.lineTo(x-r-1.5,y); ctx.closePath(); } else ctx.arc(x,y,r,0,TAU); ctx.fill();
    if(boss&&!done&&!cur){ ctx.strokeStyle='rgba(255,107,129,.8)'; ctx.lineWidth=1.5; ctx.stroke(); } }
}
function bigText(t,x,y,font,fill,glowc){ ctx.font=font; if(glowc){ ctx.lineWidth=8; ctx.strokeStyle=glowc; ctx.strokeText(t,x,y); } ctx.lineWidth=3.5; ctx.strokeStyle='rgba(10,6,18,.9)'; ctx.strokeText(t,x,y); ctx.fillStyle=fill; ctx.fillText(t,x,y); }
function drawTrans(){
  const T=R.trans; if(!T)return; const t=T.t, d=T.dur, a=clamp(Math.min(t/.2,(d-t)/.28),0,1);
  ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  if(T.kind==='down'){
    ctx.globalCompositeOperation='saturation'; ctx.globalAlpha=a; ctx.fillStyle='#808080'; ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='source-over'; ctx.fillStyle='rgba(16,10,26,'+(.5*a)+')'; ctx.fillRect(0,0,W,H);
    ctx.globalAlpha=a; bigText('琉璃倒下了',W/2,H*.42,'900 40px "Noto Serif TC",serif','#ff8a9a');
    ctx.font='500 15px "Noto Sans TC",sans-serif'; ctx.fillStyle='#d8cfe8'; ctx.fillText('退回 '+stageLabel(T.to)+'，先去強化再挑戰',W/2,H*.42+42);
    ctx.restore(); return; }
  // 速度線
  if(T.kind!=='region'){ ctx.strokeStyle='rgba(255,255,255,'+(.2*a)+')'; ctx.lineWidth=2; ctx.beginPath();
    for(let i=0,n=LQ?8:16;i<n;i++){ const x=(i*67.3+T.seed*13)%W, y=((t*950+i*137+T.seed*7)%(H+160))-80; ctx.moveTo(x,y); ctx.lineTo(x,y+70); } ctx.stroke(); }
  const reg=REGIONS[regionIdx(T.to)], zone=Math.floor((T.to-1)/10)+1;
  if(T.kind==='region'){
    const k=t<T.at?t/T.at:1-(t-T.at)/(d-T.at); ctx.fillStyle='rgba(6,3,12,'+clamp(k*1.6,0,1)+')'; ctx.fillRect(0,0,W,H);
    const ta=clamp(Math.min((t-T.at*.55)/.25,(d-t)/.3),0,1); if(ta<=0){ ctx.restore(); return; }
    ctx.globalAlpha=ta; const y=H*.42, rise=(1-easeOut((t-T.at*.55)/.5))*16;
    ctx.font='700 15px "Noto Sans TC",sans-serif'; ctx.fillStyle=reg.lamp; ctx.fillText('第 '+zone+' 區',W/2,y-58+rise);
    bigText(reg.n,W/2,y-12+rise,'900 54px "Noto Serif TC",serif','#fff','rgba('+reg.fog+',.45)');
    ctx.fillStyle=reg.lamp; ctx.fillRect(W/2-70,y+26+rise,140,2);
    ctx.font='900 22px "Noto Sans TC",sans-serif'; ctx.fillStyle='#fff'; ctx.fillText(stageLabel(T.to),W/2,y+50+rise);
    drawDots(W/2,y+80+rise,T.to);
    if(T.sub){ ctx.font='500 14px "Noto Sans TC",sans-serif'; ctx.fillStyle='#ffd36b'; ctx.fillText(T.sub,W/2,y+108+rise); }
    ctx.restore(); return; }
  if(T.kind==='boss'){
    const pulse=.12+.1*Math.sin(t*14); ctx.fillStyle='rgba(255,40,70,'+(pulse*a)+')'; ctx.fillRect(0,0,W,H);
    const B=BOSSES[(Math.floor(T.to/5)-1)%BOSSES.length];
    for(const [yy,dir] of [[H*.27,1],[H*.63,-1]]){ ctx.globalAlpha=a; ctx.fillStyle='rgba(120,10,30,.85)'; ctx.fillRect(0,yy-15,W,30);
      ctx.fillStyle='#ffd0d6'; ctx.font='900 15px "Noto Sans TC",sans-serif'; ctx.textAlign='left';
      const unit=150, off=((t*200*dir)%unit+unit)%unit; for(let x=-unit+off;x<W;x+=unit)ctx.fillText('BOSS 來襲 ・',x,yy+1); ctx.textAlign='center'; }
    const sl=easeOut(t/.35); ctx.globalAlpha=a; const x=W/2+(1-sl)*W;
    ctx.font='700 15px "Noto Sans TC",sans-serif'; ctx.fillStyle='#ffb3be'; ctx.fillText(reg.n+' ・ '+stageLabel(T.to),x,H*.38);
    bigText(B.n.split('・')[1]||B.n,x,H*.45,'900 50px "Noto Serif TC",serif','#fff','rgba(255,80,100,.5)');
    ctx.font='500 14px "Noto Sans TC",sans-serif'; ctx.fillStyle='#ffd0d6'; ctx.fillText(B.n.split('・')[0]+'　60 秒內擊敗她',x,H*.52);
    ctx.restore(); return; }
  // 一般過關卡片
  const sl=easeOut(t/.32), x=(1-sl)*W*.9, y=H*.43;
  ctx.globalAlpha=a; const g=ctx.createLinearGradient(0,y-95,0,y+95); g.addColorStop(0,'rgba(10,6,18,0)'); g.addColorStop(.25,'rgba(10,6,18,.78)'); g.addColorStop(.75,'rgba(10,6,18,.78)'); g.addColorStop(1,'rgba(10,6,18,0)');
  ctx.fillStyle=g; ctx.fillRect(0,y-95,W,190);
  ctx.translate(x,0);
  ctx.font='700 15px "Noto Sans TC",sans-serif'; ctx.fillStyle=T.head?'#ffd36b':'#a99cc4'; ctx.fillText(T.head||(reg.n+' ・ 第 '+zone+' 區'),W/2,y-56);
  bigText(stageLabel(T.to),W/2,y-8,'900 66px "Noto Serif TC",serif','#ffffff','rgba(111,243,214,.4)');
  drawDots(W/2,y+40,T.to);
  if(T.sub){ ctx.font='500 14px "Noto Sans TC",sans-serif'; ctx.fillStyle='#ffd36b'; ctx.fillText(T.sub,W/2,y+68); }
  ctx.restore();
}

// ================= 繪圖 =================
const cv=$('cv'),ctx=cv.getContext('2d');
let scale=1,bgIdx=-1,bgTile=null,fogC=null,fireC=null,vigC=null;
function sprite(w,h,fn){ const o=document.createElement('canvas'); o.width=w; o.height=h; fn(o.getContext('2d')); return o; }
const glowC={};
function glow(c,r){
  r=Math.round(r*2)/2; const k=c+r; if(glowC[k])return glowC[k];
  const s=Math.ceil(r+4),z=2,o=document.createElement('canvas'); o.width=o.height=s*2*z; const g=o.getContext('2d'); g.scale(z,z);
  g.globalAlpha=.3; g.fillStyle=c; g.beginPath(); g.arc(s,s,r+3,0,TAU); g.fill(); g.globalAlpha=1; g.beginPath(); g.arc(s,s,r,0,TAU); g.fill();
  g.fillStyle='#fff'; g.beginPath(); g.arc(s,s,r*.45,0,TAU); g.fill(); return glowC[k]={c:o,s};
}
function buildBg(i){
  bgIdx=i; const reg=REGIONS[i], o=document.createElement('canvas'); o.width=W; o.height=H; const g=o.getContext('2d');
  let sd=(i+1)*7919; const rr=()=>{sd=(sd*9301+49297)%233280; return sd/233280;};
  g.fillStyle=reg.g2; g.fillRect(0,0,W,H);
  // 石板
  const tw=40,th=32;
  for(let y=0;y<H;y+=th){ const off=(y/th)%2?tw/2:0; for(let x=-tw;x<W+tw;x+=tw){ g.fillStyle=rr()<.5?reg.g1:reg.st; g.globalAlpha=.55+rr()*.45; g.fillRect(x+off+1,y+1,tw-2,th-2); } }
  g.globalAlpha=1;
  // 區域點綴
  for(let k=0;k<10;k++){ const x=70+rr()*(W-140),y=rr()*H;
    if(i===3){ g.fillStyle='rgba(111,243,214,.12)'; g.beginPath(); g.ellipse(x,y,30+rr()*30,8+rr()*6,0,0,TAU); g.fill(); }
    else if(i===2){ g.strokeStyle='rgba(255,170,110,.14)'; g.lineWidth=3; g.beginPath(); g.arc(x,y,10+rr()*12,0,TAU); g.stroke(); }
    else if(i===4){ g.fillStyle='rgba(255,210,240,.25)'; g.fillRect(x,y,2,2); g.fillRect(x+6,y+3,1.5,1.5); }
    else { g.fillStyle='rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x,y,14+rr()*20,5+rr()*5,rr(),0,TAU); g.fill(); } }
  // 兩側牆與燈
  for(const side of [0,1]){ const x0=side?W-42:0;
    g.fillStyle=reg.wall; g.fillRect(x0,0,42,H);
    g.fillStyle='rgba(255,255,255,.05)'; g.fillRect(side?x0:x0+38,0,4,H);
    for(let y=40;y<H;y+=160){ const lx=side?W-30:30; const gr=g.createRadialGradient(lx,y,2,lx,y,60); gr.addColorStop(0,reg.lamp); gr.addColorStop(.12,'rgba('+reg.fog+',.35)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(lx-60,y-60,120,120); g.fillStyle='#0a0710'; g.fillRect(lx-2,y+6,4,24); }
  }
  bgTile=o;
}
function drawBg(){
  if(!bgTile)buildBg(regionIdx(S.stage));
  const off=R.scroll%H;
  ctx.drawImage(bgTile,0,off-H); ctx.drawImage(bgTile,0,off);
  const reg=REGIONS[bgIdx];
  if(!fogC||fogC.i!==bgIdx){ fogC=document.createElement('canvas'); fogC.width=W/2; fogC.height=85; fogC.i=bgIdx; const g=fogC.getContext('2d'), gr=g.createLinearGradient(0,0,0,85); gr.addColorStop(0,'rgba(10,6,18,.95)'); gr.addColorStop(1,'rgba('+reg.fog+',0)'); g.fillStyle=gr; g.fillRect(0,0,W/2,85); }
  ctx.drawImage(fogC,0,0,W,170);
}
function shadow(x,y,r){ ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x,y+r*.8,r*.9,r*.35,0,0,TAU); ctx.fill(); }
function drawWeapon(t,len,c){
  ctx.lineCap='round';
  if(t===0){ ctx.strokeStyle=c; ctx.lineWidth=3.5; ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(6+len,0); ctx.stroke(); ctx.strokeStyle='#ffd36b'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(8,-5); ctx.lineTo(8,5); ctx.stroke(); }
  else if(t===1){ ctx.strokeStyle='#a8784a'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(-6,0); ctx.lineTo(len+10,0); ctx.stroke(); ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(len+10,-4); ctx.lineTo(len+22,0); ctx.lineTo(len+10,4); ctx.fill(); }
  else if(t===2){ ctx.strokeStyle=c; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(4,0,14,-1.2,1.2); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(4+14*Math.cos(-1.2),14*Math.sin(-1.2)); ctx.lineTo(4+14*Math.cos(1.2),14*Math.sin(1.2)); ctx.stroke(); }
  else if(t===3){ ctx.strokeStyle='#7a5a3a'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(len,0); ctx.stroke(); const g=glow(c,5); ctx.drawImage(g.c,len-g.s+2,-g.s,g.s*2,g.s*2); }
  else { ctx.save(); ctx.translate(12,0); ctx.rotate(R.time*6); ctx.fillStyle=c; ctx.strokeStyle='#1b1430'; ctx.lineWidth=1; ctx.beginPath(); for(let i=0;i<8;i++){ const rad=i%2?2.4:6.5, aa=i*Math.PI/4; ctx.lineTo(Math.cos(aa)*rad,Math.sin(aa)*rad); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
}
const wRank=()=>(WBY[S.equip]||{r:0}).r;
function heroAura(rk){ if(rk<4)return; const t=R.time;
  if(rk>=5){ const a=spr('aura:ss',76,76,g=>{ const gr=g.createRadialGradient(0,0,4,0,0,38); gr.addColorStop(0,'rgba(255,107,107,0)'); gr.addColorStop(.45,'rgba(255,107,107,.3)'); gr.addColorStop(.75,'rgba(255,150,60,.18)'); gr.addColorStop(1,'rgba(255,60,40,0)'); g.fillStyle=gr; g.fillRect(-38,-38,76,76); });
    blit(a,P.x,P.y-2,1+Math.sin(t*6)*.06);
    if(!LQ&&R.tick%3===0&&R.parts.length<220)R.parts.push({x:P.x+rnd(-14,14),y:P.y+rnd(-4,14),vx:rnd(-.3,.3),vy:-rnd(.8,1.6),life:22,c:Math.random()<.5?'#ff6b6b':'#ffb36b',r:1.8}); }
  ctx.save(); ctx.translate(P.x,P.y+13); ctx.scale(1,.38); ctx.strokeStyle=rk>=5?'rgba(255,140,110,.8)':'rgba(255,211,107,.8)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,0,24,0,TAU); ctx.stroke();
  ctx.rotate(t*1.5); if(ctx.setLineDash)ctx.setLineDash([4,6]); ctx.beginPath(); ctx.arc(0,0,30,0,TAU); ctx.stroke(); if(ctx.setLineDash)ctx.setLineDash([]); ctx.restore(); }
function weaponTier(wt,len,rk){ if(rk<2)return; const c=RCOL[rk], t=R.time;
  const tx=wt===0?6+len:wt===1?len+20:wt===2?18:wt===4?12:len+2;
  const g=glow(c,2+rk*.9), ga=ctx.globalAlpha; ctx.globalAlpha=ga*(.55+.2*Math.sin(t*7)); ctx.drawImage(g.c,tx-g.s,-g.s,g.s*2,g.s*2); ctx.globalAlpha=ga;
  if(rk>=3&&!LQ){ ctx.fillStyle=rk>=5?'#ffb36b':'#fff6d0'; for(let i=0;i<(rk>=5?3:2);i++){ const a=t*5+i*TAU/(rk>=5?3:2); ctx.beginPath(); ctx.arc(tx*.7+Math.cos(a)*7,Math.sin(a)*7,1.1,0,TAU); ctx.fill(); } } }
function drawHero(){
  const t=R.time, blink=R.time<P.inv&&Math.floor(t*16)%2===0;
  // 星尾
  const tr=P.trail; ctx.lineCap='round';
  for(let pass=0;pass<2;pass++){ ctx.beginPath();
    for(let i=0;i<tr.length;i++){ const p=tr[i], sw=Math.sin(t*5-i*.6)*i*.7; const x=p.x+sw+(i? -P.dx*0:0), y=p.y+8+i*1.8; i?ctx.lineTo(x,y):ctx.moveTo(x,y); }
    ctx.strokeStyle=pass?'rgba(225,255,248,.9)':'rgba(111,243,214,.32)'; ctx.lineWidth=pass?3:11; ctx.stroke(); }
  if(!LQ&&R.tick%4===0&&R.parts.length<200)R.parts.push({x:P.x+rnd(-5,5),y:P.y+16,vx:rnd(-.3,.3),vy:rnd(.3,.9),life:20,c:'#6ff3d6',r:1.6});
  const rk=wRank(); heroAura(rk); shadow(P.x,P.y,P.r*1.4);
  ctx.save(); ctx.translate(P.x,P.y); ctx.scale(1.4,1.4); if(blink)ctx.globalAlpha=.4;
  const bob=Math.sin(P.walk)*1.2;
  // 武器（在身後或手上）
  const wt=wType(); let wa=P.face;
  if(P.swing>0&&(wt===0)){ const p=1-P.swing/12; wa=P.swingK===2?P.swingA+p*TAU:P.swingK===1?P.swingA+1.1-p*2.2:P.swingA-1.1+p*2.2; }
  const thrust=wt===1&&P.swing>0?(P.swing/12)*16:0;
  ctx.save(); ctx.rotate(wa); ctx.translate(thrust,0); drawWeapon(wt,wt===1?26:20,RCOL[rk]); weaponTier(wt,wt===1?26:20,rk); ctx.restore();
  // 身體
  ctx.fillStyle='#232a5e'; ctx.beginPath(); ctx.moveTo(-11,12+bob*.3); ctx.quadraticCurveTo(0,-6,11,12+bob*.3); ctx.quadraticCurveTo(0,16,-11,12+bob*.3); ctx.fill();
  ctx.strokeStyle='#6ff3d6'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(-10,12); ctx.quadraticCurveTo(0,16,10,12); ctx.stroke();
  ctx.fillStyle='#ffe6d6'; ctx.beginPath(); ctx.arc(0,-5+bob*.2,7,0,TAU); ctx.fill();
  ctx.fillStyle='#2f3577'; ctx.beginPath(); ctx.arc(0,-6+bob*.2,7.6,Math.PI*.92,Math.PI*2.08); ctx.fill();
  for(const s of [-1,1]){ ctx.fillStyle='#2f3577'; ctx.beginPath(); ctx.moveTo(s*2,-11); ctx.lineTo(s*9,-21); ctx.lineTo(s*9,-8); ctx.fill(); ctx.fillStyle='#ff9ec4'; ctx.beginPath(); ctx.moveTo(s*4,-11); ctx.lineTo(s*8,-17.5); ctx.lineTo(s*8,-10); ctx.fill(); }
  ctx.fillStyle='#6ff3d6'; ctx.beginPath(); ctx.arc(Math.cos(P.face)*2.5-2.2,-4.5,1.2,0,TAU); ctx.arc(Math.cos(P.face)*2.5+2.2,-4.5,1.2,0,TAU); ctx.fill();
  ctx.restore();
  if(R.time<P.shield){ ctx.strokeStyle='rgba(143,240,164,.85)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(P.x,P.y,30+Math.sin(t*8)*1.5,0,TAU); ctx.stroke(); }
}
function drawStatus(o){
  const r=o.r, now=R.time; let k=0; const ic=[];
  if(o.iceT>now){ ctx.fillStyle='rgba(143,216,255,.25)'; ctx.beginPath(); ctx.arc(o.x,o.y,r*.95,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(210,245,255,.75)'; ctx.lineWidth=1.5; ctx.stroke(); ic.push('#8fd8ff'); }
  if(o.burnT>now){ ic.push('#ff7a4a'); if(!LQ&&R.tick%4===0&&R.parts.length<320)R.parts.push({x:o.x+rnd(-r,r)*.6,y:o.y+rnd(-r,0)*.4,vx:rnd(-.2,.2),vy:-rnd(.8,1.5),life:16,c:Math.random()<.5?'#ff7a4a':'#ffb36b',r:2.2}); }
  if(o.psnT>now){ ic.push('#9fe06a'); if(!LQ&&R.tick%7===0&&R.parts.length<320)R.parts.push({x:o.x+rnd(-r,r)*.6,y:o.y+rnd(-r,r)*.3,vx:0,vy:-rnd(.3,.7),life:22,c:'#9fe06a',r:2.6}); }
  if(!ic.length)return;
  const y=o.y-r-(o.isBoss?26:16), x0=o.x-(ic.length-1)*4.5;
  for(const c of ic){ ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x0+k*9,y,3.2,0,TAU); ctx.fill(); k++; }
  if(o.psnT>now&&o.psnN>1){ ctx.font='700 9px "Noto Sans TC",sans-serif'; ctx.textAlign='left'; ctx.fillStyle='#c4f08a'; ctx.fillText('×'+o.psnN,x0+k*9-3,y+3); }
}
function hpBar(x,y,w,f,col){ ctx.fillStyle='rgba(0,0,0,.5)'; ctx.fillRect(x-w/2-1,y-1,w+2,5); ctx.fillStyle=col; ctx.fillRect(x-w/2,y,w*clamp(f,0,1),3); }
// ================= Q 版造型 =================
const OUT='#1b1430', SPR={};
const mixc=(h,t,k)=>{ const a=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)); return 'rgb('+a.map(v=>Math.round(v+(t-v)*k)).join(',')+')'; };
const lit=(h,k)=>mixc(h,255,k), drk=(h,k)=>mixc(h,0,k);
function spr(key,w,h,fn){ let s=SPR[key]; if(s)return s; const z=2; s=SPR[key]={w,h,c:sprite(Math.ceil(w*z),Math.ceil(h*z),g=>{ g.scale(z,z); g.translate(w/2,h/2); g.lineJoin='round'; g.lineCap='round'; fn(g); })}; return s; }
function blit(s,x,y,sx,sy){ sx=sx||1; sy=sy||sx; ctx.drawImage(s.c,x-s.w*sx/2,y-s.h*sy/2,s.w*sx,s.h*sy); }
function shade(g,x,y,r,c){ const gr=g.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.15); gr.addColorStop(0,lit(c,.5)); gr.addColorStop(.55,c); gr.addColorStop(1,drk(c,.35)); return gr; }
function ol(g,w){ g.strokeStyle=OUT; g.lineWidth=w||1.5; g.stroke(); }
function hl(g,x,y,rx,ry,a){ g.fillStyle='rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x,y,rx,ry,a||-.6,0,TAU); g.fill(); }
// 表情：眼睛會眨、出招前生氣
function face(x,y,s,mood,blink,o){
  o=o||{}; const er=o.er||2.6;
  for(const d of [-1,1]){ const ex=x+d*s;
    if(blink){ ctx.strokeStyle=OUT; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(ex-er,y); ctx.quadraticCurveTo(ex,y+er*.7,ex+er,y); ctx.stroke(); }
    else { const ry=er*(mood==='angry'?.72:1.15);
      if(o.iris){ ctx.fillStyle=OUT; ctx.beginPath(); ctx.ellipse(ex,y,er*.95,ry*1.05,0,0,TAU); ctx.fill(); ctx.fillStyle=o.iris; ctx.beginPath(); ctx.ellipse(ex,y+ry*.15,er*.72,ry*.78,0,0,TAU); ctx.fill(); ctx.fillStyle=OUT; ctx.beginPath(); ctx.ellipse(ex,y+ry*.2,er*.32,ry*.4,0,0,TAU); ctx.fill(); }
      else { ctx.fillStyle=OUT; ctx.beginPath(); ctx.ellipse(ex,y,er*.85,ry,0,0,TAU); ctx.fill(); }
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(ex-er*.3,y-ry*.42,er*.36,0,TAU); ctx.fill(); if(!LQ){ ctx.beginPath(); ctx.arc(ex+er*.3,y+ry*.35,er*.15,0,TAU); ctx.fill(); } }
    if(mood==='angry'||mood==='serious'){ ctx.strokeStyle=OUT; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(ex+d*er*1.2,y-er*2); ctx.lineTo(ex-d*er*.8,y-er*1.35); ctx.stroke(); } }
  if(o.blush!==false){ ctx.fillStyle='rgba(255,120,160,.42)'; ctx.beginPath(); ctx.ellipse(x-s-er*.5,y+er*1.55,er*.85,er*.45,0,0,TAU); ctx.ellipse(x+s+er*.5,y+er*1.55,er*.85,er*.45,0,0,TAU); ctx.fill(); }
  const m=mood==='angry'?'v':o.mouth||'w', my=y+er*1.75+(o.my||0), k=o.mk||1; ctx.strokeStyle=OUT; ctx.lineWidth=1.1;
  if(m==='w'){ ctx.beginPath(); ctx.moveTo(x-2*k,my); ctx.quadraticCurveTo(x-k,my+1.4*k,x,my); ctx.quadraticCurveTo(x+k,my+1.4*k,x+2*k,my); ctx.stroke(); }
  else if(m==='o'){ ctx.fillStyle='#5a1a2a'; ctx.beginPath(); ctx.ellipse(x,my+.6,1.3*k,1.6*k,0,0,TAU); ctx.fill(); }
  else if(m==='-'){ ctx.beginPath(); ctx.moveTo(x-1.8*k,my+.4); ctx.lineTo(x+1.8*k,my+.4); ctx.stroke(); }
  else { ctx.fillStyle='#5a1a2a'; ctx.beginPath(); ctx.moveTo(x-2.6*k,my); ctx.lineTo(x+2.6*k,my); ctx.lineTo(x,my+2.4*k); ctx.closePath(); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillRect(x-1.8*k,my,1.1*k,1.1*k); ctx.fillRect(x+.7*k,my,1.1*k,1.1*k); }
  if(o.sweat){ ctx.fillStyle='rgba(150,220,255,.9)'; ctx.beginPath(); ctx.moveTo(x+s+er*2,y-er*2.6); ctx.quadraticCurveTo(x+s+er*3,y-er,x+s+er*2,y-er*.6); ctx.quadraticCurveTo(x+s+er,y-er,x+s+er*2,y-er*2.6); ctx.fill(); }
}
// ---- 魔物身體（畫一次存起來）----
const MON_ART={
  slime:{w:40,h:38,body(g,c){ g.fillStyle=shade(g,0,3,15,c); g.beginPath(); g.moveTo(0,-14); g.bezierCurveTo(7,-10,16,-2,16,6); g.bezierCurveTo(16,12,9,13.5,0,13.5); g.bezierCurveTo(-9,13.5,-16,12,-16,6); g.bezierCurveTo(-16,-2,-7,-10,0,-14); g.closePath(); g.fill(); ol(g);
    g.beginPath(); g.moveTo(0,-14); g.quadraticCurveTo(3,-19,6,-15.5); ol(g,1.3); hl(g,-8,-2,3.6,2); g.fillStyle='rgba(255,255,255,.6)'; g.beginPath(); g.arc(-4.5,-7.5,1.3,0,TAU); g.fill();
    g.fillStyle=c; g.beginPath(); g.ellipse(10,13.5,2.2,3,0,0,TAU); g.fill(); ol(g,1); }},
  moth:{w:22,h:30,body(g,c){ g.strokeStyle=OUT; g.lineWidth=1.2; for(const s of [-1,1]){ g.beginPath(); g.moveTo(s*2,-8); g.quadraticCurveTo(s*4,-14,s*8,-13); g.stroke(); g.fillStyle='#ffd36b'; g.beginPath(); g.arc(s*8,-13,1.8,0,TAU); g.fill(); g.stroke(); }
    g.fillStyle=shade(g,0,1,9,'#e6d8ff'); g.beginPath(); g.ellipse(0,1,7.5,9,0,0,TAU); g.fill(); ol(g);
    g.fillStyle='#fff'; g.beginPath(); for(let i=0;i<=8;i++){ const a=Math.PI+i/8*Math.PI; g.lineTo(Math.cos(a)*(i%2?6.5:8.5),3+Math.sin(a)*-2.5+ (i%2?1.5:0)); } g.closePath(); g.fill(); hl(g,-3,-4,2.2,1.4); },
    wing(g,c){ g.fillStyle=shade(g,8,0,10,c); g.beginPath(); g.moveTo(0,-2); g.bezierCurveTo(6,-13,19,-11,17,-1); g.bezierCurveTo(19,8,8,11,0,3); g.closePath(); g.fill(); ol(g,1.2);
      g.fillStyle='rgba(255,255,255,.5)'; g.beginPath(); g.arc(11,-3,3,0,TAU); g.fill(); g.fillStyle='#ff9ec4'; g.beginPath(); g.arc(11,-3,1.5,0,TAU); g.fill(); g.fillStyle='rgba(58,42,85,.35)'; g.beginPath(); g.arc(8,5,2,0,TAU); g.fill(); }},
  bat:{w:26,h:26,body(g,c){ g.fillStyle=drk(c,.25); for(const s of [-1,1]){ g.beginPath(); g.moveTo(s*3,-7); g.lineTo(s*8,-14); g.lineTo(s*8.5,-4); g.closePath(); g.fill(); ol(g,1.2); g.fillStyle='#ffc2dd'; g.beginPath(); g.moveTo(s*4.5,-7); g.lineTo(s*7.5,-11.5); g.lineTo(s*7.6,-6); g.fill(); g.fillStyle=drk(c,.25); }
    g.fillStyle=shade(g,0,1,10,c); g.beginPath(); g.arc(0,1,9.5,0,TAU); g.fill(); ol(g); hl(g,-4,-3,2.6,1.6);
    g.fillStyle='#fff'; g.beginPath(); g.moveTo(-1.5,6.5); g.lineTo(-.6,8.6); g.lineTo(.3,6.5); g.fill(); },
    wing(g,c){ g.fillStyle='#5e2a5a'; g.beginPath(); g.moveTo(0,-3); g.quadraticCurveTo(10,-12,18,-6); g.quadraticCurveTo(16,-1,17,3); g.quadraticCurveTo(13,1,11,5); g.quadraticCurveTo(7,2,4,5); g.quadraticCurveTo(2,1,0,3); g.closePath(); g.fill(); ol(g,1.2); g.strokeStyle='rgba(255,154,213,.5)'; g.lineWidth=1; g.beginPath(); g.moveTo(1,-1); g.lineTo(11,-5); g.moveTo(1,0); g.lineTo(13,0); g.stroke(); }},
  hound:{w:36,h:32,body(g,c){ g.fillStyle=shade(g,-4,6,10,c); g.beginPath(); g.ellipse(-4,6,10,6.5,0,0,TAU); g.fill(); ol(g);
    g.fillStyle=drk(c,.2); for(const x of [-10,-5,1]){ g.beginPath(); g.roundRect?g.roundRect(x,9,3.6,5,1.5):g.rect(x,9,3.6,5); g.fill(); ol(g,1); }
    g.fillStyle='#5e3520'; for(const s of [-1,1]){ g.beginPath(); g.ellipse(5+s*7,-6,3.2,6,s*.5,0,TAU); g.fill(); ol(g,1.2); }
    g.fillStyle=shade(g,5,-3,10,c); g.beginPath(); g.arc(5,-3,9.5,0,TAU); g.fill(); ol(g); hl(g,1,-8,2.8,1.6);
    g.fillStyle=lit(c,.45); g.beginPath(); g.ellipse(5,2,4.5,3,0,0,TAU); g.fill(); g.fillStyle=OUT; g.beginPath(); g.ellipse(5,0.5,1.6,1.1,0,0,TAU); g.fill();
    g.fillStyle='#8a92a8'; g.beginPath(); g.arc(-7,4,2.4,0,TAU); g.fill(); ol(g,.8); g.strokeStyle='#4b4f60'; g.lineWidth=.8; g.beginPath(); g.moveTo(-8.4,4); g.lineTo(-5.6,4); g.moveTo(-7,2.6); g.lineTo(-7,5.4); g.stroke();
    g.fillStyle='rgba(94,53,32,.45)'; g.beginPath(); g.arc(-1,7,1.6,0,TAU); g.arc(10,-9,1.4,0,TAU); g.fill(); }},
  lantern:{w:32,h:40,body(g,c){ g.fillStyle='#3a1a24'; g.beginPath(); g.roundRect?g.roundRect(-6,-17,12,4,1.5):g.rect(-6,-17,12,4); g.fill(); g.beginPath(); g.roundRect?g.roundRect(-5,12,10,3.5,1.5):g.rect(-5,12,10,3.5); g.fill();
    g.fillStyle=shade(g,0,-1,13,'#ff6b4a'); g.beginPath(); g.ellipse(0,-1,12,13.5,0,0,TAU); g.fill(); ol(g);
    g.strokeStyle='rgba(58,26,36,.55)'; g.lineWidth=1; for(const k of [-7,0,7]){ g.beginPath(); g.ellipse(0,-1,Math.abs(k)*1.05||.1,13.3,0,-Math.PI/2,Math.PI/2,k<0); g.stroke(); }
    for(const y of [-8,6]){ g.beginPath(); g.moveTo(-10.5,y); g.quadraticCurveTo(0,y+2,10.5,y); g.stroke(); }
    hl(g,-6,-6,2.6,4,-.2); g.fillStyle='rgba(255,230,180,.8)'; g.beginPath(); g.moveTo(-4,16); g.quadraticCurveTo(0,23,4,16); g.quadraticCurveTo(2,19,0,18); g.fill(); }},
  umbrella:{w:36,h:36,body(g,c){ const segs=5; for(let i=0;i<segs;i++){ const a0=Math.PI+i/segs*Math.PI, a1=Math.PI+(i+1)/segs*Math.PI; g.fillStyle=i%2?lit(c,.35):c; g.beginPath(); g.moveTo(0,-15); g.lineTo(Math.cos(a0)*16,3+Math.sin(a0)*0); g.quadraticCurveTo(Math.cos((a0+a1)/2)*15,6,Math.cos(a1)*16,3); g.closePath(); g.fill(); }
    g.beginPath(); g.moveTo(0,-15); g.lineTo(-16,3); for(let i=0;i<segs;i++){ const a1=Math.PI+(i+1)/segs*Math.PI; g.quadraticCurveTo(Math.cos(a1-Math.PI/segs/2)*15,6,Math.cos(a1)*16,3); } g.closePath(); ol(g);
    g.fillStyle='#5e2a3a'; g.beginPath(); g.arc(0,-16,2,0,TAU); g.fill(); hl(g,-7,-5,2.4,3.4,.5); }},
  gear:{w:42,h:42,body(g,c){ g.fillStyle=shade(g,0,0,18,'#c98a5a'); g.beginPath(); for(let k=0;k<24;k++){ const a=k/24*TAU, rr=(k>>1)%2?14:18; g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr); } g.closePath(); g.fill(); ol(g);
    g.fillStyle='#8a5a3a'; for(let k=0;k<6;k++){ const a=k/6*TAU; g.beginPath(); g.arc(Math.cos(a)*11.5,Math.sin(a)*11.5,1.3,0,TAU); g.fill(); } }},
  gearface:{w:22,h:22,body(g,c){ g.fillStyle=shade(g,0,0,9,'#fff4e6'); g.beginPath(); g.arc(0,0,9,0,TAU); g.fill(); ol(g); g.fillStyle='#ffb070'; g.beginPath(); g.moveTo(-3,-9); g.lineTo(0,-13); g.lineTo(3,-9); g.fill(); ol(g,1); }},
  spark:{w:30,h:34,body(g,c){ const gr=g.createRadialGradient(0,4,1,0,2,14); gr.addColorStop(0,'#fffbe0'); gr.addColorStop(.5,'#ffe45c'); gr.addColorStop(1,'#ff9f43'); g.fillStyle=gr; g.beginPath(); g.moveTo(0,-15); g.bezierCurveTo(4,-8,11,-3,11,4); g.bezierCurveTo(11,11,5,13,0,13); g.bezierCurveTo(-5,13,-11,11,-11,4); g.bezierCurveTo(-11,-2,-5,-5,-3,-10); g.quadraticCurveTo(-1,-6,0,-15); g.closePath(); g.fill(); ol(g,1.3); }},
  jelly:{w:36,h:26,body(g,c){ const gr=g.createRadialGradient(-4,-6,1,0,-2,16); gr.addColorStop(0,'rgba(220,255,248,.95)'); gr.addColorStop(.6,'rgba(111,243,214,.85)'); gr.addColorStop(1,'rgba(40,150,140,.85)'); g.fillStyle=gr; g.beginPath(); g.arc(0,0,14,Math.PI,0); for(let i=0;i<=6;i++){ const x=14-i*28/6; g.quadraticCurveTo(x+2.3,5,x-2.3*0,i%2?2:3.5); } g.closePath(); g.fill(); ol(g,1.3);
    hl(g,-6,-7,3,1.8); g.fillStyle='#ffd36b'; g.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i/10*TAU, rr=i%2?1.2:2.8; g.lineTo(5+Math.cos(a)*rr,-9+Math.sin(a)*rr); } g.fill(); }},
  crab:{w:44,h:32,body(g,c){ g.strokeStyle=OUT; g.lineWidth=1.6; for(const s of [-1,1])for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(s*9,4+i*2.5); g.lineTo(s*15,7+i*3); g.lineTo(s*16,10+i*3); g.stroke(); }
    g.fillStyle=shade(g,0,0,15,c); g.beginPath(); g.ellipse(0,1,15,11,0,0,TAU); g.fill(); ol(g); hl(g,-7,-4,3.4,2);
    g.fillStyle='rgba(255,255,255,.5)'; g.beginPath(); g.arc(8,-5,1.6,0,TAU); g.arc(10.5,-2,1,0,TAU); g.fill(); }},
  claw:{w:14,h:14,body(g,c){ g.fillStyle=shade(g,0,0,6,c); g.beginPath(); g.arc(0,0,5.5,.5,TAU-.5); g.lineTo(1,0); g.closePath(); g.fill(); ol(g,1.2); }},
  knight:{w:46,h:50,body(g,c){ g.fillStyle='#3a3f66'; g.beginPath(); g.moveTo(-12,6); g.quadraticCurveTo(-16,18,-10,20); g.lineTo(10,20); g.quadraticCurveTo(16,18,12,6); g.closePath(); g.fill(); ol(g);
    g.fillStyle=shade(g,0,12,9,'#8f9ac4'); g.beginPath(); g.ellipse(0,12,9,7,0,0,TAU); g.fill(); ol(g);
    g.fillStyle=c; g.beginPath(); g.moveTo(-2,-20); g.quadraticCurveTo(8,-30,14,-22); g.quadraticCurveTo(8,-24,2,-17); g.closePath(); g.fill(); ol(g,1.2);
    g.fillStyle=shade(g,0,-6,15,'#9fb0d8'); g.beginPath(); g.arc(0,-6,14.5,0,TAU); g.fill(); ol(g); hl(g,-6,-13,3.5,2);
    g.fillStyle='#1b1430'; g.beginPath(); g.roundRect?g.roundRect(-10,-8,20,6,3):g.rect(-10,-8,20,6); g.fill();
    g.fillStyle='#ffd36b'; g.beginPath(); g.arc(0,5,2,0,TAU); g.fill(); ol(g,.8); }}
};
const MON_C=id=>{ const m=MONS.find(x=>x.id===id); return m?m.c:'#c9b8ff'; };
function monSpr(id,part){ const a=MON_ART[id], c=MON_C(id);
  if(part==='wing')return spr(id+':wing',24,24,g=>{ g.translate(-10,0); a.wing(g,c); });
  return spr(id+':body',a.w,a.h,g=>a.body(g,c)); }
function clawSpr(){ return spr('crab:claw',14,14,g=>MON_ART.claw.body(g,MON_C('crab'))); }
function drawEnemy(e){
  const m=MONS[e.mi], t=e.t, r=e.r, sc=r/m.r, id=m.id, c=m.c;
  shadow(e.x,e.y,r);
  const mood=e.state==='wind'||e.state==='dash'?'angry':'', bl=!mood&&((t+e.mi*1.7)%3.3)<.13;
  ctx.save(); ctx.translate(e.x,e.y); ctx.scale(sc,sc);
  if(e.state==='wind'&&Math.floor(R.tick/3)%2)ctx.globalAlpha=.8;
  const hop=-Math.abs(Math.sin(t*6))*2.2;
  if(id==='slime'){ const sq=1+Math.sin(t*6)*.08; blit(monSpr(id),0,0,sq,1/sq); face(0,3+ (1/sq-1)*6,5,mood,bl); }
  else if(id==='moth'||id==='bat'){ const f=.45+Math.abs(Math.sin(t*(id==='bat'?16:11)))*.55, fy=Math.sin(t*3)*2; const w=monSpr(id,'wing');
    for(const s of [-1,1]){ ctx.save(); ctx.translate(s*4,fy-1); ctx.scale(s*f,1); ctx.drawImage(w.c,0,-w.h/2,w.w,w.h); ctx.restore(); }
    blit(monSpr(id),0,fy); face(0,fy+(id==='bat'?1:0),id==='bat'?3.6:3,mood,bl,{er:id==='bat'?2.2:2,mouth:id==='bat'?'-':'w',mk:.8}); }
  else if(id==='hound'){ const fl=P.x<e.x?-1:1; ctx.save(); ctx.scale(fl,1); ctx.translate(0,hop);
    ctx.strokeStyle=c; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-13,3); ctx.quadraticCurveTo(-17,-2+Math.sin(t*14)*3,-15,-6+Math.sin(t*14)*3); ctx.stroke();
    blit(monSpr(id),0,0); face(5,-4,3.8,mood,bl,{er:2.2,blush:true}); ctx.restore(); }
  else if(id==='lantern'){ const g=glow('#ffb36b',10+Math.sin(t*9)*.5); if(!LQ)ctx.drawImage(g.c,-g.s,-g.s-2,g.s*2,g.s*2); const fy=Math.sin(t*2.6)*2; blit(monSpr(id),0,fy);
    const fg=glow('#ffe45c',3.5+(Math.sin(t*17)>0?.5:0)); ctx.drawImage(fg.c,-fg.s,fy-19-fg.s,fg.s*2,fg.s*2); face(0,fy-1,4.6,mood,bl,{mouth:'o'}); }
  else if(id==='umbrella'){ const hp2=-Math.abs(Math.sin(t*7))*4; ctx.translate(0,hp2);
    ctx.strokeStyle='#5e2a3a'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(0,4); ctx.lineTo(0,13); ctx.stroke(); ctx.fillStyle='#ffe6d6'; ctx.beginPath(); ctx.ellipse(0,14.5,3,1.8,0,0,TAU); ctx.fill();
    blit(monSpr(id),0,0); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(0,-5,4,0,TAU); ctx.fill(); ctx.strokeStyle=OUT; ctx.lineWidth=1.2; ctx.stroke();
    if(bl){ ctx.beginPath(); ctx.moveTo(-3,-5); ctx.lineTo(3,-5); ctx.stroke(); } else { const a=Math.atan2(P.y-e.y,P.x-e.x); ctx.fillStyle=mood?'#ff4d6a':OUT; ctx.beginPath(); ctx.arc(Math.cos(a)*1.4,-5+Math.sin(a)*1.4,2,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(Math.cos(a)*1.4-.7,-5.7+Math.sin(a)*1.4,.7,0,TAU); ctx.fill(); }
    ctx.fillStyle='#ff6b8a'; ctx.beginPath(); ctx.ellipse(3,1.5+Math.sin(t*8)*.6,2,3,.3,0,TAU); ctx.fill(); }
  else if(id==='gear'){ ctx.save(); ctx.rotate(t*1.2); blit(monSpr(id),0,0); ctx.restore(); blit(monSpr('gearface'),0,0);
    const a=Math.atan2(P.y-e.y,P.x-e.x); ctx.save(); ctx.translate(Math.cos(a)*1.2,Math.sin(a)*1.2); face(0,-1,3.4,mood,bl,{er:1.9,mk:.8}); ctx.restore(); }
  else if(id==='spark'){ const g=glow('#ffe45c',9); if(!LQ)ctx.drawImage(g.c,-g.s,-g.s,g.s*2,g.s*2); const fk=1+Math.sin(t*15)*.06; blit(monSpr(id),0,0,1/fk,fk); face(0,3,3.6,mood,bl,{er:2,mouth:'o',mk:.8});
    for(let k=0;k<3;k++){ const a=t*4+k*TAU/3; ctx.fillStyle='#fff6a8'; ctx.fillRect(Math.cos(a)*14-1,Math.sin(a)*14-1,2.5,2.5); } }
  else if(id==='jelly'){ const fy=Math.sin(t*2.2)*2.5; ctx.strokeStyle='rgba(111,243,214,.7)'; ctx.lineWidth=1.6;
    for(let k=-9;k<=9;k+=4.5){ ctx.beginPath(); ctx.moveTo(k,fy+2); ctx.quadraticCurveTo(k+Math.sin(t*5+k)*3.5,fy+10,k+Math.sin(t*4+k)*2,fy+17); ctx.stroke(); }
    blit(monSpr(id),0,fy-3); face(0,fy-2,5,mood,bl,{er:2.3}); }
  else if(id==='crab'){ ctx.translate(0,hop*.5); const cl=clawSpr();
    for(const s of [-1,1]){ ctx.save(); ctx.translate(s*17,-6+Math.sin(t*6+s)*2.5); ctx.scale(-s,1); ctx.rotate(mood?Math.sin(t*20)*.3:0); blit(cl,0,0); ctx.restore(); }
    blit(monSpr(id),0,0); face(0,0,5.2,mood,bl,{er:2.5});
    if(!LQ){ ctx.strokeStyle='rgba(200,235,255,.7)'; ctx.lineWidth=1; for(let k=0;k<2;k++){ const p=(t*.6+k*.5)%1; ctx.beginPath(); ctx.arc(6+k*4,-12-p*14,1.5+p*1.5,0,TAU); ctx.stroke(); } } }
  else if(id==='knight'){ ctx.save(); ctx.translate(0,6); ctx.rotate(Math.sin(t*3)*.5); ctx.strokeStyle='#ffd36b'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,22); ctx.stroke(); const g=glow('#ffd36b',4); ctx.drawImage(g.c,-g.s,24-g.s,g.s*2,g.s*2); ctx.restore();
    blit(monSpr(id),0,hop*.4); if(!bl){ const ec=mood?'#ff4d6a':'#ffe45c'; ctx.fillStyle=ec; for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(s*4.5,-5+hop*.4,2.4,mood?1:1.6,0,0,TAU); ctx.fill(); } } }
  ctx.restore();
  if(e.hitFlash>0){ ctx.globalAlpha=.45*e.hitFlash/5; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(e.x,e.y,r*.9,0,TAU); ctx.fill(); ctx.globalAlpha=1; }
  if(e.elite){ ctx.strokeStyle='rgba(255,211,107,.8)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(e.x,e.y,r+6,0,TAU); ctx.stroke(); }
  if(e.hp<e.max)hpBar(e.x,e.y-r-9,Math.max(24,r*2),e.hp/e.max,e.elite?'#ffd36b':'#ff6b81');
}
// ---- Boss：Q 版少女 ----
const BOSS_HAIR=['#d9ccff','#ff9f5a','#c9895a','#7ff0dc','#ff8fd0'];
function bossSprite(k){ const B=BOSSES[k], hc=BOSS_HAIR[k];
  return spr('boss'+k,100,112,g=>{
    // 背後：長髮、翅膀
    if(k===2){ for(const s of [-1,1]){ g.save(); g.scale(s,1); g.fillStyle=shade(g,28,-8,14,'#b9784a'); g.beginPath(); for(let i=0;i<14;i++){ const a=-Math.PI*.9+i/13*Math.PI*.9, rr=i%2?17:22; g.lineTo(26+Math.cos(a)*rr*.9,-6+Math.sin(a)*rr); } g.lineTo(14,4); g.closePath(); g.fill(); ol(g,1.3); g.fillStyle='#5e3520'; g.beginPath(); g.arc(26,-8,3,0,TAU); g.fill(); g.restore(); } }
    if(k===4){ for(const s of [-1,1]){ g.save(); g.scale(s,1); g.fillStyle=shade(g,28,-10,16,B.c2); g.beginPath(); g.moveTo(10,-4); g.quadraticCurveTo(26,-34,46,-26); g.quadraticCurveTo(38,-20,40,-12); g.quadraticCurveTo(32,-12,32,-4); g.quadraticCurveTo(24,-6,22,2); g.closePath(); g.fill(); ol(g,1.3); g.strokeStyle=B.c1; g.lineWidth=1; g.beginPath(); g.moveTo(12,-5); g.lineTo(40,-24); g.moveTo(14,-4); g.lineTo(31,-8); g.stroke(); g.restore(); } }
    if(k===0||k===3||k===4){ g.fillStyle=drk(hc,.12); g.beginPath(); g.moveTo(-16,-22); g.quadraticCurveTo(-22,4,-18,22+(k===3?4:0)); g.quadraticCurveTo(0,26,18,22+(k===3?4:0)); g.quadraticCurveTo(22,4,16,-22); g.closePath(); g.fill(); ol(g,1.3); }
    if(k===1){ for(const s of [-1,1]){ g.fillStyle=hc; g.beginPath(); g.moveTo(s*12,-22); g.quadraticCurveTo(s*28,-14,s*24,10); g.quadraticCurveTo(s*20,4,s*14,-12); g.closePath(); g.fill(); ol(g,1.3); } }
    // 裙子
    g.fillStyle=shade(g,0,14,26,B.c2); g.beginPath(); g.moveTo(-8,-2); g.lineTo(8,-2);
    if(k===3){ g.quadraticCurveTo(16,14,12,24); g.quadraticCurveTo(24,30,26,34); g.quadraticCurveTo(10,30,0,28); g.quadraticCurveTo(-10,30,-26,34); g.quadraticCurveTo(-24,30,-12,24); g.quadraticCurveTo(-16,14,-8,-2); }
    else { g.quadraticCurveTo(18,12,26,28); g.quadraticCurveTo(13,33,0,31); g.quadraticCurveTo(-13,33,-26,28); g.quadraticCurveTo(-18,12,-8,-2); }
    g.closePath(); g.fill(); ol(g);
    g.strokeStyle=B.c1; g.lineWidth=2; g.beginPath(); if(k===3){ g.moveTo(-12,24); g.quadraticCurveTo(0,28,12,24); } else { g.moveTo(-24,26); g.quadraticCurveTo(0,33,24,26); } g.stroke();
    if(k===0){ g.fillStyle='#ffd36b'; for(const x of [-10,0,10]){ g.beginPath(); g.arc(x,22+Math.abs(x)*.15,1.6,0,TAU); g.fill(); } }
    if(k===1){ g.fillStyle='#fff3e0'; g.beginPath(); g.moveTo(-6,2); g.lineTo(6,2); g.lineTo(9,20); g.quadraticCurveTo(0,23,-9,20); g.closePath(); g.fill(); ol(g,1); }
    if(k===2){ g.strokeStyle='#ffd36b'; g.lineWidth=1.4; for(const y of [6,12,18]){ g.beginPath(); g.arc(0,y,1.2,0,TAU); g.stroke(); } }
    // 上身、手
    g.fillStyle=drk(B.c2,.1); g.beginPath(); g.moveTo(-8,-4); g.quadraticCurveTo(0,-7,8,-4); g.lineTo(7,6); g.quadraticCurveTo(0,8,-7,6); g.closePath(); g.fill(); ol(g,1.2);
    g.fillStyle='#fff'; g.beginPath(); g.moveTo(-6,-4); g.lineTo(0,1); g.lineTo(6,-4); g.closePath(); g.fill(); g.fillStyle=B.c1; g.beginPath(); g.arc(0,1,2,0,TAU); g.fill();
    g.fillStyle='#ffe6d6'; for(const s of [-1,1]){ g.beginPath(); g.ellipse(s*11,6,3,5.5,s*-.4,0,TAU); g.fill(); ol(g,1.1); }
    // 頭
    const hg=g.createRadialGradient(-4,-19,2,0,-15,15); hg.addColorStop(0,'#fff3ea'); hg.addColorStop(1,'#f6cdb9'); g.fillStyle=hg; g.beginPath(); g.ellipse(0,-15,13.5,12.5,0,0,TAU); g.fill(); ol(g);
    // 瀏海
    g.fillStyle=shade(g,0,-22,15,hc); g.beginPath(); g.moveTo(-14.5,-12); g.quadraticCurveTo(-16,-30,0,-30); g.quadraticCurveTo(16,-30,14.5,-12);
    g.lineTo(11,-18); g.lineTo(8,-13); g.lineTo(5,-19); g.lineTo(1,-14); g.lineTo(-2,-20); g.lineTo(-6,-14); g.lineTo(-9,-19); g.lineTo(-12,-13); g.closePath(); g.fill(); ol(g,1.3);
    hl(g,-7,-25,3.5,1.6,-.3);
    for(const s of [-1,1]){ g.fillStyle=hc; g.beginPath(); g.moveTo(s*13,-18); g.quadraticCurveTo(s*16,-6,s*12,0); g.quadraticCurveTo(s*12,-8,s*10,-14); g.closePath(); g.fill(); ol(g,1.1); }
    // 飾品
    if(k===0){ g.fillStyle='#ffd36b'; g.beginPath(); g.moveTo(-7,-29); g.lineTo(-5,-36); g.lineTo(-2,-31); g.lineTo(0,-38); g.lineTo(2,-31); g.lineTo(5,-36); g.lineTo(7,-29); g.closePath(); g.fill(); ol(g,1.1);
      g.strokeStyle=OUT; g.lineWidth=1.2; g.beginPath(); g.arc(12,-24,4,0,TAU); g.fillStyle='#fff'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(12,-24); g.lineTo(12,-27); g.moveTo(12,-24); g.lineTo(14,-24); g.stroke(); }
    if(k===1){ g.fillStyle=shade(g,0,-38,12,'#4a2030'); g.beginPath(); g.moveTo(-20,-27); g.quadraticCurveTo(0,-33,20,-27); g.quadraticCurveTo(10,-30,6,-34); g.quadraticCurveTo(4,-46,14,-54); g.quadraticCurveTo(-4,-50,-6,-34); g.quadraticCurveTo(-10,-30,-20,-27); g.closePath(); g.fill(); ol(g,1.3);
      g.fillStyle=B.c1; g.beginPath(); g.moveTo(-6,-34); g.quadraticCurveTo(0,-36,6,-34); g.lineTo(6,-31); g.quadraticCurveTo(0,-33,-6,-31); g.closePath(); g.fill(); g.fillStyle='#ffe45c'; g.beginPath(); g.arc(14,-54,2,0,TAU); g.fill(); }
    if(k===2){ g.fillStyle='#5e3520'; g.fillRect(-14,-26,28,3.5); for(const s of [-1,1]){ g.fillStyle=shade(g,s*5,-25,4,'#9fe0ff'); g.beginPath(); g.arc(s*5,-25,4,0,TAU); g.fill(); ol(g,1.2); } }
    if(k===3){ g.fillStyle='#fff0f5'; g.beginPath(); g.moveTo(9,-27); for(let i=0;i<=4;i++){ const a=-Math.PI+i/4*Math.PI*.8; g.lineTo(13+Math.cos(a)*6,-25+Math.sin(a)*6); } g.closePath(); g.fill(); ol(g,1);
      for(const s of [-1,1]){ g.fillStyle=B.c1; g.beginPath(); g.moveTo(s*13,-15); g.lineTo(s*20,-21); g.lineTo(s*18,-11); g.closePath(); g.fill(); ol(g,1); } }
    if(k===4){ for(const s of [-1,1]){ g.fillStyle=shade(g,s*9,-32,5,'#3a2040'); g.beginPath(); g.moveTo(s*6,-27); g.quadraticCurveTo(s*9,-38,s*15,-42); g.quadraticCurveTo(s*13,-34,s*11,-26); g.closePath(); g.fill(); ol(g,1.2); }
      g.fillStyle='#ffd36b'; g.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i/10*TAU, rr=i%2?1.8:4; g.lineTo(Math.cos(a)*rr,-30+Math.sin(a)*rr); } g.closePath(); g.fill(); ol(g,.9); }
  });
}
function drawBoss(b){
  const B=BOSSES[b.k], t=b.t;
  shadow(b.x,b.y,b.r);
  ctx.save(); ctx.translate(b.x,b.y);
  ctx.fillStyle=B.c1; ctx.globalAlpha=.13+Math.sin(t*3)*.04; ctx.beginPath(); ctx.arc(0,0,50,0,TAU); ctx.fill(); ctx.globalAlpha=1;
  ctx.save(); ctx.rotate(t*.6); ctx.strokeStyle=B.c1; ctx.globalAlpha=.55; ctx.lineWidth=1.6;
  if(b.k===0){ ctx.beginPath(); ctx.arc(0,0,44,0,TAU); ctx.stroke(); for(let i=0;i<12;i++){ const a=i/12*TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a)*38,Math.sin(a)*38); ctx.lineTo(Math.cos(a)*44,Math.sin(a)*44); ctx.stroke(); } }
  else if(b.k===1){ for(let i=0;i<6;i++){ const a=i/6*TAU; ctx.globalAlpha=.85; ctx.fillStyle='#ff6b4a'; ctx.beginPath(); ctx.ellipse(Math.cos(a)*46,Math.sin(a)*46,4.5,6,0,0,TAU); ctx.fill(); ctx.fillStyle='#ffe45c'; ctx.beginPath(); ctx.arc(Math.cos(a)*46,Math.sin(a)*46,1.6,0,TAU); ctx.fill(); } }
  else if(b.k===2){ ctx.beginPath(); for(let i=0;i<24;i++){ const a=i/24*TAU,r=i%2?39:45; ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r); } ctx.closePath(); ctx.stroke(); }
  else if(b.k===3){ ctx.beginPath(); for(let i=0;i<=48;i++){ const a=i/48*TAU,r=42+Math.sin(a*6+t*3)*4; ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r); } ctx.stroke();
    if(!LQ){ ctx.globalAlpha=.6; for(let i=0;i<5;i++){ const a=i/5*TAU; ctx.beginPath(); ctx.arc(Math.cos(a)*48,Math.sin(a)*48,2.5,0,TAU); ctx.stroke(); } } }
  else { ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,0,44,0,TAU); ctx.stroke(); ctx.fillStyle='#ffd36b'; ctx.globalAlpha=.9; for(let i=0;i<5;i++){ const a=i/5*TAU; ctx.beginPath(); ctx.arc(Math.cos(a)*44,Math.sin(a)*44,2.4,0,TAU); ctx.fill(); } }
  ctx.restore(); ctx.globalAlpha=1;
  const bob=Math.sin(t*2.2)*2; blit(bossSprite(b.k),0,bob-4);
  const ph=Math.max(0,b.phase), bl=((t+.7)%3.6)<.13;
  face(0,-17+bob,5.2,ph>=2?'angry':ph===1?'serious':'',bl,{er:3.1,iris:B.c1,mouth:ph===1?'o':'w',sweat:ph>=2,mk:.9});
  if(b.k===0){ const sw=Math.sin(t*2.5)*.35; ctx.save(); ctx.translate(-26,-30+bob); ctx.rotate(sw); ctx.fillStyle=shade(ctx,0,4,7,'#ffd36b'); ctx.beginPath(); ctx.moveTo(-6,8); ctx.quadraticCurveTo(-6,-4,0,-4); ctx.quadraticCurveTo(6,-4,6,8); ctx.closePath(); ctx.fill(); ctx.strokeStyle=OUT; ctx.lineWidth=1.2; ctx.stroke(); ctx.fillStyle=OUT; ctx.beginPath(); ctx.arc(0,9,1.6,0,TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
  if(b.hitFlash>0){ ctx.globalAlpha=.3*b.hitFlash/5; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(b.x,b.y-6,28,0,TAU); ctx.fill(); ctx.globalAlpha=1; }
}
function drawTele(g){
  const p=1-g.t/g.max, a=.18+.25*p;
  ctx.fillStyle='rgba('+g.c+','+a+')'; ctx.strokeStyle='rgba('+g.c+',.85)'; ctx.lineWidth=1.5;
  if(g.k==='c'){ ctx.beginPath(); ctx.arc(g.x,g.y,g.r,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba('+g.c+',.35)'; ctx.beginPath(); ctx.arc(g.x,g.y,g.r*p,0,TAU); ctx.fill(); }
  else { ctx.save(); ctx.translate(g.x,g.y); ctx.rotate(g.a); ctx.fillRect(0,-g.w/2,g.len,g.w); ctx.strokeRect(0,-g.w/2,g.len,g.w); ctx.fillStyle='rgba('+g.c+',.35)'; ctx.fillRect(0,-g.w/2,g.len*p,g.w); ctx.restore(); }
}
function drawFx(f){
  const p=1-f.life/f.max;
  if(f.k==='whirl'){ ctx.strokeStyle='rgba(255,200,140,'+(1-p)+')'; ctx.lineWidth=10*(1-p)+2; ctx.beginPath(); ctx.arc(P.x,P.y,f.r*(.5+p*.5),p*8,p*8+4.5); ctx.stroke(); }
  else if(f.k==='meteor'){ if(f.life>6){ const q=(f.life-6)/(f.max-6); ctx.strokeStyle='rgba(255,122,192,.6)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,TAU); ctx.stroke(); const g=glow('#ff9f43',9); ctx.drawImage(g.c,f.x+q*90-g.s,f.y-q*260-g.s,g.s*2,g.s*2); }
    else { ctx.fillStyle='rgba(255,140,60,'+(f.life/6*.5)+')'; ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,TAU); ctx.fill(); } }
  else if(f.k==='heal'){ ctx.strokeStyle='rgba(143,240,164,'+(1-p)+')'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(P.x,P.y,f.r*p+10,0,TAU); ctx.stroke(); }
  else if(f.k==='dash'){ ctx.strokeStyle='rgba(124,200,255,'+(1-p)+')'; ctx.lineWidth=16*(1-p); ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(f.x+Math.cos(f.a)*f.len,f.y+Math.sin(f.a)*f.len); ctx.stroke(); }
  else if(f.k==='boom'){ const c=f.c||'196,166,255'; ctx.strokeStyle='rgba('+c+','+(1-p)+')'; ctx.lineWidth=4*(1-p)+1; ctx.beginPath(); ctx.arc(f.x,f.y,f.r*(.3+p*.7),0,TAU); ctx.stroke(); ctx.fillStyle='rgba('+c+','+(.22*(1-p))+')'; ctx.fill(); }
  else if(f.k==='arc'){ const c=rgbOf(f.c), q=1-p, tw=1+.2*Math.max(0,(f.t||0)-1); let a0,a1,rr;
    if(f.spin){ rr=f.r*(.6+.4*p); a0=p*7; a1=p*7+Math.PI*1.6; ctx.strokeStyle='rgba('+c+','+(.85*q)+')'; ctx.lineWidth=(12*q+2)*tw; ctx.beginPath(); ctx.arc(P.x,P.y,rr,a0,a1); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,'+(.7*q)+')'; ctx.lineWidth=2*tw; ctx.beginPath(); ctx.arc(P.x,P.y,rr,a0,a1); ctx.stroke(); }
    else { const dir=Math.sign(f.arc)||1, half=Math.abs(f.arc), st=f.a-dir*half, sw=dir*2*half*Math.min(1,p*1.8); rr=f.r; a0=Math.min(st,st+sw); a1=Math.max(st,st+sw);
      ctx.fillStyle='rgba('+c+','+(.28*q*Math.min(1.6,tw))+')'; ctx.beginPath(); ctx.moveTo(P.x,P.y); ctx.arc(P.x,P.y,f.r,a0,a1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,'+(.85*q)+')'; ctx.lineWidth=(5*q+1.5)*tw; ctx.beginPath(); ctx.arc(P.x,P.y,f.r,a0,a1); ctx.stroke(); }
    if(f.t>=4&&a1>a0){ ctx.strokeStyle=f.t>=5?'rgba(255,120,100,'+(.6*q)+')':'rgba(255,211,107,'+(.6*q)+')'; ctx.lineWidth=3*q+1; ctx.beginPath(); ctx.arc(P.x,P.y,rr*1.15,a0,a1); ctx.stroke(); } }
  else if(f.k==='thrust'){ const c=rgbOf(f.c), q=1-p, tw=1+.2*Math.max(0,(f.t||0)-1); ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.a);
    ctx.fillStyle='rgba('+c+','+(.35*q)+')'; ctx.beginPath(); ctx.moveTo(0,-f.w/2*q*tw); ctx.lineTo(f.len,0); ctx.lineTo(0,f.w/2*q*tw); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,'+(.9*q)+')'; ctx.lineWidth=(3*q+1)*tw; ctx.beginPath(); ctx.moveTo(8,0); ctx.lineTo(f.len*(0.6+0.4*Math.min(1,p*3)),0); ctx.stroke(); ctx.restore(); }
  else if(f.k==='cres'){ const q=1-p, d=24+p*170, x=f.x+Math.cos(f.a)*d, y=f.y+Math.sin(f.a)*d, rr=26+p*14; ctx.save(); ctx.translate(x,y); ctx.rotate(f.a); ctx.globalAlpha=q;
    ctx.fillStyle='rgba(255,107,107,.55)'; ctx.beginPath(); ctx.arc(0,0,rr,-1.25,1.25); ctx.arc(-rr*.45,0,rr*.85,1.15,-1.15,true); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(0,0,rr,-1.15,1.15); ctx.stroke(); ctx.strokeStyle='#ffd36b'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(-4,0,rr*.92,-1.05,1.05); ctx.stroke(); ctx.restore(); ctx.globalAlpha=1; }
  else if(f.k==='dragon'){ const q=1-p, L=f.len*Math.min(1,p*2.2); ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.a); ctx.globalAlpha=q;
    ctx.beginPath(); for(let s2=0;s2<=L;s2+=6){ const yy=Math.sin(s2*.07-p*12)*9*(1-s2/f.len*.4); s2?ctx.lineTo(s2,yy):ctx.moveTo(s2,yy); }
    ctx.strokeStyle='rgba(255,80,80,.55)'; ctx.lineWidth=12; ctx.stroke(); ctx.strokeStyle='#ffd0b0'; ctx.lineWidth=3; ctx.stroke();
    const hy=Math.sin(L*.07-p*12)*9*(1-L/f.len*.4), g=glow('#ff6b6b',7); ctx.drawImage(g.c,L-g.s,hy-g.s,g.s*2,g.s*2);
    ctx.fillStyle='#ffd36b'; ctx.beginPath(); ctx.moveTo(L-2,hy-4); ctx.lineTo(L-10,hy-11); ctx.lineTo(L-6,hy-3); ctx.moveTo(L-2,hy+4); ctx.lineTo(L-10,hy+11); ctx.lineTo(L-6,hy+3); ctx.fill(); ctx.restore(); ctx.globalAlpha=1; }
  else if(f.k==='star'){ const q=1-p, n=LQ?6:10; ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(p*.8); ctx.lineCap='round';
    for(let i=0;i<n;i++){ const a=i/n*TAU, r1=f.r*(.15+p*.3), r2=f.r*(.35+p*.75)*(i%2?.7:1); ctx.strokeStyle=i%2?'rgba(255,211,107,'+q+')':'rgba(255,107,107,'+q+')'; ctx.lineWidth=(i%2?2.5:4)*q+1; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r1,Math.sin(a)*r1); ctx.lineTo(Math.cos(a)*r2,Math.sin(a)*r2); ctx.stroke(); }
    ctx.fillStyle='rgba(255,240,200,'+(.8*q)+')'; ctx.beginPath(); ctx.arc(0,0,8*q+2,0,TAU); ctx.fill(); ctx.restore(); }
  else if(f.k==='bolt'){ const q=1-p; ctx.strokeStyle=f.c; ctx.globalAlpha=q; ctx.lineWidth=f.fat?4:2.5; ctx.beginPath(); ctx.moveTo(f.x1,f.y1); for(let i=1;i<6;i++){ const t=i/6; ctx.lineTo(f.x1+(f.x2-f.x1)*t+rnd(-8,8),f.y1+(f.y2-f.y1)*t+rnd(-8,8)); } ctx.lineTo(f.x2,f.y2); ctx.stroke(); ctx.globalAlpha=1; }
  else if(f.k==='burn'){ const q=Math.min(1,f.life/20);
    if(!fireC)fireC=sprite(64,64,g=>{ const gr=g.createRadialGradient(32,32,1,32,32,32); gr.addColorStop(0,'rgba(255,200,90,.4)'); gr.addColorStop(.6,'rgba(255,90,40,.25)'); gr.addColorStop(1,'rgba(255,60,30,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); });
    ctx.globalAlpha=q; ctx.drawImage(fireC,f.x-f.r,f.y-f.r,f.r*2,f.r*2); ctx.globalAlpha=1;
    if(!LQ&&R.tick%3===0&&R.parts.length<380)R.parts.push({x:f.x+rnd(-f.r,f.r)*.7,y:f.y+rnd(-f.r,f.r)*.5,vx:rnd(-.2,.2),vy:-rnd(.6,1.4),life:18,c:Math.random()<.5?'#ffb36b':'#ff6b4a',r:2}); }
}
function drawPb(b){
  const a=Math.atan2(b.vy,b.vx), c=b.c||'#e8ffe8';
  if(b.k==='arrow'){ ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(a); const L=b.big?22:16;
    if(b.big){ const g=glow('#ffb36b',7); ctx.drawImage(g.c,-g.s,-g.s,g.s*2,g.s*2); }
    const tr=b.tier||0; if(tr>=4){ const TL=L*(tr>=5?2.6:1.8); ctx.strokeStyle=tr>=5?'rgba(255,90,70,.35)':'rgba(255,211,107,.42)'; ctx.lineWidth=tr>=5?10:6; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-TL,0); ctx.stroke();
      if(tr>=5){ ctx.strokeStyle='rgba(255,190,100,.6)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-TL*.6,0); ctx.stroke(); const g=glow('#ff6b6b',5); ctx.drawImage(g.c,-g.s,-g.s,g.s*2,g.s*2); } }
    ctx.strokeStyle='rgba('+rgbOf(c)+',.45)'; ctx.lineWidth=b.big?6:4; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-L,0); ctx.stroke();
    ctx.strokeStyle='#ffffff'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-L,0); ctx.stroke();
    ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(4,0); ctx.lineTo(-3,-3.5); ctx.lineTo(-3,3.5); ctx.fill(); ctx.restore(); }
  else if(b.k==='wave'){ ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(a); ctx.globalAlpha=Math.min(1,b.life/12);
    ctx.fillStyle='rgba('+rgbOf(c)+',.5)'; ctx.beginPath(); ctx.arc(-b.r*.6,0,b.r,-1.1,1.1); ctx.arc(-b.r*.95,0,b.r*.85,1.05,-1.05,true); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(-b.r*.6,0,b.r,-1,1); ctx.stroke(); ctx.restore(); }
  else if(b.k==='dart'||b.k==='boomer'){ const big=b.k==='boomer', rr=big?14:6.5; ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(R.time*(big?13:22));
    if(big||b.tier>=4){ const g=glow(b.tier>=5?'#ff6b6b':b.tier>=4?'#ffd36b':c,big?9:4); ctx.drawImage(g.c,-g.s,-g.s,g.s*2,g.s*2); }
    ctx.fillStyle=c; ctx.strokeStyle=OUT; ctx.lineWidth=1.2; ctx.beginPath(); for(let i=0;i<8;i++){ const rad=i%2?rr*.38:rr, aa=i*Math.PI/4; ctx.lineTo(Math.cos(aa)*rad,Math.sin(aa)*rad); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(0,0,rr*.22,0,TAU); ctx.fill(); ctx.restore(); }
  else if(b.k==='javelin'){ ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(a);
    ctx.strokeStyle='rgba('+rgbOf(c)+',.35)'; ctx.lineWidth=10; ctx.beginPath(); ctx.moveTo(-10,0); ctx.lineTo(-60,0); ctx.stroke();
    ctx.strokeStyle='#a8784a'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-30,0); ctx.lineTo(4,0); ctx.stroke();
    ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(16,0); ctx.lineTo(2,-5); ctx.lineTo(2,5); ctx.fill(); ctx.restore(); }
  else { const g=glow(c,b.k==='shard'?3.5:(b.r||6)); ctx.drawImage(g.c,b.x-g.s,b.y-g.s,g.s*2,g.s*2);
    if(b.k==='orb'&&b.tier>=4){ const t=R.time, n=b.tier>=5?4:3; ctx.fillStyle=b.tier>=5?'#ffb3a0':'#ffd36b'; for(let i=0;i<n;i++){ const a=t*6+i*TAU/n, x=b.x+Math.cos(a)*11, y=b.y+Math.sin(a)*11; ctx.beginPath(); ctx.moveTo(x,y-3); ctx.lineTo(x+1,y-1); ctx.lineTo(x+3,y); ctx.lineTo(x+1,y+1); ctx.lineTo(x,y+3); ctx.lineTo(x-1,y+1); ctx.lineTo(x-3,y); ctx.lineTo(x-1,y-1); ctx.closePath(); ctx.fill(); } } }
}
function draw(){
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.save(); if(R.shake>.4)ctx.translate(rnd(-1,1)*R.shake,rnd(-1,1)*R.shake);
  drawBg();
  if(R.state!=='title'&&P){
    for(const g of R.tg)drawTele(g);
    const list=[...R.en.filter(e=>!e.dead)]; if(R.boss)list.push(R.boss); list.push(P); list.sort((a,b)=>a.y-b.y);
    for(const o of list){ if(o===P)drawHero(); else { if(o===R.boss)drawBoss(o); else drawEnemy(o); drawStatus(o); } }
    for(const b of R.pb)drawPb(b);
    for(const f of R.fx)drawFx(f);
    for(const p of R.parts){ ctx.globalAlpha=clamp(p.life/18,0,1); ctx.fillStyle=p.c; ctx.fillRect(p.x-p.r/2,p.y-p.r/2,p.r,p.r); } ctx.globalAlpha=1;
    for(const b of R.eb){ const g=glow(b.c,b.r); ctx.drawImage(g.c,b.x-g.s,b.y-g.s,g.s*2,g.s*2); }
    if(R.boss&&R.boss.y>30)hpBar(R.boss.x,R.boss.y-R.boss.r-14,70,R.boss.hp/R.boss.max,'#ff6b81');
    ctx.textAlign='center'; ctx.textBaseline='alphabetic';
    for(const f of R.floats){ ctx.globalAlpha=clamp(f.life/22,0,1); ctx.font=(f.big?'900 16px':'700 12px')+' "Noto Sans TC",sans-serif'; if(!LQ){ ctx.lineWidth=3; ctx.strokeStyle='rgba(10,6,18,.8)'; ctx.strokeText(f.t,f.x,f.y); } ctx.fillStyle=f.c; ctx.fillText(f.t,f.x,f.y); } ctx.globalAlpha=1;
    if(P.hp<P.max*.3){ if(!vigC)vigC=sprite(120,160,g=>{ const gr=g.createRadialGradient(60,80,56,60,80,112); gr.addColorStop(0,'rgba(255,40,70,0)'); gr.addColorStop(1,'rgba(255,40,70,1)'); g.fillStyle=gr; g.fillRect(0,0,120,160); }); ctx.globalAlpha=.25+Math.sin(R.time*6)*.08; ctx.drawImage(vigC,0,0,W,H); ctx.globalAlpha=1; }
    if(R.flash>0){ ctx.fillStyle='rgba(255,255,255,'+(R.flash/24)+')'; ctx.fillRect(0,0,W,H); }
    drawTrans();
    if(R.state==='pause'){ ctx.fillStyle='rgba(12,8,20,.6)'; ctx.fillRect(0,0,W,H); ctx.fillStyle='#fff'; ctx.font='900 28px "Noto Sans TC",sans-serif'; ctx.textAlign='center'; ctx.fillText('暫停中',W/2,H/2); ctx.font='500 14px "Noto Sans TC",sans-serif'; ctx.fillStyle='#a99cc4'; ctx.fillText('點右上角按鈕或按 P 繼續',W/2,H/2+28); }
  }
  ctx.restore();
}

// ================= 版面 =================
const box=$('stagebox'),arena=$('arena');
function fit(){
  const r=arena.getBoundingClientRect(), desk=window.innerWidth>=960;
  let w=r.width-(desk?24:12), h=r.height-(desk?24:6);
  if(w<=0||h<=0)return;
  if(w/h>3/4)w=h*3/4; else h=w*4/3;
  w=Math.floor(w); h=Math.floor(h); box.style.width=w+'px'; box.style.height=h+'px';
  const dpr=LQ?1:Math.min(2,window.devicePixelRatio||1); cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr); scale=cv.width/W;
}
new ResizeObserver(fit).observe(arena);

// ================= HUD =================
const $$tab=t=>document.querySelector('#tabs [data-tab="'+t+'"]');
function updHud(){
  $('hStage').textContent=stageLabel(S.stage); $('hRegion').textContent=REGIONS[regionIdx(S.stage)].n;
  $('hGold').textContent=fmt(S.gold); $('hGem').textContent=fmt(S.gems); $('hTk').textContent=fmt(S.tickets); $('hSoul').textContent=fmt(S.souls);
  const cheap=UPGS.some(u=>!(u.max&&S.upg[u.id]>=u.max)&&S.gold>=upgCost(u,S.upg[u.id])*4);
  $$tab('upg').classList.toggle('alert',cheap&&curTab!=='upg');
  $$tab('eq').classList.toggle('alert',S.stones>=runeCost(Math.min(...Object.values(S.runes)))*2&&curTab!=='eq');
  $$tab('gacha').classList.toggle('alert',(S.tickets>=10||S.gems>=10)&&curTab!=='gacha');
  $$tab('grow').classList.toggle('alert',soulGain()>=Math.max(5,soulHint)&&curTab!=='grow');
}
let soulHint=5;
function updArena(){
  const fight=R.bossMode==='fight'&&R.boss;
  $('bossbar').classList.toggle('on',!!fight); $('topbar').style.display=fight?'none':'flex';
  if(fight){ $('bfill').style.width=clamp(R.boss.hp/R.boss.max*100,0,100)+'%'; $('bTime').textContent=Math.max(0,Math.ceil(R.bossTime))+' 秒'; }
  else { $('pfill').style.width=(R.quota?clamp(R.kills/R.quota*100,0,100):0)+'%'; $('plabel').textContent=(R.bossMode==='farm'?'召回 Boss ':'擊破 ')+R.kills+' / '+R.quota; }
  if(P){ $('hpfill').style.width=clamp(P.hp/P.max*100,0,100)+'%'; $('hpText').textContent=fmt(Math.max(0,P.hp))+' / '+fmt(P.max); $('hpwrap').classList.toggle('low',P.hp<P.max*.3); }
  for(let i=0;i<4;i++){ const el=$('sk'+i), lock=!skillReady(i), left=Math.max(0,R.skCd[i]-R.time), dur=SKILLS[i].cd*cdMul();
    el.classList.toggle('lock',lock); el.classList.toggle('off',left>0); el.style.setProperty('--p',lock?0:1-left/dur);
    el.firstChild.textContent=lock?SKILLS[i].unlock+' 關':left>0?Math.ceil(left):SKILLS[i].sh; }
}

// ================= 分頁 =================
let curTab=null,wSel=null,wSer=null,resetArm=false,prestigeArm=false,respecArm=false,trSel=null;
const TITLES={upg:'強化',eq:'裝備',gacha:'召喚',grow:'成長',set:'設定'};
function openTab(t){
  const desk=window.innerWidth>=960;
  if(curTab===t&&!desk){ closeSheet(); return; }
  curTab=t; document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('on',p.id==='pg-'+t));
  $('sheetTitle').textContent=TITLES[t]; $('sheet').classList.add('open'); $('sbody').scrollTop=0; renderPage(); updHud();
}
function closeSheet(){ curTab=null; $('sheet').classList.remove('open'); document.querySelectorAll('#tabs button').forEach(b=>b.classList.remove('on')); }
$('tabs').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b)openTab(b.dataset.tab); });
$('sheetClose').addEventListener('click',closeSheet);
function buyCount(cost,lv,max,have){
  const n=S.buyN; let k=0,tot=0;
  while((n==='max'||k<n)&&(!max||lv+k<max)){ const c=cost(lv+k); if(tot+c>have){ if(k===0)return [0,c]; break; } tot+=c; k++; if(k>1000)break; }
  return [k,tot];
}
const costLabel=(n,tot)=>(n>1?'×'+n+' ':'')+fmt(tot);
function renderPage(){ if(!curTab)return; const f={upg:pgUpg,eq:pgEq,gacha:pgGacha,grow:pgGrow,set:pgSet}[curTab]; const y=$('sbody').scrollTop; $('pg-'+curTab).innerHTML=f(); $('sbody').scrollTop=y; }
let lastGoldTier=-1;
function refreshPage(){
  if(!curTab)return;
  // 金幣量級變化時重畫（讓 ×10、買到滿的數量更新）
  const tier=Math.floor(Math.log10(S.gold+1)*6);
  if((curTab==='upg'||curTab==='gacha')&&tier!==lastGoldTier){ lastGoldTier=tier; renderPage(); return; }
  document.querySelectorAll('#pg-'+curTab+' [data-need]').forEach(b=>{
    const [cur,need]=b.dataset.need.split(':'); const have=S[cur]||0; const ok=have>=+need; b.disabled=!ok; b.classList.toggle('ok',ok);
  });
}
function needBtn(cls,attr,cur,cost,label,ic){ return '<button class="buy '+cls+(S[cur]>=cost?' ok':'')+'" '+attr+' data-need="'+cur+':'+cost+'"'+(S[cur]>=cost?'':' disabled')+'>'+(ic?'<i class="ic '+ic+'"></i>':'')+label+'</button>'; }

function wIcon(w,owned){ const s=WTYPES[w.t]; return '<div class="wico" style="--rc:var(--r'+RANKS[w.r]+');--sc:'+(owned?s.col:'#6f6490')+'"><svg viewBox="0 0 24 24">'+s.svg+'</svg><i>'+RANKS[w.r]+'</i></div>'; }
function pgEq(){
  const eq=WBY[S.equip], s=WTYPES[eq.t]; if(wSer===null)wSer=eq.t;
  let h='<div class="eqcard">'+wIcon(eq,true)+'<div class="t"><small>裝備中・'+s.n+'</small><b>'+esc(eq.n)+'</b><small>'+RANKS[eq.r]+' 級・Lv.'+S.weapons[eq.id]+'・武器倍率 ×'+fx(wMulFor(eq.id))+'・'+UPGS.find(u=>u.id===W_STAT[eq.t]).n+' +'+wStatBonus(eq.id)+'</small></div></div>';
  h+='<div class="stabs">'+WTYPES.map((x,i)=>{ const own=WEAPONS.filter(w=>w.t===i&&S.weapons[w.id]).length; return '<button data-ser="'+i+'" style="--sc:'+x.col+'" class="'+(wSer===i?'on':'')+'"><span style="color:'+x.col+'">'+x.n+'</span><small>'+own+'/6</small></button>'; }).join('')+'</div>';
  const su=UPGS.find(u=>u.id===W_STAT[wSer]);
  h+='<p class="note">'+WTYPES[wSer].desc+'<br><b style="color:'+su.col+'">裝備時'+su.n+'提升</b>：D 級 +2、C +4、B +6、A +9、S +12、SS +16，武器每 4 級再 +1（'+su.n+'影響'+su.ef+'）。</p><div class="wgrid">';
  WEAPONS.filter(w=>w.t===wSer).sort((a,b)=>b.r-a.r).forEach(w=>{ const lv=S.weapons[w.id];
    h+='<button class="wcell'+(lv?'':' lock')+(w.id===S.equip?' on':'')+(w.id===wSel?' sel':'')+'" data-wsel="'+w.id+'">'+wIcon(w,!!lv)+'<small>'+(lv?esc(w.n)+'<br>Lv.'+lv:'未取得')+'</small></button>'; });
  h+='</div>';
  if(wSel&&WBY[wSel]&&WBY[wSel].t===wSer){ const w=WBY[wSel],lv=S.weapons[w.id];
    h+='<div class="wdetail"><b class="r'+RANKS[w.r]+'">'+RANKS[w.r]+' 級</b> <b>'+esc(w.n)+'</b><br>'+(lv?'Lv.'+lv+(lv>=WMAX?'（已滿）':'')+'・武器倍率 ×'+fx(wMulFor(w.id))+'・'+UPGS.find(u=>u.id===W_STAT[w.t]).n+' +'+wStatBonus(w.id):'還沒取得，去召喚有機會抽到。重複抽到同一把會升級。')+
      (lv&&w.id!==S.equip?'<div class="acts"><button class="big" data-equip="'+w.id+'">裝備這把</button></div>':(w.id===S.equip?'<br><span style="color:var(--tail)">裝備中</span>':''))+'</div>'; }
  h+='<h4>符文<span><i class="ic rune"></i>'+fmt(S.stones)+'</span></h4>';
  RUNES.forEach(r=>{ const lv=S.runes[r.id],mx=r.max&&lv>=r.max,c=runeCost(lv);
    h+='<div class="row"><div class="info"><strong>'+r.n+'<span style="color:var(--rune)">Lv.'+lv+'</span></strong><small>'+r.d(lv)+'</small></div>'+(mx?'<button class="buy" disabled>已滿</button>':needBtn('rune','data-rune="'+r.id+'"','stones',c,fmt(c),'rune'))+'</div>'; });
  h+='<p class="note">符文石由菁英怪（金圈）和 Boss 掉落，轉生也會保留。</p>';
  const owned=RELICS.filter(r=>S.relics[r.id]);
  h+='<h4>遺物（Boss 有 40% 機率掉落，轉生時清空）</h4>'+(owned.length?owned.map(r=>'<div class="row"><div class="info"><strong>'+r.n+'<span>×'+S.relics[r.id]+'</span></strong><small>'+r.d+'，可疊加</small></div></div>').join(''):'<p class="note">還沒有遺物。</p>');
  return h;
}
function pgGacha(){
  const gc=drawCostGold();
  const card=(title,cur,ic,c1,c10,kind)=>'<div class="gcard"><div class="top">'+title+'<span><i class="ic '+ic+'"></i>持有 '+fmt(S[cur])+'</span></div><div class="two">'+needBtn('','data-draw="'+kind+':1"',cur,c1,'單抽 '+fmt(c1),ic)+needBtn('','data-draw="'+kind+':10"',cur,c10,'十連 '+fmt(c10),ic)+'</div></div>';
  let h=card('抽卡券召喚','tickets','tk',1,10,'tk')+card('寶石召喚','gems','gem',1,10,'gem')+card('金幣召喚','gold','gold',gc,gc*10,'gold');
  h+='<div class="rates"><b>抽卡券、寶石：</b><span class="rk rSS">SS 2%</span>・<span class="rk rS">S 6%</span>・<span class="rk rA">A 12%</span>・<span class="rk rB">B 22%</span>・<span class="rk rC">C 28%</span>・<span class="rk rD">D 30%</span><br><b>金幣：</b><span class="rk rSS">SS 0.5%</span>・<span class="rk rS">S 2.5%</span>・<span class="rk rA">A 7%</span>・<span class="rk rB">B 15%</span>・<span class="rk rC">C 30%</span>・<span class="rk rD">D 45%</span><br>十連保證至少一把 B 級以上。</div>';
  h+='<p class="note">劍、長槍、弓、法杖、飛鏢各有 D 到 SS 六把，共 30 把。重複抽到會升級（每級武器倍率 +10%，最高 Lv.20），滿級後重複換 1 顆符文石。抽卡券在第一次打倒 Boss 和進入新區域時拿到，寶石由 Boss 掉落，金幣召喚的價格隨最深關卡上升。</p>';
  return h;
}

function pgGrow(){
  const g=soulGain();
  let h='<div class="stats4" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div><small>本輪最深</small><b>'+stageLabel(S.runMax)+'</b></div><div><small>可得靈魂</small><b style="color:var(--soul)">'+fmt(g)+'</b></div><div><small>轉生次數</small><b>'+S.prestiges+'</b></div></div>';
  h+='<p class="note">轉生會回到 1-1，金幣、屬性、技能等級和遺物歸零；武器、寶石、抽卡券、符文、圖鑑、靈魂和天賦樹都保留。本輪打到 2-5 以後才能轉生，越深靈魂越多。</p>';
  h+='<div class="btnrow"><button id="btnPrestige" '+(g>0?'':'disabled')+' style="background:#2d2148;color:var(--soul)">'+(g>0?'轉生，獲得 '+fmt(g)+' 靈魂':'打到 2-5 後可以轉生')+'</button></div>';
  h+='<h4>天賦樹（永久保留）<span><i class="ic soul"></i>'+fmt(S.souls)+'</span></h4>'+treeHtml();
  h+='<h4>魔物圖鑑</h4><p class="note" style="margin-top:-4px">每種魔物擊破 30、300、3000 隻各得一顆星，每顆星讓對應能力 +4%。Boss 擊敗 1、10、50 次各一顆星，攻擊和生命 +3%。</p><div class="codex" style="margin-top:8px">';
  const lab={atk:'攻擊',hp:'生命',gold:'金幣'};
  MONS.forEach((m,i)=>{ const k=S.codex[m.id]||0,t=codexTier(i); h+='<div class="'+(k?'':'unk')+'"><b>'+(k?m.n:'？？？')+'</b><span class="st">'+'★'.repeat(t)+'☆'.repeat(3-t)+'</span><br>'+fmt(k)+' 隻・'+lab[m.stat]+'</div>'; });
  BOSSES.forEach((b,i)=>{ const k=S.bcodex[i]||0,t=bcodexTier(i); h+='<div class="'+(k?'':'unk')+'"><b>'+(k?b.n.split('・')[1]:'？？？')+'</b><span class="st">'+'★'.repeat(t)+'☆'.repeat(3-t)+'</span><br>'+k+' 次・Boss</div>'; });
  return h+'</div>';
}
function pgSet(){
  let h='<h4>遊戲</h4><div class="btnrow"><button data-set="sound">音效：'+(S.sound?'開':'關')+'</button><button data-set="advance">'+(S.advance?'自動推進：開':'停留刷金幣')+'</button></div><div class="seg" style="margin-top:8px">'+[['auto','畫質：自動'],['high','高畫質'],['smooth','流暢模式']].map(([v,t])=>'<button data-gfx="'+v+'" class="'+(S.gfx===v?'on':'')+'">'+t+'</button>').join('')+'</div><p class="note">覺得卡的時候選「流暢模式」：解析度降低、特效粒子減少。自動會在偵測到卡頓時切換。</p>';
  h+='<h4>存檔</h4><p class="note" style="margin-top:0">進度自動存在這個瀏覽器。換手機或清除瀏覽資料前，先複製存檔碼備份。</p><div class="btnrow"><button data-set="export">複製存檔碼</button><button data-set="import">貼上存檔碼</button></div><div id="saveIO"></div>';
  h+='<h4>操作</h4><div class="keys"><span>手機</span><span>在戰場任意處拖曳就能走位；不拖時 AUTO 會自己走位閃招。右下角四個技能可以手動按。</span><span><kbd>WASD</kbd> <kbd>方向鍵</kbd></span><span>移動</span><span><kbd>1</kbd>～<kbd>4</kbd></span><span>技能</span><span><kbd>T</kbd> <kbd>P</kbd></span><span>AUTO 開關 / 暫停</span></div>';
  h+='<details><summary>玩法說明</summary><p>每區 10 關，第 5、10 關是 Boss。60 秒內沒擊敗她會撤退，再擊破 10 隻魔物就能叫回來。生命歸零會退回上一關，不會整局重來。</p><p>地上出現紅色範圍代表魔物要出招了，AUTO 會盡量閃開；手動拖曳也能自己閃。</p><p>五項能力值：力量加攻擊力，敏捷加攻速和移速，體質加生命和減傷，智力加技能傷害和冷卻，幸運加暴擊和金幣。每種武器另外加一項：劍力量、長槍體質、弓敏捷、法杖智力、飛鏢幸運。</p><p>天賦樹每條分支的點數會讓攻擊帶上元素：刃火焰（燃燒）、獵劇毒（疊層毒傷）、術寒冰（減速並增傷）、星雷電（連鎖落雷）。</p><p>卡關時：先強化力量和體質，再去裝備頁換更強的武器、升符文，或切到「停留刷金幣」。打到 2-5 以後可以轉生換靈魂點天賦樹，下一輪會走得更遠。</p><p>關掉遊戲時會照平常的賺錢速度累積離線金幣，最多 8 小時。</p></details>';
  h+='<div class="btnrow" style="margin-top:16px"><button data-set="reset" class="danger">'+(resetArm?'再按一次，清除全部進度':'清除存檔重新開始')+'</button></div>';
  return h;
}
$('sbody').addEventListener('toggle',e=>{ if(e.target.classList&&e.target.classList.contains('dt'))S.showDetail=e.target.open; },true);
$('sbody').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled)return; const d=b.dataset;
  if(d.buyn){ S.buyN=d.buyn==='max'?'max':+d.buyn; }
  else if(d.upg){ const u=UPGS.find(x=>x.id===d.upg),lv=S.upg[u.id]; const [n,tot]=buyCount(l=>upgCost(u,l),lv,u.max,S.gold); if(!n)return; S.gold-=tot; S.upg[u.id]+=n; syncMaxHp(); beep(740,.06,'square',.03,200); }
  else if(d.sk!==undefined){ const i=+d.sk,k=SKILLS[i],c=skCost(i,S.sk[k.id]); if(S.gold<c)return; S.gold-=c; S.sk[k.id]++; beep(880,.07,'square',.03,300); }
  else if(d.rune){ const r=RUNES.find(x=>x.id===d.rune),c=runeCost(S.runes[r.id]); if(S.stones<c)return; S.stones-=c; S.runes[r.id]++; if(r.id==='guard')syncMaxHp(); beep(980,.07,'triangle',.03,300); }
  else if(d.ser!==undefined){ wSer=+d.ser; wSel=null; }
  else if(d.wsel){ wSel=d.wsel; }
  else if(d.equip){ S.equip=d.equip; syncMaxHp(); beep(660,.06,'square',.03); const w=WBY[d.equip]; banner('換上「'+w.n+'」',WTYPES[w.t].n+'・'+UPGS.find(u=>u.id===W_STAT[w.t]).n+' +'+wStatBonus(w.id)); }
  else if(d.draw){ const [k,n]=d.draw.split(':'); doDraw(k,+n); }
  else if(d.tbr){ trSel=d.tbr; }
  else if(d.tree){ const id=d.tree,c=treeCost(); if(!canTree(id)||S.souls<c)return; S.souls-=c; S.tree[id]=(S.tree[id]||0)+1; talRefund=0; if(id==='s_vit')syncMaxHp(); beep(620,.08,'sine',.04,300); if(NODE[id].key)banner('核心天賦「'+NODE[id].n+'」',NODE[id].d()); }
  else if(d.respec){ if(!respecArm){ respecArm=true; setTimeout(()=>{respecArm=false; if(curTab==='grow')renderPage();},3500); renderPage(); return; } respecArm=false; S.souls+=treeRefund(); S.tree={}; syncMaxHp(); beep(500,.15,'sine',.04,-200); banner('天賦樹已重置','靈魂全數退回'); }
  else if(b.id==='btnPrestige'){ if(!prestigeArm){ prestigeArm=true; b.textContent='再按一次確認轉生'; setTimeout(()=>{prestigeArm=false; if(curTab==='grow')renderPage();},3500); return; } prestigeArm=false; prestige(); }
  else if(d.gfx){ S.gfx=d.gfx; setLQ(S.gfx==='smooth'); perfN=0; perfT=0; }
  else if(d.set==='sound'){ S.sound=!S.sound; }
  else if(d.set==='advance'){ S.advance=!S.advance; updAdv(); }
  else if(d.set==='export'){ const code=exportCode(); $('saveIO').innerHTML='<textarea readonly id="ioText">'+esc(code)+'</textarea><p class="note">已試著複製到剪貼簿；沒有成功的話，長按上面的文字手動複製。</p>'; try{navigator.clipboard.writeText(code).catch(()=>{});}catch(err){} $('ioText').select(); return; }
  else if(d.set==='import'){ $('saveIO').innerHTML='<textarea id="ioText" placeholder="把存檔碼貼在這裡"></textarea><div class="btnrow"><button data-set="doimport">讀取這份存檔</button></div>'; return; }
  else if(d.set==='doimport'){ if(!importCode($('ioText').value.trim())){ $('saveIO').insertAdjacentHTML('beforeend','<p class="note" style="color:var(--coral)">存檔碼看起來不完整，沒有讀取。</p>'); return; } }
  else if(d.set==='reset'){ if(!resetArm){ resetArm=true; setTimeout(()=>{resetArm=false; if(curTab==='set')renderPage();},3500); renderPage(); return; } resetArm=false; S=fresh(); S.started=true; save(); startRun(1); }
  save(); renderPage(); updHud();
});
function doDraw(kind,n){
  if(kind==='tk'){ if(S.tickets<n)return; S.tickets-=n; }
  else if(kind==='gem'){ if(S.gems<n)return; S.gems-=n; }
  else { const c=drawCostGold()*n; if(S.gold<c)return; S.gold-=c; }
  const table=kind==='gold'?[45,30,15,7,2.5,.5]:[30,28,22,12,6,2], res=[];
  for(let i=0;i<n;i++){
    let r=Math.random()*100,rk=0,acc=0; for(let j=0;j<6;j++){ acc+=table[j]; if(r<acc){rk=j;break;} }
    if(n===10&&i===9&&!res.some(x=>x.w.r>=2)&&rk<2)rk=2;
    const c=WEAPONS.filter(w=>w.r===rk), w=c[Math.floor(Math.random()*c.length)];
    const lv=S.weapons[w.id]||0; let tag;
    if(!lv){ S.weapons[w.id]=1; tag='NEW'; } else if(lv>=WMAX){ S.stones+=1; tag='符文石 +1'; } else { S.weapons[w.id]=lv+1; tag='Lv.'+(lv+1); }
    res.push({w,tag});
  }
  const best=res.reduce((a,b)=>b.w.r>a.w.r?b:a,res[0]);
  beep(best.w.r>=4?1200:880,.12,'square',.05,best.w.r>=4?500:300);
  // 同類型有更強的就自動換上
  let up=null,uv=wMulFor(S.equip); WEAPONS.forEach(w=>{ if(w.t===wType()&&wMulFor(w.id)>uv){uv=wMulFor(w.id);up=w.id;} });
  if(up)S.equip=up; syncMaxHp();
  showPulls(res,up);
  wSer=best.w.t; wSel=best.w.id;
}
function showPulls(res,up){
  const one=res.length===1;
  modal('<h3>召喚結果</h3><div class="pulls'+(one?' one':'')+'">'+res.map(x=>'<div class="pull">'+wIcon(x.w,true)+'<span>'+(one?'<b class="r'+RANKS[x.w.r]+'">'+RANKS[x.w.r]+' 級</b> '+esc(x.w.n)+'<br>':'')+'<span class="tag">'+x.tag+'</span></span></div>').join('')+'</div>'+(up?'<p class="note">已自動換上同類型更強的「'+esc(WBY[up].n)+'」。</p>':''),[{t:'好',pri:true}]);
}

function prestige(){
  const g=soulGain(); if(g<=0)return;
  S.souls+=g; S.prestiges++; S.lastRunMax=S.runMax;
  S.gold=0; S.upg={str:0,agi:0,vit:0,int:0,luk:0}; S.sk={whirl:0,meteor:0,heal:0,dash:0}; S.relics={}; S.runMax=1;
  let start=1;
  if(tv('s_head')){ start=Math.max(1,Math.min(1+tv('s_head')*5,Math.floor(S.lastRunMax*.6))); if(isBossStage(start))start--; S.gold=Math.round(120*goldBase(start)*goldMul()); }
  soulHint=Math.max(5,Math.ceil(g*1.5));
  startRun(start);
  banner('轉生完成','靈魂 +'+fmt(g)+(start>1?'・從 '+stageLabel(start)+' 起跑':''));
  beep(440,.2,'sine',.05,440);
}

// ================= 對話框與離線 =================
let modalBtns=[];
function modal(html,btns){ $('mbox').innerHTML=html+'<div class="acts">'+btns.map((b,i)=>'<button data-mi="'+i+'" class="'+(b.pri?'pri':'')+'">'+esc(b.t)+'</button>').join('')+'</div>'; $('modal').classList.remove('hidden'); modalBtns=btns; }
$('mbox').addEventListener('click',e=>{ const b=e.target.closest('[data-mi]'); if(!b)return; const f=modalBtns[+b.dataset.mi]; $('modal').classList.add('hidden'); if(f&&f.fn)f.fn(); });
function offline(sec){
  if(sec<120||!S.started||!S.goldRate)return;
  const t=Math.min(sec,8*3600), g=Math.floor(S.goldRate*t*offRate(tv('s_pact'))); if(g<=0)return;
  S.gold+=g; save(); updHud();
  const hh=Math.floor(t/3600),mm=Math.floor(t%3600/60);
  modal('<h3>夜巡回來了</h3><p class="note" style="font-size:14px">你離開的 '+(hh?hh+' 小時 ':'')+mm+' 分鐘裡，琉璃繼續巡邏，帶回 <b style="color:var(--gold)">'+fmt(g)+'</b> 金幣（平常收益的 '+Math.round(offRate(tv('s_pact'))*100)+'%）。</p>',[{t:'收下',pri:true}]);
}
