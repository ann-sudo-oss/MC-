/* Read-only resource inspection; no classes or mod scripts are executed. */
(function(root){
const MAX_JAR=100*1024*1024,MAX_TOTAL=256*1024*1024,MAX_READ=48*1024*1024;
async function parseModArchive(buffer,meta={},progress=()=>{}){
 if(buffer.byteLength>MAX_JAR)throw Error('文件超过 100 MB，请选取单个较小的模组 JAR。');
 const zip=await root.JSZip.loadAsync(buffer),files=Object.keys(zip.files).filter(p=>!zip.files[p].dir);if(files.length>60000)throw Error('压缩包中的文件过多。');
 let total=0,readBytes=0;for(const p of files){const f=zip.files[p],size=f._data?.uncompressedSize||0;total+=size;if(total>MAX_TOTAL)throw Error('压缩包展开后超过 256 MB，未导入。');if(f.unsafeOriginalName?.split('/').includes('..'))throw Error('压缩包包含无效路径。')}
 const jsonCache=new Map(),imageCache=new Map();
 async function read(p,type='string',limit=2*1024*1024){const f=zip.file(p);if(!f)return null;const size=f._data?.uncompressedSize||0;if(size>limit)throw Error('资源文件过大：'+p);readBytes+=size;if(readBytes>MAX_READ)throw Error('读取的资源超过 48 MB，未导入。');return f.async(type)}
 async function json(p){if(jsonCache.has(p))return jsonCache.get(p);const text=await read(p);let value=null;try{if(text)value=JSON.parse(text)}catch{}jsonCache.set(p,value);return value}
 const fabric=await json('fabric.mod.json'),quilt=(await json('quilt.mod.json'))?.quilt_loader;
 const toml=await read('META-INF/neoforge.mods.toml')||await read('META-INF/mods.toml')||'';
 const fromToml=k=>{const line=toml.split(/\r?\n/).find(l=>l.trim().split(/\s*=\s*/,1)[0]===k);if(!line)return;const value=line.slice(line.indexOf('=')+1).trim();if(value[0]==='"'||value[0]==="'")return value.slice(1,value.indexOf(value[0],1))};
 const declaredId=String(fabric?.id||quilt?.id||fromToml('modId')||'').slice(0,100);
 const title=String(meta.title||fabric?.name||quilt?.metadata?.name||fromToml('displayName')||meta.filename||'本地模组').slice(0,200);
 const version=String(meta.version||fabric?.version||quilt?.version||fromToml('version')||'文件未声明版本').slice(0,100);
 const id=meta.id||'local:'+(declaredId||title);let entries=files.filter(p=>/^assets\/[^/]+\/blockstates\/.+\.json$/.test(p)&&!p.startsWith('assets/minecraft/')&&p.length<600&&!p.split('/').includes('..'));if(entries.length>10000)throw Error('方块资源超过 10,000 条，请拆分模组。');
 const itemPaths=files.filter(p=>/^assets\/[^/]+\/(?:models\/item|items)\/.+\.json$/.test(p)&&!p.startsWith('assets/minecraft/')&&p.length<600&&!p.split('/').includes('..'));if(itemPaths.length>20000)throw Error('物品资源过多，请使用较小的文件');const namespaces=[...new Set([...entries,...itemPaths].map(p=>p.split('/')[1]))],zh={},en={};
 for(const ns of namespaces){Object.assign(en,await json(`assets/${ns}/lang/en_us.json`)||{});Object.assign(zh,await json(`assets/${ns}/lang/zh_cn.json`)||{});for(const [locale,dest] of [['en_us',en],['zh_cn',zh]]){const legacy=await read(`assets/${ns}/lang/${locale}.lang`);if(legacy)for(const line of legacy.split(/\r?\n/)){const i=line.indexOf('=');if(i>0&&!line.startsWith('#'))dest[line.slice(0,i).trim()]=line.slice(i+1).trim()}}}
 function splitRef(value){let s=String(value);return s.includes(':')?s.split(':',2):['minecraft',s]}
 async function textures(model,seen=new Set()){if(!model||seen.has(model)||seen.size>16)return{};const [ns,path]=splitRef(model);if(!/^[a-z0-9_.-]+$/.test(ns)||path.split('/').includes('..'))return{};const m=await json(`assets/${ns}/models/${path}.json`)||(ns==='minecraft'?meta.vanillaModels?.[path]:null);if(!m)return{};const result=m.parent?await textures(m.parent,new Set([...seen,model])):{};Object.assign(result,m.textures||{});for(const e of m.elements||[])for(const face of Object.values(e.faces||{}))if(face.texture&&!face.texture.startsWith('#'))result.direct=face.texture;return result}
 function modelRefs(value){let out=[];if(Array.isArray(value))value.forEach(v=>out.push(...modelRefs(v)));else if(value&&typeof value==='object'){if(typeof value.model==='string')out.push(value.model);for(const [k,v]of Object.entries(value))if(k!=='model')out.push(...modelRefs(v))}return out}
 function base64(bytes){let out='';for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));return root.btoa(out)}
 async function image(ref){if(imageCache.has(ref))return imageCache.get(ref);const [ns,path]=splitRef(ref);if(path.split('/').includes('..'))return null;if(ns==='minecraft'&&!zip.file(`assets/${ns}/textures/${path}.png`)&&meta.vanillaTextures?.[path]){imageCache.set(ref,meta.vanillaTextures[path]);return meta.vanillaTextures[path]}const bytes=await read(`assets/${ns}/textures/${path}.png`,'uint8array');let result=null;if(bytes&&bytes.length>24&&bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),w=v.getUint32(16),h=v.getUint32(20);if(w>0&&h>0&&w*h<=4194304)result='data:image/png;base64,'+base64(bytes)}imageCache.set(ref,result);return result}
 async function geometry(ref,seen=new Set()){if(!ref||seen.has(ref)||seen.size>16)return{};const[ns,path]=splitRef(ref);if(path.split('/').includes('..'))return{};const m=await json(`assets/${ns}/models/${path}.json`)||(ns==='minecraft'?meta.vanillaModels?.[path]:null);if(!m)return{};const base=m.parent?await geometry(m.parent,new Set([...seen,ref])):{};return {...base,...m,textures:{...(base.textures||{}),...(m.textures||{})}}}
 function selectedModels(state){
  if(state.variants){const values=Object.values(state.variants);const choice=state.variants['']||values[0];return choice?[Array.isArray(choice)?choice[0]:choice]:[]}
  const properties={north:'true',east:'false',south:'true',west:'false',up:'true',down:'false',waterlogged:'false',powered:'false'};
  const match=c=>!c||('OR'in c?c.OR.some(match):'AND'in c?c.AND.every(match):Object.entries(c).every(([k,v])=>String(v).split('|').includes(properties[k]||'false')));
  return (state.multipart||[]).filter(p=>match(p.when)).map(p=>Array.isArray(p.apply)?p.apply[0]:p.apply);
 }
 async function model3d(refs){const parts=[];let missing=0;for(const item of refs.slice(0,16)){const ref=typeof item==='string'?item:item.model;if(!ref)continue;const m=await geometry(ref),elements=[];for(const e of (m.elements||[]).slice(0,256)){const faces={};for(const [name,f]of Object.entries(e.faces||{})){let val=f.texture,seen=new Set();while(typeof val==='string'&&val.startsWith('#')&&!seen.has(val)){seen.add(val);val=m.textures?.[val.slice(1)]}if(val&&typeof val==='object')val=val.sprite;const texture=typeof val==='string'&&!val.startsWith('#')?await image(val):null;if(texture){outputBytes+=texture.length;if(outputBytes>64*1024*1024)throw Error('模型与贴图超过 64 MB，请使用较小的文件');faces[name]={...f,texture}}else{missing++;faces[name]={...f,texture:null,color:'#e26aca',missingTexture:true}}}if(Object.keys(faces).length)elements.push({...e,faces})}if(elements.length)parts.push({elements,x:item.x||0,y:item.y||0,uvlock:!!item.uvlock})}return parts.length?{kind:'mod',parts,note:missing?`模组资源模型 · ${missing} 个面缺少外部贴图（粉色标记），可能需要依赖资源包`:'模组资源模型 · 已解析原版基础形状与各面贴图，展示一个静态状态'}:null}
 let outputBytes=0;const blocks=[];for(let index=0;index<entries.length;index++){const p=entries[index],match=p.match(/^assets\/([^/]+)\/blockstates\/(.+)\.json$/),ns=match[1],key=match[2];const state=await json(p);if(!state)continue;let preview=null,previewRef='';
  for(const model of modelRefs(state)){const tex=await textures(model);for(const k of [...new Set(['all','side','front','top','particle','texture','layer0','direct',...Object.keys(tex)])]){let val=tex[k],seen=new Set;while(typeof val==='string'&&val.startsWith('#')&&!seen.has(val)){seen.add(val);val=tex[val.slice(1)]}if(typeof val==='string'&&!val.startsWith('#')){preview=await image(val);if(preview){previewRef=val;break}}}if(preview)break}
  if(!preview)for(const ref of [`${ns}:block/${key}`,`${ns}:blocks/${key}`,`${ns}:item/${key}`]){preview=await image(ref);if(preview){previewRef=ref;break}}
  const translationKeys=[`block.${ns}.${key.replaceAll('/','.')}`,`block.${ns}.${key}`,`tile.${ns}.${key}.name`,`tile.${key}.name`];const pick=lang=>translationKeys.map(k=>lang[k]).find(v=>typeof v==='string');
  outputBytes+=(preview?.length||0)+1000;if(outputBytes>64*1024*1024)throw Error('方块预览数据超过 64 MB，未导入。请使用较小的模组文件。');
  blocks.push({id:`mod:${id}:${ns}:${key}`,key:`${ns}:${key}`,name:(pick(zh)||pick(en)||key.replaceAll('_',' ')).slice(0,200),en:(pick(en)||key).slice(0,200),category:'方块',modRecordId:id,modName:title,modVersion:version,namespace:ns,image:preview,preview:preview?'模组原始贴图预览':'自定义模型或外部资源：无法静态预览',texture:previewRef,gameVersions:meta.gameVersions||[],loaders:meta.loaders||[],sourceUrl:meta.sourceUrl||'',commands:[`/setblock ~ ~ ~ ${ns}:${key}`],resourcePath:p,model3d:await model3d(selectedModels(state))});
  if(index%20===0)progress({phase:'parse',done:index+1,total:entries.length});
 }
 const items=[],known=new Set(blocks.map(b=>b.key));
 for(const p of itemPaths){const match=p.match(/^assets\/([^/]+)\/(?:models\/item|items)\/(.+)\.json$/),ns=match[1],key=match[2],full=ns+':'+key;if(known.has(full))continue;
 const tk=[`item.${ns}.${key.replaceAll('/','.')}`,`item.${ns}.${key}`,`item.${ns}.${key}.name`,`item.${key}.name`],pick=lang=>tk.map(k=>lang[k]).find(v=>typeof v==='string');
 // Legacy model folders also contain internal animation/override models. Only expose named items there.
 if(p.includes('/models/item/')&&!pick(en)&&!pick(zh)&&!zip.file(`assets/${ns}/items/${key}.json`))continue;
 known.add(full);let preview=null,previewRef='';const obj=await json(p);const models=p.includes('/models/item/')?[`${ns}:item/${key}`]:modelRefs(obj);
 for(const model of models){const tex=await textures(model);for(const k of ['layer0','all','particle',...Object.keys(tex)]){let val=tex[k],seen=new Set();while(typeof val==='string'&&val.startsWith('#')&&!seen.has(val)){seen.add(val);val=tex[val.slice(1)]}if(typeof val==='string'&&!val.startsWith('#')){preview=await image(val);if(preview){previewRef=val;break}}}if(preview)break}
 if(!preview){previewRef=`${ns}:item/${key}`;preview=await image(previewRef)}
 const name=(pick(zh)||pick(en)||key.replaceAll('_',' ')).slice(0,200),hint=key+' '+name;
 const category=/sword|bow|spear|dagger|katana|枪|剑|弓|矛|匕首/i.test(hint)?'武器':/helmet|chestplate|leggings|boots|armor|shield|头盔|胸甲|护腿|靴|盾/i.test(hint)?'装备':/pickaxe|shovel|hoe|axe|knife|wrench|hammer|shears|rod|镐|锹|锄|斧|刀|扳手|锤|剪刀|钓竿/i.test(hint)?'工具':'物品';
 outputBytes+=(preview?.length||0)+1000;if(outputBytes>64*1024*1024)throw Error('预览数据超过 64 MB，请使用较小的模组');
 items.push({id:`mod:${id}:${ns}:${key}`,key:full,name,en:(pick(en)||key).slice(0,200),category,modRecordId:id,modName:title,modVersion:version,namespace:ns,image:preview,preview:preview?'模组原始贴图预览':'自定义模型或外部资源：无法静态预览',texture:previewRef,gameVersions:meta.gameVersions||[],loaders:meta.loaders||[],sourceUrl:meta.sourceUrl||'',commands:[`/give @s ${full}`],resourcePath:p,model3d:(await model3d(models))||(preview?{kind:'mod',parts:[{layers:[preview]}],note:'模组物品贴图生成的有厚度像素模型'}:null)});
 if(items.length%20===0)progress({phase:'parse',done:items.length,total:itemPaths.length});
 }
 return {id,title,version,declaredId:declaredId||'',gameVersions:meta.gameVersions||[],loaders:meta.loaders||[],sourceUrl:meta.sourceUrl||'',projectId:meta.projectId||null,filename:meta.filename||'',namespaces,blocks,items,parserVersion:3,addedAt:new Date().toISOString(),images:[...blocks,...items].filter(b=>b.image).length,scope:'static_resources'};
}
root.ModAtlasParser={parseModArchive};
})(typeof self!=='undefined'?self:globalThis);
