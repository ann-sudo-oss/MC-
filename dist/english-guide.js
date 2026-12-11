/* English reference pages use the same registry, recipes and loot data as the atlas. */
(()=>{
 const categories={'全部':'All','生物':'Mobs','方块':'Blocks','物品':'Items','装备':'Equipment','武器':'Weapons','工具':'Tools','生物群系':'Biomes','其他实体':'Entities','特殊方块':'Special blocks'};
 const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const entries=()=>typeof data!=='undefined'?data:window.atlasData||[];
 const title=s=>String(s||'').replace(/^minecraft:/,'').replace(/[_/]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
 const entry=k=>entries().find(x=>x.key===String(k).replace(/^minecraft:/,''));
 const name=k=>entry(k)?.en||title(k);
 const read=t=>`<button class="read-english" data-pronounce="${h(t)}" aria-label="Read aloud: ${h(t)}">${h(t)} <span aria-hidden="true">🔊</span></button>`;
 const section=(label,body)=>`<section class="lesson-section"><h3>${read(label)}</h3>${body}</section>`;
 const list=items=>items.length?`<ul>${items.map(x=>`<li>${x}</li>`).join('')}</ul>`:'';
 let selected='All',query='',source='all',rate=1;
 const specialNotes={firework_rocket:'Craft paper with one to three gunpowder. Add firework stars for explosion effects. The amount of gunpowder affects flight duration.',firework_star:'Craft gunpowder with dye and optional effect ingredients. Craft the star with more dye to add a fade color.',written_book:'Copy a written book by crafting it with a book and quill. Copy generations are limited.',filled_map:'Copy, scale or lock a map at a cartography table. You can also surround a map with paper to scale it.',shield:'Craft a shield with a banner to add a pattern. Decoration does not change its base properties.',enchanted_book:'Obtain by enchanting a book, looting structures, fishing or trading with villagers. Use an anvil to combine compatible enchantments.',potion:'Recipes depend on the potion contents. The brewing stand requires blaze powder as fuel.',splash_potion:'Brew a regular potion with gunpowder to make a splash potion.',lingering_potion:"Brew a splash potion with dragon's breath to make a lingering potion."};
 const visualNotes={barrier:'A barrier is invisible when placed, but blocks movement. The red prohibition sign is an item icon or position marker, not a six-sided surface texture.',air:'An invisible empty block without a visible surface or texture.',cave_air:'Invisible air used in cave generation. It has no independent texture.',void_air:'Invisible air used outside the world bounds. It has no independent texture.',light:'The light block is invisible in the world. Any position marker is only an editing aid.',structure_void:'Structure void has no physical surface. Its marker is an editing aid.',bubble_column:'A bubble column is a water effect, not a solid block. Soul sand pushes entities up; magma blocks pull them down.',moving_piston:'A temporary block during piston movement. Its appearance depends on the block being moved.',water:'Water is rendered as a transparent fluid. Its color varies by biome.'};
 const acquisitionTranslations=new Map();
 window.registerEnglishAcquisition=(pairs)=>pairs.forEach(([a,b])=>acquisitionTranslations.set(a,b));
 function englishAcquisition(d){return acquisitionTranslations.get(d.acquisition)||d.acquisitionEn||(/^[\x00-\x7F]*$/.test(d.acquisition||'')?d.acquisition:'');}
 function getDialog(){
  let dlg=document.querySelector('#english-reference');if(dlg)return dlg;
  dlg=document.createElement('dialog');dlg.id='english-reference';dlg.className='english-reference';
  dlg.innerHTML=`<header class="english-guide-header"><div><small>MINECRAFT · ENGLISH EDITION</small><h2>学英语 <span>Learn English</span></h2><p>完整英文图鉴 · 点击英文句子听朗读</p></div><button data-guide-close aria-label="Close English guide">×</button></header><div class="english-guide-toolbar"><input id="guide-search" type="search" aria-label="Search English guide" placeholder="Search in English or Chinese / 搜索"><select id="guide-source" aria-label="Content source"><option value="all">All sources · 全部来源</option><option value="vanilla">Minecraft</option><option value="mods">Added mods · 已添加模组</option></select><select id="guide-speed" aria-label="Reading speed"><option value="0.65">Slow · 慢速</option><option value="1" selected>Normal · 正常</option><option value="1.35">Fast · 快速</option></select></div><nav id="guide-categories" aria-label="English categories"></nav><main id="guide-content"></main>`;
  document.body.append(dlg);
  dlg.querySelector('#guide-search').oninput=e=>{query=e.target.value;renderCatalog()};
  dlg.querySelector('#guide-source').onchange=e=>{source=e.target.value;renderCatalog()};
  dlg.querySelector('#guide-speed').onchange=e=>{rate=Number(e.target.value);window.atlasEnglish?.setRate(rate)};
  dlg.addEventListener('close',()=>window.speechSynthesis?.cancel());
  dlg.addEventListener('click',e=>{
   if(e.target.closest('[data-guide-close]'))dlg.close();
   const cat=e.target.closest('[data-guide-category]');if(cat){selected=cat.dataset.guideCategory;renderCatalog()}
   const item=e.target.closest('[data-guide-entry]');if(item)renderEntry(item.dataset.guideEntry);
   if(e.target.closest('[data-guide-back]'))renderCatalog();
  });return dlg;
 }
 function picture(d){return d.image?`<img src="${h(d.image)}" alt="${h(d.en)}" loading="lazy">`:`<span class="guide-placeholder">${d.category==='生物群系'?'⌁':d.visualKind==='invisible'?'◇':'▧'}</span>`;}
 function renderCatalog(){
  const dlg=getDialog(),q=query.trim().toLowerCase();
  const filtered=entries().filter(d=>(selected==='All'||(selected==='Special blocks'?d.special:d.category===selected))&&(source==='all'||(source==='mods'?d.modRecordId:!d.modRecordId))&&(!q||[d.name,d.en,d.key,d.modName].join(' ').toLowerCase().includes(q)));
  dlg.querySelector('#guide-categories').innerHTML=[['All','All'],...Object.entries(categories).filter(([k])=>k!=='全部').map(([k,v])=>[v==='Special blocks'?v:k,v])].map(([k,v])=>`<button data-guide-category="${h(k)}" aria-pressed="${selected===k}">${h(v)}</button>`).join('');
  dlg.querySelector('#guide-content').innerHTML=`<div class="guide-results">${read(`${filtered.length} entries`)}<span>选择图片进入完整英文介绍 / Select an entry</span></div><div class="english-guide-grid">${filtered.map(d=>`<article><button class="guide-card-open" data-guide-entry="${h(d.id)}">${picture(d)}<small>${h(categories[d.category]||d.category)}${d.modRecordId?' · '+h(d.modName):''}</small><h3>${h(d.en)}</h3><span>${h(d.name)}</span></button>${read(d.en)}</article>`).join('')}</div>${filtered.length?'':'<p>No matching entries. Try another search.</p>'}`;
 }
 function ingredient(v){
  if(!v)return '<span class="guide-slot empty"></span>';
  const keys=ingredientKeys(v);if(!keys.length)return '<span class="guide-slot empty"></span>';
  return `<span class="guide-slot">${keys.map(k=>{const d=entry(k);return `<span>${d?.image?`<img src="${h(d.image)}" alt="" loading="lazy">`:''}${read(name(k))}</span>`}).join('<span class="guide-or">or</span>')}</span>`;
 }
 function recipes(d,m){
  const rs=m.recipes[d.key]||[];
  const types={crafting_shaped:'Shaped crafting',crafting_shapeless:'Shapeless crafting',smelting:'Smelting',blasting:'Blasting',smoking:'Smoking',campfire_cooking:'Campfire cooking',stonecutting:'Stonecutting',smithing_transform:'Smithing upgrade',smithing_trim:'Armor trimming',brewing:'Brewing',crafting_transmute:'Crafting transformation',crafting_dye:'Dyeing',crafting_imbue:'Tipped arrows',crafting_decorated_pot:'Decorated pot',crafting_special_bannerduplicate:'Banner duplication'};
  return section('Crafting and processing',(specialNotes[d.key]?read(specialNotes[d.key]):'')+(rs.length?rs.map((r,i)=>{
   const type=r.type.replace(/^minecraft:/,''),result=r.result||r.output||{},out=typeof result==='string'?result:result.id,count=result.count||1;
   let inputs='';
   if(type==='crafting_shaped'){let cells=[];for(let y=0;y<3;y++)for(let x=0;x<3;x++){const ch=r.pattern?.[y]?.[x]||' ';cells.push(ingredient(ch===' '?null:r.key[ch]))}inputs=`<div class="guide-craft-grid">${cells.join('')}</div>`}
   else if(type==='crafting_decorated_pot')inputs=`<div class="guide-craft-grid">${[null,r.back,null,r.left,null,r.right,null,r.front,null].map(ingredient).join('')}</div>`;
   else if(type.startsWith('smithing'))inputs=[['Template',r.template],['Base equipment',r.base],['Addition',r.addition]].map(([n,v])=>`<div>${read(n)}${ingredient(v)}</div>`).join('');
   else if(type==='brewing')inputs=[['Base potion',r.input],['Brewing ingredient',r.reagent]].map(([n,v])=>`<div>${read(n)}${ingredient(v)}</div>`).join('');
   else inputs=(r.ingredients||[r.ingredient,r.input,r.material,r.target,r.dye,r.banner,r.source].filter(Boolean)).map(ingredient).join('');
   return `<details class="guide-recipe" ${i===0?'open':''}><summary>${h(types[type]||title(type))} · ${i+1}</summary><div class="guide-recipe-flow">${inputs}<div class="guide-output">${read('Result')}${read(name(out||d.key))} × ${count}</div></div>${type==='crafting_shapeless'?read('Place the ingredients in any order.'):''}${type==='brewing'?read('Fuel the brewing stand with blaze powder.'):''}${r.cookingtime?read(`Processing time: ${r.cookingtime/20} seconds. Experience: ${r.experience||0}.`):''}<code>${h(r.recipe_id||'')}</code></details>`;
  }).join(''):read('There is no fixed crafting recipe for this entry. Check its sources, interactions, trades, or creative commands below.')));
 }
 function ruleText(c){
  if(!c)return 'Default game rules';if(Array.isArray(c))return c.map(ruleText).join('; ');if(typeof c==='string')return title(c);
  const t=(c.type||c.condition||'').replace(/^minecraft:/,'');
  if(t==='all_of'||t==='any_of')return (c.terms||[]).map(ruleText).join(t==='all_of'?' and ':' or ');
  if(t==='inverted')return `Not (${ruleText(c.term)})`;
  if(t==='killed_by_player')return 'Killed by a player';
  if(t==='random_chance')return `Chance: ${Math.round(c.chance*10000)/100}%`;
  if(t==='random_chance_with_enchanted_bonus')return `Base chance: ${Math.round(c.unenchanted_chance*10000)/100}%; affected by ${title(c.enchantment)}`;
  if(t==='survives_explosion')return 'Must survive the explosion check';
  if(t==='block_state_property')return 'Block state: '+Object.entries(c.properties||{}).map(([k,v])=>`${title(k)} = ${v}`).join(', ');
  if(t==='match_tool'){const s=JSON.stringify(c);return s.includes('silk_touch')?'Requires Silk Touch':s.includes('shears')?'Requires shears':'Requires a matching tool';}
  if(t==='entity_properties'){const p=c.predicate||{},s=JSON.stringify(p);if(p['minecraft:entity_type'])return `${title(c.entity||'Target')} type: ${title(p['minecraft:entity_type']).replace('#','')}`;if(s.includes('is_on_fire'))return 'Entity must be on fire';if(s.includes('is_baby'))return 'Requires the specified baby or adult state';return 'Entity state or equipment must match the loot rules';}
  return title(t)+(c.enchantment?': '+title(c.enchantment):'');
 }
 function lootRows(table,m,path=new Set(),rules=[],effects=[]){
  if(!table)return [];if(Array.isArray(table))return table.flatMap(n=>lootRows(n,m,path,rules,effects));
  const n=table,t=(n.type||'').replace(/^minecraft:/,''),notes=[...rules,...[n.condition||n.conditions].filter(Boolean).map(ruleText)],mods=[...effects,...[n.modifier||n.functions||[]].flat()];
  if(n.pools)return n.pools.flatMap(p=>lootRows(p,m,path,notes,mods));
  if(n.entries)return n.entries.flatMap(e=>lootRows(e,m,path,[...notes,...(n.entries.length>1?['Weighted selection within a loot pool; results are not all guaranteed.']:[])],mods));
  if(n.children)return n.children.flatMap(e=>lootRows(e,m,path,notes,mods));
  if(t==='loot_table'){const ref=n.value||n.name;if(typeof ref==='object')return lootRows(ref,m,path,notes,mods);const k=String(ref).replace(/^minecraft:/,'');if(path.has(k))return [];return lootRows(m.lootTables[k],m,new Set([...path,k]),notes,mods)}
  if(t==='item'||t==='tag'){
   const k=String(n.name||n.value||n.items||'').replace(/^#?minecraft:/,''),count=mods.find(x=>String(x.function||x.type).includes('set_count'))?.count;
   const keys=t==='tag'?(m.tags[k]||[k]):[k];
   return keys.map(key=>({key,count:count===undefined?'1':typeof count==='number'?count:`${count.min??count.min_inclusive??0}–${count.max??count.max_inclusive??'?'}`,notes:[...notes,...mods.filter(x=>!String(x.function||x.type).includes('set_count')).map(x=>String(x.function||x.type).includes('enchanted_count_increase')?'Drop count is affected by '+title(x.enchantment):title(x.function||x.type))]}));
  }return [];
 }
 async function renderEntry(id){
  const d=entries().find(x=>x.id===id);if(!d)return;const dlg=getDialog(),root=dlg.querySelector('#guide-content');root.innerHTML='<p>Loading English reference…</p>';await mechanicsReady;const m=mechanics;if(!m){root.innerHTML='<p>Reference data could not be loaded. Please refresh.</p>';return}
  const itemlike=!['生物','其他实体','生物群系'].includes(d.category),sources=m.sources[d.key]||[],biomes=m.spawnBiomes[d.key]||[],blockBiomes=m.blockBiomes?.[d.key]||[],table=m.lootTables[(d.category==='方块'?'blocks/':'entities/')+d.key];
  const rows=lootRows(table,m),unique=[...new Map(rows.map(x=>[JSON.stringify(x),x])).values()];
  let description=englishAcquisition(d);
  if(!description)description=d.modRecordId?`${d.en} is ${categories[d.category]?.toLowerCase()||'content'} from ${d.modName}. Imported mod resources provide its name and appearance; gameplay recipes and loot require the mod's own data.`:`${d.en} is a Minecraft ${({'生物':'mob','方块':'block','物品':'item','装备':'piece of equipment','武器':'weapon','工具':'tool','生物群系':'biome','其他实体':'entity'})[d.category]||'entry'}.`;
  const dimensions={'主世界':'Overworld','下界':'The Nether','末地':'The End'},behaviors={'敌对生物':'Hostile mob','友好生物':'Passive mob','中立生物':'Neutral mob'};
  const facts=[['Category',categories[d.category]],['Registry ID',(d.namespace||'minecraft')+':'+d.key],['Version',d.version],['Dimension',dimensions[d.dimension]||(d.dimensions||[]).map(k=>dimensions[k]||k).join(', ')||null],['Behavior',behaviors[d.behavior]],['Maximum stack size',d.stack],['Durability',d.durability],['Temperature',d.temperature],['Precipitation',d.rain===undefined?null:d.rain?'Yes':'No']].filter(x=>x[1]!==undefined&&x[1]!==null);
  let body=section('Introduction',read(description)+(visualNotes[d.key]?`<p>${read(visualNotes[d.key])}</p>`:''))+`<div class="guide-facts">${facts.map(([a,b])=>`<div><small>${h(a)}</small>${read(String(b))}</div>`).join('')}</div>`;
  if(itemlike)body+=recipes(d,m);
  if(['方块','生物','其他实体'].includes(d.category))body+=section(d.category==='方块'?'Block drops':'Mob drops',read('Possible drops are conditional, not guaranteed. Tool enchantments, entity state and loot-pool rules can change the result.')+(unique.length?list(unique.map(x=>`${read(name(x.key))} × ${h(x.count)}<p>${read(x.notes.join('; ')||'Default game rules')}</p>`)):read('No fixed item drops are registered in the default loot table.'))+(table?`<details><summary>Complete loot rules</summary><pre>${h(JSON.stringify(table,null,2))}</pre></details>`:''));
  let acquire=description?read(description):'';
  if(sources.length)acquire+=`<h4>${read('Loot sources')}</h4>`+read('These sources may produce this item. A source does not guarantee a drop.')+list(sources.map(s=>read(s.startsWith('blocks/')?'Harvest '+name(s.split('/').at(-1)):s.startsWith('entities/')?'Dropped by '+name(s.split('/').at(-1)):title(s))));
  if(biomes.length)acquire+=`<h4>${read('Natural spawning biomes')}</h4>`+read('Light, height, terrain, structures and other game rules also affect spawning.')+list(biomes.map(b=>read(name(b))));
  if(blockBiomes.length)acquire+=`<h4>${read('World generation')}</h4>`+read('World-generation features in these biomes include this block. It may occur underground or in specific vegetation or structures.')+list(blockBiomes.map(b=>read(name(b))));
  const mining=m.mining?.[d.key];if(mining){const tools={'镐':'Pickaxe','斧':'Axe','锹':'Shovel','锄':'Hoe'};acquire+=read('Recommended tool: '+(tools[mining.tool]||title(mining.tool)))+ (mining.tier?read('Required mining tier: '+({'铁质或更高采掘等级':'Iron or better','石质或更高采掘等级':'Stone or better','钻石或更高采掘等级':'Diamond or better'}[mining.tier]||mining.tier)):'');}
  if(d.category==='生物群系')acquire+=`<h4>${read('Naturally spawning mobs')}</h4>`+list((m.biomeMobs[d.key]||[]).map(k=>read(name(k))));
  if(!sources.length&&!biomes.length&&!description)acquire+=read('Check trading, farming, transformations, interactions, or creative mode. No fixed recipe does not mean unobtainable in survival.');
  if(d.commands?.length)acquire+=`<h4>${read('Creative mode and commands')}</h4>`+read('Requires cheats or command permissions. Give grants items, setblock places blocks, summon creates entities, and locate finds a biome.')+list(d.commands.map(cmd=>`<code>${h(cmd)}</code>`));
  body+=section('How to obtain and where to find',acquire);
  const trades=m.trades?.[d.key]||[];if(trades.length)body+=section('Villager trading',read('Prices and availability depend on profession, level, demand, reputation, variants and enchantments.')+list(trades.map(t=>`${read(title(t.trade_id))}<div>${read(name(t.wants?.id))} × ${h(typeof t.wants?.count==='number'?t.wants.count:'variable')}${t.additional_wants?' + '+read(name(t.additional_wants.id)):''} → ${read(name(t.gives?.id))} × ${h(t.gives?.count||1)}</div>`)));
  const states=m.states[d.key];if(states)body+=section('Block states and variants',read('Facing, growth stage and waterlogging are states of the same block, not separate registry entries.')+list(Object.entries(states[0]||{}).map(([k,v])=>`${read(title(k))}: ${h(v.join(' / '))}; default: ${h(states[1]?.[k])}`)));
  root.innerHTML=`<button class="guide-back" data-guide-back>Back to English collection · 返回列表</button><div class="guide-entry-header">${picture(d)}<div><small>${h(categories[d.category])}${d.modName?' · '+h(d.modName):''}</small><h2>${read(d.en)}</h2><p class="guide-chinese-name">${h(d.name)}</p><a href="https://minecraft.wiki/w/${encodeURIComponent(d.en.replaceAll(' ','_'))}" target="_blank" rel="noopener">English Minecraft Wiki</a></div></div>${body}`;
  root.scrollIntoView({block:'start'});
 }
 document.addEventListener('click',e=>{if(e.target.closest('#english-learning-open')){e.preventDefault();e.stopImmediatePropagation();document.querySelector('#english-study')?.close();const dlg=getDialog();renderCatalog();if(!dlg.open)dlg.showModal()}},true);
 window.openEnglishGuide=()=>{const d=getDialog();renderCatalog();d.showModal()};
})();
