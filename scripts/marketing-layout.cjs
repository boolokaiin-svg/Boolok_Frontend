// Static, accessible marketing pages. No JavaScript is needed for navigation or FAQs.
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arrow = '<span aria-hidden="true">↗</span>';
const icons = {
  plan: '<path d="M3 3h18v18H3zM3 12h8v9M11 3v9h10M15 12v5h6"/>',
  document: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"/>',
  people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
  spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.spark}</svg>`;
const logo = `<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true" fill="currentColor">${[[2,2],[20,2],[38,2],[2,20],[38,20],[2,38],[20,38],[38,38]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('')}<path transform="translate(10 10) scale(.83)" d="M12 1.8 14.9 9.1 22.7 9.6 16.6 14.5 18.7 22.1 12 17.8 5.3 22.1 7.4 14.5 1.3 9.6 9.1 9.1Z"/></svg>`;
const brand = `<a class="brand" href="/" aria-label="BoolokOne home">${logo}<span>Boolok<span class="gold">One</span></span></a>`;

function documentVisual() {
  return `<div class="document-art" role="img" aria-label="Illustration of document extraction, field comparison, and supporting record review">
    <div class="document-orbit orbit-one"></div><div class="document-orbit orbit-two"></div>
    <div class="document-sheet"><div class="sheet-top"><span class="icon-box">${icon('document')}</span><span>PROPERTY REVIEW<small>Illustrative workflow</small></span><span class="sheet-dots">•••</span></div>
    <div class="sheet-line long"></div><div class="sheet-line"></div>
    ${[['01','Owner details','Extract'],['02','Survey information','Compare'],['03','Supporting records','Review']].map(([n,label,status])=>`<div class="review-row"><span>${n}</span><strong>${label}</strong><em>${status}</em></div>`).join('')}
    <div class="sheet-footer">${icon('spark')} Information for your next decision</div></div>
  </div>`;
}

function heroVisual(page) {
  if (page.path === '/property-document-verification') return `<div class="hero-visual document-hero">${documentVisual()}</div>`;
  const isHome = page.path === '/';
  const src = isHome ? 'architecture' : page.path === '/real-estate-network' ? 'community' : 'planning';
  const alt = { architecture: 'Concept image of a contemporary tropical home with warm interior lighting at dusk', planning: 'Architectural scale model of a home on a desk with floor plans and drafting tools', community: 'Illustrative scene of real estate professionals discussing a home model in a modern office' }[src];
  return `<figure class="hero-visual">
    ${isHome ? `<picture><source media="(max-width: 600px)" srcset="/images/architecture-mobile.webp"><img src="/images/architecture.webp" alt="${alt}" width="1600" height="1067" fetchpriority="high"></picture>` : `<img src="/images/${src}.webp" alt="${alt}" width="1000" height="667" fetchpriority="high">`}
    <div class="visual-topline"><span class="live-dot"></span> ${isHome ? 'A NEW PERSPECTIVE ON PROPERTY' : 'THE BOOLOKONE WORKSPACE'}</div>
    <figcaption>AI-generated concept image</figcaption>
    ${isHome ? `<div class="visual-caption"><span class="icon-box">${icon('plan')}</span><div><small>IMAGINE WHAT COMES NEXT</small><strong>From your first idea.<br>To a clearer possibility.</strong></div></div>` : ''}
  </figure>`;
}

function toolCards(page) {
  const features = [
    {path:'/ai-house-plans', icon:'plan', title:'A home, imagined by you.', tag:'AI HOUSE PLANNING', text:'Turn your plot dimensions and room preferences into a floor-plan concept.', image:'planning', alt:'Architectural scale model and floor-plan drawings', link:'Explore house planning'},
    {path:'/property-document-verification', icon:'document', title:'Clarity in every detail.', tag:'PROPERTY DOCUMENT ANALYSIS', text:'Extract property information and compare supporting documents for a more informed review.', link:'Explore document analysis'},
    {path:'/real-estate-network', icon:'people', title:'Better connections. New possibilities.', tag:'REAL ESTATE NETWORK', text:'Share property updates, meet professionals, and keep the conversation going.', image:'community', alt:'Conceptual scene of professionals collaborating around a property model', link:'Explore the network'},
  ];
  return `<section id="tools" class="tools" aria-labelledby="tools-title"><div class="section-heading"><div><p class="eyebrow">ONE WORKSPACE. MORE POSSIBILITIES.</p><h2 id="tools-title">Everything starts with<br>a better perspective.</h2></div><p>Bring your plans, property information, and professional connections together with BoolokOne.</p></div>
  <div class="cards">${features.map(f=>`<a class="card" href="${f.path}"${page.path===f.path?' aria-current="page"':''}><div class="card-visual">${f.image?`<img src="/images/${f.image}.webp" alt="${f.alt}" width="1000" height="667" loading="lazy">`:documentVisual()}<span class="card-icon">${icon(f.icon)}</span></div><div class="card-content"><p class="card-tag">${f.tag}</p><h3>${f.title}</h3><p>${f.text}</p><span class="card-link">${f.link} ${arrow}</span></div></a>`).join('')}</div></section>`;
}

