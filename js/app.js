document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action,id=Number(b.dataset.id);e.preventDefault();if(busy)return;
 if(a==='toggle-nav-group'){
  const group=b.dataset.group;if(!Object.hasOwn(state.menuGroups,group))return;
  const expanded=!state.menuGroups[group];state.menuGroups[group]=expanded;
  b.setAttribute('aria-expanded',String(expanded));
  const panel=document.getElementById(b.getAttribute('aria-controls'));if(panel)panel.hidden=!expanded;
 }
 else if(a==='switch-auth'){state.authMode=state.authMode==='login'?'signup':'login';state.toast='';render();}
 else if(a==='toggle-menu')setMenuOpen(!document.querySelector('.shell').classList.contains('menu-open'));
 else if(a==='close-menu')setMenuOpen(false);
 else if(a==='flip-card'){if(!b.classList.contains('swipe-card')||b.dataset.suppressClick!=='1')toggleFlip();}
 else if(a==='speak')speech(b.dataset.word);
 else if(a==='prev'){state.studyIndex=Math.max(0,state.studyIndex-1);state.studyFlipped=false;render();}
 else if(a==='choose'){state.quiz.questions[state.quiz.at].choice=Number(b.dataset.i);render();}
 else if(a==='cancel-quiz'||a==='restart-quiz'){state.quiz=null;state.quizResult=null;render();}
 else if(a==='review-filter'){state.reviewFilter=b.dataset.filter;render();}
 else if(a==='review-select'){if(dueReviews().some(r=>r.id===id)){state.reviewSelected=id;state.reviewFlipped=false;render();window.scrollTo(0,0);}}
 else if(a==='logout'){run(async()=>{try{await request('/auth/logout',{method:'POST'});}finally{clearSession();}});}
 else if(a==='nav')run(()=>enterPage(b.dataset.view));
 else if(a==='open-bundle')run(()=>showBundle(id));
 else if(a==='next')run(nextStudy);
 else if(a==='toggle-bookmark')run(async()=>{const had=state.bookmarks.has(id);await request(had?'/bookmarks/'+id:'/bookmarks',had?{method:'DELETE'}:{method:'POST',body:{vocabulary_id:id}});if(had)state.bookmarks.delete(id);else state.bookmarks.add(id);try{await refreshPersonal();}catch(e){state.toast='收藏已更新，但重新查詢失敗：'+e.message;}});
 else if(a==='jump-word')run(async()=>{const w=words.find(w=>w.id===id);const bid=w?.bundle??w?.bundles?.[0];if(bid==null)throw new Error('這個單字目前不屬於任何單字集。');const items=await loadWords(bid);const i=items.findIndex(x=>x.id===id);if(i<0)throw new Error('單字不在此單字集。');state.bundle=bid;state.studyIndex=i;setView('study');});
 else if(a==='start-quiz')run(async()=>{const q=await request('/quizzes/questions?bundle_id='+encodeURIComponent(state.bundle)+'&count=10&mode=mixed');const questions=array(q.questions,'測驗題目').map(x=>({id:Number(x.vocabulary_id),type:x.type,direction:x.type==='en2zh'?'en_to_zh':'zh_to_en',prompt:String(x.prompt),options:array(x.options,'選項'),choice:null}));if(!questions.length)throw new Error('目前沒有測驗題目。');state.quiz={questions,at:0};state.quizResult=null;});
 else if(a==='quiz-next'){const q=state.quiz?.questions[state.quiz.at];if(!q||q.choice===null)return;if(state.quiz.at<state.quiz.questions.length-1){state.quiz.at++;render();}else run(async()=>{const result=await request('/quizzes',{method:'POST',body:{bundle_id:state.bundle,answers:state.quiz.questions.map(q=>({vocabulary_id:q.id,type:q.type,answer:q.options[q.choice]??null}))}});const r=mapQuiz(result);state.quizHistory.push(r);state.quizResult={total:r.total,correct:r.correct,score:Number.isFinite(r.score)?r.score:Math.round(r.correct/r.total*100),results:result.results};state.quiz=null;try{await refreshPersonal();}catch(e){state.toast='測驗已提交，但歷史更新失敗：'+e.message;}});}
});
document.addEventListener('submit',e=>{if(!['auth-form','profile-form'].includes(e.target.id))return;e.preventDefault();if(busy)return;const d=new FormData(e.target);if(e.target.id==='auth-form'){const sign=state.authMode==='signup';const body={email:String(d.get('email')).trim(),password:String(d.get('password'))};if(sign)body.username=String(d.get('username')).trim();run(async()=>{clearSession();const response=await request(sign?'/auth/register':'/auth/login',{method:'POST',body,anonymous:true});if(!response?.token)throw new Error('登入回應缺少token');token=response.token;try{localStorage.setItem(TOKEN_KEY,token);}catch{};try{await hydrate();}catch(e){clearSession();throw e;}});}else run(async()=>{state.user=await request('/users/me',{method:'PATCH',body:{username:String(d.get('username')).trim(),english_level:String(d.get('english_level'))}});state.toast='個人資料已儲存。';});});
// 測驗回饋：僅顯示後端回傳的正確答案，不在前端自行評分。
const originalResult=result;
result=function(){const r=state.quizResult;const feedback=Array.isArray(r.results)?r.results.map((x,i)=>`<div class="listitem"><div class="listinfo"><strong>第 ${i+1} 題</strong><small>你的答案：${esc(x.answer??'未作答')}　正確答案：${esc(x.correct_answer??'未提供')}</small></div></div>`).join(''):'';return originalResult()+(feedback?`<div class="card"><h2>作答結果</h2>${feedback}</div>`:'');};
render();try{token=localStorage.getItem(TOKEN_KEY)||'';}catch{};if(token)run(async()=>{try{await hydrate();}catch(e){clearSession();throw e;}});


// 切換測驗主題只變更現有狀態；進行中先確認，避免答案意外遺失。
document.addEventListener('change',e=>{
 const select=e.target;if(select.id!=='quiz-bundle-select'||busy||state.view!=='quiz')return;
 const id=Number(select.value);if(!bundles.some(b=>b.id===id)||id===state.bundle)return;
 if(state.quiz&&!window.confirm('切換單字集會結束目前測驗，尚未提交的答案不會儲存。確定要切換嗎？')){select.value=String(state.bundle);return;}
 state.bundle=id;state.quiz=null;state.quizResult=null;state.toast='';render();
 const next=document.getElementById('quiz-bundle-select');if(next)next.focus();
});
