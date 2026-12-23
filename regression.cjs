const fs=require('fs'),assert=require('assert/strict')
// Deterministic generated history for the compatibility checks. No external files or network.
const fixture={schema:2,seqCounter:22,active:22,extra:[],weeks:Array.from({length:22},(_,i)=>({
 n:i+1,type:'custom',title:'Test '+i,done:true,finishedAt:'2026-12-10T10:00:00Z',date:'10 дек.',note:'',
 exercises:[{name:'Присед со штангой',sets:'8×3',kg:'60',setsDone:[0,1,2],pr:i===0}]
}))}
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const noop=()=>{},store={},dom={}
function el(){return {reportValidity:()=>true,insertAdjacentHTML:noop,focus:noop,value:'',getContext:()=>null,classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},style:{setProperty:noop},querySelector:()=>null,addEventListener:noop,scrollIntoView:noop,appendChild:noop,getBoundingClientRect:()=>({height:0}),setAttribute:noop}}
global.window=global;global.document={body:el(),head:el(),createElement:el,getElementById:id=>dom[id]??=el(),querySelector:el,querySelectorAll:()=>[],addEventListener:noop}
Object.assign(global,{addEventListener:noop,confirm:()=>true,localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},requestAnimationFrame:noop, getComputedStyle:()=>({getPropertyValue:()=>''}),firebase:{initializeApp:noop,auth:()=>({onAuthStateChanged:noop}),firestore:()=>({enablePersistence:async()=>{}})}})
const RealDate=Date;let now='2026-12-23T09:00:00Z'
global.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[now]))}}

