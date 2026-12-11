import {marked} from 'marked';
import DOMPurify from 'dompurify';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export function parseNotes(text,count) {
  const result=new Map();let key=null,lines=[];
  function flush(){
    if(key===null)return;
    if(result.has(key))throw Error('讲解有重复的页码或章末例题标题，请核对。');
    result.set(key,lines.join('\n').trim());lines=[];
  }
  let fence='';
  for(const line of text.replace(/^\uFEFF/,'').split(/\r?\n/)) {
    const mark=line.match(/^\s*(`{3,}|~{3,})/);
    if(mark) fence=fence?(mark[1][0]===fence[0]&&mark[1].length>=fence.length?'':fence):mark[1];
    const header=!fence&&line.match(/^\s*(?:#{1,6}\s*)?(?:\*\*)?(?:第\s*(\d+)\s*页|(?:Page\s+|P\.?\s*)(\d+))\s*(?:\*\*)?(?:\s*[｜|:：·—-]\s*(.*))?\s*$/i);
    if(header) {
      flush(); key=Number(header[1]||header[2]);
      if(key<1||key>count)throw Error('讲解中的第 '+key+' 页超出课件范围（1–'+count+'）。');
      if(header[3])lines.push('## '+header[3]);
    } else if(!fence&&/^\s*(?:#{1,6}\s*)?(?:章末例题|Exercises)\s*$/i.test(line)){flush();key=0;}
    else if(key!==null)lines.push(line);
  }
  flush();
  if(!result.size&&text.trim()){
    if(count===1) result.set(1,text.trim());
    else throw Error('请用「第 1 页」「第 2 页」分段。可先导入课件，再逐页填写讲解。');
  }
  return result;
}
export function renderNotes(el,source) {
  const math=[];const prefix='FORMULA'+crypto.randomUUID().replaceAll('-','');
  const text=source.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\((.+?)\\\)|\$([^\s$][^$\n]*?)\$/g,(all,a,b,c,d)=>{
    math.push([a??b??c??d,a!==undefined||b!==undefined]);return prefix+(math.length-1)+'END';
  });
  const clean=DOMPurify.sanitize(marked.parse(text),{ALLOWED_TAGS:['h1','h2','h3','h4','p','br','hr','strong','em','ul','ol','li','blockquote','code','pre','table','thead','tbody','tr','th','td','del','sub','sup'],ALLOWED_ATTR:[]});
  el.innerHTML=clean.replace(new RegExp(prefix+'(\\d+)END','g'),(_,n)=>katex.renderToString(math[n][0],{displayMode:math[n][1],throwOnError:false,trust:false,strict:'ignore'}));
}
