// 星尾夜巡｜戰鬥：關卡流程、敵人、Boss、主角攻擊、武器、技能、AUTO、每幀更新
function setStage(n){
  S.stage=n; R.revived=false; P.charged=false; R.kills=0; R.en=[]; R.eb=[]; R.tg=[]; R.boss=null; R.spawnT=1;
  S.runMax=Math.max(S.runMax,n);
  if(isBossStage(n)){ R.bossMode='fight'; R.quota=0; if(R.trans)R.bossPending=true; else spawnBoss(); } else { R.bossMode='none'; R.quota=15; }
  if(bgIdx!==regionIdx(n))buildBg(regionIdx(n));
  updHud(); if(curTab)renderPage();
  const ch=document.querySelector('.stagechip'); ch.classList.remove('pop'); void ch.offsetWidth; ch.classList.add('pop');
}
function stageClear(head,headSub){
  const bonus=Math.round(10*goldBase(S.stage)*goldMul()); gainGold(bonus);
  P.hp=Math.min(P.max,P.hp+P.max*.3);
  if(!S.advance&&!isBossStage(S.stage)){ banner('區域掃蕩完成','停留中 ・ 金幣 +'+fmt(bonus)); R.kills=0; return; }
  const t=S.stage+1; let tk=0;
  if(t>S.allMax){ if(isBossStage(S.stage))tk+=2; if(t%10===1)tk+=Math.floor((t-1)/10)+1; S.tickets+=tk; S.allMax=t; }
  const un=SKILLS.find(k=>k.unlock===t);
  const sub=headSub||(un?'學會新技能「'+un.n+'」':'金幣 +'+fmt(bonus)+(tk?' ・ 抽卡券 +'+tk:''));
  const kind=isBossStage(t)?'boss':regionIdx(t)!==regionIdx(S.stage)||t%10===1?'region':'stage';
  beep(660,.1,'square',.04,200);
  startTrans(kind,{to:t,head,sub,go(){ setStage(t); }});
}
function knockBack(){
  const back=Math.max(1,S.stage-1);
  burst(P.x,P.y,'#ff6b81',30); R.shake=10;
  beep(160,.4,'sawtooth',.06,-100);
  if(R.trans){ R.trans=null; R.bossPending=false; }
  startTrans('down',{to:back,go(){ setStage(back); resetHero(); }});
}

// ================= 特效 =================
function spawnPart(x,y,c,sp,life){ if(R.parts.length>(LQ?90:260))return; R.parts.push({x,y,vx:(Math.random()-.5)*3*(sp||1),vy:(Math.random()-.5)*3*(sp||1),life:life||(18+Math.random()*14),c,r:1.5+Math.random()*2}); }
function burst(x,y,c,n){ for(let i=0;i<n;i++)spawnPart(x,y,c,2); }
let lastFloat=0;
function addFloat(x,y,t,c,big){ if(R.floats.length>28)R.floats.shift(); R.floats.push({x,y,t,c,life:big?50:34,big}); }
let bannerTimer=null;
function banner(t,s){ $('bannerText').innerHTML=esc(t)+(s?'<small>'+esc(s)+'</small>':''); const b=$('banner'); b.classList.add('on'); clearTimeout(bannerTimer); bannerTimer=setTimeout(()=>b.classList.remove('on'),2400); }

