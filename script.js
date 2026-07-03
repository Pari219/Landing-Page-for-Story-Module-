lucide.createIcons();

/* ===================== DATA ===================== */
const stories = [
  { id:1, title:"Monday Motivation", platform:"instagram", platformLabel:"Instagram", seed:"sunrise-flow", caption:"Rise, plan, repeat 🌅 Your Monday reset starts here — three habits that make the week feel lighter.", tag:"#MondayMotivation", likes:"2.4k", views:"18.9k" },
  { id:2, title:"Flash Sale: 24 Hours Only", platform:"facebook", platformLabel:"Facebook", seed:"flash-sale-glow", caption:"One day only — everything in the collection is 30% off. Tap through before the timer runs out.", tag:"#FlashSale", likes:"5.1k", views:"41.2k" },
  { id:3, title:"5 Tips for Remote Work", platform:"linkedin", platformLabel:"LinkedIn", seed:"remote-work-desk", caption:"Five small changes that made remote weeks noticeably calmer — starting with how you close your laptop.", tag:"#RemoteWork", likes:"890", views:"9.6k" },
  { id:4, title:"Behind the Scenes", platform:"instagram", platformLabel:"Instagram", seed:"studio-behind-scenes", caption:"A quiet look at how it actually comes together — no filters, just the process.", tag:"#BehindTheScenes", likes:"3.7k", views:"22.4k" },
  { id:5, title:"Product Launch Teaser", platform:"x", platformLabel:"X / Twitter", seed:"launch-teaser", caption:"Something new is almost here. Three days, one countdown, zero spoilers.", tag:"#ComingSoon", likes:"1.2k", views:"31.8k" },
  { id:6, title:"Weekly Recap", platform:"facebook", platformLabel:"Facebook", seed:"weekly-recap-teal", caption:"Everything worth catching up on this week, in under 40 seconds.", tag:"#WeeklyRecap", likes:"1.9k", views:"14.1k" },
];

const platformIcon = { instagram:"instagram", facebook:"facebook", linkedin:"linkedin", x:"twitter" };

/* ===================== RENDER GALLERY ===================== */
const galleryGrid = document.getElementById('galleryGrid');
galleryGrid.innerHTML = stories.map(s => `
  <div class="story-card glass" data-platform="${s.platform}" data-id="${s.id}" data-reveal tabindex="0" role="button" aria-label="Preview ${s.title}">
    <div class="story-media" style="background-image:url('https://picsum.photos/seed/${s.seed}/500/620')">
      <div class="story-top-tags">
        <span class="platform-chip"><i data-lucide="${platformIcon[s.platform]}"></i>${s.platformLabel}</span>
        <span class="original-chip"><i data-lucide="shield-check"></i>Original</span>
      </div>
      <div class="story-body">
        <h3>${s.title}</h3>
        <p>${s.caption}</p>
        <div class="story-stats">
          <span><i data-lucide="heart"></i>${s.likes}</span>
          <span><i data-lucide="eye"></i>${s.views}</span>
        </div>
      </div>
    </div>
  </div>
`).join('');
lucide.createIcons();

/* ===================== FILTER TABS ===================== */
const galleryEmpty = document.getElementById('galleryEmpty');

document.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;
    let visibleCount = 0;
    document.querySelectorAll('.story-card').forEach(card => {
      const match = filter === 'all' || card.dataset.platform === filter;
      card.classList.toggle('hide', !match);
      if(match) visibleCount++;
    });
    galleryEmpty.hidden = visibleCount > 0;
  });
});
document.getElementById('galleryEmptyCta')?.addEventListener('click', () => {
  document.getElementById('dashboard').scrollIntoView({ behavior:'smooth' });
  toast('Head to the dashboard to generate your first story here');
});

/* ===================== MODAL ===================== */
const modalOverlay = document.getElementById('modalOverlay');
const modalMedia = document.getElementById('modalMedia');
const modalPlatformChip = document.getElementById('modalPlatformChip');
const modalTitle = document.getElementById('modalTitle');
const modalCaption = document.getElementById('modalCaption');
const modalStat1 = document.getElementById('modalStat1');
const modalStat2 = document.getElementById('modalStat2');

const modalBox = document.getElementById('modalBox');

