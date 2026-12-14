// 星尾夜巡｜共用：工具、音效、遊戲資料表、存檔讀寫、執行狀態
// ================= 工具 =================
const W=480,H=640,STEP=1/60,TAU=Math.PI*2;
let LQ=false;
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rnd=(a,b)=>a+Math.random()*(b-a);
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fmt(n){
  if(!isFinite(n))return '∞'; n=Math.floor(n);
  if(n<10000)return n.toLocaleString('en-US');
  const u=['萬','億','兆','京','垓','秭','穰','溝','澗','正','載'];
  let i=-1,v=n; while(v>=10000&&i<u.length-1){v/=10000;i++}
  if(v>=10000)return n.toExponential(2);
  return (v>=100?v.toFixed(0):v>=10?v.toFixed(1):v.toFixed(2))+u[i];
}
const fx=v=>v<100?v.toFixed(2):v<10000?v.toFixed(0):fmt(v);

// ================= 音效 =================
let AC=null,beepBudget=0;
function ac(){ if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}} if(AC&&AC.state==='suspended')AC.resume().catch(()=>{}); return AC; }
function beep(f,d,type,v,slide){
  if(!S.sound||beepBudget<=0)return; const a=AC; if(!a||a.state!=='running')return; beepBudget--;
  try{const o=a.createOscillator(),g=a.createGain(); o.type=type||'square'; o.frequency.value=f;
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),a.currentTime+d);
  g.gain.setValueAtTime(v||0.03,a.currentTime); g.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+d);
  o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime+d);}catch(e){}
}

// ================= 資料 =================
const REGIONS=[
  {n:'霧港',g1:'#2a2540',g2:'#221d36',st:'#3a3358',wall:'#120e1f',lamp:'#b9a6ff',fog:'185,166,255'},
  {n:'燈籠街',g1:'#3a2230',g2:'#2c1824',st:'#4c2c3c',wall:'#1a0c14',lamp:'#ffb36b',fog:'255,150,90'},
  {n:'鏽齒工坊',g1:'#352a22',g2:'#281f19',st:'#4a3a2e',wall:'#16100c',lamp:'#ff9a5a',fog:'255,170,110'},
  {n:'沉月水道',g1:'#17323a',g2:'#11262d',st:'#21464f',wall:'#081419',lamp:'#6ff3d6',fog:'111,243,214'},
  {n:'星蝕鐘頂',g1:'#2c1838',g2:'#21112b',st:'#3e2450',wall:'#12081a',lamp:'#ff7ac0',fog:'255,122,192'}];
const MONS=[
  {id:'slime',n:'霧史萊姆',k:'melee',hp:1,atk:1,sp:.8,r:14,c:'#b9a6ff',stat:'hp'},
  {id:'moth',n:'燈蛾',k:'ranged',hp:.7,atk:.8,sp:1.1,r:12,c:'#d7b8ff',stat:'atk',shot:'aim'},
  {id:'hound',n:'鏽犬',k:'charger',hp:.8,atk:1.2,sp:1.3,r:13,c:'#c98a5a',stat:'gold'},
  {id:'lantern',n:'燈籠鬼',k:'ranged',hp:.9,atk:.8,sp:.8,r:14,c:'#ffb36b',stat:'atk',shot:'fan'},
  {id:'umbrella',n:'紙傘妖',k:'melee',hp:.9,atk:1.1,sp:1.3,r:13,c:'#ff8fb1',stat:'hp'},
  {id:'gear',n:'齒輪兵',k:'melee',hp:2,atk:1.3,sp:.65,r:17,c:'#ffb070',stat:'atk'},
  {id:'spark',n:'火花精',k:'ranged',hp:.6,atk:.9,sp:1.2,r:11,c:'#ffe45c',stat:'gold',shot:'burst'},
  {id:'jelly',n:'月光水母',k:'ranged',hp:1.1,atk:.8,sp:.7,r:15,c:'#6ff3d6',stat:'hp',shot:'ring'},
  {id:'crab',n:'泡泡蟹',k:'melee',hp:2.2,atk:1.2,sp:.7,r:17,c:'#7cc8ff',stat:'gold'},
  {id:'knight',n:'鐘擺騎士',k:'melee',hp:2.8,atk:1.6,sp:.7,r:19,c:'#c9b8ff',stat:'atk'},
  {id:'bat',n:'星屑蝙蝠',k:'charger',hp:.7,atk:1.1,sp:1.7,r:12,c:'#ff7ac0',stat:'hp'}];