// ================= 敵人 =================
function spawnEnemy(mi,x,y,elite){
  const m=MONS[mi], s=S.stage;
  const hp=hpBase(s)*m.hp*(elite?5:1), atk=atkBase(s)*m.atk*(elite?1.6:1);
  R.en.push({mi,x,y,hp,max:hp,atk,r:m.r*(elite?1.35:1),sp:m.sp,elite,cd:rnd(.8,2),state:'move',wt:0,dash:0,dvx:0,dvy:0,t:rnd(0,6),hitFlash:0,dead:false});
}
function spawnWave(){
  const pool=POOLS[regionIdx(S.stage)], n=2+Math.floor(Math.random()*3)+(S.stage>20?1:0);
  const cx=rnd(90,W-90);
  for(let i=0;i<n;i++){ const mi=pool[Math.random()<.5?0:Math.random()<.55?1:2]; spawnEnemy(mi,clamp(cx+rnd(-70,70),56,W-56),-20-i*18,Math.random()<(S.stage>=4?.08:0)); }
}
function eShoot(x,y,a,s,dmg,c,r){ if(R.eb.length>500)return; R.eb.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,dmg,c,r:r||5,age:0}); }
function teleCircle(x,y,r,t,dmg,c){ R.tg.push({k:'c',x,y,r,t,max:t,dmg,c:c||'255,80,100'}); }
function teleLine(x,y,a,len,w,t,dmg,c,src){ R.tg.push({k:'l',x,y,a,len,w,t,max:t,dmg,c:c||'255,80,100',src}); }
function inTele(g,px,py,pad){
  if(g.k==='c')return dist(px,py,g.x,g.y)<g.r+pad;
  const dx=px-g.x,dy=py-g.y,ca=Math.cos(g.a),sa=Math.sin(g.a),u=dx*ca+dy*sa,v=-dx*sa+dy*ca;
  return u>-pad&&u<g.len+pad&&Math.abs(v)<g.w/2+pad;
}
function enemyTick(){
  for(const e of R.en){
    e.t+=STEP; if(e.hitFlash>0)e.hitFlash--;
    const sp=e.sp*(e.slowT>R.time?.45:1);
    const m=MONS[e.mi], dx=P.x-e.x, dy=P.y-e.y, d=Math.hypot(dx,dy)||1, a=Math.atan2(dy,dx);
    if(e.state==='dash'){ e.x+=e.dvx; e.y+=e.dvy; if(--e.dash<=0)e.state='move'; continue; }
    if(e.state==='wind'){ e.wt-=STEP; if(e.wt<=0){ e.state='move'; } continue; }
    e.cd-=STEP*(e.slowT>R.time?.5:1);
    if(m.k==='melee'){
      const reach=e.r+P.r+16;
      if(d>reach-4){ e.x+=dx/d*sp; e.y+=dy/d*sp; }
      if(d<reach+18&&e.cd<=0){ const rr=e.r+22, t=e.elite?42:36; teleCircle(e.x+dx/d*(e.r+10),e.y+dy/d*(e.r+10),rr,t,e.atk); e.state='wind'; e.wt=t/60+.15; e.cd=1.9; }
    } else if(m.k==='charger'){
      if(d>200){ e.x+=dx/d*sp; e.y+=dy/d*sp; } else if(e.cd>0){ e.x-=dy/d*sp*.6; e.y+=dx/d*sp*.6; }
      if(d<260&&e.cd<=0){ const t=40,len=Math.min(260,d+70); teleLine(e.x,e.y,a,len,e.r*2+8,t,e.atk*1.2,'255,80,100',e); e.state='wind'; e.wt=t/60; e.cd=3.6; e.ca=a; e.clen=len; }
    } else {
      const want=190;
      if(d>want+20){ e.x+=dx/d*sp; e.y+=dy/d*sp; } else if(d<want-40){ e.x-=dx/d*sp*.7; e.y-=dy/d*sp*.7; } else { e.x+=Math.cos(e.t)*.5; }
      if(e.cd<=0&&e.y>0&&d<330){
        const dm=e.atk*.8;
        if(m.shot==='aim'){ eShoot(e.x,e.y,a,2.6,dm,'#d7b8ff'); e.cd=2.2; }
        else if(m.shot==='fan'){ for(let i=-1;i<=1;i++)eShoot(e.x,e.y,a+i*.28,2.3,dm,'#ffb36b'); e.cd=2.8; }
        else if(m.shot==='burst'){ for(let i=0;i<3;i++)eShoot(e.x,e.y,a+rnd(-.12,.12),2.4+i*.5,dm*.6,'#ffe45c',4); e.cd=2.4; }
        else { for(let i=0;i<8;i++)eShoot(e.x,e.y,i/8*TAU+e.t,2,dm*.7,'#6ff3d6'); e.cd=3.2; }
        if(e.elite)e.cd*=.75;
      }
    }
    e.x=clamp(e.x,48,W-48);
  }
  // 貼身碰撞傷害
  for(const e of R.en){ if(e.state!=='dash'&&dist(e.x,e.y,P.x,P.y)<e.r+P.r-2){ if((e.touch||0)<=R.time){ e.touch=R.time+.6; hurtHero(e.atk*.3,'touch'); } } }
  // 互相推開
  const L=R.en; for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){ const a=L[i],b=L[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,m=a.r+b.r; if(d<m){ const p=(m-d)/2; a.x-=dx/d*p; a.y-=dy/d*p; b.x+=dx/d*p; b.y+=dy/d*p; } }
  R.en=R.en.filter(e=>!e.dead&&e.y<H+60);
}
function teleTick(){
  for(const g of R.tg){
    g.t--;
    if(g.t===0){
      if(g.src&&!g.src.dead){ const e=g.src; e.state='dash'; e.dash=10; e.dvx=Math.cos(g.a)*g.len/10; e.dvy=Math.sin(g.a)*g.len/10; }
      if(inTele(g,P.x,P.y,P.r*.6))hurtHero(g.dmg,g.src?'charge':R.boss?'bslam':'melee');
      if(g.k==='c')for(let i=0;i<6;i++)spawnPart(g.x+rnd(-g.r,g.r)*.6,g.y+rnd(-g.r,g.r)*.6,'rgba('+g.c+',.9)',1.2,14);
    }
  }
  R.tg=R.tg.filter(g=>g.t>0);
}

