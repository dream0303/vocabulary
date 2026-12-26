// 正式 API 設定：僅此處需要修改伺服器網址。

const TOKEN_KEY='englishlearning.api.token';
let token='',busy=false;
const loadedBundles=new Set(), bundleOrder=new Map();
function clearSession(){token='';try{localStorage.removeItem(TOKEN_KEY);}catch{};state.loggedIn=false;state.view='home';state.user={username:'',email:'',english_level:null,is_vip:false};state.bundle=null;state.studyIndex=0;state.studyFlipped=false;state.reviewFlipped=false;state.reviewSelected=null;state.quiz=null;state.quizResult=null;state.dashboard=null;state.reviewSummary=null;state.progress={};state.bookmarks.clear();state.reviews=[];state.quizHistory=[];bundles.length=0;words.length=0;loadedBundles.clear();bundleOrder.clear();}
async function request(path,{method='GET',body,anonymous=false}={}){
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),30000);
 try{
  const headers={'Accept':'application/json'};
  if(body!==undefined)headers['Content-Type']='application/json';
  if(!anonymous&&token)headers.Authorization='Bearer '+token;
  let res;
  try{res=await fetch(API_BASE+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal,cache:'no-store'});}catch(e){throw new Error(e.name==='AbortError'?'API連線逾時。':'無法連線API，請確認後端、Tailscale及CORS設定。');}
  if(res.status===204)return null;
  const text=await res.text();let data;try{data=text?JSON.parse(text):null;}catch{if(res.ok)throw new Error('API回傳不是JSON。');}
  if(!res.ok){if(res.status===401&&!anonymous){clearSession();throw new Error('登入已失效，請重新登入。');}const details=data?.errors?Object.values(data.errors).flat().join('、'):'';throw new Error(String(data?.message||details||(res.status===401?'Email或密碼錯誤':'API錯誤 HTTP '+res.status)));}
  return data;
 }finally{clearTimeout(timer);}
}
function run(task){if(busy)return;busy=true;state.toast='';document.body.classList.add('api-busy');Promise.resolve().then(task).catch(e=>{state.toast=e.message||'操作失敗';console.error('API操作失敗:',e);}).finally(()=>{busy=false;document.body.classList.remove('api-busy');render();});}
function array(x,name){if(!Array.isArray(x))throw new Error(name+'資料格式不符');return x;}
function upsertWord(x,bundleId=null){const id=Number(x.vocabulary_id);if(!Number.isFinite(id))throw new Error('單字編號格式錯誤');let w=words.find(y=>y.id===id);if(!w){w={id,bundle:null,bundles:[],word:'',meaning:'',pos:'',bg:'#f5f5f5',image_url:null};words.push(w);}if(x.word!=null)w.word=String(x.word);if(x.meaning_zh!=null)w.meaning=String(x.meaning_zh);if(x.part_of_speech!=null)w.pos=String(x.part_of_speech);if('image' in x)w.image_url=x.image;if(x.bundle_id!=null&&w.bundle==null)w.bundle=Number(x.bundle_id);if(bundleId!=null){const b=Number(bundleId);if(!w.bundles.includes(b))w.bundles.push(b);if(w.bundle==null)w.bundle=b;}return w;}
function dateValue(x){if(!x)return null;const ms=Date.parse(x);return Number.isFinite(ms)?ms:null;}
function mapQuiz(x){return {id:Number(x.quiz_id),bundle:Number(x.bundle_id),title:x.title,total:Number(x.total_questions),correct:Number(x.correct_answers),score:Number(x.score),time:reviewDate(dateValue(x.completed_at))};}
async function refreshBundles(){const data=array(await request('/bundles'),'單字集');bundles.splice(0,bundles.length,...data.map(x=>({id:Number(x.bundle_id),title:String(x.title??''),desc:String(x.description??''),count:Number(x.word_count??0),position:Number(x.last_position??0),started:x.last_studied_at!=null})));state.progress=Object.fromEntries(bundles.map(b=>[b.id,b.position]));if(!bundles.some(b=>b.id===state.bundle))state.bundle=bundles[0]?.id??null;}
async function loadWords(id){id=Number(id);if(!loadedBundles.has(id)){const data=array(await request('/bundles/'+id+'/vocabulary'),'字卡');bundleOrder.set(id,data.map(x=>upsertWord(x,id).id));loadedBundles.add(id);}return byBundle(id);}
async function refreshPersonal(){const [dashboard,reviews,bookmarks,history]=await Promise.all([request('/dashboard'),request('/reviews?status=all'),request('/bookmarks'),request('/quizzes')]);state.dashboard=dashboard;state.reviewSummary=reviews.summary;state.reviews=array(reviews.items,'複習清單').map(x=>{const w=upsertWord(x);return {id:w.id,level:Number(x.level),count:Number(x.review_count),last:dateValue(x.last_reviewed_at),next:dateValue(x.next_review_at),due:x.is_due===true};});state.bookmarks=new Set(array(bookmarks,'收藏').map(x=>upsertWord(x).id));state.quizHistory=array(history,'測驗歷史').map(mapQuiz).reverse();}
async function hydrate(){const user=await request('/users/me');state.user=user;await Promise.all([refreshBundles(),refreshPersonal()]);state.loggedIn=true;setView('home');}
async function enterPage(v){if(v==='study'&&state.bundle!=null){const items=await loadWords(state.bundle);state.studyIndex=Math.min(Math.max(0,currentBundle().position),Math.max(0,items.length-1));}if(['home','review','bookmarks','history'].includes(v))await refreshPersonal();if(v==='bundles')await refreshBundles();if(v==='profile')state.user=await request('/users/me');setView(v);}