function openModal(story, trigger){
  modalMedia.style.backgroundImage = `url('https://picsum.photos/seed/${story.seed}/700/900')`;
  modalPlatformChip.innerHTML = `<i data-lucide="${platformIcon[story.platform]}"></i>${story.platformLabel}`;
  modalTitle.textContent = story.title;
  modalCaption.textContent = story.caption;
  modalStat1.innerHTML = `<i data-lucide="heart"></i>${story.likes} likes`;
  modalStat2.innerHTML = `<i data-lucide="eye"></i>${story.views} views`;
  modalOverlay.classList.add('show');
  lucide.createIcons();
  lastFocusedEl = trigger || document.activeElement;
  const focusable = getFocusable(modalBox);
  (focusable[0] || modalBox).focus();
}
function closeModal(){ modalOverlay.classList.remove('show'); releaseOverlayFocus(); }

document.addEventListener('click', (e) => {
  const card = e.target.closest('.story-card, .mini-card:not(.upload-card)');
  if(card){
    const id = card.dataset.id;
    let story = stories.find(s => s.id == id);
    if(!story){
      // dashboard mini-cards without explicit id — build a lightweight story object
      const title = card.querySelector('.mini-info p')?.textContent || "Generated Story";
      story = { platform:"instagram", platformLabel:"Instagram", seed:"studio-behind-scenes", title, caption:"An AI-generated story ready for review in your dashboard.", tag:"", likes:"1.1k", views:"7.3k" };
    }
    openModal(story, card);
  }
});
document.getElementById('modalClose').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => { if(e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', (e) => {
  if(!modalOverlay.classList.contains('show')) return;
  if(e.key === 'Escape') closeModal();
  if(e.key === 'Tab') trapFocus(e, modalBox);
});

/* ===================== TOASTS ===================== */
function toast(message){
  const stack = document.getElementById('toastStack');
  const el = document.createElement('div');
  el.className = 'toast glass';
  el.innerHTML = `<i data-lucide="check-circle-2"></i><p>${message}</p>`;
  stack.appendChild(el);
  lucide.createIcons();
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 450);
  }, 3200);
}

document.querySelectorAll('.share-btn').forEach(btn => {
  btn.addEventListener('click', () => toast(`Shared to ${btn.dataset.platform} ✓`));
});

/* ===================== AUTH / SIGN IN ===================== */
const AUTH_KEY = 'storyforge-auth';
const authOverlay = document.getElementById('authOverlay');
const authBox = document.getElementById('authBox');
const authForm = document.getElementById('authForm');
const authSubmit = document.getElementById('authSubmit');
const authSubmitLabel = document.getElementById('authSubmitLabel');
const authTitle = document.getElementById('authTitle');
const authSubtitle = document.getElementById('authSubtitle');
const authSwitchText = document.getElementById('authSwitchText');
const authSwitchBtn = document.getElementById('authSwitchBtn');
let authMode = 'signin';

function loadAuth(){ try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch(e) { return null; } }
function saveAuth(user){ try { localStorage.setItem(AUTH_KEY, JSON.stringify(user)); } catch(e) { /* ignore */ } }
function clearAuth(){ try { localStorage.removeItem(AUTH_KEY); } catch(e) { /* ignore */ } }

function initials(name){
  return name.trim().split(/\s+/).slice(0,2).map(p => p[0]?.toUpperCase() || '').join('') || 'U';
}

function renderAuthUI(){
  const user = loadAuth();
  [ { btnId:'navLogin', wrapperIsDrawer:false }, { btnId:'drawerLogin', wrapperIsDrawer:true } ].forEach(({btnId}) => {
    const btn = document.getElementById(btnId);
    if(!btn) return;
    if(user){
      btn.innerHTML = `<span class="user-chip"><span class="avatar">${initials(user.name)}</span>${user.name.split(' ')[0]}</span>`;
      btn.classList.remove('btn','btn-ghost','btn-sm');
    } else {
      btn.textContent = 'Sign in';
      const extra = btnId === 'navLogin' ? ['btn','btn-ghost','btn-sm'] : ['btn','btn-ghost'];
      btn.classList.add(...extra);
    }
  });
}