// ================= Boss =================
function spawnBoss(){
  const gen=Math.floor(S.stage/5), k=(gen-1)%BOSSES.length, B=BOSSES[k];
  const hp=hpBase(S.stage)*BOSSHP;
  R.boss={isBoss:1,k,gen,x:W/2,y:-70,hp,max:hp,atk:atkBase(S.stage)*2,r:34,phase:-1,t:0,act:1.5,seq:0,mt:0,tx:W/2,ty:170,charging:0,cvx:0,cvy:0,hitFlash:0};
  R.bossTime=60; $('bName').textContent=B.n+(gen>5?'・第 '+Math.ceil(gen/5)+' 夜':'');
  banner(B.n,'60 秒內擊敗她'); beep(220,.4,'sawtooth',.05,220);
}
function bossFlee(){ R.boss=null; R.tg=[]; R.eb=[]; R.bossMode='farm'; R.kills=0; R.quota=10; banner('Boss 撤退了','再擊破 10 隻魔物就能把她叫回來，或先去強化'); beep(300,.3,'sawtooth',.05,-150); }
function bossKilled(){
  const b=R.boss, gem=2+Math.floor(S.stage/10), g=Math.round(80*goldBase(S.stage)*goldMul()), st=3+Math.floor(S.stage/10);
  S.gems+=gem; S.stones+=st; gainGold(g); S.bcodex[b.k]=(S.bcodex[b.k]||0)+1;
  burst(b.x,b.y,'#ffd36b',50); R.shake=14; R.flash=10;
  let rel=''; if(Math.random()<.4){ const r=RELICS[Math.floor(Math.random()*RELICS.length)]; S.relics[r.id]=(S.relics[r.id]||0)+1; rel=' ・ 遺物「'+r.n+'」'; syncMaxHp(); }
  R.boss=null; R.bossMode='none'; R.tg=[]; R.eb=[];
  beep(660,.15,'square',.05); setTimeout(()=>beep(990,.25,'square',.05),150);
  stageClear('擊敗 '+BOSSES[b.k].n.split('・')[1]+'！','寶石 +'+gem+' ・ 符文石 +'+st+rel);
}
// 招式
function bSlamHero(b,n,r,gap){ for(let i=0;i<n;i++){ const x=P.x+rnd(-20,20),y=P.y+rnd(-20,20); R.tg.push({k:'c',x,y,r,t:46+i*gap,max:46+i*gap,dmg:b.atk*1.3,c:'255,80,100'}); } }
function bSlamRain(b,n){ for(let i=0;i<n;i++)teleCircle(rnd(70,W-70),rnd(160,H-60),rnd(40,58),50+i*4,b.atk*1.1); }
function bSlamBig(b){ teleCircle(b.x,b.y,170,62,b.atk*1.8,'255,60,90'); }
function bRing(b,n,s,c){ const o=rnd(0,TAU); for(let i=0;i<n;i++)eShoot(b.x,b.y,o+i*TAU/n,s,b.atk*.8,c,6); }
function bFan(b,n,sp,s,c){ const a=Math.atan2(P.y-b.y,P.x-b.x); for(let i=0;i<n;i++)eShoot(b.x,b.y,a+(i/(n-1)-.5)*sp,s,b.atk*.8,c,6); }
function bCharge(b){ const a=Math.atan2(P.y-b.y,P.x-b.x),len=Math.min(380,dist(b.x,b.y,P.x,P.y)+80); teleLine(b.x,b.y,a,len,b.r*2+6,48,b.atk*1.6); b.charging=-48; b.cvx=Math.cos(a)*len/12; b.cvy=Math.sin(a)*len/12; }
function bSummon(b){ const pool=POOLS[regionIdx(S.stage)]; for(let i=0;i<2;i++)spawnEnemy(pool[i%pool.length],clamp(b.x+(i?60:-60),56,W-56),b.y+20,false); }
const BPAT=[
  [[b=>bSlamHero(b,3,46,16),b=>bRing(b,12,2.2,'#c9b8ff')],[b=>bSlamHero(b,3,50,14),b=>bRing(b,16,2.4,'#c9b8ff'),b=>bFan(b,5,.8,3,'#fff2a8')],[b=>bSlamBig(b),b=>bRing(b,20,2.6,'#e7dcff'),b=>bSlamHero(b,4,50,12)]],
  [[b=>bFan(b,5,.9,2.6,'#ffb36b'),b=>bSummon(b)],[b=>bFan(b,7,1.1,2.8,'#ff6b4a'),b=>bSlamRain(b,5)],[b=>{bRing(b,16,2.4,'#ffb36b');setTimeout(()=>R.boss===b&&bRing(b,16,2.4,'#ff6b4a'),280)},b=>bCharge(b),b=>bSlamRain(b,6)]],
  [[b=>bCharge(b),b=>bSlamHero(b,2,54,18)],[b=>bCharge(b),b=>bRing(b,10,2.6,'#ffb070'),b=>bSummon(b)],[b=>bCharge(b),b=>bSlamBig(b),b=>bCharge(b),b=>bRing(b,14,2.8,'#ff9a5a')]],
  [[b=>bRing(b,10,2,'#6ff3d6'),b=>bSlamHero(b,2,48,16)],[b=>{for(let i=0;i<3;i++)bRing(b,8,1.6+i*.5,'#9ef6ff')},b=>bSlamRain(b,5)],[b=>bRing(b,18,2.4,'#6ff3d6'),b=>bSlamBig(b),b=>bFan(b,7,1.2,3,'#9ef6ff')]],
  [[b=>bSlamRain(b,5),b=>bFan(b,5,.9,2.8,'#ff7ac0')],[b=>{bRing(b,20,2.4,'#ff7ac0');bRing(b,20,1.8,'#ffd36b')},b=>bCharge(b)],[b=>bSlamBig(b),b=>bSlamRain(b,7),b=>bRing(b,24,2.6,'#ffd36b'),b=>bCharge(b)]]];
function bossTick(){
  const b=R.boss; if(!b)return;
  b.t+=STEP; if(b.hitFlash>0)b.hitFlash--;
  const ph=b.hp>b.max*.66?0:b.hp>b.max*.33?1:2;
  if(ph!==b.phase){
    if(b.phase>=0){ R.eb.forEach(e=>spawnPart(e.x,e.y,'#ffd36b',1)); R.eb=[]; R.tg=R.tg.filter(g=>!g.src); R.flash=6; }
    b.phase=ph; b.seq=0; b.act=1.6;
    const nm='「'+BOSSES[b.k].cards[ph]+'」'; $('bCard').textContent=nm; banner(nm,BOSSES[b.k].n); beep(500,.25,'triangle',.05,300);
  }
  if(b.charging<0){ b.charging++; if(b.charging===0)b.charging=12; return; }
  if(b.charging>0){ b.x+=b.cvx; b.y+=b.cvy; b.charging--; b.x=clamp(b.x,60,W-60); b.y=clamp(b.y,60,H-40); return; }
  const d=dist(b.x,b.y,P.x,P.y);
  if(b.y<120)b.y+=1.5; else if(d>170){ const bs=b.slowT>R.time?.45:.9; b.x+=(P.x-b.x)/d*bs; b.y+=(P.y-b.y)/d*bs; } else { b.x+=Math.cos(b.t*.8)*.8; }
  b.x=clamp(b.x,60,W-60); b.y=clamp(b.y,60,H-120);
  b.act-=STEP;
  if(b.act<=0&&b.y>=100){
    const list=BPAT[b.k][ph], gen=Math.min(5,Math.floor((b.gen-1)/5));
    list[b.seq%list.length](b); b.seq++;
    b.act=([2.4,2,1.6][ph])*(1-.05*gen);
  }
}

