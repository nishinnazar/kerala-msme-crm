'use strict';
const $=id=>document.getElementById(id);
const stages=['New','Contacted','Follow Up','Interested','Closed'];
const key='kerala-msme-crm-v1';
const limit=5000;
const id=()=>globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2)+Date.now();
function normalize(list){
  if(!Array.isArray(list)||list.length>limit) throw Error('Invalid or oversized backup.');
  const ids=new Set();
  return list.map(x=>{
    if(!x||typeof x.id!=='string'||!x.id||x.id.length>100||ids.has(x.id)||typeof x.name!=='string'||!x.name.trim()||!stages.includes(x.stage)) throw Error('Invalid enquiry in backup.');
    ids.add(x.id);
    if(x.date&&!(typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&!Number.isNaN(Date.parse(x.date))&&new Date(x.date).toISOString().slice(0,10)===x.date)) throw Error('Invalid follow-up date.');
    return {id:x.id.slice(0,100),name:x.name.trim().slice(0,120),phone:String(x.phone??'').slice(0,40),stage:x.stage,date:x.date||'',notes:String(x.notes??'').slice(0,1000)};
  });
}
let data=[],editing=null,selected=null,readBlocked=false;
function say(t){$('msg').textContent=t}
try{data=normalize(JSON.parse(localStorage.getItem(key)??'[]'))}catch{readBlocked=true;say('Existing storage could not be read. To avoid overwriting it, changes are disabled in this tab.')}
function commit(next){
  try{if(readBlocked)throw Error('Storage is unavailable.');
    next=normalize(next);localStorage.setItem(key,JSON.stringify(next));data=next;render();return true;
  }catch(e){say(e.message+' No changes were saved.');return false}
}
function localToday(){const d=new Date();return new Date(d.getTime()-60000*d.getTimezoneOffset()).toISOString().slice(0,10)}
function when(x){return !x.date?'No follow-up date':x.date<localToday()?'Overdue':x.date===localToday()?'Due today':'Upcoming'}
function add(parent,tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e}
function action(parent,label,fn){const b=add(parent,'button',label);b.type='button';b.onclick=fn}
for(const s of stages){for(const k of ['stage','filter'])$(k).add(new Option(s,s))}
function render(){
  const q=$('search').value.trim().toLowerCase(),f=$('filter').value;
  const visible=data.filter(x=>(!f||x.stage===f)&&[x.name,x.phone,x.notes].some(v=>v.toLowerCase().includes(q))).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
  $('stats').textContent=data.length+' enquiries · '+data.filter(x=>x.stage!=='Closed'&&x.date&&x.date<=localToday()).length+' follow-ups due';
  const ul=$('leads');ul.replaceChildren();
  if(!visible.length)add(ul,'li','No enquiries match.');
  for(const x of visible){
    const li=add(ul,'li','');const head=add(li,'div','','row split');
    add(head,'strong',x.name);add(head,'span',x.stage==='Closed'?'Closed':when(x),'tag');
    if(x.phone)add(li,'p',x.phone,'muted');if(x.date)add(li,'p','Follow-up: '+x.date,'muted');
    if(x.notes)add(li,'p',x.notes);
    const row=add(li,'div','','row');const menu=add(row,'select','');menu.setAttribute('aria-label','Stage for '+x.name);
    stages.forEach(s=>menu.add(new Option(s,s)));menu.value=x.stage;
    menu.onchange=()=>{if(commit(data.map(y=>y.id===x.id?{...y,stage:menu.value}:y)))say('Stage updated.');else menu.value=x.stage};
    action(row,'Edit',()=>edit(x));action(row,'AI draft prompt',()=>{selected=x;makePrompt();$('draftStatus').textContent='';$('draft').showModal()});
    action(row,'Delete',()=>{if(confirm('Delete this enquiry?')&&commit(data.filter(y=>y.id!==x.id))){if(editing===x.id)reset();say('Enquiry deleted.')}});
  }
}
function edit(x){editing=x.id;$('formTitle').textContent='Edit enquiry';$('leadName').value=x.name;$('phone').value=x.phone;$('stage').value=x.stage;$('date').value=x.date;$('notes').value=x.notes;$('cancel').hidden=false;$('leadName').focus()}
function reset(){editing=null;$('leadForm').reset();$('formTitle').textContent='Add enquiry';$('cancel').hidden=true}
$('cancel').onclick=reset;
$('leadForm').onsubmit=e=>{e.preventDefault();const x={id:editing??id(),name:$('leadName').value,phone:$('phone').value,stage:$('stage').value,date:$('date').value,notes:$('notes').value};
  if(commit(editing?data.map(y=>y.id===editing?x:y):[...data,x])){reset();say('Enquiry saved.')}};
$('filter').onchange=render;$('search').oninput=render;
$('demo').onclick=()=>{if(data.length){say('Demo can only be loaded into an empty CRM.');return}
  if(commit([{id:id(),name:'Demo: Blue River Tailoring',phone:'',stage:'New',date:localToday(),notes:'Fictional lead for training.'},{id:id(),name:'Demo: Hill Road Repairs',phone:'',stage:'Interested',date:'',notes:'Fictional lead for training.'}]))say('Fictional examples loaded.')};
$('export').onclick=()=>{if(readBlocked){say('Cannot export because storage could not be read.');return}const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,leads:data},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='kerala-msme-crm-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Backup exported. Keep it private.')};
$('restore').onclick=()=>$('file').click();
$('file').onchange=async()=>{const file=$('file').files[0];$('file').value='';if(!file)return;
  try{if(file.size>8000000)throw Error('Backup exceeds 8 MB.');const v=JSON.parse(await file.text());if(v?.version!==1)throw Error('Unsupported backup format.');const next=normalize(v.leads);
    if(confirm('Replace all current enquiries with '+next.length+' backup records?')&&commit(next)){reset();say('Backup restored.')}
  }catch(e){say(e.message+' No changes were saved.')}};
function makePrompt(){
  $('prompt').value='Write a short, polite follow-up in '+$('language').value+' for a Kerala small business. Pipeline stage: '+selected.stage+'. Follow-up timing: '+when(selected)+'. Use [Customer name] and [Business name] placeholders, ask one clear question, and do not invent prices, dates, offers, or commitments. Return one message for staff review.';
}
$('language').onchange=makePrompt;
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('prompt').value);$('draftStatus').textContent='Copied.'}catch{$('prompt').select();$('draftStatus').textContent='Text selected. Copy it using your device.'}};
$('closeDraft').onclick=()=>$('draft').close();
render();
