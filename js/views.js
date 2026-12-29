function notice(msg){ state.toast=msg; render(); setTimeout(()=>{ const el=document.querySelector('.toast'); if(el)el.remove(); state.toast=''; },2600); }
function navBtn(view,emoji,name){ return `<button class="navitem ${state.view===view?'active':''}" data-action="nav" data-view="${view}"><span class="em">${emoji}</span>${name}</button>`; }
const worldRoutes = [
 ['home','⌂','總覽'],['bundles','▦','單字集'],['study','▤','學習'],
 ['quiz','✦','測驗'],['review','⟳','複習'],['bookmarks','♥','收藏'],
 ['history','◷','紀錄'],['profile','⚙','設定']
];
// 使用既有導覽事件，工具列不另設資料狀態或 API。
function adventureBar(){return `<nav class="adventure-bar" aria-label="學習功能快捷列">${worldRoutes.map(([view,icon,label])=>`<button type="button" class="adventure-slot ${state.view===view?'is-current':''}" data-action="nav" data-view="${view}" ${state.view===view?'aria-current="page"':''}><span class="slot-icon" aria-hidden="true">${icon}</span><span>${label}</span></button>`).join('')}</nav>`;}
// 裝飾人物使用獨立、非互動的地形跑道，不攔截使用者操作。
const explorerStyles = {
 top:{hair:'#503c30',skin:'#e7b88d',sleeve:'#c58f67',shirt:'#466d58',trim:'#b7d39b',pants:'#708c93',pantsBack:'#536b77'},
 middle:{hair:'#292e35',skin:'#c9906a',sleeve:'#b67c58',shirt:'#376b91',trim:'#92c7dc',pants:'#5b637e',pantsBack:'#414961'},
 lower:{hair:'#6a4530',skin:'#f0bd94',sleeve:'#cd926f',shirt:'#a36b3f',trim:'#e1ba72',pants:'#527366',pantsBack:'#3f5d53'}
};
function terrainRunway(location='top'){
 const c=explorerStyles[location]||explorerStyles.top;
 return `<div class="terrain-runway terrain-runway--${location}" aria-hidden="true"><div class="terrain-step terrain-step-one"></div><div class="terrain-step terrain-step-two"></div><div class="terrain-step terrain-step-three"></div><div class="explorer-path"><svg class="explorer" viewBox="0 0 40 56" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><g class="explorer-leg explorer-leg-back"><path fill="${c.pantsBack}" d="M20 39h8v12h-8z"/><path fill="#32484a" d="M19 49h10v5H19z"/></g><g class="explorer-leg explorer-leg-front"><path fill="${c.pants}" d="M11 39h8v12h-8z"/><path fill="#32484a" d="M10 49h10v5H10z"/></g><path fill="${c.sleeve}" d="M5 23h6v15H5zM28 23h6v15h-6z"/><path fill="${c.shirt}" d="M10 20h19v21H10z"/><path fill="${c.trim}" d="M11 21h17v5H11z"/><path fill="#654f39" d="M14 31h12v4H14z"/><path fill="${c.skin}" d="M10 5h19v16H10z"/><path fill="${c.hair}" d="M10 3h19v5H10zM8 7h5v6H8z"/><path fill="#34453a" d="M23 11h3v3h-3z"/><path fill="${c.skin}" d="M27 15h4v3h-4z"/><path fill="#e5be63" d="M12 28h4v4h-4z"/></svg></div></div>`;
}
// 中段跑道插入主要內容之前，避免覆蓋表單、字卡及按鈕。
function withMiddleRunway(content){
 const targets={home:'<div class="stats">',bundles:'<div class="grid">',study:'<div class="studywrap">',quiz:'<div class="card quizbox"',review:'<div class="review-layout">',bookmarks:'<div class="card">',history:'<div class="card"',profile:'<div class="card"'};
 const marker=targets[state.view]||targets.home;
 const index=content.indexOf(marker);
 return index<0?terrainRunway('middle')+content:content.slice(0,index)+terrainRunway('middle')+content.slice(index);
}
function frame(content){ return `<div class="shell"><div class="menu-backdrop" data-action="close-menu" aria-hidden="true"></div><aside class="sidebar" id="site-menu" inert><div class="brand"><div><strong style="color:#171717;text-align:start;direction:ltr;font-size:14px;line-height:1.429;line-height:round(down, 1.429em, 1px);font-family:'YAHO2pzGHBE,0'"><canva-richtext style="display:contents"><span style="font-weight:800;font-kerning:normal">方塊英語冒險</span></canva-richtext></strong><small>BLOCK VOCABULARY</small></div><button type="button" class="menu-close" data-action="close-menu" aria-label="關閉選單"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><nav class="navlist" aria-label="主選單"><div class="nav-group"><button type="button" class="nav-group-toggle" data-action="toggle-nav-group" data-group="learning" aria-expanded="${state.menuGroups.learning}" aria-controls="nav-learning"><span>學習中心</span><span class="nav-chevron" aria-hidden="true">▾</span></button><div class="nav-children" id="nav-learning" ${state.menuGroups.learning?'':'hidden'}>${navBtn('home','⌂','學習總覽')}${navBtn('bundles','▦','主題單字集')}${navBtn('study','▤','單字學習')}${navBtn('quiz','✓','單字測驗')}${navBtn('review','⟳','間隔複習')}</div></div><div class="nav-group"><button type="button" class="nav-group-toggle" data-action="toggle-nav-group" data-group="personal" aria-expanded="${state.menuGroups.personal}" aria-controls="nav-personal"><span>個人紀錄</span><span class="nav-chevron" aria-hidden="true">▾</span></button><div class="nav-children" id="nav-personal" ${state.menuGroups.personal?'':'hidden'}>${navBtn('bookmarks','♡','我的收藏')}${navBtn('history','◷','測驗歷史')}${navBtn('profile','⚙','個人設定')}</div></div></nav><div class="sidebar-bottom"><b>正式連線</b><div>資料由後端API提供。</div></div></aside><main class="main" data-page="${esc(state.view)}"><header class="top"><div class="menu-heading"><button type="button" class="menu-toggle" data-action="toggle-menu" aria-label="開啟選單" aria-controls="site-menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><div class="breadcrumb">學習中心</div></div><div class="topright"><span class="topuser">${esc(state.user.username.slice(0,1))}</span><span class="name small">${esc(state.user.username)}</span><button class="btn ghost tiny" data-action="logout">登出</button></div></header>${terrainRunway("top")}${adventureBar()}${withMiddleRunway(content)}${terrainRunway("lower")}<footer class="world-footer" aria-label="頁尾"><span>✦ WORD ADVENTURE</span><span>每一步，都是學習的新發現</span></footer></main></div>`; }
function auth(){ const sign=state.authMode==='signup'; return `<div class="authwrap"><div class="auth-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="auth-scene" aria-hidden="true"><div class="scene-label">✦ &nbsp; A WORLD OF WORDS &nbsp; ✦</div><div class="scene-title">每個單字，<br>都是一場冒險。</div><p>探索主題、收集新知，<br>在自己的節奏中持續前進。</p><div class="scene-marker"><span>◆</span> YOUR ADVENTURE STARTS HERE</div></div><div class="authcard"><div class="auth-badge" aria-hidden="true">✦</div><div class="eyebrow" style="margin-top:17px">BLOCK VOCABULARY · 英語冒險</div><h1>${sign?'建立學習帳號':'用戶登入'}</h1><p class="small">透過圖片、單字與複習，建立自己的英文學習紀錄。</p><form id="auth-form">${sign?`<div class="formrow"><label for="auth-name">使用者名稱</label><input class="field" id="auth-name" name="username" maxlength="50" required placeholder="輸入使用者名稱" /></div>`:''}<div class="formrow"><label for="auth-email">電子郵件</label><input class="field" id="auth-email" name="email" type="email" required placeholder="your@email.com" /></div><div class="formrow"><label for="auth-password">密碼</label><input class="field" id="auth-password" name="password" type="password" required minlength="6" maxlength="100" placeholder="輸入密碼" /></div><button class="btn full" type="submit">${sign?'註冊':'登入'}</button></form><div class="foot">${sign?'已有帳號？':'還沒有帳號？'} <button class="authswitch" data-action="switch-auth">${sign?'返回登入':'註冊帳號'}</button></div></div></div>`; }
function home(){ const due=state.dashboard?.summary?.due_count??dueReviews().length; const last=state.quizHistory.at(-1); const cards=bundles.map(b=>bundleCard(b)).join(''); return `<div class="hero"><div><div class="hero-kicker">✦ &nbsp; YOUR WORD ADVENTURE</div><h1>${esc(state.user.username)}，<br>準備好出發了嗎？</h1><p>選擇一個主題，探索新的單字世界。<br>翻開字卡、完成測驗，一步一步累積實力。</p><button class="btn" style="margin-top:18px" data-action="nav" data-view="bundles">探索單字世界　→</button><div class="hero-footnote">✧ &nbsp; 探索地圖　／　學習新字　／　完成挑戰</div></div><div class="world-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="hero-illustration" aria-hidden="true"><span class="pixel-sun"></span><span class="pixel-cloud cloud-one"></span><span class="pixel-cloud cloud-two"></span><span class="pixel-hill hill-back"></span><span class="pixel-hill hill-front"></span><span class="pixel-tree tree-one"></span><span class="pixel-tree tree-two"></span><span class="pixel-ground"></span></div></div><div class="stats"><div class="stat"><span class="ico">📘</span><span class="n">${bundles.length}</span><span class="title">可學習單字集</span></div><div class="stat"><span class="ico">📖</span><span class="n">${state.dashboard?.summary?.total_last_position??Object.values(state.progress).reduce((a,b)=>a+b,0)}</span><span class="title">目前學習位置合計</span></div><div class="stat"><span class="ico">⏳</span><span class="n">${due}</span><span class="title">待複習字卡</span></div><div class="stat"><span class="ico">🤍</span><span class="n">${state.dashboard?.summary?.bookmark_count??state.bookmarks.size}</span><span class="title">收藏單字</span></div></div><div class="sectiontop"><h2>推薦學習主題</h2><button class="btn ghost tiny" data-action="nav" data-view="bundles">查看全部</button></div><div class="grid">${cards}</div><div class="sectiontop"><h2>最近一次測驗</h2></div><div class="card"><div style="display:flex;align-items:center;justify-content:space-between;gap:15px"><div><div class="small">${last?esc(last.title||bundles.find(b=>b.id===last.bundle)?.title||'未知'):'尚無測驗紀錄'}</div><h3 style="font-size:24px;margin:6px 0">${last?Math.round(100*last.correct/last.total)+' 分':'開始第一份測驗'}</h3><div class="small">${last?`${last.correct} / ${last.total} 題　·　${esc(last.time)}`:'完成學習後可立即測驗'}</div></div><button class="btn light" data-action="nav" data-view="history">查看歷史</button></div></div></div>`; }
function bundleCard(b){const pct=b.count&&b.started?Math.min(100,Math.round((b.position+1)/b.count*100)):0;return `<div class="card bundle-card"><div class="bundle-world" aria-hidden="true"><span class="bundle-world-label">WORD WORLD</span><span class="bundle-world-icon">✦</span></div><h3>${esc(b.title)}</h3><p>${esc(b.desc)}</p><div class="bundle-meta"><span>${b.count} 個單字</span><span>進度 ${pct}%</span></div><div class="bar"><span style="width:${pct}%"></span></div><div class="cardfoot"><button class="btn full" data-action="open-bundle" data-id="${b.id}" ${b.count?'':'disabled'}>${b.count?(b.started?'繼續學習':'開始學習')+' →':'尚未加入單字'}</button></div></div>`;}
function bundlesPage(){ return `<div class="pagehead"><div class="eyebrow">WORD COLLECTIONS</div><h1>主題單字集</h1><p>包含系統提供的單字集。</p></div><div class="grid">${bundles.map(bundleCard).join('')}</div></div>`; }
function bundlePicker(){ return `<div class="tagline">目前主題：<b>${esc(currentBundle().title)}</b>　<button class="btn tiny ghost" data-action="nav" data-view="bundles">更換單字集</button></div>`; }
// 測驗頁選擇主題不導向其他頁，也不額外呼叫 API。
function quizBundlePicker(){
 const options=bundles.map(b=>`<option value="${b.id}" ${b.id===state.bundle?'selected':''}>${esc(b.title)}（${b.count} 個單字）</option>`).join('');
 return `<div class="quiz-bundle-picker"><label for="quiz-bundle-select">選擇測驗單字集</label><select class="field" id="quiz-bundle-select" ${bundles.length?'':'disabled'}>${options||'<option value="">目前沒有單字集</option>'}</select>${state.quiz?'<p class="quiz-picker-note">切換單字集將結束目前測驗，未提交的答案不會儲存。</p>':''}</div>`;
}
function flipCard(w,mode){
  const flipped=mode==='study'?state.studyFlipped:state.reviewFlipped;
  return `<div class="swipe-area"><div class="study-flip-wrap swipe-card" data-action="flip-card" data-mode="${mode}" data-id="${w.id}" role="button" tabindex="0" aria-label="翻轉字卡：${esc(w.word)}" aria-pressed="${flipped}">
    <div class="study-flip-card ${flipped?'flipped':''}">
      <div class="study-face front" aria-hidden="${flipped}"><div class="study-front-word">${esc(w.word)}</div><div class="tap-hint">點擊翻面</div></div>
      <div class="study-face back" aria-hidden="${!flipped}"><div class="study-back-top"><div class="word-art" style="background:${w.bg}">${wordVisual(w)}</div></div><div class="study-back-word">${esc(w.word)}</div><div class="study-back-meaning">${esc(w.meaning)}</div><div class="study-back-part">${esc(w.pos)}</div><div class="tap-hint">點擊翻回正面</div></div>
    </div><div class="swipe-indicator" aria-hidden="true"></div></div></div>
    <div class="swipe-hint"><span>← 左滑・不熟悉</span><span>熟悉・右滑 →</span></div>`;
}
function cardActions(w,mode,bookmarked){
  const flipped=mode==='study'?state.studyFlipped:state.reviewFlipped;
  return `
    <div class="study-flip-actions"><button class="btn light" data-action="flip-card">${flipped?'翻回正面':'翻到背面'}</button><button class="btn light" data-action="speak" data-word="${esc(w.word)}">🔊 播放發音</button>${mode==='study'?`<button class="btn ${bookmarked?'warn':'line'}" data-action="toggle-bookmark" data-id="${w.id}">${bookmarked?'♥ 已收藏':'♡ 加入收藏'}</button>`:''}</div>`;
}
function toggleFlip(){
  const card=document.querySelector('.swipe-card');if(!card||card.dataset.busy==='1')return;
  const key=card.dataset.mode==='study'?'studyFlipped':'reviewFlipped';
  state[key]=!state[key];const flipped=state[key];
  card.querySelector('.study-flip-card').classList.toggle('flipped',flipped);
  card.setAttribute('aria-pressed',String(flipped));
  card.querySelector('.front').setAttribute('aria-hidden',String(flipped));
  card.querySelector('.back').setAttribute('aria-hidden',String(!flipped));
  const button=document.querySelector('.study-flip-actions [data-action="flip-card"]');if(button)button.textContent=flipped?'翻回正面':'翻到背面';
}
function commitCardRating(card,remembered){
 if(busy||!card.isConnected||card.dataset.busy==='1'||state.view!==card.dataset.mode)return;
 card.dataset.busy='1';card.dataset.suppressClick='1';card.classList.remove('dragging');card.classList.add(remembered?'swipe-out-right':'swipe-out-left');
 const id=Number(card.dataset.id),mode=card.dataset.mode;
 run(async()=>{
  await new Promise(r=>setTimeout(r,180));
  if(!card.isConnected||state.view!==mode)return;
  // 學習與複習的左右滑均提交熟悉度，由後端更新複習紀錄。
  await request('/reviews/'+id,{method:'POST',body:{remembered}});
  try{await refreshPersonal();if(mode==='study')await nextStudy();else{state.reviewSelected=null;state.reviewFlipped=false;}}
  catch(e){throw new Error('熟悉度已提交，但更新畫面或學習位置失敗：'+e.message);}
 });
}
// Pointer Events 同時支援滑鼠拖曳與觸控滑動；垂直滑動保留頁面捲動。
let swipeDrag=null;
document.addEventListener('pointerdown',e=>{
  const card=e.target.closest('.swipe-card');if(!card||!e.isPrimary||e.button!==0||card.dataset.busy==='1')return;
  card.dataset.suppressClick='0';swipeDrag={card,id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,horizontal:false,vertical:false};
  card.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
  const d=swipeDrag;if(!d||d.id!==e.pointerId)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.horizontal&&!d.vertical&&Math.max(Math.abs(dx),Math.abs(dy))>10){if(Math.abs(dx)>Math.abs(dy)*1.2)d.horizontal=true;else d.vertical=true;}
  if(!d.horizontal)return;
  d.dx=dx;d.card.classList.add('dragging');d.card.dataset.suppressClick='1';
  d.card.style.setProperty('--swipe-x',`${dx}px`);d.card.style.setProperty('--swipe-angle',`${Math.max(-14,Math.min(14,dx/14))}deg`);
  const indicator=d.card.querySelector('.swipe-indicator');indicator.textContent=dx<0?'不熟悉':'熟悉';indicator.style.opacity=String(Math.min(1,Math.abs(dx)/75));indicator.classList.toggle('right',dx>0);
});
function endSwipe(e,cancelled=false){
  const d=swipeDrag;if(!d||d.id!==e.pointerId)return;swipeDrag=null;
  const card=d.card;if(!card.isConnected)return;
  if(d.horizontal||d.vertical||cancelled)card.dataset.suppressClick='1';
  const threshold=Math.min(100,Math.max(65,card.clientWidth*.22));
  if(!cancelled&&d.horizontal&&Math.abs(d.dx)>=threshold){commitCardRating(card,d.dx>0);return;}
  card.classList.remove('dragging');card.style.removeProperty('--swipe-x');card.style.removeProperty('--swipe-angle');card.querySelector('.swipe-indicator').style.opacity='0';
}
document.addEventListener('pointerup',e=>endSwipe(e));
document.addEventListener('pointercancel',e=>endSwipe(e,true));
document.addEventListener('lostpointercapture',e=>endSwipe(e,true));
document.addEventListener('keydown',e=>{
  const card=e.target.closest('.swipe-card');if(!card||e.repeat)return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleFlip();}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();commitCardRating(card,e.key==='ArrowRight');}
});
function study(){ const items=byBundle(state.bundle); state.studyIndex=Math.max(0,Math.min(items.length-1,state.studyIndex)); const w=items[state.studyIndex]; const b=currentBundle(); if(!w)return `<div class="pagehead"><h1>單字學習</h1></div><div class="empty">目前單字集沒有單字。<div style="margin-top:12px"><button class="btn" data-action="nav" data-view="bundles">選擇單字集</button></div></div>`; const bookmarked=state.bookmarks.has(w.id); return `<div class="pagehead"><div class="eyebrow">LEARN WITH IMAGES</div><h1>單字學習</h1><p>採用翻牌字卡，先看英文，再翻到背面查看中文、詞性與圖片。</p></div><div class="studywrap">${bundlePicker()}<div class="card studycard"><div class="counter">${esc(b.title)}　·　第 ${state.studyIndex+1} / ${items.length} 個單字</div><div class="bar"><span style="width:${((state.studyIndex+1)/items.length)*100}%"></span></div>${flipCard(w,'study')}${cardActions(w,'study',bookmarked)}<div class="study-nav"><button class="btn ghost" data-action="prev" ${state.studyIndex===0?'disabled':''}>← 上一個</button><span class="small">${state.studyIndex+1} / ${items.length}</span><button class="btn" data-action="next">${state.studyIndex===items.length-1?'完成本集':'下一個 →'}</button></div></div></div>`; }
function quiz(){ const b=currentBundle(); if(!state.quiz){ return `<div class="pagehead"><div class="eyebrow">VOCABULARY QUIZ</div><h1>單字測驗</h1><p>先選主題，再進行英文翻中文與中文翻英文的選擇題。</p></div><div class="card quizbox">${quizBundlePicker()}<div style="text-align:center;padding:27px 0"><h2 style="margin:12px">${esc(b.title)} 小測驗</h2><button class="btn" data-action="start-quiz" ${b.id==null?'disabled':''} style="margin-top:10px">開始測驗 →</button></div></div></div>`; }
 const q=state.quiz.questions[state.quiz.at]; const total=state.quiz.questions.length; return `<div class="pagehead"><div class="eyebrow">VOCABULARY QUIZ</div><h1>單字測驗</h1><p>目前主題：${esc(b.title)}；請選擇最正確的答案。</p></div><div class="card quizbox">${quizBundlePicker()}<div class="small" style="display:flex;justify-content:space-between;margin-bottom:13px"><span>題目 ${state.quiz.at+1} / ${total}</span><span>${q.direction==='en_to_zh'?'英文翻中文':'中文翻英文'}</span></div><div class="bar"><span style="width:${(state.quiz.at+1)/total*100}%"></span></div><div style="padding:25px 0 18px;text-align:center"><div class="small">${q.direction==='en_to_zh'?'這個英文單字是什麼意思？':'這個中文的英文是什麼？'}</div><div style="font-size:33px;font-weight:800;margin-top:8px">${esc(q.prompt)}</div></div>${q.options.map((o,i)=>`<button class="option ${q.choice===i?'chosen':''}" data-action="choose" data-i="${i}"><span class="letter">${'ABCD'[i]}</span>${esc(o)}</button>`).join('')}<div style="display:flex;justify-content:space-between;margin-top:19px"><button class="btn ghost" data-action="cancel-quiz">取消測驗</button><button class="btn" data-action="quiz-next" ${q.choice===null?'disabled':''}>${state.quiz.at===total-1?'提交測驗':'下一題 →'}</button></div></div></div>`; }