// ================= 主角攻擊 =================
function findTarget(){
  let best=null,bd=1e9;
  for(const e of R.en){ if(e.dead||e.y<-10)continue; const d=dist(e.x,e.y,P.x,P.y)-e.r; if(d<bd){bd=d;best=e;} }
  if(R.boss&&R.boss.y>40){ const d=dist(R.boss.x,R.boss.y,P.x,P.y)-R.boss.r; if(d<bd+60){bd=d;best=R.boss;} }
  return best;
}
function rollHit(base,crit){ const c=Math.random()*100<critRate()+(crit||0); return {d:c?base*critMul()*(tv('k_snipe')?1.5:1):base,c}; }
const ELC={fire:'#ffa070',poison:'#c4f08a',bolt:'#fff08a'};
function elemPts(){ if(R.epT!==R.tick){ R.epT=R.tick; R.ep={b:brPts('b'),h:brPts('h'),a:brPts('a'),s:brPts('s')}; } return R.ep; }
function procElem(t,base){
  const ep=elemPts(), m=wType()===4?1.5:1;
  for(const br in ELEM){ const p=ep[br]; if(!p||Math.random()*100>=elemChance(p)*m)continue;
    if(br==='b'){ const d=base*(.6+.05*p)/12; if(!(t.burnT>R.time)||d>t.burnD)t.burnD=d; t.burnT=R.time+3; }
    else if(br==='h'){ const live=t.psnT>R.time, d=base*(.1+.01*p)/4; t.psnD=Math.max(live?t.psnD:0,d); t.psnN=Math.min(5,(live?t.psnN:0)+1); t.psnT=R.time+4; }
    else if(br==='a'){ t.slowT=t.iceT=R.time+2; t.iceV=Math.min(40,10+p)/100; }
    else { const d=base*(.5+.04*p); R.fx.push({k:'bolt',x1:t.x+rnd(-10,10),y1:t.y-110,x2:t.x,y2:t.y,c:'#ffe45c',life:10,max:10,fat:1}); damage(t,d,{el:'bolt'}); chain(t,Math.min(5,2+Math.floor(p/8))-1,d,'#ffe45c',{el:'bolt'}); }
  }
}
function damage(t,base,opt){
  if(base<=0)return; if(t.isBoss?t!==R.boss:!R.en.includes(t))return;
  opt=opt||{};
  if(t.iceT>R.time)base*=1+(t.iceV||0);
  const el=opt.el, h=el?{d:base,c:false}:rollHit(base); t.hp-=h.d; if(!el)t.hitFlash=5;
  if(!opt.skill&&!el&&(t.spT||0)<=R.time){ const rk=wRank(); if(rk>=3){ t.spT=R.time+.12; for(let i=0,n=LQ?1:3;i<n;i++)spawnPart(t.x,t.y-t.r*.3,RCOL[rk],1.6,14); } }
  if(melee()&&!opt.skill&&!el){ const st=((wType()===0?.03:0)+.01*tv('b_steal'))*(tv('k_rage')?2:1); if(st)P.hp=Math.min(P.max,P.hp+h.d*st); }
  if(el){ if(R.time-lastFloat>.09){ lastFloat=R.time; addFloat(t.x+rnd(-12,12),t.y-t.r-2,fmt(h.d),ELC[el]||'#fff',false); } }
  else if(R.time-lastFloat>.05||h.c){ lastFloat=R.time; addFloat(t.x+rnd(-10,10),t.y-t.r-4,fmt(h.d),h.c?'#ffd36b':'#ffffff',h.c); }
  if(!el)procElem(t,base);
  if(t.isBoss){ if(t===R.boss&&t.hp<=0)bossKilled(); return; }
  if(t.hp<=0&&!t.dead)killEnemy(t);
}
function statusTick(){
  if(R.tick%15)return;
  for(const t of allT()){ if(t.dead)continue;
    if(t.burnT>R.time)damage(t,t.burnD,{el:'fire'});
    if(t.psnT>R.time&&!t.dead)damage(t,t.psnD*t.psnN,{el:'poison'}); }
}
function killEnemy(e){
  e.dead=true; R.kills++;
  const m=MONS[e.mi]; S.codex[m.id]=(S.codex[m.id]||0)+1;
  const g=Math.max(1,Math.round(goldBase(S.stage)*(e.elite?5:1)*goldMul()*rnd(.9,1.1))); gainGold(g);
  if(e.elite&&Math.random()<.4+.1*tv('s_luck')){ S.stones++; addFloat(e.x,e.y-24,'符文石 +1','#ff9ad5',true); }
  burst(e.x,e.y,m.c,12); beep(220,.05,'square',.02,-100);
}
// ---- 每把武器的攻擊方式 ----
const allT=()=>R.boss?[...R.en,R.boss]:R.en;
function angDiff(a,b){ let d=a-b; while(d>Math.PI)d-=TAU; while(d<-Math.PI)d+=TAU; return d; }
function hitArc(a,range,arc,dmg,on){ for(const e of allT()){ if(e.dead)continue; const dd=dist(e.x,e.y,P.x,P.y); if(dd>range+e.r+P.r)continue; if(arc>=Math.PI||dd<e.r+P.r+6||Math.abs(angDiff(Math.atan2(e.y-P.y,e.x-P.x),a))<arc){ damage(e,dmg); if(on)on(e); } } }
function hitLine(x,y,a,len,w,dmg,on,skip){ const g={k:'l',x,y,a,len,w}; for(const e of allT()){ if(!e.dead&&!(skip&&skip.has(e))&&inTele(g,e.x,e.y,e.r)){ damage(e,dmg); if(skip)skip.add(e); if(on)on(e); } } }
function slashFx(a,r,arc,c,spin){ R.fx.push({k:'arc',a,r,arc,c,spin,t:wRank(),life:12,max:12}); }
function thrustFx(x,y,a,len,w,c){ R.fx.push({k:'thrust',x,y,a,len,w,c,t:wRank(),life:10,max:10}); }
function arrow(a,dmg,o){ o=o||{}; const ox=o.off?-Math.sin(a)*o.off:0, oy=o.off?Math.cos(a)*o.off:0, sp=o.sp||12; R.pb.push(Object.assign({tier:wRank(),k:'arrow',x:P.x+ox,y:P.y+oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg,life:o.life||40,pierce:2+tv('h_pierce'),hit:[]},o)); }
function orb(a,dmg,tg,o){ R.pb.push(Object.assign({tier:wRank(),k:'orb',x:P.x+Math.cos(a)*14,y:P.y+Math.sin(a)*14,vx:Math.cos(a)*6,vy:Math.sin(a)*6,dmg,life:80,tgt:tg,r:6},o||{})); }
function boom(x,y,r,dmg,c,on){ R.fx.push({k:'boom',x,y,r,c:c||'196,166,255',life:14,max:14}); for(const o of allT()){ if(!o.dead&&dist(o.x,o.y,x,y)<r+o.r){ damage(o,dmg); if(on)on(o); } } }
function chain(from,n,dmg,c,opt){ let cur=from; const done=new Set([from]); for(let i=0;i<n;i++){ let nx=null,bd=140; for(const e of allT()){ if(e.dead||done.has(e))continue; const d=dist(e.x,e.y,cur.x,cur.y); if(d<bd){bd=d;nx=e;} } if(!nx)break; R.fx.push({k:'bolt',x1:cur.x,y1:cur.y,x2:nx.x,y2:nx.y,c:c||'#ffe45c',life:10,max:10}); damage(nx,dmg,opt); done.add(nx); cur=nx; } }
const slowIt=e=>{ e.slowT=R.time+2; };
const RCOL=['#c8d6cc','#7cc8ff','#c49bff','#ff8fbf','#ffd36b','#ff6b6b'];
const rgbOf=h=>parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16);
const W_FX={
  // 劍：三段連斬，第三段迴旋並放出劍氣
  sword(a,D,tg,c){ const R0=wRange(), k=(P.combo-1)%3; P.swingK=k;
    if(k<2&&tv('k_wave'))R.pb.push({k:'wave',x:P.x,y:P.y,vx:Math.cos(a)*7,vy:Math.sin(a)*7,dmg:D*.6,life:34,hit:[],c,r:16});
    if(k===0){ slashFx(a-.25,R0,1.15,c); hitArc(a,R0,1.15,D); }
    else if(k===1){ slashFx(a+.25,R0,-1.15,c); hitArc(a,R0,1.15,D); }
    else { slashFx(a,R0+14,Math.PI,c,true); hitArc(a,R0+14,Math.PI,D*1.2); R.pb.push({k:'wave',x:P.x,y:P.y,vx:Math.cos(a)*7,vy:Math.sin(a)*7,dmg:D,life:40,hit:[],c,r:22}); R.shake=Math.max(R.shake,2.5); if(wRank()>=5)R.fx.push({k:'cres',x:P.x,y:P.y,a,life:22,max:22}); } },
  // 長槍：貫穿突刺，每第三擊把長槍擲出
  spear(a,D,tg,c){ const L=wRange()+P.r; thrustFx(P.x,P.y,a,L,28,c); hitLine(P.x,P.y,a,L,28,D); const rk=wRank();
    if(rk>=4)R.fx.push({k:'bolt',x1:P.x,y1:P.y,x2:P.x+Math.cos(a)*L,y2:P.y+Math.sin(a)*L,c:rk>=5?'#ff8a7a':'#ffd36b',life:8,max:8});
    if(rk>=5&&P.combo%3===0)R.fx.push({k:'dragon',x:P.x,y:P.y,a,len:L+130,life:22,max:22});
    if(P.combo%(tv('k_wave')?2:3)===0)R.pb.push({k:'javelin',x:P.x,y:P.y,vx:Math.cos(a)*14,vy:Math.sin(a)*14,dmg:D*2,life:60,hit:[],c}); },
  // 弓：三箭扇形齊射，每第五發是會炸開的流星箭
  bow(a,D,tg,c){ const n=tv('k_volley')?2:1, sp=n>1?.15:.2; for(let i=-n;i<=n;i++)arrow(a+i*sp,D*.5,{c});
    if(P.combo%5===0)arrow(a,D*1.2,{c:'#ffb36b',pierce:1,split:D*.35,big:1,sp:13}); },
  // 法杖：追蹤法球，爆炸後留下燃燒地面
  staff(a,D,tg,c){ const bn=D*.18*(1+.4*tv('a_burn')); orb(a,D*.9,tg,{c,burn:bn});
    if(tv('k_volley')){ const o=R.en.filter(e=>!e.dead&&e!==tg).sort((x,y)=>dist(x.x,x.y,P.x,P.y)-dist(y.x,y.y,P.x,P.y))[0]||tg; orb(a+.6,D*.7,o,{c,burn:bn*.7}); } },
  // 飛鏢：兩枚連投、命中後彈射，每第四擊丟出迴旋鏢
  dart(a,D,tg,c){ const n=tv('k_volley')?3:2, sp=.13, rk=wRank();
    for(let i=0;i<n;i++){ const aa=a+(i-(n-1)/2)*sp; R.pb.push({k:'dart',tier:rk,x:P.x,y:P.y,vx:Math.cos(aa)*11.5,vy:Math.sin(aa)*11.5,dmg:D*.5,life:34,bounce:1+tv('h_pierce'),hit:[],c,r:6}); }
    if(P.combo%4===0)R.pb.push({k:'boomer',tier:rk,x:P.x,y:P.y,vx:Math.cos(a)*9,vy:Math.sin(a)*9,dmg:D*.9,life:140,hit:[],c,r:16,back:false,t:0}); }};