const POOLS=[[0,1,2],[3,4,1],[5,2,6],[7,8,0],[9,10,3]];
const BOSSES=[
  {n:'霧鐘女爵・瑟芙拉',c1:'#c9b8ff',c2:'#4b3d99',cards:['迴音鐘擊','十二時刻之雨','午夜鐘響']},
  {n:'燈籠魔女・咪婭',c1:'#ffb36b',c2:'#8f3424',cards:['燭火散華','百燈夜行','焰心狂舞']},
  {n:'鏽翼公爵・葛羅',c1:'#ffb070',c2:'#5e3520',cards:['齒輪衝鋒','鏈鋸風暴','熔爐崩落']},
  {n:'沉月歌姬・瑪琳',c1:'#6ff3d6',c2:'#1a5e5a',cards:['潮汐圓舞','泡沫迷宮','深海詠嘆']},
  {n:'星蝕龍后・涅菈',c1:'#ff7ac0',c2:'#5e1a50',cards:['流星雨帘','日蝕之環','終焉星爆']}];
const RANKS=['D','C','B','A','S','SS'];
const RANKMUL=[1,1.25,1.6,2,2.6,3.4];
const WTYPES=[
  {id:'sword',n:'劍',col:'#ffd6a0',range:56,cd:.6,mul:2.2,desc:'近身攻擊，傷害最高。三段連斬：左右各砍一刀，第三刀迴旋斬一整圈並放出貫穿的劍氣。附帶吸血 3%。',
   svg:'<path d="M5 19L17 7l2-2v4l-12 12M8 16l-3-3M3 21l2-2"/>'},
  {id:'spear',n:'長槍',col:'#ff9a9a',range:104,cd:.85,mul:2,desc:'中距離，單擊傷害高。長距離突刺貫穿一整排，每第三擊把長槍擲出、貫穿整個畫面。暴擊傷害 +30%。',
   svg:'<path d="M4 20L18 6M14 4h6v6M7 15l2 2"/>'},
  {id:'bow',n:'弓',col:'#9fe0a8',range:290,cd:.42,mul:.8,desc:'三支箭扇形齊射、各穿透兩隻，每第五發是命中會炸成碎片的流星箭。暴擊率 +10 點。',
   svg:'<path d="M6 3c8 3 12 9 12 18M6 3v18M6 3c0 0 4 9 0 18M3 12h15M15 9l3 3-3 3"/>'},
  {id:'staff',n:'法杖',col:'#c4a6ff',range:250,cd:.95,mul:1.05,desc:'追蹤法球命中時爆炸，並留下燃燒 2 秒的火焰地面。技能傷害 +30%。',
   svg:'<path d="M5 21L15 11"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="M17.5 1.5v1.5M22.5 6.5H21"/>'},
  {id:'dart',n:'飛鏢',col:'#7ce0ff',range:230,cd:.34,mul:.62,desc:'連續快速投擲，每次兩枚，命中後彈到下一隻；每第四擊丟出大型迴旋鏢，飛出去再飛回來，來回都會貫穿。元素觸發機率 ×1.5。',
   svg:'<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/><circle cx="12" cy="12" r="2"/>'}];
const WNAMES=[
  ['見習木劍','鐵刃短劍','霧鋼長劍','月牙彎刀','星痕聖劍','天狐終焉劍'],
  ['竹竿長矛','巡夜鐵槍','雷紋戰槍','銀霜長戟','貫星神槍','九尾天槍'],
  ['柳枝短弓','獵人長弓','風羽連弓','月影長弓','流星神弓','銀河天弓'],
  ['樺木法杖','燈芯魔杖','霜晶法杖','雷鳴權杖','星海神杖','永夜天杖'],
  ['竹葉飛鏢','鐵翎飛鏢','旋風手裏劍','月輪飛刃','流星迴旋鏢','天狐星輪']];
const WEAPONS=[]; WTYPES.forEach((s,t)=>WNAMES[t].forEach((n,r)=>WEAPONS.push({id:s.id+'_'+r,t,r,n})));
const WBY={}; WEAPONS.forEach(w=>WBY[w.id]=w);
const WMAX=20;
const SKILLS=[
  {id:'whirl',n:'旋風斬',sh:'旋風',unlock:1,cd:8,d:l=>'砍擊周圍所有敵人，'+Math.round(300*skMul(l)*skillMulAll())+'% 攻擊力'},
  {id:'meteor',n:'狐火流星',sh:'流星',unlock:3,cd:12,d:l=>'在敵人最密集處落下 3 顆流星，各 '+Math.round(400*skMul(l)*skillMulAll())+'% 攻擊力'},
  {id:'heal',n:'星尾治癒',sh:'治癒',unlock:6,cd:18,d:l=>'回復 '+Math.round(healPct(l)*100)+'% 生命，並讓受到的傷害減半 3 秒'},
  {id:'dash',n:'瞬影突刺',sh:'突刺',unlock:11,cd:10,d:l=>'無敵衝刺並貫穿路上的敵人，'+Math.round(500*skMul(l)*skillMulAll())+'% 攻擊力'}];

