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
{
 const offsets={},list={scrollTop:0,getBoundingClientRect:()=>({top:90,bottom:385})}
 document.documentElement={style:{setProperty:(name,value)=>offsets[name]=value}}
 window.visualViewport={offsetTop:35,height:420}
 document.activeElement={tagName:'INPUT',closest:()=>list,getBoundingClientRect:()=>({top:420,bottom:460})}
 fitDiary()
 assert.equal(offsets['--view-height'],'420px')
 assert.equal(offsets['--view-y'],'35px')
 assert.equal(list.scrollTop,83)
 window.visualViewport={offsetTop:0,height:800}
 document.activeElement=null
 fitDiary()
 assert.equal(offsets['--view-height'],'800px')
 assert.equal(offsets['--view-y'],'0px')
 console.log('keyboard resize, scroll and viewport restore ok')
}
const before=structuredClone(state.weeks)
assert(hybridMode())
{
 const day=cycleBuild(0),second=cycleBuild(1),third=cycleBuild(2)
 assert.equal(cycleHint(day,day.exercises[2]).kg,60)
 const blank={...structuredClone(state.weeks.at(-1)),finishedAt:'2026-12-21T10:00:00Z'}
 blank.exercises[0].kg=''
 state.weeks.push(blank)
 assert.equal(cycleHint(day,day.exercises[2]).kg,60)
 blank.exercises[0].effort='3'
 assert.equal(cycleHint(day,day.exercises[2]),null)
 state.weeks.pop()
 assert.equal(cycleHint(second,second.exercises[1]),null)
 assert.equal(loadKind(second.exercises[2]),'body')
 assert.equal(loadKind(second.exercises.at(-1)),'time')
 assert.equal(unitOf(third.exercises[5]),'м')
 assert.equal(defaultReps(third.exercises[5]),30)
 assert.equal(loadKind({name:'Планка'}),'time')
 assert.equal(woSetsCount({name:'Планка'}),3)
 assert(!setsEditor({n:1},second.exercises[2],2,10).includes('Подход 1, кг'))
 assert(!setsEditor({n:1},second.exercises.at(-1),6,10,true).includes('Подход 1, кг'))
 const assisted={name:'Подтягивания в гравитроне',kg:'35',plan:'6×4',setsDone:[0,1]}
 assert.equal(loadKind(assisted),'assist')
 assert.equal(workKg(assisted)+topKg(assisted)+exE1rm(assisted),0)
 assert.equal(performed(assisted)[0].kg,'35')
 const extra={...assisted,name:'Подтягивания',kg:'5'}
 assert.equal(loadKind(extra),'extra')
 assert.equal(workKg(extra),60)
 assert.equal(workKg({...third.exercises[5],kg:'10',setsDone:[0]}),0)
 console.log('load types, bodyweight, assistance, units and personal preview ok')
}
for(let i=0;i<24;i++){
 const w=cycleBuild(i)
 const clean=w.exercises.filter(x=>x.name==='Взятие штанги на грудь с виса')
 const power=[0,3,6,12,15,18].includes(i)
 assert.equal(clean.length,Number(power))
 if(power){
   assert.equal(w.exercises[1],clean[0])
   assert.equal(w.exercises[2].name,'Присед со штангой')
   assert.equal(clean[0].plan,'3×3')
   assert.equal(restOf(clean[0]),120)
   assert.equal(cycleHint(w,clean[0]),null)
 }
 assert.equal(cycleCount(w),[20,18,17][i%3]-(cycleLight(i)?6:0)+(power?3:0))
 if(!cycleLight(i)){
   const plans=w.exercises.filter(x=>!isHangClean(x)).slice(1,4).map(x=>x.plan)
   if(i%3===0)assert.deepEqual(plans.slice(0,2),['5×4','5×4'])
   if(i%3===1)assert.deepEqual(plans.slice(0,2),['5×4','6×4'])
   if(i%3===2)assert.equal(plans[1],'8×3')
 }
 assert.equal(mobilityFor(i).length,3)
 assert(prepPanel(w,true).includes('Разминка'))
 assert(!prepPanel(w,true).includes('checkbox'))
 const speed=i%3===2&&[1,2,4,5,6].includes(cycleWeek(i))
 assert.equal(w.exercises.some(e=>e.speedWarm),speed)
 if(speed){
   const bench=w.exercises.find(e=>e.speedWarm)
   assert.equal(bench.warm.length,2)
   assert(bench.warm.every(a=>a.r===3&&!a.done))
   assert.equal(workKg(bench),0)
 }
 if(i%3===0)assert(w.bike.includes([20,25,30,15,30,35,35,15][cycleWeek(i)]+' мин'))
 if(i===0)assert(w.bike.includes('20 мин'))
 if(i===2)assert(w.bike.includes('15 мин'))
 assert.equal(!!w.bike,i%3!==1)
 assert.equal(rideCard(w,true).includes('Велотренажёр'),i%3!==1)
 if(w.bike){
   const mins=[35,41,48,25,48,55,55,25][cycleWeek(i)]
   const day0=cycleBuild(3*cycleWeek(i)),day2=cycleBuild(3*cycleWeek(i)+2)
   assert.equal(bikePhase(day0,0).total+bikePhase(day2,0).total,mins*60)
   assert.equal(bikePhase(w,bikePhase(w,0).total).left,0)
   assert(!strengthGuide(w).includes(w.bike))
 }
 if(i===5){
   assert.equal(bikePhase(w,299).left,1)
   assert.equal(bikePhase(w,300).label,'Бодро · 1/4')
   assert.equal(bikePhase(w,330).label,'Легко · 1/4')
   assert.equal(bikePhase(w,780).label,'Заминка')
 }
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
 if(i===0){
   const title={textContent:'Разминка · 0 из 3'}
   markPrep(w.n,1,{checked:true,closest:()=>({querySelector:()=>title})})
   assert.equal(title.textContent,'Разминка · 1 из 3')
   assert.equal(w.prepDone[1],true)
   assert.equal(sessionKg(w),0)
 }
 if(i===1){
   setLoadKind(w.n,2,'assist')
   editSet(w.n,2,0,'kg','30')
   toggleSet(w.n,2,0)
   assert.equal(workKg(w.exercises[2]),0)
 }
 if(i===4){
   assert.equal(loadKind(w.exercises[2]),'assist')
   assert.equal(cycleHint(w,w.exercises[2]).kg,30)
   setLoadKind(w.n,2,'body')
   assert.equal(cycleHint(w,w.exercises[2]),null)
 }
 if(i===3||i===15){
   const prev=cycleLog(i-3).exercises[2],backup=structuredClone(prev)
   Object.assign(prev,{kg:'80',setsDone:[0,1,2,3],actual:{},effort:'0'})
   assert.equal(cycleHint(w,w.exercises[2]).kg,80+exStep(prev.name))
   prev.effort='2'
   assert.equal(cycleHint(w,w.exercises[2]).kg,80-exStep(prev.name))
   prev.effort='0'
   prev.setsDone.pop()
   assert.equal(cycleHint(w,w.exercises[2]).kg,80)
   prev.effort='3'
   assert.equal(cycleHint(w,w.exercises[2]),null)
   cycleLog(i-3).exercises[2]=backup
 }
 if([0,3,6,12,15,18].includes(i)){
   assert.equal(cycleHint(w,w.exercises[1]),null)
   editSet(w.n,1,0,'kg','20')
 }
 if(i===5){
   openWorkoutMode(w.n);woGo(w.exercises.length-woIdx)
   assert(dom['wo-body'].innerHTML.includes('Кардио · Велотренажёр'))
   rideClock(w.n)
   w.bikeClock.start-=300000
   pauseBike(w)
   assert.equal(w.bikeDraft.duration,5)
   rideClock(w.n)
   w.bikeClock.start-=660000
   bikePaint(w)
   assert.equal(w.bikeDraft.duration,16)
   assert.equal(w.bikeClock.start,0)
   bikeInput(w.n,'dist','6.7');bikeInput(w.n,'pulse','130');bikeInput(w.n,'kcal','120')
   markRide(w.n)
   assert.equal(linkedBike(w).duration,16)
   markRide(w.n,true);bikeInput(w.n,'dist','6.8');markRide(w.n)
   assert.equal(linkedBike(w).dist,6.8)
   assert.equal(state.cardioLog.filter(x=>x.bikeId===w.bikeId).length,1)
   woGo(-1);assert(!dom['wo-time'].hidden);closeWorkoutMode()
 }
 toggleSet(w.n,1,0);openFinishModal(w.n)
 if(i===5)assert.equal(dom['bike-min'].value,16)
 assert.equal(dom['bike-finish'].hidden,i%3===1)
 assert.equal(dom['bike-check'].hidden,![0,18].includes(i))
 if(i===0||i===18)dom['bike-km15'].value=i===0?'5.1':'5.6'
 if(w.bike)dom['bike-min'].value='15'
 await confirmFinish()
 if(i===0){toggleDone(w.n);openFinishModal(w.n);dom['bike-min'].value='16';await confirmFinish()}
}
assert.equal(linkedBike(cycleLog(5)).pulse,130)
assert.equal(linkedBike(cycleLog(5)).dist,6.8)
assert.equal(linkedBike(cycleLog(5)).kcal,120)
assert.equal(linkedBike(cycleLog(5)).duration,15)
console.log('bike card, timer, pause, transitions, edit, deduplication ok')
assert.equal(cycleLog(0).bike15,5.1)
assert.equal(cycleLog(18).bike15,5.6)
assert(hybridResults().includes('5,1 км')&&hybridResults().includes('5,6 км'))
console.log('mobility, speed, bike comparison and load adjustments ok')
assert.equal(state.cardioLog.length,16);assert.equal(state.cardioLog[0].duration,16)
assert(cycleExpired());console.log('hybrid cycle and bike log ok')