function openAuth(mode){
  authMode = mode;
  if(mode === 'signup'){
    authTitle.textContent = 'Create your account';
    authSubtitle.textContent = 'Set up StoryForge to start generating stories.';
    authSubmitLabel.textContent = 'Create account';
    authSwitchText.textContent = 'Already have an account?';
    authSwitchBtn.textContent = 'Sign in';
  } else {
    authTitle.textContent = 'Welcome back';
    authSubtitle.textContent = 'Sign in to see your stories and dashboard.';
    authSubmitLabel.textContent = 'Sign in';
    authSwitchText.textContent = 'New here?';
    authSwitchBtn.textContent = 'Create an account';
  }
  const alreadyOpen = authOverlay.classList.contains('show');
  authOverlay.classList.add('show');
  if(!alreadyOpen){
    lastFocusedEl = document.activeElement;
    const focusable = getFocusable(authBox);
    (focusable[0] || authBox).focus();
  }
}
function closeAuth(){ authOverlay.classList.remove('show'); releaseOverlayFocus(); }

function signInAs(name, email){
  authSubmit.classList.add('loading');
  authSubmitLabel.textContent = 'Please wait…';
  authSubmit.querySelector('.loading-ring')?.remove();
  authSubmit.insertAdjacentHTML('beforeend', '<span class="loading-ring"></span>');
  setTimeout(() => {
    const user = { name: name || 'Guest', email: email || '' };
    saveAuth(user);
    renderAuthUI();
    closeAuth();
    authForm.reset();
    authSubmit.classList.remove('loading');
    toast(authMode === 'signup' ? `Account created — welcome, ${user.name}!` : `Welcome back, ${user.name}!`);
  }, 900);
}

document.querySelectorAll('#navLogin, #drawerLogin').forEach(btn => {
  btn.addEventListener('click', () => {
    if(loadAuth()){
      clearAuth();
      renderAuthUI();
      toast('Signed out');
    } else {
      lastFocusedEl = btn;
      openAuth('signin');
    }
  });
});
document.getElementById('authClose').addEventListener('click', closeAuth);
authOverlay.addEventListener('click', (e) => { if(e.target === authOverlay) closeAuth(); });
document.addEventListener('keydown', (e) => {
  if(!authOverlay.classList.contains('show')) return;
  if(e.key === 'Escape') closeAuth();
  if(e.key === 'Tab') trapFocus(e, authBox);
});
authSwitchBtn.addEventListener('click', () => openAuth(authMode === 'signup' ? 'signin' : 'signup'));
authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  signInAs(document.getElementById('authName').value.trim(), document.getElementById('authEmail').value.trim());
});
document.getElementById('googleBtn').addEventListener('click', () => signInAs('Alex Rivera', 'alex.rivera@gmail.com'));
document.getElementById('authGuest').addEventListener('click', () => signInAs('Guest', ''));

renderAuthUI();

['navLaunch','heroLaunch','ctaLaunch'].forEach(id => {
  document.getElementById(id)?.addEventListener('click', () => {
    document.getElementById('dashboard').scrollIntoView({ behavior:'smooth' });
    toast('Dashboard loaded');
  });
});
['heroWatch','ctaDemo'].forEach(id => {
  document.getElementById(id)?.addEventListener('click', () => document.getElementById('phoneScreen').scrollIntoView({ behavior:'smooth', block:'center' }));
});

/* ===================== CONNECTED ACCOUNTS ===================== */
const ACCOUNTS_KEY = 'storyforge-accounts';
const accountsOverlay = document.getElementById('accountsOverlay');
const accountList = document.getElementById('accountList');

const accountPlatforms = [
  { id:"instagram", name:"Instagram", icon:"instagram", handle:"@storyforge.demo" },
  { id:"facebook", name:"Facebook", icon:"facebook", handle:"StoryForge Page" },
  { id:"x", name:"X / Twitter", icon:"twitter", handle:"@storyforgeai" },
  { id:"linkedin", name:"LinkedIn", icon:"linkedin", handle:"StoryForge Inc." },
  { id:"youtube", name:"YouTube Shorts", icon:"youtube", handle:"Not connected" },
  { id:"tiktok", name:"TikTok", icon:"music-2", handle:"Not connected" },
];

function loadConnections(){
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)); } catch(e) { return null; }
}
function saveConnections(state){
  try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(state)); } catch(e) { /* ignore */ }
}