function heroAttack(){
  if(tv('k_storm')&&R.time>=(R.stormT||0)){ const ts=allT().filter(e=>!e.dead&&e.y>20); if(ts.length){ R.stormT=R.time+6; const t=ts[Math.floor(Math.random()*ts.length)]; R.fx.push({k:'meteor',x:t.x,y:t.y,r:60,life:26,max:26,dmg:skillDmg(1)*2,hit:false}); } }
  P.atkT-=STEP; if(P.swing>0)P.swing--;
  for(const q of P.queue)q.t--; const due=P.queue.filter(q=>q.t<=0); P.queue=P.queue.filter(q=>q.t>0); due.forEach(q=>q.fn());
  const tg=findTarget(); P.target=tg; if(!tg||P.atkT>0)return;
  const w=WT(), d=dist(tg.x,tg.y,P.x,P.y)-tg.r, a=Math.atan2(tg.y-P.y,tg.x-P.x);
  if(d>wRange())return;
  P.face=a; P.atkT=w.cd/spdMul(); P.combo++;
  P.swing=w.id==='bow'?6:w.id==='staff'?8:w.id==='dart'?5:12; P.swingA=a;
  W_FX[w.id](a,atkStat()*w.mul*wDmgMul(),tg,RCOL[WBY[S.equip].r]);
  if(P.charged){ P.charged=false; boom(tg.x,tg.y,72,atkStat()*3,'196,166,255'); R.shake=Math.max(R.shake,4); }
  const snd={sword:[900,.04,'triangle',.02,-400],spear:[700,.05,'sawtooth',.015,300],bow:[1200,.03,'triangle',.015,-600],staff:[500,.08,'sine',.025,300],dart:[1500,.025,'triangle',.012,-500]}[w.id];
  beep(...snd);
}
function steer(b,t,turn,sp){ const a=Math.atan2(t.y-b.y,t.x-b.x),ca=Math.atan2(b.vy,b.vx),na=ca+clamp(angDiff(a,ca),-turn,turn); b.vx=Math.cos(na)*sp; b.vy=Math.sin(na)*sp; }
const alive=t=>t&&!t.dead&&(t===R.boss||R.en.includes(t));
function pbTick(){
  const all=allT(), add=[];
  for(const b of R.pb){
    if(b.k==='orb'){ const t=alive(b.tgt)?b.tgt:findTarget(); if(t)steer(b,t,.2,7); }
    if(b.k==='boomer'){ b.t++; if(!b.back&&b.t>=26){ b.back=true; b.hit=[]; } if(b.back){ const dx=P.x-b.x,dy=P.y-b.y,l=Math.hypot(dx,dy)||1; b.vx=dx/l*10.5; b.vy=dy/l*10.5; if(l<20)b.life=0; } }
    if(b.k==='arrow'&&b.homing){ const t=alive(b.homing)?b.homing:findTarget(); if(t&&!b.hit.includes(t))steer(b,t,.12,10); }
    b.x+=b.vx; b.y+=b.vy; b.life--;
    for(const e of all){ if(e.dead||(b.hit&&b.hit.includes(e)))continue; if(dist(b.x,b.y,e.x,e.y)>=e.r+(b.r||5))continue;
      if(b.k==='wave'||b.k==='javelin'||b.k==='boomer'){ b.hit.push(e); damage(e,b.dmg); continue; }
      if(b.k==='dart'){ b.hit.push(e); damage(e,b.dmg);
        if(b.bounce>0){ let nx=null,bd=170; for(const o of all){ if(o.dead||b.hit.includes(o))continue; const dd=dist(o.x,o.y,b.x,b.y); if(dd<bd){bd=dd;nx=o;} }
          if(nx){ b.bounce--; const aa=Math.atan2(nx.y-b.y,nx.x-b.x); b.vx=Math.cos(aa)*12; b.vy=Math.sin(aa)*12; b.life=26; } else b.life=0; } else b.life=0;
        break; }
      if(b.k==='shard'){ b.life=0; damage(e,b.dmg); break; }
      if(b.k==='arrow'){ b.hit.push(e); if(--b.pierce<=0)b.life=0; damage(e,b.dmg);
        if(b.split){ for(let i=0;i<6;i++){ const sa=i/6*TAU; add.push({k:'shard',x:b.x,y:b.y,vx:Math.cos(sa)*8,vy:Math.sin(sa)*8,dmg:b.split,life:16,c:'#ffb36b',r:5}); } b.split=0; boom(b.x,b.y,22,0,'255,179,107'); }
        break; }
      b.life=0;
      if(b.hole){ R.fx.push({k:'hole',x:b.x,y:b.y,r:110,life:60,max:60,dmg:b.hole}); break; }
      boom(b.x,b.y,48*(1+.15*tv('h_pierce')),b.dmg,rgbOf(b.c||'#c4a6ff')); if(b.tier>=5)R.fx.push({k:'star',x:b.x,y:b.y,r:62,life:18,max:18});
      if(b.burn)R.fx.push({k:'burn',x:b.x,y:b.y,r:44,life:120,max:120,dmg:b.burn});
      if(b.shard)for(let i=0;i<4;i++){ const sa=i/4*TAU+.4; add.push({k:'shard',x:b.x,y:b.y,vx:Math.cos(sa)*7,vy:Math.sin(sa)*7,dmg:b.shard,life:18,c:'#9ef6ff',r:5}); }
      break; }
    if((b.k==='arrow'||b.k==='javelin')&&R.parts.length<300&&R.tick%2===0)spawnPart(b.x,b.y,b.tier>=5&&b.k==='arrow'?(R.tick%4?'#ff8a5a':'#ffd36b'):b.c||'#c8f7cf',.2,8);
  }
  R.pb=R.pb.concat(add).filter(b=>b.life>0&&(b.k==='boomer'||b.x>-30&&b.x<W+30&&b.y>-30&&b.y<H+30));
}

