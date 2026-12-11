import './style.css';
import {example,exampleNotes,exampleExercises,exampleTitles,slideMarkup,graph} from './example.js';
import {read,write,saveNote,saveDeck,removeDeck} from './storage.js';
import {parseNotes,renderNotes} from './notes.js';
import {openDocument} from './documents.js';

const $=id=>document.getElementById(id);
const shelf=new Map([[example.id,example]]);
let deck=example, page=1, exercises=false, doc=null, epoch=0, display=0, currentNote='', editTarget, deleteAction, toastTimer;
function toast(text){$('status').textContent=text;$('status').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('status').hidden=true,4700);}
function position(){return JSON.stringify({id:deck.id,page,exercises});}
function remember(){try{localStorage.setItem('study-position',position());}catch{}}
function statusError(error){return error?.name==='QuotaExceededError'?'浏览器空间不足，请备份后移除不用的课件。':error?.message||'操作未完成，请重试。';}
async function noteFor(d,n){
  const saved=await read('notes',[d.id,n]).catch(err=>{if(d.id===example.id)return undefined;throw err;});
  return saved??(d.type==='example'?(n===0?exampleExercises:exampleNotes[n-1]):'');
}
function scope(){
  const box=document.createElement('div');box.className='scope';box.innerHTML='<label>电压增益 <input aria-label="电压增益" type="range" min="1" max="10" step="0.5" value="5"><output></output></label><div class="plot"></div><p></p>';
  function draw(){const g=Number(box.querySelector('input').value);box.querySelector('output').value=g+' 倍';box.querySelector('.plot').innerHTML=graph(g,true);
    box.querySelector('p').textContent='输出峰值 '+(20*g)+' mV，'+(g<7.5?'低于':g===7.5?'刚好达到':'超过')+' 150 mV 门槛。';}
  box.oninput=draw;draw();$('demo').append(box);
}
async function refreshNotes(token){
  const n=exercises?0:page;
  const value=await noteFor(deck,n);
  if(token!==display)return;
  currentNote=value;$('note').replaceChildren();$('demo').replaceChildren();
  if(value.trim())renderNotes($('note'),value);else $('note').textContent=n?'本页还没有讲解。点「添加讲解」写下你的笔记。':'还没有章末例题，可以在这里添加题目和解答。';
  if(value.trim()&&deck.type==='example'&&n===4)scope();
  $('edit').textContent=value.trim()?(n?'编辑讲解':'编辑例题'):(n?'添加讲解':'添加例题');
  $('deleteNote').hidden=!value.trim();$('deleteNote').textContent=n?'删除本页讲解':'删除章末例题';$('edit').disabled=false;$('reading').scrollTop=0;
}
async function turn(n,showExercises=false){
  const token=++display;page=Math.min(deck.count,Math.max(1,n||1));exercises=showExercises;
  $('edit').disabled=true;$('deleteNote').hidden=true;
  $('num').value=page;$('num').max=deck.count;$('count').textContent=deck.count;
  $('prev').disabled=page===1;$('next').disabled=page===deck.count;$('bar').style.width=(100*page/deck.count)+'%';
  $('folio').textContent=exercises?'章末例题':'第 '+page+' 页';$('noteTab').setAttribute('aria-pressed',!exercises);$('exTab').setAttribute('aria-pressed',exercises);
  $('note').replaceChildren();$('demo').replaceChildren();remember();
  const mount=document.createElement('div');mount.className='slideMount';$('stage').replaceChildren(mount);
  const notes=refreshNotes(token);
  try{
    if(deck.type==='example')mount.innerHTML=slideMarkup(page);
    else if(doc)await doc.draw(page,mount);
  }catch(e){if(token===display)mount.textContent='这一页未能预览。'+statusError(e);}
  await notes;
}
async function openDeck(d,n=1,ex=false){
  const token=++epoch;++display;
  if(doc){const old=doc;doc=null;await old.close();}
  if(token!==epoch)return;
  deck=d;$('title').textContent=d.name;$('kind').textContent=d.id===example.id?'模电示例 · 4 页':'我的课件 · '+d.count+' 页';
  document.title=d.name+' · 期末复习阅读器';
  if(d.type!=='example'){
    const host=document.createElement('div');$('stage').replaceChildren(host);
    const file=await read('files',d.id);if(!file)throw Error('无法读取原文件，请重新导入。');
    const opened=await openDocument(file,d.type,host);
    if(token!==epoch){await opened.close();return;}doc=opened;
  }
  await turn(n,ex);
}
$('prev').onclick=()=>turn(page-1);$('next').onclick=()=>turn(page+1);
function jump(){const n=Number($('num').value);if(Number.isInteger(n)&&n>0)turn(n);else $('num').value=page;}
$('num').onchange=jump;$('num').onkeydown=e=>{if(e.key==='Enter'){$('num').blur();}};
$('noteTab').onclick=()=>turn(page);$('exTab').onclick=()=>turn(page,true);
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
  if(e.key==='ArrowLeft'&&page>1){e.preventDefault();turn(page-1);}
  if(e.key==='ArrowRight'&&page<deck.count){e.preventDefault();turn(page+1);}
});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('zoom').onclick=async()=>{
  $('largeTitle').textContent=deck.name+' · 第 '+page+' 页';$('zoomDialog').showModal();
  if(deck.type==='example')$('large').innerHTML=slideMarkup(page);
  else if(doc)await doc.draw(page,$('large'));
};
$('zoomDialog').addEventListener('close',()=>{if(deck.type==='pptx')turn(page,exercises);$('large').replaceChildren();});
$('edit').onclick=()=>{
  editTarget={id:deck.id,n:exercises?0:page,before:currentNote};
  $('editTitle').textContent=exercises?'编辑章末例题':'编辑第 '+page+' 页讲解';
  $('editContext').textContent=deck.name;$('editor').value=currentNote;$('editMessage').textContent='';
  $('editDialog').showModal();$('editor').focus();
};
$('editForm').onsubmit=async e=>{
  e.preventDefault();const value=$('editor').value.trim();if(!value){$('editMessage').textContent='请输入讲解。移除整页内容可用「删除」按钮。';return;}
  $('save').disabled=true;
  try{await saveNote(editTarget.id,editTarget.n,value);$('editDialog').close();await turn(page,exercises);toast('修改已保存在当前浏览器');}
  catch(err){$('editMessage').textContent=statusError(err);}finally{$('save').disabled=false;}
};
function confirmDelete(title,detail,action){$('confirmTitle').textContent=title;$('confirmText').textContent=detail;deleteAction=action;$('confirmDialog').showModal();}
$('confirmDelete').onclick=async()=>{
  $('confirmDelete').disabled=true;
  try{await deleteAction();$('confirmDialog').close();}
  catch(e){$('confirmText').textContent=statusError(e);}finally{$('confirmDelete').disabled=false;}
};
$('deleteNote').onclick=()=>{
  const id=deck.id,n=exercises?0:page;
  confirmDelete(exercises?'删除章末例题？':'删除第 '+n+' 页讲解？','将从你的浏览器移除《'+deck.name+'》的这段内容。',async()=>{
    await saveNote(id,n,'');await turn(page,exercises);toast('已删除，可以重新添加讲解');
  });
};
function showShelf(){
  const list=$('shelf');list.replaceChildren();
  for(const d of shelf.values()){
    const row=document.createElement('div');row.className='shelf-item';
    const open=document.createElement('button'),label=document.createElement('small');open.textContent=d.name;label.textContent=(d.id===example.id?'模电示例':'本机导入')+' · '+d.count+' 页';
    open.append(label);open.onclick=()=>{$('libraryDialog').close();openDeck(d).catch(e=>toast(statusError(e)));};row.append(open);
    if(d.id!==example.id){const del=document.createElement('button');del.textContent='移除';del.onclick=()=>confirmDelete('移除整份课件？','《'+d.name+'》的原文件、逐页讲解和例题将一并从当前浏览器删除。',async()=>{
      await removeDeck(d.id);shelf.delete(d.id);if(deck.id===d.id)await openDeck(example);showShelf();toast('已移除课件');});row.append(del);}
    list.append(row);
  }
}
$('books').onclick=()=>{showShelf();$('libraryDialog').showModal();};
$('import').onclick=()=>{$('importMessage').textContent='';$('importDialog').showModal();};
$('file').onchange=()=>{$('noteFields').hidden=/\.zip$/i.test($('file').files[0]?.name||'');};
async function loadPack(file){
  const {default:JSZip}=await import('jszip');
  const zip=await JSZip.loadAsync(file);
  if(!zip.file('study-pack.json'))throw Error('请选择本网站导出的复习包 ZIP。');
  const manifest=JSON.parse(await zip.file('study-pack.json').async('string'));
  if(manifest.version!==1||!['example','pdf','pptx'].includes(manifest.type))throw Error('不支持此复习包版本。');
  const notes=new Map();
  for(const [k,v] of Object.entries(manifest.notes||{})){
    const n=Number(k);if(!Number.isSafeInteger(n)||n<0||typeof v!=='string')throw Error('复习包讲解格式有误。');notes.set(n,v);
  }
  const type=manifest.type,entry=zip.file('source.'+type);
  if(type!=='example'&&!entry)throw Error('复习包缺少原课件。');
  return {type,notes,name:String(manifest.name||'导入的复习包'),file:entry?await entry.async('blob'):new Blob()};
}
$('importForm').onsubmit=async e=>{
  e.preventDefault();const chosen=$('file').files[0];if(!chosen)return;
  $('submitImport').disabled=true;$('importMessage').textContent='正在本机读取课件…';let opened;
  const staging=document.createElement('div');staging.className='staging';document.body.append(staging);
  try{
    const ext=chosen.name.toLowerCase().split('.').pop();
    const incoming=ext==='zip'?await loadPack(chosen):{name:chosen.name.replace(/\.[^.]+$/,''),type:ext,file:chosen};
    let count=example.count;
    if(incoming.type!=='example'){
      if(!['pdf','pptx'].includes(incoming.type))throw Error('请选择 PDF、PPTX 或本站复习包。');
      opened=await openDocument(incoming.file,incoming.type,staging);count=opened.count;
    }
    if(!count)throw Error('原课件没有可阅读的页。');
    let notes=incoming.notes;
    if(!notes){const file=$('notesFile').files[0],paste=$('paste').value;if(file&&paste.trim())throw Error('讲解文件与粘贴正文请选择一种。');notes=parseNotes(file?await file.text():paste,count);}
    if([...notes.keys()].some(n=>n>count))throw Error('复习包中的讲解超出课件页数。');
    const item={id:crypto.randomUUID(),count,name:incoming.name,type:incoming.type};
    await saveDeck(item,incoming.file,notes);shelf.set(item.id,item);
    $('importDialog').close();$('importForm').reset();$('noteFields').hidden=false;await openDeck(item);
    toast('已导入 '+count+' 页课件');
  }catch(err){$('importMessage').textContent=statusError(err);if(!$('importDialog').open)toast(statusError(err));}
  finally{if(opened)await opened.close();staging.remove();$('submitImport').disabled=false;}
};
$('export').onclick=async()=>{
  const d=deck;$('export').disabled=true;
  try{
    const {default:JSZip}=await import('jszip'),zip=new JSZip(),notes={};
    await Promise.all(Array.from({length:d.count+1},async(_,i)=>notes[i]=await noteFor(d,i)));
    zip.file('study-pack.json',JSON.stringify({version:1,name:d.name,type:d.type,notes}));
    if(d.type!=='example')zip.file('source.'+d.type,await read('files',d.id));
    zip.file('逐页讲解.md',Array.from({length:d.count},(_,i)=>'第 '+(i+1)+' 页\n\n'+notes[i+1]).join('\n\n')+'\n\n章末例题\n\n'+notes[0]);
    zip.file('如何阅读.txt','访问 https://wilbur-will.github.io/slide-study-reader/ ，点击「导入课件」并选择整个 ZIP，即可继续阅读和编辑。');
    const url=URL.createObjectURL(await zip.generateAsync({type:'blob'}));const a=document.createElement('a');a.href=url;a.download=d.name+' · 复习包.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);toast('复习包已导出，可发给同学导入');
  }catch(err){toast(statusError(err));}finally{$('export').disabled=false;}
};
async function init(){
  try{for(const d of await read('decks'))shelf.set(d.id,d);}catch{toast('本机存储不可用，仍可阅读示例。');}
  let position={};try{position=JSON.parse(localStorage.getItem('study-position'))||{};}catch{}
  await openDeck(shelf.get(position.id)||example,position.page||1,position.exercises||false);
}
init().catch(e=>toast(statusError(e)));
