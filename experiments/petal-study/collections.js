import {aboutPage} from '../../src/about.js';
import {filmRoom as mountFilmRoom} from './film-room.js';
import {teachingRoom} from './teaching-room.js';
import {loadPortfolio} from '../../src/data/portfolio-cloud.js';
import {resolveCatalog} from '../../src/data/catalog-assets.js';
import {videoPoster} from '../../src/data/video-posters.js';
import {hoverClip,loopCover} from './work-motion.js';
import './work-grid.css';
import {naturalTile} from '../../src/natural-play.js';
import './sketchbook.css';
import {articles} from '../../src/data/essays.js';
import {films as defaultFilms,newsletter,buttondownUrls,socials} from '../../src/data/site.js';
import {projects as defaultProjects, items as defaultItems, sketchGroups, sketchDates, workCards} from '../../src/data/portfolio.js';

let films=defaultFilms, projects=defaultProjects, items=defaultItems;
let catalogApplied=false, routeVersion=0;
let field=null;
function dropField(){field?.destroy();field=null;room?.destroy();room=null;}
let room=null; // the Film or Teaching room on screen
addEventListener('resize',()=>{field?.fit?.();room?.fit?.();});

const modal=document.querySelector('#work-window'),content=document.querySelector('#work-content');
const title=document.querySelector('#work-title'),description=document.querySelector('#work-description');
let category='products';
const home=document.querySelector('#home-page'),viewer=document.querySelector('#art-viewer'),artDetail=document.querySelector('#art-detail');
let homeScroll=0,artOpener=null;

