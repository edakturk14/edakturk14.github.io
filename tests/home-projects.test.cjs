const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const source = readFileSync(require('node:path').join(__dirname, '../home-projects.js'), 'utf8');

function setup({desktop=true,reduced=false}={}) {
  const document = new EventTarget();
  const wide = Object.assign(new EventTarget(),{matches:desktop});
  const preference = {matches:reduced};
  const window = {matchMedia:query=>query.includes('min-width')?wide:preference};
  const names = ['Batches','Web2 to Web3','Newsletter','AI builder bounty program'];
  const animations = [];
  const links = names.map((_,i)=>({focus:()=>{document.activeElement=links[i];}}));
  const statics = names.map(()=>({hidden:false}));
  const buttons = names.map((name,i)=>{
    const button = Object.assign(new EventTarget(),{hidden:true,attributes:{}});
    button.setAttribute=(key,value)=>{button.attributes[key]=value;};
    button.getAttribute=key=>button.attributes[key];
    button.querySelector=()=>({textContent:name});
    button.focus=()=>{document.activeElement=button;};
    return button;
  });
  const cards=names.map((_,i)=>({querySelector:selector=>selector==='a'?links[i]:statics[i]}));
  const panels=names.map((_,i)=>({hidden:i!==0,querySelector:()=>({animate:()=>animations.push(i)})}));
  const preview={hidden:true},status={},classes=new Set();
  const root={
    classList:{toggle:(name,on)=>on?classes.add(name):classes.delete(name)},
    querySelectorAll:selector=>({'[data-project-select]':buttons,'[data-project-card]':cards,'[data-project-panel]':panels})[selector],
    querySelector:selector=>({'[data-project-preview]':preview,'[data-project-status]':status})[selector],
  };
  document.querySelector=()=>root;
  vm.runInNewContext(source,{document,window,AbortController});
  function click(i){buttons[i].dispatchEvent(new Event('click'));}
  function key(i,key,extras={}) {
    const event=new Event('keydown',{cancelable:true});
    Object.assign(event,{key,...extras});
    buttons[i].dispatchEvent(event);
    return event;
  }
  function resize(desktop){wide.matches=desktop;wide.dispatchEvent(new Event('change'));}
  return {document,buttons,panels,preview,status,classes,statics,links,animations,click,key,resize};
}

test('manual project selection starts at Batches and keeps exactly one matching image, link panel and pressed control',()=>{
  const s=setup();
  assert.equal(s.animations.length,0);
  assert.equal(s.panels.filter(p=>!p.hidden).length,1);
  assert.equal(s.buttons[0].getAttribute('aria-pressed'),'true');
  for(const i of [2,3,1,0]) {
    s.click(i);
    assert.equal(s.panels.findIndex(p=>!p.hidden),i);
    assert.deepEqual(s.buttons.map(b=>b.getAttribute('aria-pressed')),['0','1','2','3'].map((_,j)=>String(i===j)));
    assert.equal(s.animations.at(-1),i);
  }
});

test('keyboard selection retains focus, supports bounds and leaves modified shortcuts native',()=>{
  const s=setup({reduced:true});
  assert.equal(s.key(0,'ArrowRight').defaultPrevented,true);
  assert.equal(s.document.activeElement,s.buttons[2]);
  assert.equal(s.panels[2].hidden,false);
  s.key(2,'ArrowDown');assert.equal(s.document.activeElement,s.buttons[3]);
  s.key(3,'ArrowLeft');assert.equal(s.document.activeElement,s.buttons[1]);
  s.key(1,'ArrowUp');assert.equal(s.document.activeElement,s.buttons[0]);
  s.key(0,'End');assert.equal(s.document.activeElement,s.buttons[3]);
  s.key(3,'ArrowRight');assert.equal(s.document.activeElement,s.buttons[3]);
  s.key(3,'Home');assert.equal(s.document.activeElement,s.buttons[0]);
  assert.equal(s.key(0,'ArrowRight',{ctrlKey:true}).defaultPrevented,false);
  assert.equal(s.panels[0].hidden,false);
  assert.equal(s.animations.length,0);
});

test('compact layouts expose all four static cards and links without a carousel, preserving focus on resize',()=>{
  const s=setup({desktop:false});
  assert.equal(s.preview.hidden,true);
  assert.ok(s.statics.every(card=>!card.hidden));
  assert.ok(s.buttons.every(button=>button.hidden));
  s.resize(true);
  assert.equal(s.preview.hidden,false);
  assert.ok(s.statics.every(card=>card.hidden));
  s.buttons[2].focus();
  s.resize(false);
  assert.equal(s.document.activeElement,s.links[2]);
});

test('soft navigation aborts old click and media handlers and reconnects once',()=>{
  const s=setup();
  s.document.dispatchEvent(new Event('site:before-render'));
  s.click(3);assert.equal(s.panels[0].hidden,false);
  s.document.dispatchEvent(new Event('site:page-ready'));
  s.click(3);
  assert.equal(s.panels[3].hidden,false);
  assert.equal(s.animations.length,1);
});

test('homepage reuses exact project records and the three most recent published posts without summaries or new assets',async()=>{
  const {items}=await import('../content/gallery.mjs');
  const {archiveWriting}=await import('../content/writing.mjs');
  const html=readFileSync('index.html','utf8');
  const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ids=['batches','web2-web3','bg-newsletter','hyperlane-mcp'];
  assert.deepEqual([...html.matchAll(/data-project-card aria-labelledby="home-project-([^"]+)"/g)].map(m=>m[1]),ids);
  for(const id of ids){
    const item=items.find(p=>p.id===id);
    assert.ok(html.includes(escape(item.title)));
    assert.ok(html.includes(escape(item.description)));
    for(const [label,url] of item.links){
      assert.ok(html.includes('href="'+escape(url)+'"'));
      assert.ok(html.includes(escape(label)));
    }
  }
  const latest=html.match(/<ul class="home-writing-list">([\s\S]*?)<\/ul>/)[1];
  assert.equal((latest.match(/class="home-writing-row"/g)||[]).length,3);
  assert.ok(!latest.includes('<img'));
  let previous=-1;
  for(const post of archiveWriting.slice(0,3)){
    const position=latest.indexOf(escape(post.title));
    assert.ok(position>previous);previous=position;
    assert.ok(latest.includes('href="'+escape(post.url)+'"'));
    assert.ok(latest.includes('datetime="'+post.publishedAt+'"'));
  }
});
