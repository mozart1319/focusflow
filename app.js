(function(){
"use strict";
var KEY="focusflow-v1";
var CIRC=2*Math.PI*104;
var defaults={settings:{focus:25,short:5,long:15,cycles:4,sound:true,notify:false},stats:{},task:""};
var saved={}; try{saved=JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){saved={};}
var state={mode:"focus",running:false,endsAt:0,remainingMs:defaults.settings.focus*60000,completedFocus:0,hasStarted:false,timerId:null,audioCtx:null};
var settings=Object.assign({},defaults.settings,saved.settings||{});
var statsAll=saved.stats||{};
var els={};
["ringProgress","timeDisplay","sessionLabel","taskInput","primaryBtn","resetBtn","skipBtn","statusText","focusMin","shortMin","longMin","cycleCount","soundToggle","notifyToggle","statSessions","statMinutes","statCycles","clearStatsBtn"].forEach(function(id){els[id]=document.getElementById(id);});
function todayKey(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function todayStats(){var k=todayKey();if(!statsAll[k])statsAll[k]={sessions:0,minutes:0,cycles:0};return statsAll[k];}
function persist(){try{localStorage.setItem(KEY,JSON.stringify({settings:settings,stats:statsAll,task:els.taskInput.value||""}));}catch(e){}}
function durations(){return {focus:settings.focus*60000,short:settings.short*60000,long:settings.long*60000};}
function fmt(ms){var s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
function modeName(m){return m==="focus"?"Focus":m==="short"?"Short break":"Long break";}
function renderStats(){var s=todayStats();els.statSessions.textContent=s.sessions;els.statMinutes.textContent=s.minutes;els.statCycles.textContent=s.cycles;}
function render(){
  var total=durations()[state.mode];
  var pct=state.remainingMs/total;
  els.ringProgress.style.strokeDasharray=String(CIRC);
  els.ringProgress.style.strokeDashoffset=String(CIRC*(1-pct));
  els.timeDisplay.textContent=fmt(state.remainingMs);
  document.title=fmt(state.remainingMs)+" · "+modeName(state.mode)+" — FocusFlow";
  els.primaryBtn.textContent=state.running?"Pause":(state.hasStarted?"Resume":"Start");
  els.sessionLabel.textContent=(els.taskInput.value||"").trim()||(state.running?modeName(state.mode)+" in progress":"Ready when you are");
  document.querySelectorAll("[data-mode]").forEach(function(b){b.setAttribute("aria-selected",b.dataset.mode===state.mode?"true":"false");});
  renderStats();
}
function setStatus(t){els.statusText.textContent=t;}
function stopTimer(){state.running=false;if(state.timerId){clearInterval(state.timerId);state.timerId=null;}}
function tick(){
  if(!state.running)return;
  state.remainingMs=state.endsAt-Date.now();
  if(state.remainingMs<=0){state.remainingMs=0;render();finishSession();return;}
  render();
}
function startPause(){
  if(state.running){state.remainingMs=Math.max(0,state.endsAt-Date.now());stopTimer();setStatus("Paused. Press Resume to continue.");render();persist();return;}
  if(state.remainingMs<=0)state.remainingMs=durations()[state.mode];
  state.endsAt=Date.now()+state.remainingMs;state.running=true;state.hasStarted=true;
  state.timerId=setInterval(tick,200);setStatus(modeName(state.mode)+" running. Stay with one task at a time.");render();persist();
}
function beep(){
  if(!settings.sound)return;
  try{state.audioCtx=state.audioCtx||new (window.AudioContext||window.webkitAudioContext)();var ctx=state.audioCtx;var o=ctx.createOscillator();var g=ctx.createGain();o.type="sine";o.frequency.value=880;g.gain.setValueAtTime(.0001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.18,ctx.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.7);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.75);}catch(e){}
}
function notify(title,body){if(settings.notify&&"Notification"in window&&Notification.permission==="granted"){try{new Notification(title,{body:body});}catch(e){}}}
function finishSession(){
  stopTimer();state.hasStarted=false;var finished=state.mode;beep();
  if(finished==="focus"){
    state.completedFocus++;
    var s=todayStats();s.sessions++;s.minutes+=settings.focus;
    if(state.completedFocus%settings.cycles===0){s.cycles++;setStatus("Focus complete. Take a long break — you finished a cycle.");notify("FocusFlow","Focus session complete. Time for a long break.");state.remainingMs=durations().long;state.mode="long";}
    else{setStatus("Focus complete. Take a short break, then start the next round.");notify("FocusFlow","Focus session complete. Time for a short break.");state.remainingMs=durations().short;state.mode="short";}
  }else{
    setStatus("Break finished. Ready for the next focus session.");notify("FocusFlow","Break finished. Ready when you are.");state.mode="focus";state.remainingMs=durations().focus;
  }
  persist();render();
}
function switchMode(mode,announce){
  stopTimer();state.mode=mode;state.hasStarted=false;state.remainingMs=durations()[mode];
  if(announce!==false)setStatus(modeName(mode)+" · "+fmt(state.remainingMs));
  render();persist();
}
function applyPreset(min){
  settings.focus=min;els.focusMin.value=min;switchMode("focus");setStatus("Preset set to "+min+" minutes. Press Start when ready.");persist();
}
function readSettings(){
  function num(id,min,max,fallback){var v=parseInt(els[id].value,10);if(isNaN(v))v=fallback;return Math.min(max,Math.max(min,v));}
  settings.focus=num("focusMin",1,180,25);settings.short=num("shortMin",1,60,5);settings.long=num("longMin",1,90,15);settings.cycles=num("cycleCount",1,12,4);
  els.focusMin.value=settings.focus;els.shortMin.value=settings.short;els.longMin.value=settings.long;els.cycleCount.value=settings.cycles;
  settings.sound=els.soundToggle.checked;settings.notify=els.notifyToggle.checked;
  if(settings.notify&&"Notification"in window&&Notification.permission==="default"){Notification.requestPermission().catch(function(){});}
  if(!state.running)state.remainingMs=durations()[state.mode];
  persist();render();
}
function initSettings(){
  els.focusMin.value=settings.focus;els.shortMin.value=settings.short;els.longMin.value=settings.long;els.cycleCount.value=settings.cycles;
  els.soundToggle.checked=!!settings.sound;els.notifyToggle.checked=!!settings.notify;
  els.taskInput.value=saved.task||"";
}
document.querySelectorAll("[data-mode]").forEach(function(b){b.addEventListener("click",function(){switchMode(b.dataset.mode);});});
document.querySelectorAll("[data-preset]").forEach(function(b){b.addEventListener("click",function(){applyPreset(parseInt(b.dataset.preset,10));});});
els.primaryBtn.addEventListener("click",startPause);
els.resetBtn.addEventListener("click",function(){stopTimer();state.hasStarted=false;state.remainingMs=durations()[state.mode];setStatus("Timer reset to "+fmt(state.remainingMs)+".");render();});
els.skipBtn.addEventListener("click",function(){var was=state.mode;state.remainingMs=0;stopTimer();state.hasStarted=false;if(was==="focus"){state.mode="short";state.remainingMs=durations().short;setStatus("Skipped to short break.");}else{state.mode="focus";state.remainingMs=durations().focus;setStatus("Skipped to focus.");}render();persist();});
els.taskInput.addEventListener("input",function(){persist();render();});
[els.focusMin,els.shortMin,els.longMin,els.cycleCount].forEach(function(el){el.addEventListener("change",readSettings);});
els.soundToggle.addEventListener("change",readSettings);els.notifyToggle.addEventListener("change",readSettings);
els.clearStatsBtn.addEventListener("click",function(){statsAll[todayKey()]={sessions:0,minutes:0,cycles:0};persist();renderStats();setStatus("Today's stats cleared.");});
document.addEventListener("keydown",function(e){
  var tag=(e.target&&e.target.tagName)||"";if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT")return;
  if(e.code==="Space"){e.preventDefault();startPause();}
  if(e.key==="r"||e.key==="R"){stopTimer();state.hasStarted=false;state.remainingMs=durations()[state.mode];setStatus("Timer reset.");render();}
});
if("serviceWorker"in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});}
initSettings();state.remainingMs=durations().focus;render();
})();