// Separate the two editors, even when both hold unfinished sessions.
const count=state.weeks.length;
leaveProgram('switch')
assert(!hasRun());assert.equal(state.programArchive[0].status,'finished')
choosePreview('classic');cyclePin();assert(!cycleStartKey())
leaveProgram('cancel')
assert.equal(diaryMode,'regular');assert(!cyclePinned());assert.equal(state.weeks.length,count)
switchDiary('programs')
choosePreview('hybrid');cyclePin();cycleBegin()
let inPlan=cycleLog(0)
toggleSet(inPlan.n,0,0)
const planId=state.runId,planStart=cycleStartKey(),planDate=cycleKey(1)
assert.ok(dom.cycle.innerHTML.includes('Отменить программу'))
switchDiary('regular')
assert(dom.cycle.hidden);assert(dom['diary-content'].innerHTML.includes('Начать с нуля'))
applyTemplate('empty')
const free=getWeek(state.active)
assert(free.regular&&!free.cycleDate);assert.equal(free.exercises.length,0)
openModal(free.n);addPresetEx('Жим лёжа')
editSet(free.n,0,0,'kg','30');toggleSet(free.n,0,0)
switchDiary('programs')
assert.equal(state.active,inPlan.n);assert(!dom.cycle.hidden)
switchDiary('regular')
assert.equal(state.active,free.n);assert.equal(workKg(free.exercises[0]),30*defaultReps(free.exercises[0]))
openFinishModal(free.n);await confirmFinish()
assert.equal(nextSlot(),0);assert.equal(planStart,cycleStartKey());assert.equal(planDate,cycleKey(1))
assert(free.done);assert.equal(inPlan.done,false)
repeatWorkout(free.n)
let second=getWeek(state.active)
assert(second.regular);assert.equal(topKg(second.exercises[0]),0);assert.equal(second.exercises[0].kg,'')
assert.equal(second.exercises[0].setsDone.length,0)
regularList();openRecord(second.n);assert.equal(state.active,second.n)
openRecord(inPlan.n);assert.equal(diaryMode,'programs')
programAction('pause')
const snap=JSON.stringify(state)
global.confirm=()=>false
leaveProgram('cancel');leaveProgram('switch');leaveProgram('restart')
assert.equal(JSON.stringify(state),snap)
global.confirm=()=>true
leaveProgram('switch');assert.equal(cycleStartKey(),'')
assert.equal(state.programArchive[0].status,'paused')
assert.equal(state.programArchive[0].id,planId)
assert(!hybridMode());cyclePin();assert(!cycleStartKey());cycleBegin()
const nextId=state.runId;assert.notEqual(nextId,planId)
assert.notEqual(cycleLog(0).n,inPlan.n)
assert.equal(cycleLog(0).exercises[0].setsDone.length,0)
await loadFromFirebase()
assert.equal(state.runId,nextId);assert(!hybridMode())
now=localDateStr(cycleOffset(4))+'T08:30:00Z'
resumeSaved(0)
assert(hybridMode());assert.equal(state.runId,planId);assert.equal(cycleLog(0).n,inPlan.n)
assert.equal(cycleLog(0).exercises[0].setsDone.length,1)
assert.equal(cycleKey(0),localDateStr(new Date()))
assert.equal(state.programArchive[0].id,nextId)
assert.equal(state.programArchive[0].status,'paused')
const allBefore=JSON.stringify(allSessions())
leaveProgram('cancel');await loadFromFirebase()
assert(!cycleStartKey()&&!cyclePinned()&&!state.pauseDay)
assert.equal(diaryMode,'regular');assert.equal(JSON.stringify(allSessions()),allBefore)
assert(getWeek(free.n).done);assert(getWeek(second.n));assert(getWeek(inPlan.n))
filterHistory('programs');assert(dom.records.innerHTML.includes('openRecord('+inPlan.n+')'))
assert(!dom.records.innerHTML.includes('openRecord('+free.n+')'))
filterHistory('regular');assert(dom.records.innerHTML.includes('openRecord('+free.n+')'))
assert(!dom.records.innerHTML.includes('openRecord('+inPlan.n+')'))
filterHistory('all')
switchDiary('programs');assert(dom.cycle.innerHTML.includes('Архив программ'))
closeSaved(1);assert.equal(state.programArchive[1].status,'cancelled')
choosePreview('classic');cyclePin();cycleBegin()
leaveProgram('restart');assert(cyclePinned()&&!cycleStartKey())
assert(!hybridMode());cycleBegin()
assert.equal(nextSlot(),0)
const oldN=state.active
delete state.pinnedProgram // 2.1 unpinned state with its old date
renderDiary();assert(dom.cycle.innerHTML.includes('Отменить программу'))
leaveProgram('cancel')
switchDiary('programs');choosePreview('hybrid')
assert(hybridMode());assert(!cyclePinned()&&!cycleStartKey())
assert(getWeek(oldN));assert.equal(getWeek(inPlan.n).exercises[0].setsDone.length,1)
assert.deepEqual(state.weeks.slice(0,22),before)
state.customTemplates=[{label:'Тест',exercises:['Жим лёжа'],plans:{'Жим лёжа':'7×2'}}]
applyTemplate('custom_0')
assert.equal(getWeek(state.active).exercises[0].plan,'7×2')
assert.equal(diaryMode,'regular')
console.log('regular workouts, drafts, filters, switching, resume, cancel, restart and legacy state ok')

process.exit()
})().catch(e=>{console.error(e.stack.slice(0,420));process.exit(1)})
}

// The production script and tests share the same scope in the simulated browser.
eval(script+'\n('+regression.toString()+')()')