// ================= 技能 =================
function skillReady(i){ return S.stage>=SKILLS[i].unlock||S.allMax>=SKILLS[i].unlock; }
const skillMulAll=()=>intSkill()*Math.pow(1.15,tv('a_core'))*(wType()===3?1.3:1);
function skillDmg(i){ return atkStat()*skMul(S.sk[SKILLS[i].id])*skillMulAll(); }
function castSkill(i){
  if(R.state!=='play'||!skillReady(i)||R.time<R.skCd[i])return false;
  const all=R.boss?[...R.en,R.boss]:R.en;
  if(i===0){ const rr=95; R.fx.push({k:'whirl',x:P.x,y:P.y,r:rr,life:18,max:18}); for(const e of all){ if(!e.dead&&dist(e.x,e.y,P.x,P.y)<rr+e.r)damage(e,skillDmg(0)*3,{skill:1}); } beep(400,.2,'sawtooth',.04,500); }
  else if(i===1){ const ts=all.filter(e=>!e.dead&&e.y>20).sort((a,b)=>(b===R.boss?1e9:b.hp)-(a===R.boss?1e9:a.hp)).slice(0,3); if(!ts.length)return false;
    for(let k=0;k<3;k++){ const t=ts[k%ts.length]; R.fx.push({k:'meteor',x:t.x+rnd(-12,12),y:t.y+rnd(-12,12),r:65,life:26,max:26,dmg:skillDmg(1)*4,hit:false}); } beep(300,.3,'sine',.04,-150); }
  else if(i===2){ P.hp=Math.min(P.max,P.hp+P.max*healPct(S.sk.heal)*(1+.1*tv('a_heal'))); P.shield=R.time+3; R.fx.push({k:'heal',x:P.x,y:P.y,r:40,life:30,max:30}); for(let k=0;k<14;k++)spawnPart(P.x,P.y,'#8ff0a4',1.6); beep(700,.3,'sine',.04,500); }
  else { const t=findTarget(); let a=P.face; if(R.danger>1.2&&!manualDash)a=Math.atan2(P.dy||-1,P.dx||0); else if(t)a=Math.atan2(t.y-P.y,t.x-P.x);
    const len=150, x0=P.x,y0=P.y; P.dashT=10; P.dashVx=Math.cos(a)*len/10; P.dashVy=Math.sin(a)*len/10; P.inv=Math.max(P.inv,R.time+.5);
    const g={k:'l',x:x0,y:y0,a,len,w:40}; for(const e of all){ if(!e.dead&&inTele(g,e.x,e.y,e.r))damage(e,skillDmg(3)*5,{skill:1}); }
    R.fx.push({k:'dash',x:x0,y:y0,a,len,life:16,max:16}); beep(900,.12,'sine',.04,-500); }
  R.skCd[i]=R.time+SKILLS[i].cd*cdMul();
  if(tv('a_echo')&&Math.random()<.08*tv('a_echo')){ R.skCd[i]=R.time+.3; addFloat(P.x,P.y-30,'回響','#c4a6ff',false); }
  if(tv('k_charge'))P.charged=true;
  return true;
}
function fxTick(){
  for(const f of R.fx){ f.life--;
    if(f.k==='meteor'&&!f.hit&&f.life<=6){ f.hit=true; R.shake=Math.max(R.shake,5); const all=R.boss?[...R.en,R.boss]:R.en; for(const e of all){ if(!e.dead&&dist(e.x,e.y,f.x,f.y)<f.r+e.r)damage(e,f.dmg,{skill:1}); } for(let k=0;k<10;k++)spawnPart(f.x,f.y,'#ff9f43',2.2); if(tv('a_burn'))R.fx.push({k:'burn',x:f.x,y:f.y,r:50,life:120,max:120,dmg:f.dmg*.06*(1+.4*tv('a_burn'))}); } }
  for(const f of R.fx){ if(f.k==='burn'&&f.life%30===0){ for(const e of allT()){ if(!e.dead&&dist(e.x,e.y,f.x,f.y)<f.r+e.r)damage(e,f.dmg); } } }
  R.fx=R.fx.filter(f=>f.life>0);
}
function hurtHero(d,src){
  if(R.time<P.inv||P.dashT>0)return;
  R.hurt[src||'?']=(R.hurt[src||'?']||0)+1;
  if(R.time<P.shield)d*=.5;
  d*=(1-.06*tv('b_guard'))*(1-vitDR()/100);
  P.hp-=d; P.inv=R.time+.25; R.shake=Math.max(R.shake,5); addFloat(P.x,P.y-24,'-'+fmt(d),'#ff6b81',false);
  beep(180,.12,'sawtooth',.04,-80);
  if(P.hp<=0){ if(tv('k_guard')&&!R.revived){ R.revived=true; P.hp=P.max*.5; P.inv=R.time+1.5; burst(P.x,P.y,'#ffd36b',24); banner('守護星','原地復活，回復一半生命'); beep(880,.3,'sine',.05,300); } else knockBack(); }
}

