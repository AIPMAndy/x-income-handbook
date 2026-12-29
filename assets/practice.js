/* Language preference is local to this book. Shared URLs include public examples only. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const html = document.documentElement;
  const langKey = 'andy:x-income-handbook:language';
  const query = new URLSearchParams(location.search);
  const english = () => html.lang === 'en';
  const t = (cn, en) => english() ? en : cn;
  const language = $('#ui-language');
  const menu = $('.mast-nav'), toggle = $('.open-nav');
  const dialog = $('#manual-copy'), status = $('#copy-news');
  const title = document.title;
  let toastTimeout;
  function showMenu(open) {
    menu.classList.toggle('is-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.querySelector('path').setAttribute('d',open?'M5 5L19 19M19 5L5 19':'M3 7h18M3 16h18');
    toggle.setAttribute('aria-label',open ? t('关闭导航','Close menu') : t('打开导航','Open menu'));
  }
  toggle.addEventListener('click',() => {
    const open=toggle.getAttribute('aria-expanded') !== 'true';
    showMenu(open);
    if (open) [...menu.querySelectorAll('a')].find(el=>el.offsetWidth)?.focus();
  });
  document.addEventListener('click',event=>{
    if (!toggle.contains(event.target)) showMenu(false);
  });
  document.addEventListener('focusin',event=>{
    if(menu.classList.contains('is-open') && !menu.contains(event.target) && !toggle.contains(event.target))showMenu(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && toggle.getAttribute('aria-expanded')==='true') {
      showMenu(false);
      toggle.focus();
    }
  });
  // Keep the source article intact and put the way back beside its heading.
  const readingTips = {"knowledge": "Try Premium or 咨询 in the search box. Open a chapter, then use Previous and Next to browse. Press Escape to close it.", "routes": "Compare who would buy each service and what the buyer would receive. Choose one offer to test."};
  const readingNote = document.createElement('div');
  readingNote.className='reading-note';
  readingNote.lang='en';
  readingNote.tabIndex=-1;
  const heading=document.createElement('strong');
  const hint=document.createElement('p');
  readingNote.append(heading,hint);
  for(const [hash,label] of [['#guide-map','← Contents'],['#main','Back to exercise']]){
    const a=document.createElement('a');
    a.href=hash;
    a.textContent=label;
    readingNote.append(a);
  }
  const jumpToReader = target => {
    if (target?.id==='guide-map') target.open=true;
    if (!english()) return;
    if (!target?.closest('.full-book')) {
      if (!location.hash || ['guide-map','main','field-notes','exercise','about-andy'].includes(target?.id)) {
        readingNote.remove();
        html.removeAttribute('data-reader');
        scheduleReading();
      }
      return;
    }
    html.setAttribute('data-reader','');
    const item=sections.find(s=>s.node===target);
    if(item || readingTips[target.id]){
      heading.textContent=(item?.en || 'Handbook')+' · Chinese original';
      hint.textContent=readingTips[target.id] || '';
      hint.hidden=!hint.textContent;
      target.before(readingNote);
      readingNote.focus({preventScroll:true});
      requestAnimationFrame(()=>{if(readingNote.nextElementSibling===target) readingNote.scrollIntoView()});
    } else {
      requestAnimationFrame(()=>target.scrollIntoView());
    }
  };
  const showLinkedChapter = () => {
    const hash = location.hash.slice(1);
    if (/^(chapter-|card-|doc-)/.test(hash)) html.setAttribute('data-reader','');
    jumpToReader(document.getElementById(hash));
  };
  window.addEventListener('hashchange',showLinkedChapter);
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]');
    if (link) jumpToReader(document.getElementById(link.hash.slice(1)));
  });
  const mast=$('.mast');
  const reader=$('.full-book');
  reader.addEventListener('click',event=>{
    if(!event.target.closest('[data-reset-search]'))return;
    const input=$('#chapterSearch');
    $('#categoryTabs [data-category="全部"]')?.click();
    input.value='';
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.focus();
  });
  const sections=$$('.topic-map a[href^="#"]').map(a=>({
    node:document.getElementById(a.hash.slice(1)),cn:a.querySelector('.cn').textContent,en:a.querySelector('.en').textContent
  })).filter(item=>item.node&&reader.contains(item.node));
  const sectionSwitch=$('#section-switch');
  function labelSections(){
    const options=[
      new Option(t('返回练习','Back to exercise'),'main'),
      new Option(t('全站目录','Contents'),'guide-map'),
      new Option(t('联系 Andy','Contact Andy'),'about-andy'),
      ...sections.map((item,i)=>new Option((i+1)+'  '+t(item.cn,item.en),item.node.id))
    ];
    sectionSwitch.replaceChildren(...options);
    sectionSwitch.setAttribute('aria-label',t('跳到手册中的其他部分','Jump to another section'));
  }
  sectionSwitch.addEventListener('change',()=>{
    const target=document.getElementById(sectionSwitch.value);
    if(target.id==='guide-map')target.open=true;
    location.hash=target.id;
    target.scrollIntoView({block:'start'});
    if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
    target.focus({preventScroll:true});
  });
  let scrollFrame;
  function trackReading(){
    scrollFrame=null;
    const bounds=reader.getBoundingClientRect();
    const marker=mast.offsetHeight+12;
    const inside=bounds.height>0 && bounds.top<=marker && bounds.bottom>marker;
    mast.classList.toggle('in-reader',inside);
    if(!inside)return;
    const distance=Math.max(1,bounds.height-window.innerHeight+marker);
    mast.style.setProperty('--read',Math.min(100,100*(marker-bounds.top)/distance)+'%');
    let active, closest=-Infinity;
    for(const item of sections){
      const top=item.node.getBoundingClientRect().top;
      if((item.node.previousElementSibling===readingNote ? readingNote.getBoundingClientRect().top : top)<marker+70 && top>closest){active=item;closest=top}
    }
    if(document.activeElement!==sectionSwitch)sectionSwitch.value=active?.node.id||'guide-map';
  }
  function scheduleReading(){
    if(!scrollFrame)scrollFrame=requestAnimationFrame(trackReading);
  }
  window.addEventListener('scroll',scheduleReading,{passive:true});
  window.addEventListener('resize',scheduleReading,{passive:true});
  window.addEventListener('load',scheduleReading);

  async function copy(value,notice) {
    try {
      await navigator.clipboard.writeText(value);
      status.textContent=notice;
      clearTimeout(toastTimeout);
      toastTimeout=setTimeout(()=>{status.textContent=''},2700);
      return true;
    } catch {
      const field=dialog.querySelector('textarea');
      field.value=value;
      field.style.height='auto';
      dialog.showModal();
      field.style.height=(field.scrollHeight+2)+'px';
      field.focus();
      field.select();
      field.scrollTop=0;
    }
  }
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  $('#contactTop').addEventListener('click',event=>{
    event.stopImmediatePropagation();
    copy('AIPMAndy',t('已复制微信号 AIPMAndy','Copied WeChat ID AIPMAndy'));
  },true);
  $('#share-edition').addEventListener('click',()=>{
    const url=new URL($('link[rel=canonical]').href);
    url.searchParams.set('lang',english()?'en':'zh');
    if (selected) url.searchParams.set('example',String(selected+1));
    if (location.hash && document.getElementById(location.hash.slice(1))?.closest('.full-book')) url.hash=location.hash;
    if(mast.classList.contains('in-reader') && sectionSwitch.value!=='guide-map') url.hash=sectionSwitch.value;
    copy(url.href,t('已复制分享链接','Share link copied'));
  });
  const examples = $$('.desk [data-example]');
  let selected = Math.max(0,examples.findIndex((el,i)=>String(i+1)===query.get('example')));
  const linkedPages = $$('a[href="experiment.html"]').map(a=>[a,a.getAttribute('href')]);
  function linkToSource(i){
    for(const [a,original] of linkedPages){
      const [page,hash]=original.split('#');
      a.setAttribute('href',english()?page+'?from=en&example='+(i+1)+(hash?'#'+hash:''):original);
    }
  }
  function choose(i) {
    linkToSource(i);
    selected=i;
    examples.forEach((el,idx)=>el.setAttribute('aria-pressed',String(i===idx)));
    $$('.desk [data-result]').forEach(el=>{el.hidden = Number(el.dataset.result)!==i});
    $('.desk').dataset.active=String(i);
    update();
  }
  examples.forEach((el,i)=>el.addEventListener('click',()=>choose(i)));
  const fields=$$('.metric input');
  $('#read-signal').setAttribute('role','status');
  fields.forEach(field=>field.addEventListener('input',update));
  function update(){
    const [reach,visit,lead]=fields.map(el=>Number(el.value));
    const errors=fields.map(el=>el.value===''||!el.validity.valid);
    const invalidNumber=errors.some(Boolean);
    if(!invalidNumber){errors[1]=visit>reach;errors[2]=lead>visit}
    const valid=!errors.some(Boolean);
    fields.forEach((field,i)=>{
      field.setAttribute('aria-invalid',String(errors[i]));
      if(errors[i])field.setAttribute('aria-describedby','read-signal');
      else field.removeAttribute('aria-describedby');
    });
    const ratios=[reach?visit/reach:null,visit?lead/visit:null,reach?lead/reach:null];
    const max=Math.max(...ratios,0.000000001);
    $$('.measure').forEach((row,i)=>{
      const r=ratios[i];
      const pct=valid&&r!==null?(r>0&&r<.0001?'<0.01':Number((r*100).toFixed(2)))+'%':'—';
      row.querySelector('output').textContent=pct;
      row.querySelector('i').style.width=valid&&r!==null?(r/max*100)+'%':'0';
    });
    const note=$('#read-signal');
    note.dataset.invalid=String(!valid);
    note.textContent=invalidNumber?t('请填 0 到 999,999,999 之间的整数，人数不能留空。','Enter a whole number from 0 to 999,999,999 in each field.'):
      errors[1]?t('访问主页的人数不能超过看到帖子的人数。','Profile visitors cannot exceed viewers.'):
      errors[2]?t('咨询人数不能超过访问主页的人数。','Inquiries cannot exceed profile visitors.'):

      !reach?t('还没有读者数据。先记录独立读者数。','Start by recording unique viewers.'):
      !visit?t('还没人访问主页。试着在帖尾说明主页里有什么样例。','No visits yet. Mention a specific profile example in your post.'):
      !lead?t('还没有咨询。检查主页是否讲清了服务对象和联系办法。','No inquiries yet. Make your audience and contact method clear.'):
      t('每 '+Math.round(reach/lead).toLocaleString()+' 位读者中，约有 1 位咨询。条形按最高转化率等比显示。','About one inquiry per '+Math.round(reach/lead).toLocaleString()+' viewers. Bars are scaled to the highest rate.');
  }
  $$('.desk a .en small, .routes-list a .en small').forEach(label=>{
    label.lang='en';
    label.textContent='(Chinese)';
    label.closest('a').hreflang='zh-CN';
  });
  $$('.topic-map a').forEach(a=>a.hreflang='zh-CN');
  $('.mast a.en-only[href="#guide-map"]').textContent='Contents';
  // Change text nodes only, so input values, option values and event handlers survive a language switch.
  const controlLabels = {"#prevChapter": "← Previous", "#nextChapter": "Next →", "#copyChapter": "Copy link", "#resetProgress": "Reset progress"};
  const localControls=[];
  for(const [selector,labels] of Object.entries(controlLabels)){
    $$(selector).forEach((el,i)=>{
      const node=[...el.childNodes].find(n=>n.nodeType===3 && n.data.trim());
      const text=Array.isArray(labels)?labels[i]:labels;
      if(!node || !text)return;
      const original=node.data;
      const lang=el.lang;
      localControls.push(()=>{
        node.data=t(original,text);
        el.lang=t(lang||'zh-CN','en');
      });
    });
  }
  const fieldHints = {"chapterSearch": "Try Premium or 咨询"};
  for(const [id,text] of Object.entries(fieldHints)){
    const el=document.getElementById(id);
    if(!el)continue;
    const original=el.placeholder, label=el.getAttribute('aria-label');
    localControls.push(()=>{
      el.placeholder=t(original,text);
      if(label!==null)el.setAttribute('aria-label',t(label,text));
      el.lang=t('zh-CN','en');
    });
  }
  function localize() {
    localControls.forEach(apply=>apply());
    if(!english()) readingNote.remove();
    document.title=t(title,'X creator analytics · Measure visits and inquiries');
    language.textContent=t('EN','中文');
    language.setAttribute('aria-label',t('EN · 切换为英文','中文 · Switch to Chinese'));
    $('#share-edition').setAttribute('aria-label',t('复制分享链接','Copy share link'));
    $('#manual-copy textarea').setAttribute('aria-label',t('手动复制内容','Text to copy'));
    menu.setAttribute('aria-label',t('主导航','Main navigation'));
    labelSections();
    scheduleReading();
    showMenu(false);
    if(english()) $('#guide-map').open=true;
    choose(selected);
    refreshPlan();
  }
  language.addEventListener('click',()=>{
    const next=english()?'zh':'en';
    html.lang=next==='zh'?'zh-CN':'en';
    try {localStorage.setItem(langKey,next)} catch {}
    if (query.has('lang')) {
      const u=new URL(location.href);
      u.searchParams.delete('lang');
      try{history.replaceState(null,'',u.href)}catch{}
    }
    if (english()) {
      html.removeAttribute('data-reader');
      if (document.getElementById(location.hash.slice(1))?.closest('.full-book')) {
        try{history.replaceState(null,'',location.pathname+location.search)}catch{}
        $('#field-notes').scrollIntoView();
      }
    }
    localize();
  });
  // Output stays in the current tab. Only a public example may be shared.
  const refreshPlan = (() => {
    const topic = {"brand": "X", "slug": "x-income-handbook", "heading": ["实验记录", "Test sheet"], "purpose": ["找到读者流失的环节", "Find where readers drop off"], "tip": ["下次只改一处，保持人群和观察时长一致。记录实际咨询数，不把访问当成咨询。", "Change one thing next time. Keep the audience and observation window comparable. Count actual inquiries separately from visits."], "prompt": ["下一次只改什么？", "What single change will you test?"], "hint": ["例如，在主页补一个公开案例", "For example, add one public example to the profile"], "description": "Check three conversion rates from the same cohort and save a one-variable experiment for your next post.", "service": ["个人 AI+IP 陪跑", "Personal brand coaching"]};
    const languageText = pair => t(...pair);
    const desk = $('.desk');
    const origin = query.get('via')==='practice'?'example':
      query.get('utm_source')==='freekit'||/^https:\/\/aipmandy\.github\.io\/FreeKit\//i.test(document.referrer)?'freekit':
      document.referrer?'referral':'direct';
    // Session flags, never a profile or a network request. A draft is not a lead.
    function mark(name) {
      try {sessionStorage.setItem(langKey+':practice:'+origin+':'+name,'1')} catch {}
    }
    mark('view');
    let changed=false;
    function interacted() {
      changed=true;
      mark('practice_edit');
    }
    desk.addEventListener('input',interacted);
    desk.addEventListener('click',e=>{
      if(e.target.closest('[data-example],#week-task,summary'))interacted();
    });
    const take=document.createElement('button');
    take.type='button';
    take.id='take-plan';
    take.setAttribute('aria-haspopup','dialog');
    const row=$('.desk .act-row,.desk .flow-actions,.desk .day-actions');
    const steps=row.querySelector('a[href="#field-notes"]');
    if(steps)row.prepend(take);
    else row.querySelector('a:last-of-type').before(take);
    const arrival=document.createElement('p');
    arrival.id='plan-arrival';
    if(origin==='example')$('.desk .lede').after(arrival);
    const plan=document.createElement('dialog');
    plan.id='practice-outcome';
    plan.setAttribute('aria-labelledby','plan-title');
    // Constant markup only. All text, including edits, is inserted as text or field values.
    plan.innerHTML=`
      <div class="plan-top"><span></span><button type="button" id="plan-close" autofocus><svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path stroke="currentColor" stroke-width="2" d="m5 5 14 14M19 5 5 19"/></svg></button></div>
      <div class="plan-body">
        <h2 id="plan-title"></h2>
        <dl id="plan-items"></dl>
        <p id="plan-tip"></p>
        <label for="plan-note"></label><textarea rows="2" autocomplete="off" id="plan-note" maxlength="160"></textarea>
        <div class="plan-actions"><button type="button" id="plan-save"></button><button type="button" id="plan-share"></button></div>
        <p class="plan-fine" id="plan-private"></p>
        <p id="plan-feedback" role="status"></p>
        <details id="plan-help">
          <summary></summary>
          <p id="plan-offer"></p>
          <a href="https://metaver.vip/services" id="plan-services" target="_blank" rel="noopener noreferrer" hreflang="zh-CN"></a>
          <p id="plan-instructions"></p>
          <button type="button" id="plan-id"></button><p id="plan-id-state" role="status"></p>
          <form id="plan-brief" autocomplete="off" novalidate>
            <label for="plan-goal"></label><textarea rows="2" id="plan-goal" maxlength="120" required></textarea>
            <label for="plan-block"></label><textarea rows="2" id="plan-block" maxlength="160" required></textarea>
            <label for="plan-when"></label><select id="plan-when"><option></option><option></option><option></option></select>
            <p class="plan-fine" id="plan-disclose"></p>
            <button type="submit" id="plan-prepare"></button>
          </form>
          <p id="plan-answer" role="status"></p>
        </details>
        <div class="plan-end"><button type="button" id="plan-back"></button></div>
      </div>`;
    document.body.append(plan);
    if(steps){
      steps.addEventListener('click',()=>plan.close());
      $('.plan-end').append(steps);
    }
    const txt=(sel,value)=>{$(sel).textContent=value};
    const content=$('#plan-items'), note=$('#plan-note'), help=$('#plan-help');
    const messages=$('#plan-feedback'), response=$('#plan-answer');
    const notes=new Map();
    const key=()=>html.lang+'-'+selected;
    const brand=()=>t(topic.brand,topic.brand.split(' / ').at(-1));
    const service=()=>languageText(topic.service);
    const exerciseName=()=>languageText(topic.heading);
    const purpose=()=>languageText(topic.purpose);
    const shareUrl=()=>{
      const u=new URL($('link[rel=canonical]').href);
      u.search='';
      u.hash='main';
      u.searchParams.set('lang',t('zh','en'));
      if(examples.length)u.searchParams.set('example',String(selected+1));
      u.searchParams.set('via','practice');
      return u.href;
    };
    function add(label,value) {
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=label.trim();
      dd.textContent=value.trim();
      content.append(dt,dd);
    }
    function populate(){
      content.replaceChildren();
      const counts=$$('.metric input').map(el=>el.value);
      add(t('读者 → 访客 → 咨询','Viewers → visits → inquiries'),counts.join(' → '));
      const rates=$$('.measure output').map(el=>el.innerText);
      add(t('访问率 / 访客咨询率 / 总咨询率','Visit / visitor to inquiry / overall'),rates.join('   /   '));
      add(t('读数提示','What to check'),$('#read-signal').innerText);
    }
    function activate(){
      if(changed||note.value.trim())mark('activated');
    }
    note.addEventListener('input',()=>{
      notes.set(key(),note.value);
      messages.textContent='';
      activate();
    });
    take.addEventListener('click',()=>{
      const bad=desk.querySelector('input[aria-invalid="true"], textarea[aria-invalid="true"]');
      if(bad){
        bad.focus();
        bad.scrollIntoView({block:'center'});
        return;
      }
      const start=performance.now();
      populate();
      note.value=notes.get(key())||'';
      messages.textContent='';
      response.textContent='';
      txt('#plan-id-state','');
      help.open=false;
      plan.showModal();
      plan.scrollTop=0;
      mark('result_open');
      activate();
      performance.clearMeasures('plan:open');
      performance.measure('plan:open',{start});
    });
    plan.addEventListener('close',()=>take.focus({preventScroll:true}));
    for(const btn of $$('#plan-close,#plan-back'))btn.addEventListener('click',()=>plan.close());
    $('#plan-save').addEventListener('click',()=>{
      const body=[brand()+'  /  '+exerciseName(),...Array.from(content.children,x=>(x.tagName==='DT'?'\n':'')+x.textContent),
        '\n'+$('#plan-tip').innerText,'\n'+languageText(topic.prompt),note.value.trim()||'________________',
        '\n'+t('公开示例','Public example')+' · Andy',shareUrl()].join('\n');
      try {
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob(['\uFEFF',body],{type:'text/plain;charset=utf-8'}));
        link.download=topic.slug+'-'+t('zh','en')+'.txt';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        messages.textContent=t('已请求下载，请查看浏览器的下载列表。','Download requested. Check your downloads.');
        messages.scrollIntoView({block:'nearest'});
        mark('export_requested');
      } catch {
        messages.textContent=t('此浏览器无法下载，改为复制文本。','Download unavailable. Copy the text instead.');
        copy(body,messages.textContent);
      }
    });
    async function copyForPlan(value,label,where,eventName){
      where.textContent='';
      if(await copy(value,label)){
        where.textContent=label;
        mark(eventName);
        where.scrollIntoView({block:'nearest'});
      }else where.textContent=t('无法自动复制。请在弹窗中手动复制。','Copy manually in the text window.');
    }
    $('#plan-share').addEventListener('click',()=>copyForPlan(shareUrl(),t('已复制公开示例链接，可发给朋友试做。','Example link copied. A friend can try it from scratch.'),messages,'example_copied'));
    $('#plan-id').addEventListener('click',()=>copyForPlan('AIPMAndy',t('已复制微信号。可先在微信中搜索，再回来准备咨询内容。','WeChat ID copied. Find Andy on WeChat, then come back to draft your message.'),$('#plan-id-state'),'contact_copied'));
    help.addEventListener('toggle',()=>{
      if(help.open){mark('offer_view');help.scrollIntoView({block:'nearest'})}
    });
    const brief=$('#plan-brief'), goal=$('#plan-goal'), block=$('#plan-block'), when=$('#plan-when');
    function resetError(){
      for(const field of [goal,block]){
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
      }
      response.textContent='';
    }
    brief.addEventListener('input',resetError);
    brief.addEventListener('submit',event=>{
      event.preventDefault();
      resetError();
      txt('#plan-id-state','');
      const bad=[goal,block].find(field=>Array.from(field.value.trim()).length<4);
      if(bad){
        bad.setAttribute('aria-invalid','true');
        bad.setAttribute('aria-describedby','plan-answer');
        response.textContent=bad===goal?t('请具体写下目标，至少 4 个字。','Describe your goal in at least four characters.'):t('请具体写下困难，至少 4 个字。','Describe the obstacle in at least four characters.');
        bad.before(response);
        bad.focus();
        return;
      }
      brief.after(response);
      const draft=[t('Andy，你好，我想了解','Hi Andy, I am interested in ')+service(),
        brand()+' · '+purpose(),t('我的目标','My goal')+' — '+goal.value.trim(),
        t('目前的困难','My obstacle')+' — '+block.value.trim(),t('希望开始','Preferred start')+' — '+when.value,
        t('请帮我确认是否合适、交付范围和报价。','Could you confirm fit, scope and pricing?'),
        'FreeKit / '+topic.slug+' / '+origin].join('\n');
      mark('brief_prepared');
      copyForPlan(draft,t('已复制，尚未发送。请自行粘贴给微信 AIPMAndy。','Copied, not sent. Paste it into WeChat for AIPMAndy.'),response,'brief_copied');
    });
    const metadata=$$('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"],meta[property="og:title"],meta[name="twitter:title"],meta[property="og:locale"],meta[property="og:locale:alternate"]').map(m=>[m,m.content]);
    return ()=>{
      for(const [m,original] of metadata){
        const property=m.name||m.getAttribute('property');
        m.content=t(original,property.endsWith('title')?document.title:property.endsWith('alternate')?'zh_CN':property.endsWith('locale')?'en_US':topic.description);
      }
      take.textContent=exerciseName();
      arrival.textContent=t('这是公开示例。试着改一处，再保存你自己的版本。','This is a public example. Change one thing and save your own version.');
      txt('.plan-top span',brand()+'  /  '+t('练习成果','Practice'));
      $('#plan-close').setAttribute('aria-label',t('关闭并返回练习','Close and return to the exercise'));
      txt('#plan-title',exerciseName());
      txt('#plan-tip',languageText(topic.tip));
      txt('label[for="plan-note"]',languageText(topic.prompt)+t('（选填）',' (optional)'));
      note.placeholder=languageText(topic.hint);
      txt('#plan-save',t('下载文本','Download text'));
      txt('#plan-share',t('复制示例链接','Copy example link'));
      txt('#plan-private',t('下载含你的练习内容。链接只打开公开示例，不含输入或进度。','The file includes your work. The link shares only the public example, without your entries or progress.'));
      txt('#plan-help summary',t('需要一起复盘？了解付费陪跑','Want feedback? Explore paid coaching'));
      txt('#plan-offer',t('想'+purpose()+'？可向 Andy 了解'+service()+'的方案、执行和复盘。具体范围、周期和费用需双方确认。',purpose()+' with Andy. Ask about '+service().toLowerCase()+', including a plan, guided practice and review. Confirm scope, timing and price first.'));
      txt('#plan-services',t('查看 Andy 的服务说明 ↗','Andy’s services (Chinese) ↗'));
      txt('#plan-instructions',t('先在微信找到 Andy，再复制下面的咨询草稿自行发送。','Find Andy on WeChat first. Then copy and send the draft yourself.'));
      txt('#plan-id',t('复制微信号 AIPMAndy','Copy WeChat ID AIPMAndy'));
      txt('label[for="plan-goal"]',t('你想达成什么？','What do you want to achieve?'));
      goal.placeholder=purpose();
      txt('label[for="plan-block"]',t('现在卡在哪里？','What is holding you back?'));
      txt('label[for="plan-when"]',t('希望什么时候开始？','When would you like to start?'));
      $$('#plan-when option').forEach((option,i)=>{option.textContent=t(['两周内','一个月内','时间待定'][i],['Within two weeks','Within a month','Flexible'][i])});
      txt('#plan-disclose',t('请勿填写个人或客户隐私。草稿包含这三项、练习主题和来源类别，不含练习私稿。网页不会代发消息。','Leave out personal and client details. The draft includes these fields, the topic and source category. Your exercise stays private. Nothing is sent automatically.'));
      txt('#plan-prepare',t('复制咨询草稿','Copy inquiry draft'));
      txt('#plan-back',t('返回修改','Edit exercise'));
    };
  })();
  localize();
  showLinkedChapter();
})();
