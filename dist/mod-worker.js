importScripts('vendor/jszip.min.js','mod-parser.js?v=3');
self.onmessage=async e=>{try{const record=await self.ModAtlasParser.parseModArchive(e.data.buffer,e.data.meta,progress=>self.postMessage({type:'progress',progress}));self.postMessage({type:'result',record})}catch(error){self.postMessage({type:'error',message:error.message||'模组资源解析失败'})}};
