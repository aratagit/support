'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const art = name => `assets/studio/${name}.webp`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const mast = $('#mast');
const menu = $('#menu');
function toggleMenu(open) {
  mast.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open ? 'メニューを閉じる' : 'メニューを開く');
}
menu.onclick = () => toggleMenu(!mast.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggleMenu(false)});
document.addEventListener('focusin',e=>{if(!mast.contains(e.target)) toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && mast.classList.contains('open')){toggleMenu(false);menu.focus()}});
matchMedia('(max-width:900px)').addEventListener('change',()=>toggleMenu(false));

const slides = [
  ['Digital & Craft Studio','想像を、','かたちに','アプリ開発、3Dプリント、レーザー加工。','デジタルと手仕事をつなぐ、あきま工房です。'],
  ['3D Printing','立体に、','時を刻む','積み重ねた樹脂に、銅のような色と艶を。','光と影が、土偶の細かな文様を浮かび上がらせます。'],
  ['Laser Engraving','木に刻む、','小さな印','一日の仕事を締めくくる「済」のひと文字。','小さな木の印に、動物の姿を添えました。']
];
const hero = $('.hero');
const products = $$('.product');
let slide=0;
function changeSlide(direction){
  slide = (slide+direction+slides.length)%slides.length;
  const [category,first,second,top,bottom] = slides[slide];
  hero.dataset.slide=slide;
  mast.classList.toggle('inverse',slide===1);
  $('.intro .eyebrow').textContent=category;
  $('h1').innerHTML=`<span>${first}</span><span>${second}<span class="period">。</span></span>`;
  $('.lead').innerHTML=`${top}<br>${bottom}`;
  $('.num').textContent=String(slide+1).padStart(2,'0');
  $('.bar i').style.transform=`translateX(${100*slide}%)`;
  products.forEach((p,i)=>{
    const img=$('img',p);
    if(i===slide && !img.getAttribute('src')) img.src=art(img.dataset.src);
    p.classList.toggle('active',slide===i);
    p.setAttribute('aria-hidden',String(slide!==i));
  });
  if(!reduce.matches) $('.intro h1').animate([{opacity:.1,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'});
}
$('.back').onclick=()=>changeSlide(-1);
$('.next').onclick=()=>changeSlide(1);
hero.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))changeSlide(e.key==='ArrowLeft'?-1:1)});
let start;
hero.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
hero.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.6)changeSlide(dx<0?1:-1);
  start=null;
},{passive:true});
const sections = $$('main > section[id]');
const navLinks = $$('#navigation a[href^="#"]');
const visuals = $$('.visual');
const stillLife = $('.still-life');
let scheduled=false;
function paint(){
  scheduled=false;
  const vh=window.innerHeight;
  const current=sections.find(s=>{const r=s.getBoundingClientRect();return r.top<vh*.34 && r.bottom>vh*.34});
  mast.classList.toggle('fixed',scrollY>26);
  navLinks.forEach(link=>link.classList.toggle('current',link.hash==='#'+current?.id));
  if(reduce.matches)return;
  if(scrollY<vh)stillLife.style.translate=`0 ${Math.min(65,scrollY*.095)}px`;
  for(const visual of visuals){
    const rect=visual.getBoundingClientRect();
    if(rect.top>vh || rect.bottom<0)continue;
    const t=(rect.top+rect.bottom-vh)/(vh+rect.height);
    visual.style.setProperty('--pan',`${-t*5}%`);
    visual.style.setProperty('--shift',`${-t*7}%`);
  }
}
function schedulePaint(){if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}
window.addEventListener('scroll',schedulePaint,{passive:true});window.addEventListener('resize',schedulePaint);paint();
reduce.addEventListener('change',()=>{stillLife.style.translate='none';visuals.forEach(v=>v.removeAttribute('style'));paint()});
if('IntersectionObserver' in window && !reduce.matches){
  const observer = new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(isIntersecting){target.classList.remove('waiting');observer.unobserve(target)}
  }),{rootMargin:'0px 0px -4%'});
  $$('.reveal').forEach(el=>{el.classList.add('waiting');observer.observe(el)});
}

