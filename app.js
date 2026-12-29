const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = async file => { const r = await fetch(`data/${file}.json`); if (!r.ok) throw new Error(`Не удалось загрузить ${file}`); return r.json(); };
try {
const [config, content, team, reviews, view] = await Promise.all(['config','content','specialist','reviews','view'].map(load));
const block = n => content.find(b => b.number === n).markdown;
const nav = [['services','Услуги'],['specialists','Специалисты'],['prices','Стоимость'],['reviews','Отзывы'],['license','Лицензия'],['faq','Вопросы'],['contacts','Контакты']];
const navHTML = () => nav.map(([id,label])=>id==="license" ? licenseButton(label) : `<a href="#${id}">${label}</a>`).join('');
const phone = (label, classes='') => `<a class="${classes}" data-phone href="tel:${esc(config.contacts.phone)}">${esc(label || config.contacts.phoneDisplay)}</a>`;
const cta = (label='Вызвать врача',secondary=false) => `<a class="button ${secondary?'secondary':''}" data-phone href="tel:${esc(config.contacts.phone)}">${label}<svg class="button-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg></a>`;
const messengerAction = (label='Написать в мессенджер', classes='button secondary') => `<button type="button" class="${classes}" data-messenger>${label}</button>`;
const image = (file, alt, cls='', eager=false) => `<img class="${cls}" src="assets/reference/${file}" alt="${esc(alt)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async" width="640" height="560">`;
function inline(text) {
 let t = esc(text).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>');
 t = t.replace(/!\[([^\]]*)\]\((assets\/[^)]+)\)/g,(_,alt,url)=>`<img src="${url}" alt="${alt||'Документ клиники'}" loading="lazy" width="640" height="560">`);
 t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,url)=> /^(https:\/\/|tel:|mailto:|#)/.test(url) ? url.startsWith('tel:')?phone(label,'text-link'): `<a href="${url}" ${url.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}>${label}</a>`:label);
 return t;
}
function markdown(text) {
 return text.split(/\n\s*\n/).filter(s=>s.trim()&&s.trim()!=='---').map(part=> {
 part=part.trim();
 if(/^#{1,4} /.test(part)){ const m=part.match(/^(#{1,4}) (.*)/s); const level=Math.max(2,m[1].length);return `<h${level}>${inline(m[2])}</h${level}>`; }
 if(part.startsWith('- '))return `<ul>${part.split(/\n- /).map(s=>`<li>${inline(s.replace(/^- /,''))}</li>`).join('')}</ul>`;
 return `<p>${inline(part).replace(/\n/g,'<br>')}</p>`;
 }).join('');
}
const bodyAfterTitle = n => block(n).replace(/^.*?^## .*?\n/mus,'').trim();
const wrap = (id,eyebrow,title,body,classes='')=>`<section id="${id}" class="section ${classes}"><div class="container"><div class="section-heading"><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div>${body}</div></section>`;
function cards(text,cls='') {
 const parts=text.split(/^### /m); const intro=parts.shift();
 return markdown(intro.replace(/(^|\n)\d\d\s*$/,''))+`<div class="cards ${cls}">${parts.map((p,i)=>`<article class="card"><span class="card-number">${String(i+1).padStart(2,'0')}</span>${markdown('### '+p.replace(/\n\d\d\s*$/,''))}</article>`).join('')}</div>`;
}
const faqText = bodyAfterTitle(17);
const faqParts = faqText.split(/\n\s*\n/);
const faq=[];
for(let i=0;i<faqParts.length;i++) if(faqParts[i].includes('![Открыть]')) faq.push([faqParts[i].replace(/ !\[Открыть\].*/,''),faqParts[++i]]);
const uniqueReviews = reviews.reviews.filter((r,i,a)=>a.findIndex(x=>x.name===r.name&&x.text===r.text)===i);
const reviewHTML = uniqueReviews.map(r=>`<article class="card review" tabindex="0"><div class="review-top"><span class="avatar" aria-hidden="true">${esc(r.name[0])}</span><div><h3>${esc(r.name)}</h3><p class="muted">${esc(r.date)}</p></div><span class="review-score">${esc(r.rating || r.score || '5')} / 5</span></div><blockquote>${esc(r.text).replace(/&lt;br\s*\/?&gt;/g,'<br>')}</blockquote></article>`).join('');
const logo = `<img class="logo" src="assets/brand/pnp-logo-transparent.png" alt="ПНП — Первая наркологическая помощь" width="260" height="100">`;
const administratorPhoto = 'operator.webp';
const administratorPhotoAlt = 'Администратор клиники разговаривает по телефону';
const withdrawalPrice = block(7).match(/### Вывод из запоя на дому[^#]*?(от [\d ]+ ₽)/)[1];
const hero = `<section class="hero" id="hero">
<div class="intro"><div class="area">Круглосуточно • Москва и область</div>
<h1>${esc(view.hero.title)}</h1>
<p class="offer">Вывод из запоя <strong>${withdrawalPrice}</strong></p>
<p class="dispatch">Врач выезжает <b>в течение 5 минут</b> после подтверждения вызова.</p>
<a class="followup" href="#prices">Сопровождение после процедуры до 2 дней ↓</a>
<div class="actions">${cta()}<a href="#services">Узнать стоимость</a></div>
<ul class="benefits">
 <li><img src="assets/icons/lock.svg" alt=""><span>Строго конфиденциально</span></li>
 <li><img src="assets/icons/hospital.svg" alt=""><span>Собственный стационар</span></li>
 <li><a href="#specialists"><img src="assets/icons/doctor.svg" alt=""><span>Опытные врачи</span></a></li>
</ul></div>
<img class="bag" src="assets/bag.webp" alt="Медицинская сумка и фонендоскоп" fetchpriority="high"></section>`;
const steps = [
 ['Звонок','M5 3h2a1 1 0 0 1 1 .8l1 4a1 1 0 0 1-.3 1L7 10.4a16 16 0 0 0 6.6 6.6l1.6-1.7a1 1 0 0 1 1-.3l4 1a1 1 0 0 1 .8 1v2a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z'],
 ['Выезд','M4 17H2V6a1 1 0 0 1 1-1h11v12H8M14 9h4l4 5v3h-2M14 17h2M8 8v5M5.5 10.5h5M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'],
 ['Осмотр и стабилизация состояния','M5 3H3v5a5 5 0 0 0 10 0V3h-2M5 2v2m6-2v2M8 13v2.5a5.5 5.5 0 0 0 11 0V12M21.5 9.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0'],
 ['Сопровождение после стабилизации','M8 4H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M10 2h4a2 2 0 0 1 0 4h-4a2 2 0 0 1 0-4ZM8 13l3 3 5-6']
];
const processSection = `<section id="steps" class="sage"><div class="container"><h2>Как проходит вызов</h2><ol>${steps.map(([label,path],i)=>`<li><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><span>0${i+1} ${label}</span></li>`).join('')}</ol></div></section>`;
const situations=wrap('situations','Когда нужна помощь','Когда стоит обратиться за помощью',`<div class="split"><ol class="situations">${block(4).match(/^\d\d\. .+$/gm).map(s=>`<li>${esc(s.slice(4))}</li>`).join('')}</ol>${image('at-home.webp','Мужчина со стаканом воды дома','scene')}</div>`,'white');
const promo = `<aside id="promotion" class="container promotion"><div><p class="eyebrow">Круглосуточная помощь</p><h2>Сколько будет стоить помощь?</h2><p>Назовите адрес и расскажите о состоянии пациента. Уточним время приезда и предварительную стоимость.</p></div>${cta('Обсудить ситуацию',true)}</aside>`;
const services=wrap('services','Услуги','Стоимость',cards(bodyAfterTitle(7).replace('только при только при','только при'),'services'));
const formatText=bodyAfterTitle(8), formatNote=formatText.slice(formatText.indexOf('Окончательное решение'));
const format=wrap('format','Безопасный формат','Дом или стационар: врач определит безопасный формат помощи',cards(formatText.slice(0,formatText.indexOf('Окончательное решение')).replace('Первичная точка принятия решенияОсмотр','Первичная точка принятия решения — осмотр'),'format')+`<p class="price-note">${esc(formatNote)}</p>`,'sage');
const specialistCards = team.specialists.map(({name, position, image: photo}) => `
  <article class="doctor card">
    <img src="${esc(photo)}" alt="${esc(name ?? position)}" loading="lazy" width="320" height="360">
    <div>
      <h3>${esc(name ?? position)}</h3>
      ${name ? `<p>${esc(position)}</p>` : ''}
    </div>
  </article>`).join('');
const specialists = wrap('specialists', 'Команда', 'Выездная команда', `
  <div class="rail-toolbar">
    <div class="rail-controls">
      <button aria-label="Предыдущие специалисты" data-scroll="team:-1">←</button>
      <button aria-label="Следующие специалисты" data-scroll="team:1">→</button>
    </div>
  </div>
  <div id="team-rail" class="rail" tabindex="0" aria-label="Специалисты выездной службы, прокрутка стрелками">
    ${specialistCards}
  </div>`, 'white');
const protocolItems = block(10).match(/^- \d\d.+$/gm);
const protocol=wrap('protocol','Медицинский протокол','Комплексная медицинская помощь',`<div class="split"><div><ol class="protocol-list">${protocolItems.map(s=>`<li>${esc(s.slice(4))}</li>`).join('')}</ol><div class="quality"><img src="assets/icons/shield.svg" width="32" height="32" alt=""><div><h3>Контроль качества препаратов</h3><p>Государственная маркировка препаратов и расходных материалов в ГИС МТ «Честный ЗНАК»</p></div></div></div>${image('equipment.webp','Оборудование для осмотра на дому','scene')}</div>`,'dark');
const prices=wrap('prices','Стоимость','Комплексная помощь',(()=>{const text=bodyAfterTitle(11), note=text.slice(text.indexOf('Точный состав терапии')); return `<p class="included">Все форматы помощи включают в себя выезд врача, осмотр и наблюдение во время процедуры. Окончательную стоимость врач определит после осмотра.</p>`+cards(text.slice(0,text.indexOf('Точный состав терапии')),'prices')+`<p class="price-note">${esc(note)}</p>`;})());
const reviewsSection=wrap('reviews','Опыт пациентов','Отзывы с независимых ресурсов',`<div class="ratings">${reviews.aggregators.map(a=>`<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(a.name)}</strong><span>★ ${esc(a.score)}</span></a>`).join('')}</div><div class="rail-toolbar"><p class="muted">${uniqueReviews.length} отзывов</p><div class="rail-controls"><button aria-label="Предыдущие отзывы" data-scroll="reviews:-1">←</button><button aria-label="Следующие отзывы" data-scroll="reviews:1">→</button></div></div><div id="reviews-rail" class="rail" tabindex="0" aria-label="Отзывы; прокрутка стрелками">${reviewHTML}</div>`,'white');
const trustFacts = [
 ['10+ лет','опыта работы клиники','M5 5h14v16H5zM9 5V3h6v2M8 10h8M8 14h4M14 17l2 2 5-6'],
 ['24/7','принимаем звонки и заявки на выезд','M12 3a9 9 0 1 0 9 9M12 7v5l4 2M18 2v6M15 5h6'],
 [protocolItems.length,'пунктов медицинского протокола','M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6']
];
const trust=wrap('trust','Наш подход','Почему нам доверяют',`
 <div class="facts">${trustFacts.map(([value,label,path])=>`<div>
 <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>
 <strong>${value}</strong><p>${label}</p></div>`).join('')}</div>
 <p class="trust-intro">Врач подбирает лечение после осмотра и следит за состоянием пациента во время процедуры.</p>
 <a href="#protocol">Что входит в протокол ↑</a>`,'sage');
const results=wrap('results','После обращения','Результат обращения',cards(bodyAfterTitle(14),'results'));
const family=wrap('family','Поддержка семьи','Близкий отказывается обращаться к врачу?',`<div class="split"><div class="family-copy"><p>${esc(view.family.description)}</p>${cta('Помочь убедить близкого',true)}</div>${image('support.webp','Консультация и поддержка семьи','scene')}</div>`,'dark');
const licenseButton = label=>`<button class="license-open" aria-haspopup="dialog" aria-controls="image-dialog">${esc(label)}</button>`;
const licenseTabs = `<div class="license-tabs" role="group" aria-label="Листы лицензии"><button data-sheet="0" class="active" aria-pressed="true">Лист 1</button><button data-sheet="1" aria-pressed="false">Лист 2</button></div>`;
const licenseImage = `<img data-license-page src="assets/reference/3c6bec797b-gyq42ttmdz01iuh91qmyx2m1r00hamzy.png" alt="Лицензия ООО ПСКЛИНИКА, лист 1" width="480" height="640" loading="lazy">`;
const license = wrap('license','Документы','Лицензия Минздрава',`
 <div class="split">
  <div>${licenseTabs}
   <button class="license-zoom license-trigger" aria-haspopup="dialog" aria-controls="image-dialog">
    ${licenseImage}<span>Увеличить ↗</span>
   </button>
  </div>
  <div class="license-details">${markdown(bodyAfterTitle(16))}</div>
 </div>`,'white');
const licenseContent = `<h2 id="license-title">Лицензия Минздрава</h2>${licenseTabs}${licenseImage}`;
const faqs=wrap('faq','Вопросы и ответы','Частые вопросы',`<div class="faq-list">${faq.map(([q,a])=>`<details><summary>${esc(q)}<span aria-hidden="true">+</span></summary><p>${esc(a)}</p></details>`).join('')}</div><p class="faq-contact">Если вопросы останутся — свяжитесь с нами по телефону: ${phone()}</p>`);
const consult=wrap('consult','Консультация 24/7','Не знаете, какая помощь нужна?',`<div class="split"><div><p>${esc(view.consultation.description)}</p><div class="consult-person">${image(administratorPhoto,administratorPhotoAlt,'consult-photo')}<div><strong>Дежурный специалист</strong>${phone()}<small>На связи круглосуточно</small></div></div></div><div><h3>Свяжитесь с дежурным специалистом</h3><p>Позвоните нам или напишите в удобный мессенджер.</p>${cta('Позвонить специалисту')}${messengerAction()}</div></div>`,'sage');
document.querySelector('#app').innerHTML = `<header><div class="container header-main"><a href="#hero" aria-label="На главную">${logo}</a><nav id="main-nav" aria-label="Навигация"><a href="#steps">Как проходит вызов</a><a href="#services">Стоимость</a><a href="#faq">Вопросы</a></nav><div class="header-phone"><img src="assets/icons/phone.svg" width="22" alt="">${phone('Позвонить')}</div><button class="menu-toggle" aria-label="Открыть меню" aria-expanded="false" aria-controls="main-nav"><img src="assets/icons/menu.svg" width="24" height="24" alt=""></button></div></header><main id="main">${hero}${processSection}${situations}${view.showCareFormat ? format : ""}${protocol}${services}${prices}${results}${family}${specialists}${reviewsSection}${trust}${promo}${license}${faqs}${consult}</main><footer id="contacts"><div class="container"><div class="footer-top"><div><p class="eyebrow">На связи круглосуточно</p><h2>Остались вопросы?</h2></div><div class="footer-contact-actions">${cta('Позвонить',true)}${messengerAction()}</div></div><div class="footer-bottom"><a href="#hero">${logo}</a><nav aria-label="Навигация в подвале">${navHTML()}</nav></div><p>${esc(config.contacts.address)}</p><p class="legal">©2008—2026 ${esc(config.legal.entity)} · ОГРН: ${esc(config.legal.ogrn)} · ИНН: ${esc(config.legal.inn)}<br>${licenseButton("Лицензия № "+config.legal.license)} · <a href="${esc(config.legal.privacyUrl)}" target="_blank" rel="noopener noreferrer">Политика конфиденциальности</a></p></div></footer><div class="mobile-bar">${phone('Позвонить','button secondary')}${cta()}</div><dialog id="messengers" aria-labelledby="messengers-title"><button class="dialog-close" aria-label="Закрыть выбор мессенджера">×</button><h2 id="messengers-title">Напишите нам</h2><p>Выберите удобный мессенджер</p><div class="messenger-links">${config.contacts.messengers.map(m=>`<a class="button secondary" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${esc(m.label)}</a>`).join('')}</div></dialog><dialog id="image-dialog" aria-labelledby="license-title"><button class="dialog-close" aria-label="Закрыть документ">×</button>${licenseContent}</dialog>`;
const timeline = document.querySelector('#steps ol');
if ('IntersectionObserver' in window) {
 const observer = new IntersectionObserver(entries=>{
  for (const entry of entries) {
   if (!entry.isIntersecting) timeline.classList.remove('play');
   else if (entry.intersectionRatio >= .55) timeline.classList.add('play');
  }
 },{threshold:[0,.55]});
 observer.observe(timeline);
}
for(const card of document.querySelectorAll('.services .card,.prices .card')){
 const detail=document.createElement('details');
 const summary=document.createElement('summary');
 const heading=card.querySelector('h3');
 const price=[...card.querySelectorAll('p')].find(p=>p.textContent.includes('₽'));
 const link=price.querySelector('a');
 if(link)card.append(link);
 const support = [...card.querySelectorAll('li')].find(li=>li.textContent.startsWith('Сопровождение'));
 const caption = card.closest('#prices') ? (support?.textContent || 'Поддержка до 12 часов после обращения') : '';
 summary.innerHTML=`<b>${heading.innerHTML}${caption ? '<small>'+esc(caption)+'</small>' : ''}</b><strong>${price.textContent.trim()}</strong><span aria-hidden="true">+</span>`;
 heading.remove();price.remove();card.querySelector('.card-number').remove();
 detail.append(summary,...card.children);card.append(detail);
}
// The legal markdown also contained the images and sheet controls, already rendered accessibly above.
const licenseDetails=document.querySelector('.license-details');
licenseDetails.querySelectorAll('img').forEach(img=>img.closest('p')?.remove());
licenseDetails.querySelectorAll('h2').forEach(h=>h.remove());
licenseDetails.querySelectorAll('p').forEach(p=>{if(/^(Лист |1 \/ 2|Документы)/.test(p.textContent.trim()))p.remove();});
function updatePhone(number, display) {
 config.contacts.phone=number; config.contacts.phoneDisplay=display;
 document.querySelectorAll('[data-phone]').forEach(a=>{if(a.textContent.trim().startsWith('+7'))a.textContent=display;a.href=`tel:${number}`;});
}
window.pnp = {updatePhone};
const messengers=document.querySelector('#messengers'), imageDialog=document.querySelector('#image-dialog');
let returnFocus;
function openDialog(dialog){returnFocus=document.activeElement;dialog.showModal();dialog.querySelector('input,button')?.focus();}
for(const dialog of [messengers,imageDialog]) {
 dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>returnFocus?.focus());
 dialog.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const nodes=[...dialog.querySelectorAll('button,a,input')].filter(el=>!el.disabled);if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus();}});
}
document.querySelectorAll('[data-messenger]').forEach(b=>b.addEventListener('click',()=>openDialog(messengers)));
const sheets=['3c6bec797b-gyq42ttmdz01iuh91qmyx2m1r00hamzy.png','4ff7489b45-7x6h1c07ula8xib5ieg54pgtpytlrhvp.png'];
const sheetButtons = document.querySelectorAll('[data-sheet]');
sheetButtons.forEach(button=>button.addEventListener('click',()=>{
 const index = Number(button.dataset.sheet);
 document.querySelectorAll('[data-license-page]').forEach(img=>{
  img.src='assets/reference/'+sheets[index];
  img.alt=`Лицензия ООО ПСКЛИНИКА, лист ${index+1}`;
 });
 sheetButtons.forEach(tab=>{
  const active=Number(tab.dataset.sheet)===index;
  tab.classList.toggle('active',active);
  tab.setAttribute('aria-pressed',String(active));
 });
}));
document.querySelectorAll('.license-open,.license-trigger').forEach(button=>button.addEventListener('click',()=>{
 openDialog(imageDialog);
 imageDialog.scrollTop=0;
}));
const menu=document.querySelector('.menu-toggle'), mainNav=document.querySelector('#main-nav');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');mainNav.classList.toggle('open',open);});
mainNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');mainNav.classList.remove('open');}));
document.querySelectorAll('[data-scroll]').forEach(b=>b.addEventListener('click',()=>{const [id,direction]=b.dataset.scroll.split(':');const rail=document.querySelector(`#${id}-rail`);rail.scrollBy({left:rail.clientWidth*Number(direction)*.85,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}));
document.querySelectorAll('.rail').forEach(rail=>rail.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)&&e.target===rail){e.preventDefault();rail.scrollBy({left:(e.key==='ArrowLeft'?-1:1)*320});}}));
} catch(error) { document.querySelector('#app').innerHTML='<p class="container">Не удалось загрузить страницу. Обновите её или проверьте доступность файлов сайта.</p>'; console.error(error); }