// ================= 存檔 =================
const KEY='starTailNight.arpg.v1';
function fresh(){ return {v:1,gold:0,gems:0,souls:0,tickets:10,stones:0,stage:1,runMax:1,allMax:1,lastRunMax:1,prestiges:0,
  upg:{str:0,agi:0,vit:0,int:0,luk:0},sk:{whirl:0,meteor:0,heal:0,dash:0},
  runes:{power:0,guard:0,swift:0,greed:0,ruin:0},tree:{},
  relics:{},weapons:{sword_0:1},equip:'sword_0',codex:{},bcodex:{},
  auto:true,advance:true,sound:true,gfx:'auto',buyN:1,goldRate:0,lastSave:Date.now(),started:false,bal:2}; }
let S=fresh(), talRefund=0, upgRefund=0, balGold=null;
function load(){
  try{ const raw=localStorage.getItem(KEY); if(!raw)return false; const d=JSON.parse(raw); if(!d||d.v!==1)return false;
    const f=fresh(); S=Object.assign(f,d);
    if(d.upg&&('atk' in d.upg||'hp' in d.upg)){ let ref=0; for(const k in OLD_UPG){ const [b,g]=OLD_UPG[k]; for(let l=0;l<(d.upg[k]||0);l++)ref+=Math.floor(b*Math.pow(g,l)); } S.gold+=ref; if(ref>0)upgRefund=ref; d.upg={}; }
    ['upg','sk','runes'].forEach(k=>S[k]=Object.assign(fresh()[k],d[k]||{}));
    for(const k in S.upg)if(!UPGS.some(u=>u.id===k))delete S.upg[k];
    S.tree={}; if(d.tree)for(const k in d.tree)if(NODE[k]&&d.tree[k]>0)S.tree[k]=Math.floor(d.tree[k]);
    if(d.tal){ let ref=0; for(const k in OLD_TAL)for(let l=0;l<(d.tal[k]||0);l++)ref+=OLD_TAL[k](l); S.souls+=ref; if(ref>0)talRefund=ref; } delete S.tal;
    if(!(d.bal>=2)){ const was=S.gold; S.gold=Math.floor(S.gold*Math.pow(1.08/1.17,Math.max(0,(S.stage||1)-1))); upgRefund=0; S.goldRate=(S.goldRate||0)*Math.pow(1.08/1.17,Math.max(0,(S.stage||1)-1)); if(was>0)balGold=[was,S.gold]; } S.bal=2;
    S.relics=d.relics||{}; S.codex=d.codex||{}; S.bcodex=d.bcodex||{}; S.weapons=d.weapons||{sword_0:1};
    if(!WBY[S.equip]||!S.weapons[S.equip])S.equip=Object.keys(S.weapons).find(k=>WBY[k])||'sword_0';
    return true; }catch(e){ return false; }
}
function save(){ S.lastSave=Date.now(); try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){} }

// ================= 執行狀態 =================
const R={time:0,tick:0,state:'title',en:[],eb:[],pb:[],tg:[],fx:[],parts:[],floats:[],boss:null,bossMode:'none',bossTime:0,
  kills:0,quota:15,spawnT:1,scroll:0,shake:0,flash:0,goldWin:0,goldWinT:0,autoT:0,danger:0,skCd:[0,0,0,0],hurt:{}};
let P=null;
function resetHero(){ const m=hpStat(); P={x:W/2,y:H*.74,r:12,hp:m,max:m,face:-Math.PI/2,atkT:0,inv:R.time+1.5,shield:0,dashT:0,dx:0,dy:0,manual:0,swing:0,swingA:0,walk:0,trail:[],queue:[],combo:0,orbA:0}; }
function syncMaxHp(){ if(!P)return; const m=hpStat(); if(m!==P.max){ P.hp=P.hp/P.max*m; P.max=m; } }
function gainGold(v){ S.gold+=v; R.goldWin+=v; }

function exportCode(){ save(); try{ return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }catch(e){ return ''; } }
function importCode(code){ try{ const d=JSON.parse(decodeURIComponent(escape(atob(code)))); if(!d||d.v!==1||typeof d.gold!=='number'||!d.upg)return false; localStorage.setItem(KEY,JSON.stringify(d)); if(!load())return false; startRun(S.stage); return true; }catch(e){ return false; } }