const categories={apps:'Application',print:'3D Printing',laser:'Laser Engraving'};
const works=[
  {kind:'apps',title:'にゃんこタロット',cover:'app',photos:['title','cards','spread','reading'],text:'猫が案内するタロット占い。円に並んだカードに触れ、選んだ絵柄とその意味を読み進めます。手軽に楽しめる一枚引きにも対応しています。',page:'nyanko-tarot'},
  {kind:'print',title:'幾何学の猫',cover:'print',photos:['print'],text:'丸く座った猫を、角のある面の組み合わせで表現しました。耳の縁や背中に光が当たると、金属調の表面に一面ずつ異なる明るさが現れます。'},
  {kind:'laser',title:'動物の「済」スタンプ',cover:'stamp',photos:['seal'],text:'木の小さな面に動物の輪郭と「済」の文字を並べました。木に刻んだ線と、紙に押した朱色の線。ふたつの表情を見比べられる作品です。'},
  {kind:'print',title:'羊の肖像',cover:'ram-detail',photos:['rams','ram-detail'],text:'渦を巻く角の筋まで細かく造形した羊と、平面を組み合わせた羊。金属のような光沢をもたせ、同じ題材を二つの形で仕上げました。'},
  {kind:'apps',title:'八雲の神託おみくじ',cover:'omikuji',photos:['shrine','fortune','signs'],text:'神社の鳥居をくぐり、気になる運勢を選んでおみくじを引きます。参拝の記録をおみくじ帳で読み返したり、出会った象徴を集めたりできます。',page:'omikuji'},
  {kind:'laser',title:'木目に浮かぶ猫',cover:'laser',photos:['laser'],text:'立ち上がった猫の表情や仕草を、少ない線で描いたレーザー彫刻。木に刻まれた濃い線の間から、淡い木目が透けて見えます。'},
  {kind:'apps',title:'宇宙通販アプリ',cover:'cosmos',photos:['cosmos','shop','star'],text:'星空に広がる、架空の通販カタログ。品物のイメージを眺めながら想像を楽しむアプリです。実際の商品の購入や決済はありません。',page:'cosmic-commerce'},
  {kind:'print',title:'銅色の土偶',cover:'dogu',photos:['dogu','clay'],text:'凹凸のある文様に濃淡をつけ、銅のような色に仕上げました。着色前の造形と比べると、塗装で浮かび上がる細かな模様が分かります。'},
  {kind:'print',title:'機械の骨格',cover:'mecha',photos:['mecha'],text:'曲線に沿う細い溝と小さな突起を重ねた、機械的な頭部の造形。金色のハイライトを残し、細部の奥行きを際立たせました。'}
];
const gallery=$('#gallery'),dialog=$('#viewer'),thumbs=$('.thumbs');
function filter(kind){
  $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===kind)));
  gallery.replaceChildren();
  works.filter(w=>kind==='all'||kind===w.kind).forEach((w,i)=>{
    const item=document.createElement('button');
    item.className='work';item.setAttribute('aria-haspopup','dialog');item.style.setProperty('--delay',`${(i%3)*65}ms`);
    item.innerHTML=`<span class="cover"><img loading="lazy" src="${art(w.cover)}" alt=""><span class="round"><svg aria-hidden="true"><use href="#plus"/></svg></span></span><strong>${w.title}</strong><small>${categories[w.kind]}</small>`;
    item.onclick=()=>showWork(w);gallery.append(item);
  });
  $('#count').textContent=`${gallery.childElementCount}件の作品を表示中`;
}
function showWork(w){
  $('#work-title').textContent=w.title;$('#work-kind').textContent=categories[w.kind];$('#work-text').textContent=w.text;
  const link=$('#work-link');link.hidden=!w.page;
  if(w.page)link.href=`apps/${w.page}.html`;else link.removeAttribute('href');
  thumbs.replaceChildren();
  function select(i){
    const photo=$('#view-photo');photo.src=art(w.photos[i]);photo.alt=`${w.title}（${i+1} / ${w.photos.length}）`;
    $$('button',thumbs).forEach((t,k)=>t.setAttribute('aria-pressed',String(k===i)));
  }
  if(w.photos.length>1)w.photos.forEach((name,i)=>{
    const b=document.createElement('button');b.setAttribute('aria-label',`${i+1}枚目を表示`);b.innerHTML=`<img src="${art(name)}" alt="">`;b.onclick=()=>select(i);thumbs.append(b);
  });
  select(0);dialog.showModal();dialog.scrollTop=0;document.body.classList.add('lock');
}
$('.close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>document.body.classList.remove('lock'));
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('keydown',e=>{
  const buttons=$$('button',thumbs);
  if(buttons.length && ['ArrowRight','ArrowLeft'].includes(e.key)){
    const i=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    const next=buttons[(i+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length];next.click();next.focus();
  }
});
$$('[data-filter]').forEach(button=>button.onclick=()=>filter(button.dataset.filter));
$$('[data-filter-link]').forEach(link=>link.onclick=()=>filter(link.dataset.filterLink));
$('nav a[href="#works"]').addEventListener('click',()=>filter('all'));
filter('all');
$('#copy').onclick=async()=>{
  const mail=$('.email');
  try{await navigator.clipboard.writeText(mail.textContent);$('#copy-status').textContent='コピーしました。'}catch{
    const range=document.createRange();range.selectNodeContents(mail);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);$('#copy-status').textContent='選択したアドレスをコピーしてください。';
  }
};
