'use strict';
const moneyRound = (number) => Math.round((number + Number.EPSILON) * 100) / 100;
function estimate(rows, post, buffer) {
  for (const shot of rows) {
    if (!Number.isFinite(shot.seconds) || shot.seconds <= 0 ||
        !Number.isInteger(shot.attempts) || shot.attempts < 1 ||
        !Number.isFinite(shot.rate) || shot.rate < 0) throw new RangeError('Invalid shot');
  }
  if (!Number.isFinite(post) || post < 0 || !Number.isFinite(buffer) || buffer < 0 || buffer > 100) throw new RangeError('Invalid project inputs');
  const generation = rows.reduce((sum, r) => sum + r.seconds * r.attempts * r.rate, 0);
  const seconds = rows.reduce((sum, r) => sum + r.seconds, 0);
  const total = (generation + post) * (1 + buffer / 100);
  return {generation:moneyRound(generation), seconds:Math.round(seconds*10)/10,
    total:moneyRound(total), per:seconds ? moneyRound(total/seconds) : null};
}
function csvCell(value) {
  let text = String(value);
  if (typeof value === 'string' && /^\s*[=+\-@\t\r]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
if (typeof module !== 'undefined') module.exports = {estimate, csvCell};
if (typeof document !== 'undefined') (() => {
  const $ = id => document.getElementById(id);
  const key = 'fm-render-budget-v1';
  const demo = () => [{name:'Product reveal',seconds:5,attempts:3,rate:.20},{name:'Detail cutaway',seconds:4,attempts:2,rate:.20}];
  const blank = () => ({name:'',seconds:5,attempts:1,rate:0});
  function add(data) {
    const row = document.createElement('div');
    row.className = 'shot';
    const fields = [
      ['Shot name','name','text',null,null,null],
      ['Usable seconds','seconds','number','.1','600','.1'],
      ['Attempts','attempts','number','1','1000','1'],
      ['Cost / second','rate','number','0','100000','.001']
    ];
    for (const [label, key, type, min, max, step] of fields) {
      const field = document.createElement('label');
      field.textContent = label;
      const input = document.createElement('input');
      input.type = type; input.value = data[key]; input.dataset.key = key;
      if (type === 'number') Object.assign(input,{min,max,step,required:true});
      else input.maxLength = 100;
      field.append(input); row.append(field);
    }
    const remove = document.createElement('button');
    remove.type = 'button'; remove.textContent='Remove'; remove.setAttribute('aria-label','Remove this shot');
    remove.onclick = () => { row.remove(); update(); };
    row.append(remove); $('shots').append(row);
  }
  const state = () => ({
    currency:$('currency').value,post:$('post').value,buffer:$('buffer').value,
    rows:[...$('shots').children].map(row=>Object.fromEntries([...row.querySelectorAll('input')].map(i=>[i.dataset.key,i.value])))
  });
  function load(s) {
    $('shots').replaceChildren();
    $('currency').value = ['USD','EGP','EUR','GBP','AED','SAR'].includes(s.currency) ? s.currency : 'USD';
    $('post').value=s.post; $('buffer').value=s.buffer; s.rows.forEach(add);
  }
  function update() {
    const s=state();
    try { localStorage.setItem(key,JSON.stringify(s)); } catch {}
    const issues=[...$('budget').querySelectorAll('input[type=number]')].filter(i=>!i.validity.valid || (i.required && i.value===''));
    $('budget').querySelectorAll('input').forEach(i=>i.setAttribute('aria-invalid', String(issues.includes(i))));
    const ids=['generation','seconds','total','per'];
    $('export').disabled=!!issues.length;
    $('notice').textContent=issues.length?'Correct the highlighted numbers to update the estimate.':'';
    if (issues.length) {ids.forEach(id=>$(id).textContent='–'); return null;}
    const rows=s.rows.map(r=>({...r,seconds:+r.seconds,attempts:+r.attempts,rate:+r.rate}));
    const result=estimate(rows,+s.post,+s.buffer);
    const fmt=new Intl.NumberFormat('en',{style:'currency',currency:s.currency,currencyDisplay:'code'});
    ids.forEach(id=>$(id).textContent=result[id]===null?'–':id==='seconds'?result[id]+' s':fmt.format(result[id]));
    return {s,rows,result};
  }
  $('budget').addEventListener('submit',e=>e.preventDefault());
  $('budget').addEventListener('input',update);
  $('budget').addEventListener('change',update);
  $('add').onclick=()=>{add(blank());update();$('shots').lastElementChild.querySelector('input').focus();};
  $('demo').onclick=()=>{if (confirm('Replace the current estimate with sample numbers?')) {load({currency:'USD',post:'0',buffer:'15',rows:demo()});update();}};
  $('export').onclick=()=>{
    const t=update(); if(!t) return;
    const {s,rows,result}=t;
    const matrix=[['Shot','Usable seconds','Attempts','Rate '+s.currency,'Cost '+s.currency],
      ...rows.map(r=>[r.name,r.seconds,r.attempts,r.rate,moneyRound(r.seconds*r.attempts*r.rate)]),
      [],['Generation',result.generation],['Post-production',+s.post],['Contingency (%)',+s.buffer],['Total '+s.currency,result.total]];
    const url=URL.createObjectURL(new Blob(['\uFEFF',matrix.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url;a.download='render-budget.csv';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  let saved=null; try { saved=JSON.parse(localStorage.getItem(key)); } catch {}
  try {
    if (saved && Array.isArray(saved.rows) && saved.rows.every(r=>r && typeof r==='object')) load(saved);
    else load({currency:'USD',post:'0',buffer:'15',rows:demo()});
  } catch { load({currency:'USD',post:'0',buffer:'15',rows:demo()}); }
  update();
})();