// ================= AUTO =================
const DIRS=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]];
let HSPD=3.1; const REACT=12;
function dangerAt(px,py,k){
  let d=0;
  for(const g of R.tg){ if(g.max-g.t>=REACT&&g.t<=k+8&&inTele(g,px,py,P.r+5))d+=g.t<=k+2?2:1; }
  for(const b of R.eb){ if(b.age<6)continue; const bx=b.x+b.vx*k,by=b.y+b.vy*k,rr=b.r+P.r+4+k*.15,dx=bx-px,dy=by-py; if(dx*dx+dy*dy<rr*rr)d+=1; }
  return d;
}
function autoMove(){
  const t=P.target;
  let tx=W/2,ty=H*.72,want=0;
  if(t){ tx=t.x; ty=t.y; const w=WT(); want=ranged()?Math.min(w.range-40,200):Math.max(8,w.range*.55); }
  let best=0,bs=1e18,bd=0;
  for(let i=0;i<DIRS.length;i++){
    const v=DIRS[i]; let dg=0;
    for(const k of [5,12,22,34]){ const px=clamp(P.x+v[0]*HSPD*k,50,W-50),py=clamp(P.y+v[1]*HSPD*k,110,H-30); dg+=dangerAt(px,py,k)*(22/(k+6)); }
    const ex=clamp(P.x+v[0]*HSPD*10,50,W-50),ey=clamp(P.y+v[1]*HSPD*10,110,H-30);
    let sc=dg*100+(i===R.autoT?-1:0)+(ey>H-60?8:0)+(ex<70||ex>W-70?4:0);
    if(t){ const dd=dist(ex,ey,tx,ty)-(t.r||0); sc+=Math.abs(dd-want)*.08; if(want>100&&ey<t.y+40)sc+=6; }
    else sc+=dist(ex,ey,tx,ty)*.05;
    if(sc<bs){bs=sc;best=i;bd=dg;}
  }
  R.autoT=best; R.danger=bd;
  return DIRS[best];
}
function autoSkills(){
  const all=R.boss?[...R.en,R.boss]:R.en; const near=all.filter(e=>!e.dead&&dist(e.x,e.y,P.x,P.y)<95+e.r).length;
  if(near>=2||(near>=1&&(R.boss||R.en.some(e=>e.elite))))castSkill(0);
  if(all.some(e=>!e.dead&&e.y>40))castSkill(1);
  if(P.hp<P.max*.55)castSkill(2);
  if(R.danger>2.5||(R.boss&&dist(R.boss.x,R.boss.y,P.x,P.y)<200))castSkill(3);
}

