import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';

const script=await readFile(new URL('../admin/redirect.js',import.meta.url),'utf8');
async function redirect(config,{ok=true,offline=false}={}) {
 const status={textContent:''},destinations=[],requests=[];
 await runInNewContext('(async()=>{'+script+'})()',{
  URL,document:{querySelector:()=>status},location:{replace:value=>destinations.push(value)},
  fetch:async(...args)=>{requests.push(args);if(offline)throw Error('offline');return {ok,json:async()=>config};},
 });
 assert.equal(requests.length,1);assert.equal(requests[0][0],'/admin/config.json');assert.equal(requests[0][1].cache,'no-store');
 return {status:status.textContent,destinations};
}
test('configured administration route redirects only to the exact HTTPS origin',async()=>{
 const config=JSON.parse(await readFile(new URL('../admin/config.json',import.meta.url)));
 assert.equal(config.origin,'https://eclipse-admin.johannes-knoblich.workers.dev');
 const result=await redirect(config);assert.deepEqual(result.destinations,[config.origin+'/']);assert.equal(result.status,'');
});
test('missing, unsafe and unavailable destinations never redirect',async()=>{
 for(const config of [{origin:null},{},{origin:'http://example.com'},{origin:'https://example.com/private'},{origin:'https://user:password@example.com'},{origin:'https://setup.invalid'}]){
  const result=await redirect(config);assert.deepEqual(result.destinations,[]);assert.match(result.status,/awaiting configuration/);
 }
 for(const options of [{offline:true},{ok:false}])assert.deepEqual((await redirect({origin:'https://example.com'},options)).destinations,[]);
});
