try {
 const response=await fetch('/admin/config.json',{cache:'no-store'});if(!response.ok)throw Error();
 const config=await response.json();const url=new URL(config.origin);
 if(url.protocol!=='https:'||url.origin!==config.origin||url.hostname.endsWith('.invalid'))throw Error();
 location.replace(url.origin+'/');
}catch{document.querySelector('#status').textContent='Online administration is awaiting configuration. No authentication or private content is hosted on this website.';}