const projectAliases={'dirty-window':'natural-effects'};   // old links to Dirty Window land on Natural Effects
function node(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el;}
function media(item,detail=false){
  if(item.images){const grid=node('div','soft-matter-cover');for(const src of item.images){const image=node('img');image.src=src;image.alt=item.title+' material type specimen';image.loading='lazy';image.decoding='async';grid.append(image);}return grid;}

  const isPlayer=Boolean(item.video&&detail);
  const el=node(isPlayer?'video':'img','work-media');
  if(isPlayer){el.src=item.video;el.muted=!item.sound;el.playsInline=true;el.preload='none';el.controls=true;el.poster=item.poster||videoPoster(item.video)||'';el.setAttribute('aria-label',item.title);}
  else{el.src=item.video?(item.poster||videoPoster(item.video)):item.image;el.alt=item.title;el.loading='lazy';el.decoding='async';}
  return el;
}
function stopMedia(){document.querySelectorAll('#work-content video,.case-slide video').forEach(video=>video.pause());}
document.addEventListener('play',event=>{
  if(event.target.tagName!=='VIDEO'||event.target.classList.contains('hover-clip'))return;
  document.querySelectorAll('#work-content video,.case-slide video').forEach(video=>{if(video!==event.target)video.pause();});
},true);
const cardHash=card=>`#work/${card.project}${card.part?`/${card.part}`:''}`;
function cardLinks(card,external=false){
  const box=node('div','work-tile-actions');
  for(const l of card?.links||[]){
    const inside=l.url.startsWith('#');if(external&&inside)continue;
    const a=node('a','',l.label);a.href=l.url;if(!inside){a.target='_blank';a.rel='noopener noreferrer';}box.append(a);
  }
  return box;
}
// Theme and form when the card has them, otherwise the older meta line.
function tileMeta(card){
  const meta=node('p','work-tile-meta');
  if(card.theme)meta.append(node('span','work-tile-theme',card.theme),node('span','work-tile-form',card.form||''));
  else meta.textContent=card.meta||'';
  return meta;
}
// Under each Work tile are the ways into the piece, as plain words (no pills, no arrows): Read (its case study or note), Watch, Access (the live thing), Code. A card lists
// only the ways it has; Read is left out when Watch already opens the same place.
function ways(card){
  const box=node('p','work-ways'),own=cardHash(card);
  const add=(label,url)=>{
    const inside=url.startsWith('#'),a=node('a','',label);a.href=url;
    if(inside)a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;caseOpener=a;caseOpenedHere=true;});
    else{a.target='_blank';a.rel='noopener noreferrer';a.classList.add('out');}
    box.append(a);
  };
  if(!card.href&&!(card.links||[]).some(l=>l.url===own))add('Read',own);
  for(const l of card.links||[])add(l.label,l.url);
  return box;
}
// A tile whose cover is a slideshow cut like a launch film: each picture or silent film sits whole on a dark mat, cuts in large (or small, every other one),
// settles to size at once and then keeps pushing in slowly until the next cut.
// It runs only on screen, and holds still for reduced motion.
function flashCover(sources){
  const box=node('div','flash-cover');let at=0,seen=false,timer=0;
  const frames=sources.map((s,i)=>{
    const item=typeof s==='string'?{image:s}:s,frame=node('div','flash-frame'+(i%2?' alt':'')+(i?'':' on'));let el;
    if(item.video){el=node('video');el.src=item.video;el.poster=item.poster;el.muted=true;el.loop=true;el.playsInline=true;el.preload='none';}
    else{el=node('img');el.src=item.image;el.alt='';el.decoding='async';}
    frame.append(el);box.append(frame);return {frame,video:item.video?el:null,hold:item.video?4200:2100};
  });
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show=i=>{frames[at].frame.classList.remove('on');frames[at].video?.pause();at=i;frames[at].frame.classList.add('on');if(frames[at].video){frames[at].video.currentTime=0;frames[at].video.play().catch(()=>{});}};
  const step=()=>{clearTimeout(timer);if(!seen||still)return;timer=setTimeout(()=>{if(!document.hidden)show((at+1)%frames.length);step();},frames[at].hold);};
  new IntersectionObserver(entries=>{seen=entries[0].isIntersecting;if(seen){if(!still)frames[at].video?.play().catch(()=>{});step();}else{clearTimeout(timer);frames[at].video?.pause();}}).observe(box);
  return box;
}
// The Work grid. The flower home page shows the cards marked `home` the same way, as title and meta only.
function workGrid(target=content,cards=workCards,brief=false){
  const grid=node('div','work-tiles');
  for(const card of cards){
    const project=projects.find(p=>p.id===card.project);if(!project)continue;
    const tile=node('article','work-tile'),open=node('a','work-tile-open'),frame=node('div','work-tile-media');
    open.href=card.href||cardHash(card);if(card.href){open.target='_blank';open.rel='noopener noreferrer';}
    if(!brief&&!card.href)open.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;caseOpener=open;caseOpenedHere=true;});
    if(card.tile)frame.append(naturalTile(card.tile,card.title));
    else if(card.flash&&project.flash)frame.append(flashCover(project.flash));
    else if(card.loop)frame.append(loopCover(card.loop,card.thumb,card.title));
    else if(card.image)frame.append(media({title:card.title,image:card.image}));
    else{frame.append(media(project));hoverClip(open,frame,project.video);}
    open.append(frame,node('h3','',card.title),tileMeta(card));
    if(!brief)open.append(node('p','work-tile-line',card.line));
    tile.append(open);if(!brief)tile.append(ways(card));grid.append(tile);
  }
  target.append(grid);return grid;
}
// A project without a case-study page, as the slide-in panel shows it.
function projectArticle(project){
  const article=node('article','project-article');
  if(project.kind)article.append(node('span','project-number',project.kind));
  article.append(node('h3','project-title',project.title));
  if(project.summary||project.tagline)for(const text of [].concat(project.summary||project.tagline))article.append(node('p','project-summary',text));   // a summary may be a list of paragraphs
  if(project.tech){const tech=node('ul','project-tech');for(const t of project.tech)tech.append(node('li','',t));article.append(tech);}
  if(project.studies){
    const studies=node('div','visual-studies');
    project.studies.forEach(study=>{
      const figure=node('figure'),caption=node('figcaption','visual-study-caption');
      if(study.kind)caption.append(node('p','selection-label',study.kind));
      caption.append(node('h4','visual-study-title',study.title));
      if(study.description)caption.append(node('p','visual-study-description',study.description));
      figure.append(caption,media(study,true));studies.append(figure);
    });
    article.append(studies);
  }
  if(project.film){   // a filmed demo of the work in a room, with sound, before the work itself
    const film=node('video','archive-demo project-film');film.src=project.film.video;if(project.film.poster)film.poster=project.film.poster;film.controls=true;film.playsInline=true;film.preload='metadata';film.setAttribute('aria-label',project.film.caption||project.title);article.append(film);
    if(project.film.caption)article.append(node('p','visual-study-description project-film-caption',project.film.caption));
  }
  if(!project.studies&&project.liveFrame){
    // the work itself, running; it rests by itself when the panel is closed or scrolled away
    const live=node('iframe','archive-demo project-live');live.src=project.liveFrame;live.title=project.title;live.allow='fullscreen';article.append(live);
  }else if(!project.studies&&!project.hideHero){
    const demo=media(project,true);if(project.poster)demo.poster=project.poster;demo.classList.add('archive-demo');if(project.portrait){demo.style.aspectRatio='9 / 16';demo.style.width='min(100%, 420px)';demo.style.margin='24px auto 0';}article.append(demo);
  }
  if(project.deck){   // a portfolio deck: slides in a row, one in focus at a time. Films are silent loops and play only in focus.
    const deck=node('div','project-deck'),strip=node('div','deck-strip'),bar=node('p','deck-bar'),prev=node('button','','←'),next=node('button','','→'),count=node('span','deck-count');
    strip.tabIndex=0;strip.setAttribute('aria-label',project.title+' slides');prev.type=next.type='button';prev.setAttribute('aria-label','Previous');next.setAttribute('aria-label','Next');
    const slides=project.deck.map(m=>{
      const slide=node('figure','deck-slide');slide.style.setProperty('--r',m.r);
      let el;
      if(m.video){el=node('video');el.src=m.video;el.poster=m.poster;el.muted=true;el.loop=true;el.playsInline=true;el.preload='metadata';el.setAttribute('aria-label',m.label);}
      else{el=node('img');el.src=m.image;el.alt=m.label;el.decoding='async';}
      if(m.at)el.style.objectPosition=m.at;
      slide.append(el);strip.append(slide);return slide;
    });
    let at=-1;
    const two=n=>String(n).padStart(2,'0');
    const focus=()=>{
      const left=strip.getBoundingClientRect().left;let best=0,gap=Infinity;
      slides.forEach((s,i)=>{const d=Math.abs(s.getBoundingClientRect().left-left);if(d<gap){gap=d;best=i;}});
      if(strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2&&best<slides.length-1&&at>best)best=at;   // the last slides cannot reach the left edge
      if(best===at)return;at=best;
      slides.forEach((s,i)=>{s.classList.toggle('on',i===at);const v=s.querySelector('video');if(v){if(i===at)v.play().catch(()=>{});else v.pause();}});
      count.textContent=two(at+1)+' / '+two(slides.length)+'  ·  '+project.deck[at].label;prev.disabled=at===0;next.disabled=at===slides.length-1;
    };
    const go=i=>{i=Math.max(0,Math.min(slides.length-1,i));strip.scrollTo({left:slides[i].offsetLeft-strip.offsetLeft,behavior:'smooth'});
      if(strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2||slides[i].offsetLeft-strip.offsetLeft>strip.scrollWidth-strip.clientWidth){at=-1;const k=i;slides.forEach((s,j)=>{s.classList.toggle('on',j===k);const v=s.querySelector('video');if(v){if(j===k)v.play().catch(()=>{});else v.pause();}});at=k;count.textContent=two(k+1)+' / '+two(slides.length)+'  ·  '+project.deck[k].label;prev.disabled=k===0;next.disabled=k===slides.length-1;}};
    let tick=0;strip.addEventListener('scroll',()=>{cancelAnimationFrame(tick);tick=requestAnimationFrame(focus);},{passive:true});
    slides.forEach((s,i)=>s.addEventListener('click',()=>go(i)));
    prev.addEventListener('click',()=>go(at-1));next.addEventListener('click',()=>go(at+1));
    strip.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(at+1);}else if(e.key==='ArrowLeft'){e.preventDefault();go(at-1);}});
    bar.append(prev,count,next);deck.append(strip,bar);requestAnimationFrame(focus);
    article.append(deck);
  }
  if(project.motionCaption)article.append(node('p','visual-study-description',project.motionCaption));
  if(project.sections){
    const story=node('div','dictionary-story');
    project.sections.forEach((part,index)=>{const section=node('section','dictionary-chapter');section.append(node('p','selection-label',`0${index+1}`),node('h4','',part.title));
      for(const text of [].concat(part.text))section.append(node('p','chapter-text',text));
      // a chapter's pictures and films: an image, a video that plays silently on a loop, or the live piece, each with an optional caption
      for(const m of [].concat(part.media||(part.image?{image:part.image,alt:part.alt}:[]))){
        let el;
        if(m.live){el=node('iframe','archive-demo project-live');el.src=m.live;el.title=m.alt||part.title;el.allow='fullscreen';el.loading='lazy';}   // the work itself, running
        else if(m.video){el=node('video','project-process-image');el.src=m.video;if(m.poster)el.poster=m.poster;el.muted=true;el.loop=true;el.autoplay=true;el.playsInline=true;el.preload='metadata';el.setAttribute('aria-label',m.alt||m.caption||part.title);}
        else{el=node('img','project-process-image');el.src=m.image;el.alt=m.alt||m.caption||part.title;el.loading='lazy';}
        section.append(el);if(m.caption)section.append(node('p','visual-study-description project-media-caption',m.caption));
      }
      story.append(section);});
    article.append(story);
  }
  const notes=node('div','project-notes');
  for(const [label,text] of [['Why I made it',project.why],['What I built',project.made],['What came out of it',project.result]]){
    if(!text)continue;
    const section=node('section','project-note');section.append(node('h4','',label),node('p','',text));notes.append(section);
  }
  if(notes.children.length)article.append(notes);
  return article;
}
function detail(item,index){
  artOpener=content.querySelectorAll('.work-card')[index];artDetail.replaceChildren();
  const figure=node('figure','work-detail'),shown=media(item,true);figure.append(shown);
  if(shown.tagName==='VIDEO'){shown.preload='auto';shown.loop=true;shown.play().catch(()=>{});}
  const caption=node('figcaption','gallery-caption');
  const meta=[sketchGroups.find(group=>group.id===item.theme)?.title,item.date||sketchDates[item.title]].filter(Boolean).join(' · ');
  if(meta)caption.append(node('p','gallery-meta',meta));
  const heading=node('h3','',item.title);heading.id='art-title';caption.append(heading);
  if(item.series)caption.append(node('p','gallery-series',item.series));
  if(item.exploration)caption.append(node('p','',item.exploration));
  if(item.description)caption.append(node('p','',item.description));
  figure.append(caption);artDetail.append(figure);viewer.tabIndex=-1;viewer.showModal();viewer.focus();document.body.classList.add('art-is-open');
}
// Video: the Tutorials ring, then the Commercial screening room under its own heading. One nav entry, two parts.
function videoPage(){
  const lessons=teachingRoom({fullBleed:el=>{if(!el.isConnected)return;const box=content.getBoundingClientRect();el.style.width=document.documentElement.clientWidth+'px';el.style.marginLeft=-box.left+'px';}});
  const screening=mountFilmRoom({films,socials,videoPoster});
  const heading=node('div','work-heading video-part'),h=node('h2','','Visual storytelling for brands & products');h.id='film-title';h.tabIndex=-1;heading.append(h);
  content.append(lessons.el,heading,screening.el);
  room={fit:()=>lessons.fit(),destroy(){lessons.destroy();screening.destroy();}};
  room.fit();
}
function newsletterSignup(compact=false){
  const urls=buttondownUrls(newsletter.buttondown);
  const box=node('section',compact?'newsletter newsletter-compact':'newsletter');box.setAttribute('aria-label','Subscribe to '+newsletter.name);
  if(compact)box.append(node('p','newsletter-lede','Enjoyed this? Get the next one by email.'));
  const form=node('form','newsletter-form');form.method='post';form.target='_blank';
  if(urls)form.action=urls.subscribe;
  const email=node('input');email.type='email';email.name='email';email.required=true;email.placeholder='you@email.com';email.autocomplete='email';email.setAttribute('aria-label','Email address');
  const first=node('input');first.type='text';first.name='metadata__first_name';first.placeholder='First name';first.autocomplete='given-name';first.setAttribute('aria-label','First name');
  const hidden=node('input');hidden.type='hidden';hidden.name='embed';hidden.value='1';
  const submit=node('button','newsletter-submit','Subscribe');submit.type='submit';
  const status=node('p','newsletter-status',newsletter.cadence);status.setAttribute('aria-live','polite');
  if(!compact)form.append(first);
  form.append(email,hidden,submit);
  form.addEventListener('submit',event=>{
    if(!urls){event.preventDefault();status.textContent='The newsletter is launching soon. Follow along on X in the meantime.';return;}
    setTimeout(()=>{status.textContent='Almost there: check your inbox to confirm.';form.reset();},50);
  });
  box.append(form,status);
  if(urls&&!compact){const more=node('p','newsletter-more');const a=node('a','','View full archive');a.href=urls.archive;a.target='_blank';a.rel='noopener noreferrer';const r=node('a','','RSS');r.href=urls.rss;more.append(a,r);box.append(more);}
  return box;
}
function render(next){
  category=next;stopMedia();dropField();content.replaceChildren();
  modal.classList.toggle('gallery-mode',next==='art');
  modal.classList.toggle('about-mode',next==='about');
  const selectedArticle=articles.find(article=>article.route===location.hash);
  const reading=next==='writing' && Boolean(selectedArticle);
  modal.classList.toggle('reading-mode',reading);
  document.title=reading?selectedArticle.title+' — Amber Shen':'Amber Shen — Creative Technologist';
  title.textContent={selected:'Selected work',products:'Selected work',art:'Sketchbook',video:'Tutorials',writing:'Writing',about:'About'}[category];
  description.textContent={selected:'A few things from my world.',products:'',art:'An ongoing collection of visual experiments, typography, and ways of seeing.',video:'Making technical ideas easier to understand, explore, and build with.',writing:newsletter.blurb,about:''}[category];
  if(category==='about'){document.title='About — Amber Shen';content.append(aboutPage());return;}
  if(category==='products'){workGrid();modal.scrollTop=0;return;}
  if(category==='video'){document.title='Video — Amber Shen';videoPage();modal.scrollTop=0;return;}
  if(category==='writing'){
    if(reading){
      title.textContent=selectedArticle.title;description.textContent='';
      const article=node('article','essay-body');article.setAttribute('aria-labelledby','work-title');
      let list=null;
      for(const raw of selectedArticle.body.trim().split('\n')){
        const line=raw.trim();if(!line)continue;
        const match=line.match(/^\d+\. (.*)$/);
        if(match){if(!list){list=node('ol');article.append(list);}list.append(node('li','',match[1]));}
        else if(selectedArticle.bullets?.includes(line)){
          if(!list || list.tagName!=='UL'){list=node('ul');article.append(list);}list.append(node('li','',line));
        }else{list=null;const tag=selectedArticle.headings?.includes(line)?'h3':selectedArticle.subheadings?.includes(line)?'h4':'p';article.append(node(tag,'',line));}
      }
      const links=node('div','essay-links');const back=node('a','','All writing');back.href='#writing';
      links.append(back);content.append(article,links);if(newsletter.show)content.append(newsletterSignup(true));return;
    }
    if(newsletter.show)content.append(newsletterSignup());
    content.append(node('h3','work-section-label','Essays'));
    const list=node('div','writing-list');
    [...articles].reverse().forEach(article=>{
      const link=node('a','writing-entry');link.href=article.route;
      link.append(node('span','writing-title',article.title),node('span','writing-source','Read'));
      list.append(link);
    });content.append(list);return;
  }

  // Sketchbook field: every piece on an endless field you drag across (sketchbook-field.js).
  const stage=node('div','sb-field');stage.id='sketch-gallery';
  const fit=()=>{
    if(!stage.isConnected)return;
    const width=document.documentElement.clientWidth,box=content.getBoundingClientRect();
    stage.style.width=width+'px';stage.style.marginLeft=-box.left+'px';
    stage.style.height=Math.max(420,innerHeight-(stage.getBoundingClientRect().top+scrollY))+'px';
  };
  const open=(item,from)=>{detail(item);artOpener=from;};
  content.append(stage);modal.scrollTop=0;fit();
  // three.js loads only when the Sketchbook opens.
  import('./sketchbook-field.js').then(({mountField})=>{
    if(!stage.isConnected||field)return;
    field=mountField(stage,items,{onOpen:open,isPaused:()=>viewer.open});
    field.fit=fit;
  });
}
let articleOrigin=null;
let readingAnimations=[];
content.addEventListener('click',event=>{
  const link=event.target.closest('.writing-entry');
  if(!link || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
  const label=link.querySelector('.writing-title');
  articleOrigin={route:link.hash,rect:label.getBoundingClientRect(),fontSize:parseFloat(getComputedStyle(label).fontSize)};
});
function animateReading(){
  const origin=articleOrigin;articleOrigin=null;
  if(!modal.classList.contains('reading-mode') || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const timing={duration:560,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'};
  const destination=title.getBoundingClientRect();
  const matched=origin?.route===location.hash;
  const dx=matched?origin.rect.left-destination.left:-12;
  const dy=matched?origin.rect.top-destination.top:0;
  const scale=matched?origin.fontSize/parseFloat(getComputedStyle(title).fontSize):1;
  readingAnimations.push(title.animate([
    {transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:.65},
    {transform:'translate(0,0) scale(1)',opacity:1}
  ],timing));
  readingAnimations.push(content.animate([
    {transform:'translateX(-32px)',opacity:0,clipPath:'inset(0 22% 0 0)'},
    {transform:'translateX(0)',opacity:1,clipPath:'inset(0 0 0 0)'}
  ],{...timing,duration:640,delay:100}));
}
function showPage(next,focus=false){
  readingAnimations.forEach(animation=>animation.cancel());readingAnimations=[];
  if(viewer.open)viewer.close();
  if(!home.hidden && next!=='home')homeScroll=window.scrollY;
  stopMedia();if(next==='home')dropField();home.hidden=next!=='home';modal.hidden=next==='home';
  const featured=document.querySelector('#home-featured');if(featured)featured.hidden=next!=='home';
  document.querySelectorAll('[data-page]').forEach(link=>{
    if(link.dataset.page===next)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  });
  if(next!=='home'){render(next);window.scrollTo(0,0);if(focus)title.focus({preventScroll:true});animateReading();}
  else{articleOrigin=null;window.scrollTo(0,homeScroll);if(focus)document.querySelector('.home-flower').focus({preventScroll:true});}
}
// A project slides in from the right, its case study in a frame (?embed hides its nav) or its article in place,
// while the grid folds into a rail on the left. Back, Esc and "Work" slide it away again.
let slide=null,slideFrame=null,slideArticle=null,slideClose=null,slideLinks=null,rail=null,caseOpener=null,caseOpenedHere=false;
// The panel opens below the header, which stays on top.
const siteHeader=document.querySelector('.site-header');
if(siteHeader)new ResizeObserver(()=>document.documentElement.style.setProperty('--header-h',`${siteHeader.offsetHeight}px`)).observe(siteHeader);
function leaveCase(){if(caseOpenedHere){caseOpenedHere=false;history.back();}else{history.replaceState(null,'','#work');route();}}
function railLink(card){
  const project=projects.find(p=>p.id===card.project),a=node('a','work-rail-item'),image=node('img');
  a.href=cardHash(card);a.dataset.card=cardHash(card);
  image.src=card.thumb||project?.poster||videoPoster(project?.video)||project?.image||'';image.alt='';image.loading='lazy';image.decoding='async';
  a.append(image,node('span','',card.title));
  a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();location.replace(a.href);}); // Back still leaves the panel in one step
  return a;
}
function openCase(project,part){
  if(!slide){
    slide=node('div','case-slide');slide.hidden=true;slide.setAttribute('role','dialog');
    const bar=node('div','case-slide-bar'),side=node('div','case-slide-side');
    slideClose=node('button','case-slide-close','Work');slideClose.type='button';slideClose.onclick=leaveCase;
    slideLinks=node('div','case-slide-links');
    slideFrame=node('iframe','case-slide-frame');
    slideArticle=node('div','case-slide-article');
    slideFrame.addEventListener('load',()=>{slideFrame.classList.remove('loading');try{slideFrame.contentWindow.addEventListener('keydown',e=>{if(e.key==='Escape')leaveCase();});}catch{}});
    side.append(slideLinks);bar.append(slideClose,side);slide.append(bar,slideFrame,slideArticle);
    rail=node('nav','work-rail');rail.setAttribute('aria-label','Work');rail.append(...workCards.map(railLink));
    document.body.append(slide,rail);
    addEventListener('keydown',e=>{if(e.key==='Escape'&&slide.classList.contains('open'))leaveCase();});
    addEventListener('message',e=>{if(e.origin!==location.origin)return;if(e.data?.type==='case-close')leaveCase();if(e.data?.type==='case-open'&&typeof e.data.id==='string')location.hash=`work/${e.data.id}`;});
  }
  stopMedia();
  const card=workCards.find(c=>c.project===project.id&&c.part===part)||workCards.find(c=>c.project===project.id);
  slide.setAttribute('aria-label',card?.title||project.title);
  slideLinks.replaceChildren(...cardLinks(card,true).children);
  rail.querySelectorAll('a').forEach(a=>{if(card&&a.dataset.card===cardHash(card)){a.setAttribute('aria-current','true');a.scrollIntoView({block:'nearest'});}else a.removeAttribute('aria-current');});
  slideFrame.hidden=!project.page;slideArticle.hidden=Boolean(project.page);
  if(project.page){
    slideFrame.title=project.title;
    const anchor=part?`#s-${part}`:'';
    // replace, not src or hash: the frame must not add history entries, or Back and Esc stop leaving the panel in one step
    if(slideFrame.dataset.page!==project.page){slideFrame.dataset.page=project.page;slideFrame.classList.add('loading');setTimeout(()=>slideFrame.classList.remove('loading'),3000);slideFrame.contentWindow.location.replace(project.page+'?embed'+anchor);}   // (the page fades in when it has loaded, not the last project and then a jump)
    else{try{if(anchor)slideFrame.contentWindow.location.replace(project.page+'?embed'+anchor);else slideFrame.contentWindow.scrollTo(0,0);}catch{}}
  }else{slideArticle.replaceChildren(projectArticle(project));slideArticle.scrollTop=0;}
  slide.hidden=false;slide.offsetWidth;slide.classList.add('open');document.body.classList.add('case-open');
  slideClose.focus({preventScroll:true,focusVisible:false});
}
function closeCase(){
  if(!slide?.classList.contains('open'))return;
  stopMedia();caseOpenedHere=false;slide.classList.remove('open');document.body.classList.remove('case-open');
  const done=()=>{if(!slide.classList.contains('open'))slide.hidden=true;};
  matchMedia('(prefers-reduced-motion: reduce)').matches?done():slide.addEventListener('transitionend',done,{once:true});
  caseOpener?.focus({preventScroll:true});
}
async function route(focus=false){
  const version=++routeVersion;
  const hash=location.hash;
  if(hash && hash!=='#home' && hash!=='#about' && !catalogApplied){
    const catalog=await loadPortfolio();
    if(version!==routeVersion)return;
    if(catalog){
      if(catalog.films)films=resolveCatalog(catalog.films.map(row=>row.payload));
      if(catalog.projects){const cloud=resolveCatalog(catalog.projects.map(row=>row.payload));projects=[...cloud,...defaultProjects.filter(p=>!cloud.some(q=>q.id===p.id))];}
      if(catalog.sketches)items=resolveCatalog(catalog.sketches.map(row=>row.payload));
    }
    catalogApplied=true;
  }
  if(hash.startsWith('#work/')){const [slug,part]=hash.slice(6).split('/'),id=projectAliases[slug]||slug,project=projects.find(p=>p.id===id);
    if(project){if(modal.hidden||category!=='products')showPage('products');openCase(project,part);return;}
    closeCase();showPage('products',focus);return;}
  closeCase();
  showPage((hash==='#gallery'||hash==='#sketchbook')?'art':hash==='#about'?'about':['#video','#film','#tutorials','#teaching'].includes(hash)?'video':hash==='#work'?'products':(hash==='#writing' || articles.some(article=>article.route===hash))?'writing':'home',focus);
  if(hash==='#film'){const part=document.querySelector('#film-title');part?.scrollIntoView({block:'start'});if(focus)part?.focus({preventScroll:true});}
}
document.querySelectorAll('[data-open-work]').forEach(button=>button.addEventListener('click',()=>{location.hash=button.dataset.openWork==='art'?'gallery':'work';}));
document.querySelector('#close-art').addEventListener('click',()=>viewer.close());
viewer.addEventListener('click',event=>{if(event.target!==viewer)return;const box=viewer.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)viewer.close();});
viewer.addEventListener('close',()=>{artDetail.querySelectorAll('video').forEach(video=>video.pause());document.body.classList.remove('art-is-open');artOpener?.focus({preventScroll:true});});
// Home: the cards marked `home` sit under the statement line, between the flower and Contact.
{const statement=document.querySelector('#featured-title');
  if(statement){const holder=node('div','home-work');workGrid(holder,workCards.filter(card=>card.home),true);
    const more=node('div','work-tile-actions'),all=node('a','','All work');all.href='#work';more.append(all);holder.append(more);statement.after(holder);}}
window.addEventListener('hashchange',()=>route(true));route();

document.querySelectorAll('[data-scroll-featured]').forEach(button=>button.addEventListener('click',()=>{document.querySelector('#home-featured')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}));