function renderBody(page) {
  const home = page.path === '/';
  return `<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="wrap header">${brand}<nav class="desktop-nav" aria-label="Main navigation"><a href="/#tools">Our tools</a><a href="/real-estate-network">The network</a><a href="/#about">About BoolokOne</a></nav><div class="header-actions"><button class="theme-toggle" type="button" data-theme-toggle hidden aria-label="Switch color theme"><svg class="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/></svg><svg class="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z"/></svg></button><a class="signin" href="/login">Sign in</a><a class="button small" href="/register">Get started ${arrow}</a></div><details class="mobile-menu"><summary aria-label="Open navigation">☰</summary><nav aria-label="Mobile navigation"><a href="/#tools">Our tools</a><a href="/real-estate-network">The network</a><a href="/#about">About BoolokOne</a><a href="/login">Sign in</a></nav></details></header>
  <main id="main" class="wrap">
  ${home?'':'<a class="breadcrumb" href="/">BoolokOne /</a>'}
  <section class="hero" aria-labelledby="page-title"><div class="hero-copy"><p class="eyebrow"><span class="eyebrow-line"></span>${escape(page.eyebrow)}</p><h1 id="page-title">${home?'Real estate.<br>Reimagined<br>with <span class="gold">BoolokOne.</span>':escape(page.heading)}</h1><p class="intro">${escape(page.intro)}</p><div class="actions"><a class="button" href="/register">${home?'Start your journey':escape(page.cta)} ${arrow}</a><a class="text-link" href="/#tools">Explore the tools <span aria-hidden="true">↓</span></a></div><div class="hero-note">${icon('spark')} Built for the way you plan, review, and connect.</div></div>${heroVisual(page)}</section>
  ${home?`<div class="capability-strip" aria-label="Platform capabilities">${[['plan','Imagine your space','AI house planning'],['document','Understand your property','Document analysis'],['people','Find your people','Professional networking']].map(([i,title,sub])=>`<div>${icon(i)}<span><strong>${title}</strong><small>${sub}</small></span></div>`).join('')}</div>`:''}
  ${toolCards(page)}
  <section id="about" class="about-section" aria-labelledby="about-title"><div class="about-image"><img src="/images/architecture.webp" alt="Illustrative contemporary residence framed by tropical landscaping" width="1600" height="1067" loading="lazy"><div class="about-image-label">${icon('spark')} A little imagination.<br>A world of possibilities.</div><span class="image-credit">AI-generated architectural concept</span></div><div class="about-copy"><p class="eyebrow">${home?'MEET BOOLOKONE':'A CLOSER LOOK'}</p><h2 id="about-title">${home?'Your next chapter.<br>All in one place.':escape(page.sections[0].title)}</h2><p>${escape(page.sections[0].text)}</p>${page.sections.slice(1).map((s,i)=>`<article class="about-point"><span class="point-number">0${i+1}</span><div><h3>${escape(s.title)}</h3><p>${escape(s.text)}</p></div></article>`).join('')}<a class="inline-link" href="/register">Discover your workspace ${arrow}</a></div></section>
  ${home?`<section class="process" aria-labelledby="process-title"><div class="section-heading"><div><p class="eyebrow">FROM YOUR FIRST STEP</p><h2 id="process-title">A simpler way to move forward.</h2></div><p>Whether you are planning a home or building your network, start where you are.</p></div><div class="process-steps">${[['01','Make it yours','Create your profile and tell the community a little about yourself.'],['02','Choose your next step','Explore a house plan, review a document, or share a property update.'],['03','Keep moving forward','Save ideas, review the details, and continue conversations in your workspace.']].map(([n,title,text])=>`<article><span class="process-number">${n}</span><h3>${title}</h3><p>${text}</p></article>`).join('')}</div></section>`:''}
  <section class="faq" aria-labelledby="questions-title"><div><p class="eyebrow">A LITTLE MORE CLARITY</p><h2 id="questions-title">Good questions.<br>Clear answers.</h2><p>Get to know the workspace <br>before you take the next step.</p></div><div class="faq-list">${page.questions.map(([q,a])=>`<details><summary>${escape(q)}<span aria-hidden="true">+</span></summary><p>${escape(a)}</p></details>`).join('')}</div></section>
  <section class="closing"><div><p class="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p><h2>A new perspective.<br>A smarter next move.</h2><p>Make room for what comes next with BoolokOne.</p></div><a class="button" href="/register">Get started with BoolokOne ${arrow}</a><span class="closing-star" aria-hidden="true">✦</span></section>
  </main>
  <footer class="wrap footer"><div>${brand}<p>Real estate, connected.<br>AI tools and a community to move you forward.</p><small>BoolokOne · Also known as Boolok One</small></div><nav aria-label="Explore"><strong>EXPLORE</strong><a href="/ai-house-plans">House planning</a><a href="/property-document-verification">Document analysis</a><a href="/real-estate-network">The network</a></nav><nav aria-label="Company and legal"><strong>BOOLOKONE</strong><a href="/#about">About the platform</a><a href="/terms?tab=privacy">Privacy policy</a><a href="/terms">Terms of service</a></nav><div class="footer-bottom"><span>Built around your next property decision.</span><span>Images are AI-generated illustrations.</span><a href="/login">Open your workspace ${arrow}</a></div></footer>
</body>`;
}
module.exports = { renderBody };
