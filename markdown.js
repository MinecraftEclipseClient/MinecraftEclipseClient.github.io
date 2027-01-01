function appendInline(target, value) {
  const markup = /(!?)\[([^\]\n]+)\]\(([^\s)]+)\)|`([^`\n]+)`|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g;
  let previous = 0;
  for (const match of value.matchAll(markup)) {
    target.append(value.slice(previous, match.index));
    previous = match.index + match[0].length;
    if (match[2]) {
      let url;
      try {
        const candidate = new URL(match[3], location.origin);
        if ((candidate.protocol === 'https:' || candidate.origin === location.origin) && !candidate.username && !candidate.password &&
            (/^https:\/\//.test(match[3]) || /^\/(?!\/)/.test(match[3]))) url = candidate;
      } catch { /* An unsafe or malformed link is rendered as text. */ }
      if (!url || match[1]) target.append(match[2]);
      else {
        const link=document.createElement('a'); link.href=url.href; link.textContent=match[2]; target.append(link);
      }
    } else {
      const item=document.createElement(match[4]?'code':match[5]?'strong':'em');
      item.textContent=match[4]??match[5]??match[6]; target.append(item);
    }
  }
  target.append(value.slice(previous));
}
export function markdown(source) {
  const output=document.createDocumentFragment();
  const lines=source.slice(0,160_000).replace(/\r/g,'').split('\n');
  let list, quote, fence=null, paragraph=[];
  const flush=()=>{if(paragraph.length){const node=document.createElement('p');appendInline(node,paragraph.join(' '));output.append(node);paragraph=[];}};
  for (const line of lines) {
    if (line.startsWith('```')) {
      flush(); list=null; quote=null;
      if(fence){output.append(fence.parentNode);fence=null;}
      else {const pre=document.createElement('pre');fence=document.createElement('code');pre.append(fence);}
      continue;
    }
    if(fence){fence.append(line+'\n');continue;}
    const heading=/^(#{1,5})\s+(.+)$/.exec(line);
    const bullet=/^\s*([-*]|\d+\.)\s+(.+)$/.exec(line);
    if(heading){flush();list=null;quote=null;const node=document.createElement('h'+(heading[1].length+1));appendInline(node,heading[2]);output.append(node);}
    else if(bullet){flush();quote=null;const kind=bullet[1].length>1?'ol':'ul';if(list?.localName!==kind){list=document.createElement(kind);output.append(list);}const item=document.createElement('li');appendInline(item,bullet[2]);list.append(item);}
    else if(line.startsWith('> ')){flush();list=null;if(!quote){quote=document.createElement('blockquote');output.append(quote);}const item=document.createElement('p');appendInline(item,line.slice(2));quote.append(item);}
    else {list=null;quote=null;if(line.trim())paragraph.push(line.trim());else flush();}
  }
  if(fence)output.append(fence.parentNode);flush();return output;
}
