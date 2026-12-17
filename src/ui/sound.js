import {modal,head,$,all} from './hud.js'
import {levels} from '../audio/soundscape.js'
export function soundButtons(audio){
 for(const b of all('.musicKey')){
   b.setAttribute('title','声音设置 · V')
   b.classList.toggle('quiet',audio.prefs.mute||audio.prefs.master===0)
   b.querySelector('span').textContent=b.classList.contains('quiet')?'已静音':'声音'
 }
}
export function soundSettings(audio){
 const opts=[['master','总音量'],['music','背景音乐'],['world','城市与室内'],['steps','自己的脚步'],['ui','交互与提示']]
 const rows=opts.map(([k,n])=>'<label class="mixrow">'+n+'<input type="range" min="0" max="100" step="1" data-mix="'+k+'" value="'+audio.prefs[k]+'"><output>'+audio.prefs[k]+'%</output></label>').join('')
 modal(head('SOUND   /   SHANGHAI','声音设置')+
  '<div class="listenBar"><div><small>当前曲目　·　原创钢琴曲</small><strong>《'+audio.track()+'》</strong></div><button id="quiet"></button></div>'+rows+
  '<p class="muted" id="soundNote"></p><div class="actions"><button id="sample">试听接单声</button><button id="mixDefault">恢复默认</button><button class="primary" data-act="close">完成</button></div>'+
  '<details><summary>音乐和实录素材</summary><p>《梧桐初晴》与《江面晚灯》使用 Alexander Holm 的 Salamander Grand Piano V3 钢琴单音（CC BY 3.0），经移调、编辑、编曲与混音。环境和动作录音来自 Freesound 的 CC0 素材，按场景节选处理。详细来源见随包《声音制作表》。音乐和音效可离线播放。</p><a href="https://sfzinstruments.github.io/pianos/salamander/" target="_blank" rel="noopener noreferrer">钢琴音色来源</a>　<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a></details>','mixer')
 function refresh(){
   const off=audio.prefs.mute
   $('#quiet').textContent=off?'取消静音':'全部静音'
   $('#quiet').setAttribute('aria-pressed',String(off))
   const note=off||!audio.prefs.master?'当前处于静音状态。':audio.prefs.music===0?'背景音乐已关闭。':'随游戏时间切换曲目。'
   $('#soundNote').textContent=audio.available()?note+'设置即时生效，按 V 可以再次打开。':'当前浏览器未能开启声音。仍可继续游玩。'
   $('#sample').disabled=off||!audio.prefs.master||!audio.prefs.ui
   for(const input of all('[data-mix]')){
     input.value=audio.prefs[input.dataset.mix]
     input.nextElementSibling.textContent=input.value+'%'
   }
   soundButtons(audio)
 }
 for(const input of all('[data-mix]')){
   input.oninput=()=>{audio.set({[input.dataset.mix]:Number(input.value)});refresh()}
   input.onchange=()=>{
     if(input.dataset.mix==='steps')audio.one('stone1',.8,.1,1,0,'steps')
     if(input.dataset.mix==='world')audio.one('cup',.45,.2,1,0,'world')
     if(input.dataset.mix==='ui')audio.one('confirm')
   }
 }
 $('#sample').onclick=()=>audio.one('take')
 $('#mixDefault').onclick=()=>{audio.set(levels);refresh();audio.one('confirm')}
 $('#quiet').onclick=()=>{audio.set({mute:!audio.prefs.mute});refresh()}
 refresh()
}