// ================= 關卡過場 =================
function startTrans(kind,o){
  const dur={stage:1.15,region:1.8,boss:1.7,down:1.35}[kind];
  R.trans=Object.assign({kind,t:0,dur,at:kind==='region'?.8:kind==='down'?.6:.4,done:false,seed:Math.random()*100},o);
  for(const e of R.en)if(!e.dead)burst(e.x,e.y,MONS[e.mi].c,LQ?3:7);
  R.en=[]; R.eb=[]; R.tg=[]; R.pb=[]; P.dashT=0; P.queue=[]; P.inv=Math.max(P.inv,R.time+R.trans.dur+.6);
  if(kind==='boss'){ R.flash=4; beep(140,.5,'sawtooth',.05,60); }
  else if(kind==='region'){ beep(392,.25,'sine',.04,200); setTimeout(()=>beep(587,.35,'sine',.04,200),380); }
}
function transTick(){
  const T=R.trans; T.t+=STEP;
  if(T.kind!=='down'){ P.x+=(W/2-P.x)*.05; P.y+=(H*.72-P.y)*.05; P.walk+=.3; P.dx=0; P.dy=-1; P.face=-Math.PI/2;
    const sp=(T.kind==='region'?7:5.5)*Math.min(1,T.t*3)*Math.min(1,(T.dur-T.t)*3+.2); R.scroll=(R.scroll+sp)%H; }
  P.trail.unshift({x:P.x,y:P.y}); if(P.trail.length>14)P.trail.length=14;
  if(!T.done&&T.t>=T.at){ T.done=true; T.go(); }
  if(T.t>=T.dur){ R.trans=null; R.spawnT=.3; if(R.bossPending){ R.bossPending=false; spawnBoss(); } }
}

// ================= 主迴圈 =================
const keys={}; let manualDash=0;
const drag={id:null,sx:0,sy:0,px:0,py:0,tx:0,ty:0};
function tick(){
  R.time+=STEP; R.tick++; HSPD=3.1*moveMul();
  if(R.trans)transTick(); else {
  // 移動
  let mvx=0,mvy=0;
  if(P.dashT>0){ P.x+=P.dashVx; P.y+=P.dashVy; P.dashT--; }
  else {
    const kx=(keys.right?1:0)-(keys.left?1:0), ky=(keys.down?1:0)-(keys.up?1:0);
    if(drag.id!==null){ const dx=drag.tx-P.x,dy=drag.ty-P.y,l=Math.hypot(dx,dy),m=5; if(l>1){ mvx=dx/l*Math.min(m,l); mvy=dy/l*Math.min(m,l); } P.manual=R.time+.8; }
    else if(kx||ky){ const l=Math.hypot(kx,ky); mvx=kx/l*HSPD; mvy=ky/l*HSPD; P.manual=R.time+.6; }
    else if(S.auto&&R.time>P.manual){ const v=autoMove(); mvx=v[0]*HSPD; mvy=v[1]*HSPD; }
    else if(!S.auto&&R.time>P.manual){ R.danger=0; }
    P.x+=mvx; P.y+=mvy;
  }
  if(mvx||mvy){ P.dx=mvx; P.dy=mvy; P.walk+=.25; }
  P.x=clamp(P.x,50,W-50); P.y=clamp(P.y,110,H-30);
  P.trail.unshift({x:P.x,y:P.y}); if(P.trail.length>14)P.trail.length=14;
  P.hp=Math.min(P.max,P.hp+P.max*.004*STEP*60/60);

  // 前進捲動
  const busy=R.en.some(e=>e.y>40)||R.boss;
  if(!busy){ const s=1.8; R.scroll=(R.scroll+s)%H; for(const e of R.en)e.y+=s; if(P.y<H*.7)P.y+=.6; }

  // 生怪
  const fight=R.bossMode==='fight';
  R.spawnT-=STEP;
  if(R.spawnT<=0&&R.en.length<(fight?3:7)){ R.spawnT=fight?9:1.8; if(fight){ if(R.boss&&R.boss.y>100)bSummon(R.boss); } else spawnWave(); }

  enemyTick(); bossTick(); teleTick(); heroAttack(); pbTick(); fxTick(); statusTick();
  if(S.auto)autoSkills();

  // 敵彈
  for(const b of R.eb){ b.x+=b.vx; b.y+=b.vy; b.age++; if(dist(b.x,b.y,P.x,P.y)<b.r+P.r*.7){ hurtHero(b.dmg,R.boss?'bshot':'shot'); b.dead=true; } }
  R.eb=R.eb.filter(b=>!b.dead&&b.x>-20&&b.x<W+20&&b.y>-40&&b.y<H+20);

  // 關卡
  if(fight&&R.boss){ R.bossTime-=STEP; if(R.bossTime<=0)bossFlee(); }
  else if(R.quota&&R.kills>=R.quota){ if(R.bossMode==='farm'){ R.bossMode='fight'; R.kills=0; R.quota=0; startTrans('boss',{to:S.stage,at:0,go(){ R.bossPending=true; }}); } else stageClear(); }
  }

  for(const p of R.parts){p.x+=p.vx;p.y+=p.vy;p.vx*=.95;p.vy*=.95;p.life--;} R.parts=R.parts.filter(p=>p.life>0);
  for(const f of R.floats){f.y-=.7;f.life--;} R.floats=R.floats.filter(f=>f.life>0);
  if(R.shake>0)R.shake*=.85; if(R.flash>0)R.flash--;

  R.goldWinT+=STEP; if(R.goldWinT>=10){ const rate=R.goldWin/R.goldWinT; S.goldRate=S.goldRate?S.goldRate*.85+rate*.15:rate; R.goldWin=0; R.goldWinT=0; }
  if(R.tick%6===0)updArena();
  if(R.tick%15===0)updHud();
  if(R.tick%30===0){ refreshPage(); syncMaxHp(); }
  if(R.tick%600===0)save();
}
