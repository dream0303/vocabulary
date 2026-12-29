
'use strict';
/* 共用資料與狀態；內容來自既有後端。 */
const bundles = [], words = [];
const state = {
 loggedIn:false,authMode:'login',menuGroups:{learning:true,personal:true},user:{username:'',email:'',english_level:null,is_vip:false},view:'home',bundle:null,studyIndex:0,progress:{},bookmarks:new Set(),reviews:[],reviewFilter:'due',reviewSelected:null,quizHistory:[],quiz:null,quizResult:null,toast:'',studyFlipped:false,reviewFlipped:false,dashboard:null,reviewSummary:null
};
const reviewLabels=['尚未複習','不熟悉','初步記憶','逐漸熟悉','熟悉','已熟記'];
function reviewEntries(){return state.reviews.filter(r=>words.some(w=>w.id===r.id));}
function dueReviews(){return reviewEntries().filter(r=>r.due);}
function reviewDate(time){return time==null?'尚未複習':new Date(time).toLocaleString('zh-TW',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});}
function byBundle(id){return (bundleOrder.get(Number(id))||[]).map(wid=>words.find(w=>w.id===wid)).filter(Boolean);}
function wordVisual(w){const src=w.image_url;return src&&/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(src)?`<img src="${esc(src)}" alt="${esc(w.word)}" style="height:100%;width:100%;object-fit:contain;border-radius:12px" />`:'📝';}
function currentBundle(){return bundles.find(b=>b.id===state.bundle)||bundles[0]||{id:null,title:'尚無單字集',count:0};}
function esc(x){ return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
