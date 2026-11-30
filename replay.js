'use strict';
(() => {
const dt = 0.5, free = 33.09325069991545, end = 390, warmup = 60;
const $ = id => document.getElementById(id);
const metrics = ['Throughput (veh/h)','Total delay (veh-h)','Mean queue (veh)','Mean |jerk| (m/s³)','Harsh brakes / 1,000 veh-km','Lane changes'];
const precision = [1,3,2,3,1,0];
function table(target, rows, archived=false) {
  const element=document.createElement('table');
  const header=element.createTHead().insertRow();
  for(const title of ['Method',...metrics]){const cell=document.createElement('th');cell.textContent=title;header.append(cell);}
  const body=element.createTBody();
  for(const [name,values] of rows){
    const row=body.insertRow();
    row.insertCell().textContent=name;
    values.forEach((value,i)=>row.insertCell().textContent=value==null?'—':value.toFixed(archived&&i===5?1:precision[i]));
  }
  $(target).replaceChildren(element);
}
function paper() {
  const data=benchmark[$('paperDemand').value];
  table('paperTable',Object.entries(data).sort(([a],[b])=>a==='MAPLE'?-1:b==='MAPLE'?1:a.localeCompare(b)).map(([k,v])=>[k==='Yang'?'Macro–Micro game':k,v]),true);
}
$('paperDemand').onchange=paper; paper();
// SUMO routes both ramps through weave_0. The archived network offsets the
// four-lane carriageway from its reference line at the junctions. Project
// only the ramp lanes and their internal connectors onto their lane-0 joins.
const mergeLanes = new Set(['on_ramp_0', 'on_ramp_control_0', ':on1_0_0', ':n2_0_0']);
const exitLanes = new Set(['off_ramp_0', ':n3_0_0']);
const [mergePoint, exitPoint] = networkLanes.weave_0;
function interpolateY(x, first, last) {
  const fraction = Math.max(0, Math.min(1, (x-first[0]) / (last[0]-first[0])));
  return first[1] + fraction * (last[1]-first[1]);
}
function diagramY(lane, x, y) {
  if (mergeLanes.has(lane)) return interpolateY(x, networkLanes.on_ramp_0[0], mergePoint);
  if (exitLanes.has(lane)) return interpolateY(x, exitPoint, networkLanes.off_ramp_0[1]);
  return y;
}
function draw(canvas, cars) {
  const g = canvas.getContext('2d'), px = x => 18 + .55*x, py = y => 188 - 3.4*y;
  g.fillStyle = '#10171e';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.strokeStyle = '#53606d';
  g.lineWidth = 8;
  g.lineCap = 'round';
  for (const [lane, points] of Object.entries(networkLanes)) {
    g.beginPath();
    points.forEach(([x,y],i) => {
      const screenY = py(diagramY(lane,x,y));
      if (i === 0) g.moveTo(px(x),screenY);
      else g.lineTo(px(x),screenY);
    });
    g.stroke();
  }
  g.font = '15px monospace';
  g.fillStyle = '#d0d6dc';
  g.fillText('ON-RAMP', px(115), 218);
  g.fillText('OFF-RAMP', px(1110), 218);
  g.fillText('LANE 0', px(630), py(mergePoint[1])+24);
  for (const [x,y,cav,lane] of cars) {
    g.fillStyle = cav ? '#ff9500' : '#ffffff';
    g.fillRect(px(x)-2.5, py(diagramY(lane,x,y))-2, 5, 4);
  }
}
const play = $('playRun'), scrub = $('scrubRun');
let frames = [], position = 0, clock = null;
function render() {
  const empty = {time:0, cars:[], metrics:Array(6).fill(null)};
  const [left, right] = position ? frames[position-1] : [empty, empty];
  draw($('mapleRoad'), left.cars);
  draw($('baseRoad'), right.cars);
  table('liveTable', [['MAPLE', left.metrics], ['MOBIL', right.metrics]]);
  scrub.value = position;
  $('clock').textContent = left.time+' / 390 s';
  $('runstatus').textContent = left.time===390 ? 'End of recorded run' : left.time<=60 ? 'Warm-up · first 60 s' : 'Measurement window';
}
function pause() {
  clearInterval(clock);
  clock = null;
  play.textContent = position===frames.length ? 'Replay again' : 'Play replay';
}
play.onclick = () => {
  if (clock) { pause(); return; }
  if (position===frames.length) position=0;
  play.textContent='Pause';
  clock=setInterval(() => {
    position++;
    render();
    if(position===frames.length) pause();
  },100);
};
scrub.oninput = () => { position=Number(scrub.value); pause(); render(); };
render();
fetch('paired-replay.json').then(r=>{
  if (!r.ok) throw Error('Replay unavailable');
  return r.json();
}).then(data=>{
  frames=data;
  scrub.max=frames.length;
  play.disabled=scrub.disabled=false;
  pause();
}).catch(()=>{
  play.textContent='Replay unavailable';
  $('runstatus').textContent='Reload this page to retry. The benchmark table is available below.';
});
})();
