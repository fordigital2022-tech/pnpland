const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = async file => { const r = await fetch(`data/${file}.json`); if (!r.ok) throw new Error(`Не удалось загрузить ${file}`); return r.json(); };
try {
const [config, content, team, reviews, view] = await Promise.all(['config','content','specialist','reviews','view'].map(load));
const block = n => content.find(b => b.number === n).markdown;
const nav = [['services','Услуги'],['specialists','Специалисты'],['prices','Стоимость'],['reviews','Отзывы'],['license','Лицензия'],['faq','Вопросы'],['contacts','Контакты']];
const navHTML = () => nav.map(([id,label])=>`<a href="#${id}">${label}</a>`).join('');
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
const heroIcons = [
 `<rect x="6" y="5" width="12" height="14" rx="4"/><path d="M10 5V3h4v2M6 9h12M12 19v4M9 23h3"/>`,
 `<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0C19 10 12 2 12 2Z"/><path d="M9 15a3 3 0 0 0 3 3"/>`,
 `<path d="M12 22 3.8 14a5.5 5.5 0 0 1 8.2-7.3A5.5 5.5 0 0 1 20.2 14Z"/><path d="M4 13h4l2-4 3 9 2-5h5"/>`,
 `<path d="M9 4H5v19h14V4h-4"/><path d="M10 2h4l1 4H9l1-4ZM9 11h6M12 8v6M8 17h8M8 20h8"/>`
];
const administratorPhoto = 'clinic-administrator.webp';
const administratorPhotoAlt = 'Администратор клиники разговаривает по телефону';
const hero = `<section class="hero" id="hero"><div class="container"><div class="hero-grid"><div class="hero-copy"><p class="eyebrow">${esc(view.hero.eyebrow)}</p><h1>${esc(view.hero.title).replace(" на дом","<br>на дом")}</h1><p class="hero-geography">${esc(view.hero.region)}</p><ul class="hero-services">${view.hero.directions.map((label,i)=>`<li><svg viewBox="0 0 24 26" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${heroIcons[i]}</svg><span>${esc(label)}</span></li>`).join("")}</ul><p class="hero-availability">${esc(view.hero.availability)}</p><div class="hero-buttons">${cta()}<button type="button" class="hero-consultation" data-messenger><span>Консультация специалиста</span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button></div></div><div class="hero-visual">${image(administratorPhoto,administratorPhotoAlt,"hero-photo",true)}<div class="on-duty"><p>Дежурный специалист</p>${phone()}</div></div></div></div></section>`;
const situations=wrap('situations','Когда нужна помощь','Когда стоит обратиться за помощью',`<div class="split"><ol class="situations">${block(4).match(/^\d\d\. .+$/gm).map(s=>`<li>${esc(s.slice(4))}</li>`).join('')}</ol>${image('63b9cc64c5-kogda-nujna.png','Помощь пациенту на дому','scene')}</div>`,'white');
const promo = `<aside id="promotion" class="container promotion"><div><p class="eyebrow">Круглосуточная помощь</p><h2>Выезд врача-нарколога на дом</h2><p>Узнайте стоимость и условия выезда у дежурного специалиста.</p></div>${cta('Уточнить условия',true)}</aside>`;
const stat = `<aside id="statistics" class="container statistics"><div><strong>${esc(view.statistics.number)}</strong><p>${esc(view.statistics.caption)}</p></div><div><p>${esc(view.statistics.description)}</p><small>${esc(view.statistics.attribution)}</small></div></aside>`;
const services=wrap('services','Услуги','Помощь в домашних условиях',cards(bodyAfterTitle(7).replace('только при только при','только при'),'services'));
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
const protocol=wrap('protocol','Медицинский протокол','Комплексная медицинская помощь',`<div class="split"><div><ol class="protocol-list">${block(10).match(/^- \d\d.+$/gm).map(s=>`<li>${esc(s.slice(4))}</li>`).join('')}</ol><div class="quality"><img src="assets/icons/shield.svg" width="32" height="32" alt=""><div><h3>Контроль качества препаратов</h3><p>Государственная маркировка препаратов и расходных материалов в ГИС МТ «Честный ЗНАК»</p></div></div></div>${image('afd892dce1-ps-kap.png','Проведение медицинской процедуры','scene')}</div>`,'dark');
const prices=wrap('prices','Стоимость','Комплексные варианты помощи',(()=>{const text=bodyAfterTitle(11), note=text.slice(text.indexOf('Точный состав терапии')); return cards(text.slice(0,text.indexOf('Точный состав терапии')),'prices')+`<p class="price-note">${esc(note)}</p>`;})());
const reviewsSection=wrap('reviews','Опыт пациентов','Отзывы с независимых ресурсов',`<div class="ratings">${reviews.aggregators.map(a=>`<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(a.name)}</strong><span>★ ${esc(a.score)}</span></a>`).join('')}</div><div class="rail-toolbar"><p class="muted">${uniqueReviews.length} отзывов</p><div class="rail-controls"><button aria-label="Предыдущие отзывы" data-scroll="reviews:-1">←</button><button aria-label="Следующие отзывы" data-scroll="reviews:1">→</button></div></div><div id="reviews-rail" class="rail" tabindex="0" aria-label="Отзывы; прокрутка стрелками">${reviewHTML}</div>`,'white');
const trust=wrap('trust','Наш подход','Почему нам доверяют',`<p class="trust-intro">${inline(bodyAfterTitle(13).split(/\n\s*\n/)[0])}</p><div class="trust-metrics">${[['10+ лет','успешной работы'],['24/7','медицинский контроль и сопровождение'],['Надежно','опытные врачи и проверенные протоколы лечения']].map(([n,t])=>`<div><strong>${n}</strong><p>${t}</p></div>`).join('')}</div><div class="trust-details">${markdown(bodyAfterTitle(13).slice(bodyAfterTitle(13).indexOf('### Преимущества')).replace('ПСКЛИНИКА','ПНП'))}</div>`,'sage');
const results=wrap('results','После обращения','Результат обращения',cards(bodyAfterTitle(14),'results'));
const family=wrap('family','Поддержка семьи','Близкий отказывается обращаться к врачу?',`<div class="split"><div class="family-copy"><p>${esc(view.family.description)}</p>${cta('Помочь убедить близкого',true)}</div>${image('8a2af7ccfc-nadom.png','Консультация и поддержка семьи','scene')}</div>`,'dark');
const license=wrap('license','Документы','Лицензия Минздрава',`<div class="split"><div><div class="license-tabs" role="group" aria-label="Листы лицензии"><button data-sheet="0" class="active" aria-pressed="true">Лист 1</button><button data-sheet="1" aria-pressed="false">Лист 2</button></div><button class="license-zoom" aria-label="Увеличить выбранный лист лицензии"><img id="license-sheet" src="assets/reference/3c6bec797b-gyq42ttmdz01iuh91qmyx2m1r00hamzy.png" alt="Лицензия ООО ПСКЛИНИКА, лист 1" width="480" height="640" loading="lazy"><span>Увеличить ↗</span></button></div><div class="license-details">${markdown(bodyAfterTitle(16))}</div></div>`,'white');
const faqs=wrap('faq','Вопросы и ответы','Частые вопросы',`<div class="faq-list">${faq.map(([q,a])=>`<details><summary>${esc(q)}<span aria-hidden="true">+</span></summary><p>${esc(a)}</p></details>`).join('')}</div><p class="faq-contact">Если вопросы останутся — свяжитесь с нами по телефону: ${phone()}</p>`);
const consult=wrap('consult','Консультация 24/7','Не знаете, какая помощь нужна?',`<div class="split"><div><p>${esc(view.consultation.description)}</p><div class="consult-person">${image(administratorPhoto,administratorPhotoAlt,'consult-photo')}<div><strong>Дежурный специалист</strong>${phone()}<small>На связи круглосуточно</small></div></div></div><div><h3>Свяжитесь с дежурным специалистом</h3><p>Позвоните нам или напишите в удобный мессенджер.</p>${cta('Позвонить специалисту')}${messengerAction()}</div></div>`,'sage');
document.querySelector('#app').innerHTML = `<header><div class="container header-main"><a href="#hero" aria-label="На главную">${logo}</a><p class="header-address">${esc(config.contacts.address)}</p><div class="header-phone">${phone()}<small><span class="live-dot"></span> Работаем круглосуточно</small></div>${cta('Получить консультацию',true)}<button class="menu-toggle" aria-label="Открыть меню" aria-expanded="false" aria-controls="main-nav"><img src="assets/icons/menu.svg" width="24" height="24" alt=""></button></div><nav class="container" id="main-nav" aria-label="Основная навигация">${navHTML()}</nav></header><main id="main">${hero}${situations}${promo}${stat}${services}${format}${specialists}${protocol}${prices}${reviewsSection}${trust}${results}${family}${license}${faqs}${consult}</main><footer id="contacts"><div class="container"><div class="footer-top"><div><p class="eyebrow">На связи круглосуточно</p><h2>Остались вопросы?</h2></div><div class="footer-contact-actions">${cta('Позвонить',true)}${messengerAction()}</div></div><div class="footer-bottom"><a href="#hero">${logo}</a><nav aria-label="Навигация в подвале">${navHTML()}</nav></div><p>${esc(config.contacts.address)}</p><p class="legal">©2008—2026 ${esc(config.legal.entity)} · ОГРН: ${esc(config.legal.ogrn)} · ИНН: ${esc(config.legal.inn)}<br>Лицензия № ${esc(config.legal.license)} · <a href="${esc(config.legal.privacyUrl)}" target="_blank" rel="noopener noreferrer">Политика конфиденциальности</a></p></div></footer><div class="mobile-bar">${phone('Позвонить','button secondary')}${cta()}</div><dialog id="messengers" aria-labelledby="messengers-title"><button class="dialog-close" aria-label="Закрыть выбор мессенджера">×</button><h2 id="messengers-title">Напишите нам</h2><p>Выберите удобный мессенджер</p><div class="messenger-links">${config.contacts.messengers.map(m=>`<a class="button secondary" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${esc(m.label)}</a>`).join('')}</div></dialog><dialog id="image-dialog"><button class="dialog-close" aria-label="Закрыть документ">×</button><img alt="Увеличенный лист лицензии ООО ПСКЛИНИКА"></dialog>`;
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
document.querySelectorAll('[data-sheet]').forEach(b=>b.addEventListener('click',()=>{document.querySelector('#license-sheet').src='assets/reference/'+sheets[+b.dataset.sheet];document.querySelector('#license-sheet').alt=`Лицензия ООО ПСКЛИНИКА, лист ${+b.dataset.sheet+1}`;document.querySelectorAll('[data-sheet]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});}));
document.querySelector('.license-zoom').addEventListener('click',()=>{imageDialog.querySelector('img').src=document.querySelector('#license-sheet').src;openDialog(imageDialog);});
const menu=document.querySelector('.menu-toggle'), mainNav=document.querySelector('#main-nav');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');mainNav.classList.toggle('open',open);});
mainNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');mainNav.classList.remove('open');}));
document.querySelectorAll('[data-scroll]').forEach(b=>b.addEventListener('click',()=>{const [id,direction]=b.dataset.scroll.split(':');const rail=document.querySelector(`#${id}-rail`);rail.scrollBy({left:rail.clientWidth*Number(direction)*.85,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}));
document.querySelectorAll('.rail').forEach(rail=>rail.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)&&e.target===rail){e.preventDefault();rail.scrollBy({left:(e.key==='ArrowLeft'?-1:1)*320});}}));
} catch(error) { document.querySelector('#app').innerHTML='<p class="container">Не удалось загрузить страницу. Обновите её или проверьте доступность файлов сайта.</p>'; console.error(error); }