function regression(){
  ;(async()=>{
if(!global.navigator)global.navigator={}
Object.defineProperty(navigator,'onLine',{value:false,writable:true,configurable:true})
currentUser={uid:'test'};store.vl_test=JSON.stringify(fixture);await loadFromFirebase()
const before=structuredClone(state.weeks)
assert(hybridMode())
for(let i=0;i<24;i++){
 const w=cycleBuild(i)
 assert.equal(cycleCount(w),[17,16,17][i%3]-(cycleLight(i)?6:0))
 assert.equal(!!w.bike,i%3!==1)
 assert.equal(w.exercises.filter(x=>x.skill).length,1)
 if(cycleLight(i))assert(!w.guide.includes('раундов'))
}
choosePreview('classic')
assert(!hybridMode())
assert.equal(before.length,22)
assert.equal(cyclePinned(),false);assert.equal(cycleCurrentWeek(),null);cyclePin();cyclePin();assert.ok(cyclePinned());assert.equal(state.weeks.length,22);await loadFromFirebase();assert.ok(cyclePinned());assert.equal(cycleStartKey(),'');assert.equal(cycleCurrentWeek(),null)
now='2026-12-28T08:30:00Z';cycleStart(0);assert.equal(cycleStartKey(),'');assert.equal(state.weeks.length,22)
renderDiary();assert.ok(dom.cycle.innerHTML.includes('Начать программу'))
now='2027-01-04T08:30:00Z'
for(let i=0;i<24;i++){cycleShow(i);assert.equal(cycleCount(cycleBuild(i)),[18,17,18,19,18,19,18,17,18,13,12,13][i%12])}
assert.deepEqual(before,state.weeks)
const old=structuredClone(before[0].exercises[0]);freezeRows(old);old.kg='80';old.sets='4×3';assert.equal(workKg(old),1440)
assert.equal(workKg({plan:'2×40м',kg:'25',setsDone:[0,1]}),0)
assert.equal(workKg({plan:'3×25с',kg:'10',setsDone:[0,1,2]}),0)
assert.equal(setsAllDone({plan:'5×3',extraSets:1,setsDone:[0,1]}),false)
cycleBegin();cycleBegin();let w=cycleLog(0)
assert.equal(cycleStartKey(),'2027-01-04');assert.equal(state.weeks.length,23)
let e=w.exercises[1];console.log('manual start ok',e.name,cycleHint(w,e),visibleHints.get(e))
assert.equal(cycleHint(w,e).kg,60)
toggleSet(w.n,1,0);assert.equal(workKg(e),300)
editSet(w.n,1,1,'kg','65');editSet(w.n,1,1,'r','4');toggleSet(w.n,1,1);assert.equal(workKg(e),560);assert.equal(topKg(e),65)
addWarm(w.n,1);warmChange(w.n,1,0,'kg',50);warmChange(w.n,1,0,'done');assert.equal(workKg(e),560)
rateSet(w.n,1,'1')
w.exercises[2].kg='210';assert.equal(checkPR(w.n,2),false);w.exercises[2].kg=''
openWorkoutMode(w.n);woToggleSet(0);woGo(1);closeWorkoutMode();await saveToFirebase()
await loadFromFirebase();w=cycleLog(0);assert.equal(workKg(w.exercises[1]),560);assert.equal(w.exercises[0].setsDone.length,1)
now='2027-01-04T09:30:00Z'
openFinishModal(w.n);assert.ok(dom['finish-stats'].innerHTML.includes('560кг'));await confirmFinish();assert.equal(w.duration,60);assert.equal(cycleToday(),1)
for(const tab of ['history','stats','chart','cardio','weight','settings','diary'])showPage(tab);home();openTmplModal();closeTmplModal();
console.log('set logging, warmups, PR, offline reload and timing ok')
renderStats();showPage('history');openRecord(w.n);home()
now='2027-01-09T08:00:00Z'
programAction('pause');cycleStart(1);assert(!cycleLog(1));now='2027-01-10T08:00:00Z';programAction('pause');assert.equal(cycleKey(1),'2027-01-07')
global.prompt=()=>'2';programAction('delay');assert.equal(cycleKey(1),'2027-01-09')
cycleStart(1);assert.equal(cycleKey(1),'2027-01-10')
for(let i=1;i<24;i++){
 now=cycleKey(i)+'T10:00:00Z'
 assert.equal(cycleToday(),i)
 cycleShow(i);cycleStart(i);cycleStart(i)
 const w=cycleLog(i)
 assert.ok(w.exercises.every((e,j)=>woSetsCount(e)===countSets(e.plan)&&e.plan===cycleBuild(i).exercises[j].plan))
 openWorkoutMode(w.n);woToggleSet(0);closeWorkoutMode()
 openFinishModal(w.n);await confirmFinish()
}
renderStats();renderDiary();assert(cycleExpired());assert.equal(state.weeks.length,46);assert.deepEqual(state.weeks.slice(0,22),before)
programAction('again');assert.equal(cycleStartKey(),'');assert(cyclePinned())
cycleBegin();assert.equal(state.weeks.length,47);assert(!cycleLog(0).done);toggleSet(state.active,1,0);openFinishModal(state.active);await confirmFinish()
programAction('skip');assert.equal(nextSlot(),2);programAction('finish');assert(cycleExpired())
console.log('pause, delay, 24 workouts, old data, repeat, skip and finish ok')
let remote={state:fixture,updatedAt:'remote1'}
let get=async()=>({exists:true,data:()=>remote})
db.collection=()=>({doc:()=>({get})})
db.runTransaction=async f=>f({get,set:(_,value)=>{remote=value}})
navigator.onLine=true;await loadFromFirebase();assert(syncSession.conflict);assert.equal(state.weeks.length,47);assert.equal(remote.state.weeks.length,22)
resolveSync(false);await syncSession.busy;assert.equal(remote.state.weeks.length,47);assert.equal(syncSession.dirty,false)
navigator.onLine=false;state.dark=true;scheduleSave();await loadFromFirebase();assert.equal(state.dark,true);assert(syncSession.dirty)
remote={state:fixture,updatedAt:'remote2'};navigator.onLine=true;await flushDiary(syncSession);assert(syncSession.conflict);resolveSync(true);assert.equal(state.weeks.length,22);assert(!syncSession.dirty)
console.log('offline queue and both conflict resolutions ok')
navigator.onLine=false
choosePreview('hybrid');cyclePin();assert(!cycleStartKey());await loadFromFirebase()
assert(hybridMode());cycleBegin()
for(let i=0;i<24;i++){
 now=cycleKey(i)+'T10:00:00Z';cycleStart(i)
 const w=cycleLog(i);assert(w.hybrid)
 toggleSet(w.n,1,0);openFinishModal(w.n)
 assert.equal(dom['bike-finish'].hidden,i%3===1)
 if(w.bike)dom['bike-min'].value='15'
 await confirmFinish()
 if(i===0){toggleDone(w.n);openFinishModal(w.n);dom['bike-min'].value='16';await confirmFinish()}
}
assert.equal(state.cardioLog.length,16);assert.equal(state.cardioLog[0].duration,16)
assert(cycleExpired());console.log('hybrid cycle and bike log ok')
process.exit()
})().catch(e=>{console.error(e.stack.slice(0,420));process.exit(1)})
}

// The production script and tests share the same scope in the simulated browser.
eval(script+'\n('+regression.toString()+')()')
