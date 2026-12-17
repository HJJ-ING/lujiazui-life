// Bundle this project's static ES module graph into one file for classroom use.
// No fetch, dynamic script generation or server at runtime.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const seen=new Map(),parts=[]
function bundle(file){
  if(seen.has(file))return seen.get(file)
  const id='module'+seen.size
  seen.set(file,id)
  let data=read(file)
  if(file==='src/audio/library.js'){
    const clips={}
    for(const path of fs.readdirSync(new URL('../audio/',import.meta.url)).sort()){
      if(path.endsWith('.mp3'))clips[path.slice(0,-4)]=fs.readFileSync(new URL('../audio/'+path,import.meta.url),'base64')
    }
    if(!clips.day||!clips.night||!clips.take)throw Error('Missing music or sound assets')
    data='export const embedded='+JSON.stringify(clips)
  }
  if(file==='src/scene/library.js'){
    const pics={}
    for(const f of fs.readdirSync(new URL('../texture/',import.meta.url)).sort())if(f.endsWith('.jpg'))
      pics[f.slice(0,-4)]='data:image/jpeg;base64,'+fs.readFileSync(new URL('../texture/'+f,import.meta.url),'base64')
    for(const f of fs.readdirSync(new URL('../texture/',import.meta.url)).sort())if(f.endsWith('.webp'))
      pics[f.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync(new URL('../texture/'+f,import.meta.url)).toString('base64')
    data='export const photos='+JSON.stringify(pics)
  }
  const exports=[]
  data=data.replace(/^import (.+?) from '(.+?)'$/gm,(_,pattern,dep)=>{
    const mod=bundle(path.posix.join(path.posix.dirname(file),dep))
    const names=pattern.startsWith('* as ')?pattern.slice(5):pattern.replaceAll(' as ',':')
    return 'const '+names+'='+mod+';'
  })
  data=data.replace(/export (const|function|class) ([\w$]+)/g,(_,type,name)=>{
    exports.push(name);return type+' '+name
  })
  data=data.replace(/export\s*\{([^}]+)\};?/g,(_,list)=>{
    for(const e of list.split(',')){
      const [a,b]=e.trim().split(/\s+as\s+/)
      if(a)exports.push(b?b+':'+a:a)
    }
    return ''
  })
  if(/^import |^export /m.test(data))throw Error('Unsupported module '+file)
  parts.push('const '+id+'=(()=>{\n'+data+'\nreturn {'+exports.join(',')+'}\n})();')
  return id
}
bundle('src/main.js')
const script='/* '+read('vendor/THREE-LICENSE.txt')+' */\ntry{\n'+parts.join('\n')+"\n}catch(e){failure('场景初始化失败，请使用启用硬件加速的 Chrome 或 Edge。 '+e.message); console.error(e)}"
const html=read('index.html').replace('<link rel="stylesheet" href="styles/main.css">',()=>'<style>'+read('styles/main.css')+'</style>')
  .replace(/if\(location\.protocol[\s\S]*?<\/script>/,()=>script.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace('<script>',"<script>\n'use strict';")
fs.writeFileSync(path.join(root,'启动游戏.html'),html)
console.log('Offline page ready:',Buffer.byteLength(html),'bytes')