function result(){ const r=state.quizResult; return `<div class="pagehead"><div class="eyebrow">QUIZ RESULT</div><h1>測驗結果</h1><p>完成單字測驗後，這裡會顯示答對題數與分數。</p></div><div class="card quizbox" style="text-align:center;padding:44px 24px">${quizBundlePicker()}<div style="font-size:57px">${r.score>=80?'✓':'·'}</div><h2 style="margin-top:12px">測驗完成</h2><div style="font-size:57px;font-weight:850;color:var(--mint)">${r.score} <span style="font-size:18px">分</span></div><p class="small">答對 ${r.correct} 題 / 共 ${r.total} 題</p><div class="controls" style="margin-top:24px"><button class="btn" data-action="restart-quiz">再測一次</button><button class="btn line" data-action="nav" data-view="history">查看歷史紀錄</button></div></div></div>`; }
function review(){
  const now=Date.now(), all=reviewEntries(), due=all.filter(r=>r.due), upcoming=all.filter(r=>!r.due&&r.next!=null);
  const entry=due.find(r=>r.id===state.reviewSelected)||due[0];
  const w=entry?words.find(x=>x.id===entry.id):null;
  const total=state.reviewSummary?.total_review_count??all.reduce((sum,r)=>sum+r.count,0);
  const shown=state.reviewFilter==='all'?all:state.reviewFilter==='upcoming'?upcoming:due;
  const filters=[['due','待複習',due.length],['upcoming','未到期',upcoming.length],['all','全部紀錄',all.length]];
  return `<div class="pagehead"><div class="eyebrow">SPACED REPETITION</div><h1>間隔複習</h1><p>按照下一次複習時間，呈現需要重新記住的單字。</p></div>
  <div class="review-layout"><div class="card">${w?`<div class="review-card-head"><span>待複習 ${due.length} 個單字</span><span>Level ${entry.level} · ${reviewLabels[entry.level]}</span></div>
    ${flipCard(w,'review')}${cardActions(w,'review',state.bookmarks.has(w.id))}
    <div class="review-word-meta"><div><small>累計複習</small><strong>${entry.count} 次</strong></div><div><small>上次複習</small><strong>${reviewDate(entry.last)}</strong></div><div><small>原定複習時間</small><strong>${reviewDate(entry.next)}</strong></div></div>
    `:`<div class="empty"><div class="empty-symbol">—</div><h3>目前沒有待複習單字</h3><p>${upcoming.length?'下一次複習：'+reviewDate(upcoming[0].next):'可以先學習並左右滑動字卡，累積複習紀錄。'}</p><button class="btn" data-action="nav" data-view="bundles">去學習</button></div>`}</div>
  <div class="card"><h2>複習排程概況</h2><div class="review-metrics"><div class="review-metric"><small>待複習單字</small><strong>${due.length} <span style="font-size:12px">個</span></strong></div><div class="review-metric"><small>已排程單字</small><strong>${all.length} <span style="font-size:12px">個</span></strong></div><div class="review-metric"><small>累計複習次數</small><strong>${total} <span style="font-size:12px">次</span></strong></div><div class="review-metric"><small>最近未到期排程</small><strong class="review-next">${upcoming.length?reviewDate(upcoming[0].next):'尚無排程'}</strong></div></div>
  <h3>熟悉程度分布</h3>${reviewLabels.map((label,i)=>{const n=state.reviewSummary?.levels?.find(x=>x.level===i)?.count??all.filter(r=>r.level===i).length;return `<div class="review-level"><span>Lv.${i} ${label}</span><div class="bar"><span style="width:${all.length?n/all.length*100:0}%"></span></div><span style="text-align:right">${n}</span></div>`;}).join('')}
  <p class="review-note">記得則升一級（最高 Lv.5），不熟悉則回到 Lv.1。各階段間隔依序為 1、3、7、14、30 天。</p></div></div>
  <div class="review-list"><div class="review-list-head"><h2>單字複習清單</h2><div class="review-filters">${filters.map(([key,label,n])=>`<button class="btn ghost tiny ${state.reviewFilter===key?'selected':''}" data-action="review-filter" data-filter="${key}" aria-pressed="${state.reviewFilter===key}">${label} (${n})</button>`).join('')}</div></div>
  ${shown.length?`<div class="review-table-wrap"><table class="review-table"><thead><tr><th>單字</th><th>複習階段</th><th>累計次數</th><th>最近一次複習</th><th>下次複習</th><th>操作</th></tr></thead><tbody>${shown.map(r=>{const word=words.find(x=>x.id===r.id);return `<tr class="${entry?.id===r.id?'current':''}"><td><strong>${esc(word.word)}</strong></td><td>Lv.${r.level} ${reviewLabels[r.level]}</td><td>${r.count} 次</td><td>${reviewDate(r.last)}</td><td class="${r.due?'due-text':''}">${reviewDate(r.next)}</td><td>${r.due?`<button class="btn ghost tiny" data-action="review-select" data-id="${r.id}">${entry?.id===r.id?'目前字卡':'開始複習'}</button>`:'<span class="small">未到期</span>'}</td></tr>`;}).join('')}</tbody></table></div>`:`<div class="empty">${state.reviewFilter==='due'?'目前沒有待複習單字':state.reviewFilter==='upcoming'?'目前沒有未到期排程':'尚無複習紀錄'}</div>`}
  <p class="review-note">目前帳號：${esc(state.user.email)}。複習紀錄由後端儲存。</p></div>
  </div>`;
}
function bookmarksPage(){ const items=[...state.bookmarks].map(id=>words.find(w=>w.id===id)).filter(Boolean); return `<div class="pagehead"><div class="eyebrow">SAVED WORDS</div><h1>我的收藏</h1><p>整理希望反覆學習的單字，可以隨時取消收藏。</p></div><div class="card">${items.length?items.map(w=>`<div class="listitem"><div class="thumb" style="background:${w.bg}">${wordVisual(w)}</div><div class="listinfo"><strong>${esc(w.word)}</strong><small>${esc(w.meaning)} · ${esc(w.pos)}</small></div><button class="btn light tiny" data-action="jump-word" data-id="${w.id}">學習</button><button class="btn ghost tiny" data-action="toggle-bookmark" data-id="${w.id}">取消收藏</button></div>`).join(''):`<div class="empty">尚未收藏任何單字。可以先去單字學習頁面加入收藏。</div>`}</div></div>`; }
function historyPage(){ return `<div class="pagehead"><div class="eyebrow">LEARNING RECORDS</div><h1>測驗歷史</h1><p>比較不同時間的測驗分數與單字集，了解學習成果。</p></div><div class="card" style="overflow-x:auto">${state.quizHistory.length?`<table><thead><tr><th>完成時間</th><th>單字集</th><th>答對 / 題數</th><th>成績</th></tr></thead><tbody>${[...state.quizHistory].reverse().map(q=>`<tr><td>${esc(q.time)}</td><td>${esc(q.title||bundles.find(b=>b.id===q.bundle)?.title||'未知')}</td><td>${q.correct} / ${q.total}</td><td><span class="badge">${Math.round(q.correct/q.total*100)} 分</span></td></tr>`).join('')}</tbody></table>`:`<div class="empty">尚無測驗紀錄。</div>`}</div></div>`; }
function profile(){ return `<div class="pagehead"><div class="eyebrow">ACCOUNT SETTINGS</div><h1>個人設定</h1><p>管理使用者名稱與英文學習程度。</p></div><div class="card" style="max-width:620px"><div class="tagline"><span class="badge">${state.user.is_vip?'VIP 會員':'一般會員'}</span>會員狀態由後端管理</div><form id="profile-form"><div class="formrow"><label for="profile-name">使用者名稱</label><input class="field" id="profile-name" name="username" value="${esc(state.user.username)}" required /></div><div class="formrow"><label for="profile-email">電子郵件</label><input class="field" id="profile-email" name="email" type="email" value="${esc(state.user.email)}" disabled /></div><div class="formrow"><label for="profile-level">英文程度</label><select class="field" id="profile-level" name="english_level">${['','A1','A2','B1','B2','C1','C2',...((state.user.english_level&&!['A1','A2','B1','B2','C1','C2'].includes(state.user.english_level))?[state.user.english_level]:[])].map(v=>`<option value="${esc(v)}" ${(state.user.english_level||'')===v?'selected':''}>${esc(v||'未設定')}</option>`).join('')}</select></div><button class="btn" type="submit">儲存資料</button></form></div></div>`; }
function render(){ let view=''; if(!state.loggedIn) view=auth(); else { switch(state.view){case 'bundles':view=bundlesPage();break;case 'study':view=study();break;case 'quiz':view=state.quizResult?result():quiz();break;case 'review':view=review();break;case 'bookmarks':view=bookmarksPage();break;case 'history':view=historyPage();break;case 'profile':view=profile();break;default:view=home();}view=frame(view); } document.querySelector('#app').innerHTML=view+(state.toast?`<div class="toast">${esc(state.toast)}</div>`:''); }
function setView(v){if(v==='study')state.studyFlipped=false;if(v==='review')state.reviewFlipped=false;state.view=v;state.toast='';if(v!=='quiz'){state.quiz=null;state.quizResult=null;}if(!busy)render();window.scrollTo(0,0);}
async function showBundle(id){const items=await loadWords(id);if(!items.length){notice('這個單字集目前沒有單字。');return;}state.bundle=Number(id);state.studyIndex=Math.min(Math.max(0,currentBundle().position),items.length-1);state.studyFlipped=false;setView('study');}
function speech(w){ if('speechSynthesis' in window){window.speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(w);utter.lang='en-US';utter.rate=.85;window.speechSynthesis.speak(utter);} else notice('此瀏覽器不支援系統發音。'); }
async function nextStudy(){const items=byBundle(state.bundle),n=items.length;if(!n)return;const next=Math.min(n-1,state.studyIndex+1);const p=await request('/progress/'+state.bundle,{method:'PUT',body:{last_position:next}});const b=currentBundle();b.position=Number(p?.last_position??next);b.started=true;state.progress[b.id]=b.position;state.studyFlipped=false;if(state.studyIndex<n-1){state.studyIndex=next;}else{setView('bundles');state.toast='已完成本集單字，學習位置已儲存。';}try{state.dashboard=await request('/dashboard');}catch(e){state.dashboard=null;state.toast='學習位置已儲存，但總覽更新失敗：'+e.message;}}
function setMenuOpen(open){
  const shell=document.querySelector('.shell');if(!shell)return;
  const menu=shell.querySelector('#site-menu'),toggle=shell.querySelector('.menu-toggle');
  shell.classList.toggle('menu-open',open);
  menu.inert=!open;toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'關閉選單':'開啟選單');
  if(open)menu.querySelector('.menu-close').focus();else toggle.focus();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.shell.menu-open')){e.preventDefault();setMenuOpen(false);}});