function renderAccountList(){
  const saved = loadConnections() || { instagram:true, facebook:true, x:true, linkedin:true, youtube:false, tiktok:false };
  accountList.innerHTML = accountPlatforms.map(p => `
    <div class="account-row">
      <div class="platform-icon"><i data-lucide="${p.icon}"></i></div>
      <div>
        <h4>${p.name}</h4>
        <span>${saved[p.id] ? p.handle : 'Not connected'}</span>
      </div>
      <label class="toggle-switch">
        <input type="checkbox" data-account="${p.id}" ${saved[p.id] ? 'checked' : ''}>
        <span></span>
      </label>
    </div>
  `).join('');
  lucide.createIcons();

  accountList.querySelectorAll('input[type="checkbox"]').forEach(input => {
    input.addEventListener('change', () => {
      const state = loadConnections() || {};
      state[input.dataset.account] = input.checked;
      saveConnections(state);
      const platform = accountPlatforms.find(p => p.id === input.dataset.account);
      const label = input.closest('.account-row').querySelector('span');
      label.textContent = input.checked ? platform.handle : 'Not connected';
      toast(`${platform.name} ${input.checked ? 'connected' : 'disconnected'}`);
    });
  });
}

const accountsBox = document.getElementById('accountsBox');

function openAccounts(trigger){
  renderAccountList();
  accountsOverlay.classList.add('show');
  lastFocusedEl = trigger || document.activeElement;
  const focusable = getFocusable(accountsBox);
  (focusable[0] || accountsBox).focus();
}
function closeAccounts(){ accountsOverlay.classList.remove('show'); releaseOverlayFocus(); }

document.getElementById('accountsClose').addEventListener('click', closeAccounts);
accountsOverlay.addEventListener('click', (e) => { if(e.target === accountsOverlay) closeAccounts(); });
document.addEventListener('keydown', (e) => {
  if(!accountsOverlay.classList.contains('show')) return;
  if(e.key === 'Escape') closeAccounts();
  if(e.key === 'Tab') trapFocus(e, accountsBox);
});

document.querySelectorAll('#marqueeTrack button').forEach(btn => btn.addEventListener('click', () => openAccounts(btn)));
document.getElementById('manageAccountsBtn')?.addEventListener('click', (e) => openAccounts(e.currentTarget));

/* ===================== ACCESSIBILITY: KEYBOARD ACTIVATION ===================== */
// Lets Enter/Space "click" any element that's marked as a keyboard-focusable button
// (dashboard sidebar links, story cards, mini cards) without changing their existing click handlers.
document.addEventListener('keydown', (e) => {
  if(e.key !== 'Enter' && e.key !== ' ') return;
  const target = e.target.closest('[role="button"][tabindex]');
  if(!target) return;
  e.preventDefault();
  target.click();
});

/* ===================== ACCESSIBILITY: FOCUS TRAPPING FOR OVERLAYS ===================== */
let lastFocusedEl = null;

