/* Verim Hesabı ortak hesaplayıcı motoru.
   Sayfa, bu dosyadan önce window.VH = {name, key, url, models, presets} tanımlar.
   Her model: label, title, unit, fields, calc(x) -> {inc, cost, I, C, N, kpis, be, levers, perYear} */
(function(){
var V=window.VH,MODELS=V.models,KEYS=Object.keys(MODELS);
var nf=function(v,d){d=d||0;return new Intl.NumberFormat('tr-TR',{maximumFractionDigits:d,minimumFractionDigits:d}).format(v)};
var tl=function(v){return nf(Math.round(v))+' TL'};
var sign=function(v){return (v>0?'+':v<0?'−':'')+nf(Math.abs(Math.round(v)))+' TL'};
var COLS=['#d1433b','#e0733a','#e9a23b','#b8566f','#8d6bb0','#5c6f9e'];
var ASG_AY=28075.5,BK_AY=10156.73,ASG=ASG_AY*12,ASG_BK=(ASG_AY+BK_AY)*12;
var mode=KEYS[0],vals={};
var defaults=function(m){var o={};MODELS[m].fields.forEach(function(g){g[1].forEach(function(f){o[f[0]]=f[3]})});return o};
try{var s=JSON.parse(localStorage.getItem(V.key)||'null');if(s&&MODELS[s.mode]){mode=s.mode;vals=s.vals||{}}}catch(e){}
var cur=function(){return Object.assign(defaults(mode),vals[mode]||{})};
var $=function(id){return document.getElementById(id)};
var form=$('form');
var modesEl=$('modes');
if(KEYS.length>1){modesEl.innerHTML=KEYS.map(function(k){return '<button type="button" data-m="'+k+'">'+MODELS[k].label+'</button>'}).join('')}
$('presets').innerHTML=(V.presets||[]).map(function(p,i){return '<button type="button" class="btn" data-p="'+i+'">'+p[0]+'</button>'}).join('');
function buildForm(){
 var x=cur();
 form.innerHTML=MODELS[mode].fields.map(function(g){return '<fieldset class="grp"><legend>'+g[0]+'</legend>'+g[1].map(function(f){var id='i-'+mode+'-'+f[0];return '<div class="row"><label for="'+id+'">'+f[1]+(f[5]?'<small>'+f[5]+'</small>':'')+'</label><div class="inp"><input id="'+id+'" data-k="'+f[0]+'" type="number" inputmode="decimal" min="0" step="'+f[4]+'" value="'+x[f[0]]+'"><span>'+f[2]+'</span></div></div>'}).join('')+'</fieldset>'}).join('');
 Array.prototype.forEach.call(modesEl.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b.dataset.m===mode)});
}
function save(){try{localStorage.setItem(V.key,JSON.stringify({mode:mode,vals:vals}))}catch(e){}}
function kfmt(k){if(k[2]==='TL')return sign(k[1]);if(k[2]==='tl')return tl(k[1]);return nf(k[1],Math.abs(k[1])<20&&k[1]%1?2:0)+' <small style="display:inline">'+k[2]+'</small>'}
var last='';
function render(){
 var M=MODELS[mode],x=cur(),r=M.calc(x);
 $('rTitle').textContent=M.title;
 $('rSub').textContent=nf(x.n)+' '+M.unit+' için, girdiğin rakamlarla';
 var net=$('net');net.textContent=sign(r.N);net.className='big '+(r.N>=0?'pos':'neg');
 $('netNote').textContent=r.N>=0?'Net kâr: gelir, giderleri karşılıyor.':'Net zarar: giderler geliri aşıyor.';
 $('sbarL').textContent=r.N>=0?'Net kâr':'Net zarar';
 $('sbarV').textContent=sign(r.N);
 $('kpis').innerHTML=r.kpis.map(function(k){return '<div class="kpi"><small>'+k[0]+'</small><strong>'+kfmt(k)+'</strong></div>'}).join('');
 var max=Math.max(r.I,r.C,1);
 var incT='<div class="track">'+r.inc.map(function(a,i){return '<i style="width:'+(Math.max(a[1],0)/max*100)+'%;background:'+(i?'#5fbf86':'var(--grn)')+'" title="'+a[0]+'"></i>'}).join('')+'</div>';
 var cosT='<div class="track">'+r.cost.map(function(a,i){return '<i style="width:'+(Math.max(a[1],0)/max*100)+'%;background:'+COLS[i%COLS.length]+'" title="'+a[0]+'"></i>'}).join('')+'</div>';
 $('bars').innerHTML='<div class="bl"><span>Gelir</span>'+incT+'<span class="v">'+tl(r.I)+'</span></div><div class="bl"><span>Gider</span>'+cosT+'<span class="v">'+tl(r.C)+'</span></div>';
 $('legend').innerHTML=r.cost.filter(function(a){return a[1]>0}).map(function(a){var i=r.cost.indexOf(a);return '<span><i style="background:'+COLS[i%COLS.length]+'"></i>'+a[0]+' %'+nf(a[1]/Math.max(r.C,1)*100)+'</span>'}).join('');
 var asg=$('asg');
 if(r.perYear===undefined){asg.hidden=true}else{
  asg.hidden=false;
  var p=r.perYear,u=M.asgUnit||M.unit;
  var h='<h3>Köyde asgari ücret için kaç '+u+'?</h3><p class="note">Hedef 2026 net asgari ücret: ayda 28.075 TL, yılda 336.906 TL. Senin emeğin hesaba dahil değil, çünkü o emeğin karşılığı zaten bu maaş.</p>';
  if(p<=0){h+='<div class="asgbig neg">Hiçbir sayı yetmez</div><p class="note">Bu rakamlarla her '+u+' zarar ettiriyor. Sayıyı artırdıkça zarar da büyür; satış yolunu değiştirmeyi dene.</p>'}
  else{h+='<div class="asgrow"><div><small>'+u.charAt(0).toLocaleUpperCase('tr-TR')+u.slice(1)+' başına yıllık kâr</small><strong>'+tl(p)+'</strong></div><div><small>Asgari ücret için</small><strong>'+nf(Math.ceil(ASG/p))+' '+u+'</strong></div><div><small>Bağ-Kur primi dahil</small><strong>'+nf(Math.ceil(ASG_BK/p))+' '+u+'</strong></div></div>'}
  h+='<a href="../asgari-ucret/">Bütün hayvanları karşılaştır →</a>';
  asg.innerHTML=h;
 }
 $('tips').innerHTML=r.be.map(function(b){return '<div class="tip"><span>'+b[0]+'</span><b>'+nf(b[1],b[2].indexOf('TL/kg')===0||b[2]==='TL/adet'?2:0)+' '+b[2]+'</b></div>'}).join('')+r.levers.map(function(l){var y=Object.assign({},x,l[1]);var d=M.calc(y).N-r.N;return '<div class="tip"><span>'+l[0]+'</span><b class="'+(d>=0?'pos':'neg')+'">'+sign(d)+'</b></div>'}).join('');
 $('sum').innerHTML=r.inc.map(function(a){return '<tr><td>'+a[0]+'</td><td class="pos">+'+tl(a[1])+'</td></tr>'}).join('')+r.cost.map(function(a){return '<tr><td>'+a[0]+'</td><td class="neg">−'+tl(a[1])+'</td></tr>'}).join('')+'<tr><td><b>Net</b></td><td><b>'+sign(r.N)+'</b></td></tr>';
 last=V.name+(KEYS.length>1?' ('+M.label.toLowerCase()+')':'')+', '+nf(x.n)+' '+M.unit+': gelir '+tl(r.I)+', gider '+tl(r.C)+', net '+sign(r.N)+'. Kendi rakamınla hesapla: '+V.url;
}
form.addEventListener('input',function(e){var k=e.target.dataset.k;if(!k)return;var v=parseFloat(e.target.value);if(!isFinite(v)||v<0)return;vals[mode]=Object.assign({},vals[mode]||{});vals[mode][k]=v;save();render()});
modesEl.addEventListener('click',function(e){var m=e.target.dataset&&e.target.dataset.m;if(!m)return;mode=m;buildForm();render();save()});
$('presets').addEventListener('click',function(e){var i=e.target.dataset&&e.target.dataset.p;if(i===undefined)return;vals[mode]=Object.assign({},vals[mode]||{},V.presets[+i][1]);save();buildForm();render()});
$('reset').addEventListener('click',function(){vals[mode]={};save();buildForm();render()});
$('copy').addEventListener('click',function(){var o=$('copied');var done=function(){o.textContent='Kopyalandı. WhatsApp\'a yapıştırabilirsin.'};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(last).then(done,function(){o.textContent=last})}else{o.textContent=last}});
buildForm();render();
})();
