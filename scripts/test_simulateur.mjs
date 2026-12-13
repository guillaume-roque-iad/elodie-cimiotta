import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const src=(file,base)=>read(read(file).match(new RegExp('src="/(static/'+base+'[.][a-f0-9]+[.]js)"'))[1]);
const calculator=src('simulateur-outil.html','simulateur-calcul');
const parent=src('simulateur.html','simulateur-page');
for (const [key,expected] of Object.entries({debutant:'neo',conseiller:'solo',equipe:'team'})) {
 test('Selected profile, public estimate and retained opt-in: '+key,()=>{
  const base='/simulateur-outil?v=version';
  for(const old of [true,false]){
   const panel={getAttribute:()=>base,addEventListener(){}};
   const location=old?{search:'?profil='+key,hash:''}:{search:'',hash:'#profil-'+key};
   runInNewContext(parent,{document:{getElementById:()=>panel},location,URLSearchParams,window:{addEventListener(){}}});
   assert.equal(panel.src,base+'&profil='+key);
  }
  const dom=new Map();
  function element(id){
   if(!dom.has(id))dom.set(id,{querySelector:element,querySelectorAll:()=>[],addEventListener(){},classList:{add(){},remove(){},toggle(){}},style:{},elements:[],dataset:{},setAttribute(){},insertAdjacentHTML(){},remove(){},closest:()=>element('closest'),innerHTML:''});
   return dom.get(id);
  }
  const scope={document:{getElementById:element,querySelector:element,querySelectorAll:()=>[]},location:{search:'?profil='+key},URLSearchParams,sessionStorage:{getItem:()=>null},window:{addEventListener(){}},setTimeout(){},requestAnimationFrame(){}};
  const source=calculator.replace(/\}\)\(\);\s*$/,'globalThis.sample={a,commission,leadGateMarkup,calculate};})();');
  runInNewContext(source,scope);
  const {a,commission,leadGateMarkup,calculate}=scope.sample;
  assert.equal(a.profile,expected);
  assert.match(leadGateMarkup(),/tl-gross/);
  assert.match(leadGateMarkup(),/name="contact" type="checkbox" required/);
  assert.match(leadGateMarkup(),/name="newsletter" type="checkbox">/);
  assert.ok(calculate().every(r=>Number.isFinite(r.net)));
  assert.equal(Math.round(commission(10000,1).gross),6900, '10 000 HT');
  assert.equal(commission(0,0).fees,0);
  assert.equal(commission(80000,8).fees,190);
  assert.equal(commission(90000,9).fees,380);
  assert.equal(commission(110000,11).fees,860);
  assert.equal(commission(120000,12).fees,1150);
 });
}