function getFocusable(container){
  return Array.from(container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter(el => el.offsetParent !== null);
}

function trapFocus(e, container){
  if(e.key !== 'Tab') return;
  const focusable = getFocusable(container);
  if(focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if(e.shiftKey && document.activeElement === first){
    e.preventDefault(); last.focus();
  } else if(!e.shiftKey && document.activeElement === last){
    e.preventDefault(); first.focus();
  }
}

function focusOverlay(container){
  lastFocusedEl = document.activeElement;
  const focusable = getFocusable(container);
  (focusable[0] || container).focus();
}
function releaseOverlayFocus(){
  if(lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  lastFocusedEl = null;
}

/* ===================== HERO PHONE GENERATOR ===================== */
const heroStories = [
  { seed:"sunrise-flow", caption:"Rise, plan, repeat 🌅 Your Monday reset starts here.", tag:"#MondayMotivation" },
  { seed:"flash-sale-glow", caption:"One day only — everything's 30% off. Don't miss it.", tag:"#FlashSale" },
  { seed:"studio-behind-scenes", caption:"A quiet look at how it all comes together.", tag:"#BehindTheScenes" },
  { seed:"launch-teaser", caption:"Something new is almost here. Three days to go.", tag:"#ComingSoon" },
];
let heroIndex = 0;
const phoneScreen = document.getElementById('phoneScreen');
const phoneCaption = document.getElementById('phoneCaption');
const phoneTag = document.getElementById('phoneTag');
const phoneShimmer = document.getElementById('phoneShimmer');
const phoneDots = document.getElementById('phoneDots');
const regenBtn = document.getElementById('regenBtn');

heroStories.forEach((_, i) => {
  const dot = document.createElement('div');
  dot.className = 'phone-dot' + (i === 0 ? ' active' : '');
  phoneDots.appendChild(dot);
});

function renderStoryBars(activeIdx){
  const bars = document.getElementById('storyBars');
  bars.innerHTML = heroStories.map((_, i) => {
    if(i < activeIdx) return '<span class="done"><i></i></span>';
    if(i === activeIdx) return '<span class="active"><i></i></span>';
    return '<span><i></i></span>';
  }).join('');
}

function generateHeroStory(auto){
  regenBtn.classList.add('spinning');
  phoneShimmer.classList.add('show');
  setTimeout(() => {
    heroIndex = (heroIndex + 1) % heroStories.length;
    const s = heroStories[heroIndex];
    phoneScreen.style.backgroundImage = `url('https://picsum.photos/seed/${s.seed}/460/900')`;
    phoneCaption.innerHTML = `${s.caption}<span class="tag">${s.tag}</span>`;
    document.querySelectorAll('.phone-dot').forEach((d,i) => d.classList.toggle('active', i === heroIndex));
    renderStoryBars(heroIndex);
    phoneShimmer.classList.remove('show');
    regenBtn.classList.remove('spinning');
    if(!auto) toast('New story generated');
  }, 900);
}
regenBtn.addEventListener('click', () => generateHeroStory(false));
setInterval(() => generateHeroStory(true), 6000);

/* ===================== DASHBOARD: NEW STORY (persisted) ===================== */
const DRAFTS_KEY = 'storyforge-drafts';
const newStorySeeds = ["creative-desk-flatlay","coffee-morning-plan","city-skyline-dusk","team-brainstorm"];

function loadDrafts(){
  try { return JSON.parse(localStorage.getItem(DRAFTS_KEY)) || []; } catch(e) { return []; }
}
function saveDrafts(drafts){
  try { localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts)); } catch(e) { /* ignore */ }
}
function buildDraftCard(draft, animateIn){
  const card = document.createElement('div');
  card.className = 'mini-card';
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Preview ${draft.title}`);
  card.style.backgroundImage = `url('https://picsum.photos/seed/${draft.seed}/300/440')`;
  card.innerHTML = `<span class="mini-badge draft">Draft</span><div class="mini-info"><p>${draft.title}</p><span>${draft.when}</span></div>`;
  if(animateIn){
    card.style.opacity = '0';
    requestAnimationFrame(() => { card.style.transition = 'opacity .5s ease'; card.style.opacity = '1'; });
  }
  return card;
}

const miniGrid = document.getElementById('miniGrid');
// restore any drafts saved from a previous visit, newest first, above the upload card's siblings
loadDrafts().forEach(draft => miniGrid.insertBefore(buildDraftCard(draft, false), miniGrid.firstChild));

document.getElementById('dashNewStory').addEventListener('click', () => {
  const seed = `${newStorySeeds[Math.floor(Math.random()*newStorySeeds.length)]}-${Date.now()}`;
  const draft = { seed, title: "Untitled AI Story", when: "Just now" };
  miniGrid.insertBefore(buildDraftCard(draft, true), miniGrid.firstChild);
  const drafts = loadDrafts();
  drafts.unshift(draft);
  saveDrafts(drafts);
  toast('New draft story created — saved locally');
  lucide.createIcons();
});

/* ===================== UPLOAD SIMULATION ===================== */
document.getElementById('uploadCard').addEventListener('click', function(){
  const progress = document.getElementById('uploadProgress');
  const bar = progress.querySelector('i');
  progress.style.display = 'block';
  bar.style.width = '0%';
  bar.style.transition = 'width 1.3s ease';
  requestAnimationFrame(() => { bar.style.width = '100%'; });
  setTimeout(() => {
    toast('File uploaded — AI is generating a story');
    setTimeout(() => { progress.style.display = 'none'; bar.style.width = '0%'; }, 900);
  }, 1350);
});

/* ===================== STAT COUNTERS ===================== */
const counters = document.querySelectorAll('[data-count]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      let current = 0;
      const step = Math.max(1, Math.round(target / 40));
      const tick = () => {
        current = Math.min(current + step, target);
        el.textContent = current + suffix;
        if(current < target) requestAnimationFrame(tick);
      };
      tick();
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });
counters.forEach(c => counterObserver.observe(c));

/* ===================== ORIGINALITY METER ===================== */
const meterFill = document.getElementById('meterFill');
const meterValue = document.getElementById('meterValue');
const meterStatus = document.getElementById('meterStatus');
const meterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      meterFill.style.width = '99%';
      let current = 0;
      const tick = () => {
        current = Math.min(current + 2, 99);
        meterValue.textContent = current + '%';
        if(current < 99) requestAnimationFrame(tick);
        else meterStatus.textContent = 'No matches found';
      };
      tick();
      meterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
meterObserver.observe(document.querySelector('.meter-wrap'));

/* ===================== SCROLL REVEAL ===================== */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));

/* ===================== NAV SCROLL STATE ===================== */
const navEl = document.getElementById('nav');
window.addEventListener('scroll', () => {
  navEl.classList.toggle('scrolled', window.scrollY > 30);
});

/* ===================== DASHBOARD PANEL SWITCHING ===================== */
const statusByStoryId = { 1:'published', 2:'scheduled', 3:'draft', 4:'published', 5:'scheduled', 6:'draft' };
const statusLabel = { published:'Published', scheduled:'Scheduled', draft:'Draft' };

function renderStoriesList(){
  const list = document.getElementById('storiesList');
  if(!list || list.dataset.rendered) return;
  list.innerHTML = stories.map(s => `
    <div class="stories-row glass" data-id="${s.id}">
      <div class="stories-thumb" style="background-image:url('https://picsum.photos/seed/${s.seed}/120/120')"></div>
      <div>
        <div class="stories-title">${s.title}</div>
        <div class="stories-sub"><i data-lucide="${platformIcon[s.platform]}"></i>${s.platformLabel}</div>
      </div>
      <span class="mini-badge ${statusByStoryId[s.id]}">${statusLabel[statusByStoryId[s.id]]}</span>
      <div class="stories-stats">
        <span><i data-lucide="heart"></i>${s.likes}</span>
        <span><i data-lucide="eye"></i>${s.views}</span>
      </div>
      <button class="btn btn-ghost btn-sm" data-open-id="${s.id}">Preview</button>
    </div>
  `).join('');
  list.dataset.rendered = '1';
  lucide.createIcons();
  list.querySelectorAll('[data-open-id]').forEach(btn => {
    btn.addEventListener('click', () => openModal(stories.find(s => s.id == btn.dataset.openId), btn));
  });
}

const templates = [
  { name:"Minimal Announcement", desc:"Clean type on a solid color — good for quick updates.", gradient:"linear-gradient(135deg,#8B6BFF,#5B3DF5)" },
  { name:"Product Spotlight", desc:"One product, one photo, one strong call to action.", gradient:"linear-gradient(135deg,#FF7A59,#FFB84D)" },
  { name:"Quote Card", desc:"A short quote or testimonial with an attributed name.", gradient:"linear-gradient(135deg,#39D98A,#1EA672)" },
  { name:"Countdown Teaser", desc:"Builds anticipation for a launch or sale deadline.", gradient:"linear-gradient(135deg,#5B3DF5,#FF7A59)" },
  { name:"Before / After", desc:"Split layout comparing two moments or results.", gradient:"linear-gradient(135deg,#FFB84D,#39D98A)" },
  { name:"Weekly Recap", desc:"A multi-slide summary of the week's highlights.", gradient:"linear-gradient(135deg,#8B6BFF,#FF7A59)" },
];

function renderTemplates(){
  const grid = document.getElementById('templateGrid');
  if(!grid || grid.dataset.rendered) return;
  grid.innerHTML = templates.map(t => `
    <div class="template-card glass">
      <div class="template-swatch" style="background:${t.gradient}"></div>
      <div class="template-body">
        <h4>${t.name}</h4>
        <p>${t.desc}</p>
        <button class="btn btn-primary btn-sm use-template">Use template</button>
      </div>
    </div>
  `).join('');
  grid.dataset.rendered = '1';
  grid.querySelectorAll('.use-template').forEach((btn, i) => {
    btn.addEventListener('click', () => toast(`Loaded "${templates[i].name}" into the editor`));
  });
}

const analyticsData = {
  7: {
    label: "last 7 days",
    stats: [
      { label:"Total reach", value:214, suffix:"k", icon:"eye" },
      { label:"Engagement rate", value:7, suffix:"%", icon:"heart" },
      { label:"Stories shared", value:342, suffix:"", icon:"share-2" },
      { label:"Best platform", value:"", suffix:"", icon:"trophy", text:"Instagram" },
    ],
    bars: [
      { label:"Instagram", icon:"instagram", value:82 },
      { label:"Facebook", icon:"facebook", value:64 },
      { label:"LinkedIn", icon:"linkedin", value:38 },
      { label:"X", icon:"twitter", value:51 },
    ],
  },
  30: {
    label: "last 30 days",
    stats: [
      { label:"Total reach", value:962, suffix:"k", icon:"eye" },
      { label:"Engagement rate", value:8, suffix:"%", icon:"heart" },
      { label:"Stories shared", value:1240, suffix:"", icon:"share-2" },
      { label:"Best platform", value:"", suffix:"", icon:"trophy", text:"Instagram" },
    ],
    bars: [
      { label:"Instagram", icon:"instagram", value:341 },
      { label:"Facebook", icon:"facebook", value:268 },
      { label:"LinkedIn", icon:"linkedin", value:159 },
      { label:"X", icon:"twitter", value:194 },
    ],
  },
  90: {
    label: "last 90 days",
    stats: [
      { label:"Total reach", value:2870, suffix:"k", icon:"eye" },
      { label:"Engagement rate", value:9, suffix:"%", icon:"heart" },
      { label:"Stories shared", value:3406, suffix:"", icon:"share-2" },
      { label:"Best platform", value:"", suffix:"", icon:"trophy", text:"Facebook" },
    ],
    bars: [
      { label:"Instagram", icon:"instagram", value:912 },
      { label:"Facebook", icon:"facebook", value:988 },
      { label:"LinkedIn", icon:"linkedin", value:503 },
      { label:"X", icon:"twitter", value:611 },
    ],
  },
};
let currentRange = 7;

function paintAnalytics(range){
  const statRow = document.getElementById('analyticsStats');
  const chart = document.getElementById('barChart');
  const chartRangeLabel = document.getElementById('chartRangeLabel');
  const data = analyticsData[range];

  statRow.innerHTML = data.stats.map(s => `
    <div class="stat-card glass">
      <div class="label"><i data-lucide="${s.icon}"></i>${s.label}</div>
      <div class="value">${s.text ? s.text : `<span data-count="${s.value}" data-suffix="${s.suffix}">0</span>`}</div>
    </div>
  `).join('');

  chart.innerHTML = data.bars.map(b => `
    <div class="bar-col">
      <div class="bar" data-height="${Math.min(100, b.value / (range === 7 ? 1 : range === 30 ? 4 : 11))}"><span class="bar-value">${b.value}k</span></div>
      <div class="bar-label"><i data-lucide="${b.icon}"></i>${b.label}</div>
    </div>
  `).join('');

  chartRangeLabel.textContent = `Views, in thousands · ${data.label}`;
  lucide.createIcons();

  // animate the counters
  statRow.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

  // reset bars to 0 then animate up, so switching ranges re-plays the animation
  const bars = chart.querySelectorAll('.bar');
  bars.forEach(bar => { bar.style.height = '0%'; });
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      bars.forEach(bar => { bar.style.height = bar.dataset.height + '%'; });
    });
  });
}

function renderAnalytics(){
  const statRow = document.getElementById('analyticsStats');
  if(!statRow) return;
  paintAnalytics(currentRange);
  if(!statRow.dataset.wired){
    document.querySelectorAll('.range-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const range = parseInt(btn.dataset.range, 10);
        if(range === currentRange) return;
        currentRange = range;
        document.querySelectorAll('.range-btn').forEach(b => b.classList.toggle('active', b === btn));
        paintAnalytics(range);
      });
    });
    statRow.dataset.wired = '1';
  }
}

const SETTINGS_KEY = 'storyforge-settings';

function loadSettings(){
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)); } catch(e) { return null; }
}
function saveSettings(){
  const panel = document.getElementById('panel-settings');
  const state = { voice: document.getElementById('voiceSelect').value, toggles:{} };
  panel.querySelectorAll('input[type="checkbox"]').forEach(input => {
    state.toggles[input.dataset.setting] = input.checked;
  });
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(state)); } catch(e) { /* ignore */ }
}
function restoreSettings(){
  const state = loadSettings();
  if(!state) return;
  const panel = document.getElementById('panel-settings');
  panel.querySelectorAll('input[type="checkbox"]').forEach(input => {
    if(input.dataset.setting in state.toggles) input.checked = state.toggles[input.dataset.setting];
  });
  if(state.voice) document.getElementById('voiceSelect').value = state.voice;
}

function wireSettings(){
  const panel = document.getElementById('panel-settings');
  if(panel.dataset.wired) return;
  restoreSettings();
  panel.querySelectorAll('input[type="checkbox"]').forEach(input => {
    input.addEventListener('change', () => {
      toast(`${input.dataset.setting} ${input.checked ? 'enabled' : 'disabled'}`);
    });
  });
  document.getElementById('saveSettings').addEventListener('click', () => {
    saveSettings();
    toast('Settings saved');
  });
  panel.dataset.wired = '1';
}

/* ===================== DASHBOARD SEARCH ===================== */
const dashSearchInput = document.getElementById('dashSearchInput');
const dashSearchClear = document.getElementById('dashSearchClear');
const storiesEmpty = document.getElementById('storiesEmpty');

function runSearch(query){
  const q = query.trim().toLowerCase();
  dashSearchClear.hidden = q.length === 0;

  if(q.length > 0){
    renderStoriesList();
    switchPanel('stories');
  }

  const rows = document.querySelectorAll('.stories-row');
  let visibleCount = 0;
  rows.forEach(row => {
    const title = row.querySelector('.stories-title')?.textContent.toLowerCase() || '';
    const platform = row.querySelector('.stories-sub')?.textContent.toLowerCase() || '';
    const match = q.length === 0 || title.includes(q) || platform.includes(q);
    row.classList.toggle('hide', !match);
    if(match) visibleCount++;
  });
  storiesEmpty.hidden = !(q.length > 0 && visibleCount === 0);
}

dashSearchInput.addEventListener('input', () => runSearch(dashSearchInput.value));
dashSearchClear.addEventListener('click', () => {
  dashSearchInput.value = '';
  runSearch('');
  dashSearchInput.focus();
});

/* ===================== DASHBOARD SEARCH end ===================== */

const sideLinks = document.querySelectorAll('.side-link[data-panel]');

function switchPanel(target){
  sideLinks.forEach(l => {
    const isActive = l.dataset.panel === target;
    l.classList.toggle('active', isActive);
    if(isActive) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-panel-content]').forEach(panel => {
    panel.hidden = panel.id !== `panel-${target}`;
  });
  if(target === 'stories') renderStoriesList();
  if(target === 'templates') renderTemplates();
  if(target === 'analytics') renderAnalytics();
  if(target === 'settings') wireSettings();
}

sideLinks.forEach(link => {
  link.addEventListener('click', () => switchPanel(link.dataset.panel));
});

document.getElementById('viewAllStories')?.addEventListener('click', () => switchPanel('stories'));

/* ===================== THEME TOGGLE ===================== */
const THEME_KEY = 'storyforge-theme';
const themeToggle = document.getElementById('themeToggle');

function applyTheme(theme){
  document.body.setAttribute('data-theme', theme);
  themeToggle.innerHTML = theme === 'light' ? '<i data-lucide="moon"></i>' : '<i data-lucide="sun"></i>';
  lucide.createIcons();
}

let savedTheme = 'dark';
try { savedTheme = localStorage.getItem(THEME_KEY) || 'dark'; } catch(e) { /* localStorage unavailable */ }
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const isLight = document.body.getAttribute('data-theme') === 'light';
  const next = isLight ? 'dark' : 'light';
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch(e) { /* ignore */ }
  toast(`Switched to ${next} mode`);
});

/* ===================== MOBILE DRAWER ===================== */
const burger = document.getElementById('burger');
const drawerOverlay = document.getElementById('drawerOverlay');
const drawerClose = document.getElementById('drawerClose');
const mobileDrawer = document.getElementById('mobileDrawer');

function openDrawer(){
  drawerOverlay.classList.add('show');
  burger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  lastFocusedEl = document.activeElement;
  const focusable = getFocusable(mobileDrawer);
  (focusable[0] || mobileDrawer).focus();
}
function closeDrawer(){
  drawerOverlay.classList.remove('show');
  burger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  releaseOverlayFocus();
}

burger.addEventListener('click', openDrawer);
drawerClose.addEventListener('click', closeDrawer);
drawerOverlay.addEventListener('click', (e) => { if(e.target === drawerOverlay) closeDrawer(); });
document.addEventListener('keydown', (e) => {
  if(!drawerOverlay.classList.contains('show')) return;
  if(e.key === 'Escape') closeDrawer();
  if(e.key === 'Tab') trapFocus(e, mobileDrawer);
});

// Close drawer after tapping a link, and highlight it as active
document.querySelectorAll('.drawer-link').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.drawer-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    closeDrawer();
  });
});

document.getElementById('drawerLaunch').addEventListener('click', () => {
  closeDrawer();
  document.getElementById('dashboard').scrollIntoView({ behavior:'smooth' });
  toast('Dashboard loaded');
});
document.getElementById('drawerLogin').addEventListener('click', closeDrawer);