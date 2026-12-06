// Public claims must match implemented features: no invented reviews or guarantees.
const SITE_URL = 'https://www.boolokone.com';
const VERIFICATION = '1EGLvEwSBWIt9oM3P3XbSWZ8hgGFrF-Jr4rnAlWv28E';
const pages = [
  {
    path: '/', title: 'BoolokOne | AI Real Estate Tools & Professional Network',
    description: 'Discover BoolokOne (Boolok One): AI house plan generation, property document analysis, and a real estate professional network with posts and messaging.',
    eyebrow: 'REAL ESTATE. CONNECTED.', heading: 'Your next property decision starts here.',
    intro: 'BoolokOne brings AI house planning, property document analysis, and real estate conversations into one workspace.',
    sections: [
      { title: 'Meet BoolokOne', text: 'BoolokOne, also known as Boolok One, is a real estate platform for property buyers, sellers, brokers, and professionals. Explore ideas for a home, review information in property documents, and connect with people across the real estate community.' },
      { title: 'Plan, review, and connect', text: 'Start with the tool that fits your next step. Describe a home to create an AI-generated floor-plan concept. Upload property documents for an analysis report. Share property updates and continue conversations with other members.' },
    ],
    questions: [
      ['What is BoolokOne?', 'BoolokOne is a real estate workspace combining AI house plan generation, property document analysis, a social feed, and messaging. You may also see the name written as Boolok One.'],
      ['Do I need an account?', 'You can read these public pages without signing in. Create an account or sign in to access the member workspace and its tools.'],
      ['Does BoolokOne replace a lawyer or architect?', 'AI reports and generated plans support exploration and review. Property decisions and construction plans still require appropriate professional checks and approvals.'],
    ], cta: 'Explore BoolokOne',
  },
  {
    path: '/ai-house-plans', title: 'AI House Plan Generator | BoolokOne',
    description: 'Explore AI-generated house plan concepts with BoolokOne. Describe your plot, rooms, and preferences, then review generated layouts and save your plans.',
    eyebrow: 'HOUSE PLANNING', heading: 'Turn your home ideas into a first plan.',
    intro: 'Explore an AI-generated house plan before your next conversation with an architect.',
    sections: [
      { title: 'Start with your requirements', text: 'Enter your plot dimensions, room requirements, and design preferences in the BoolokOne house planning tool. These details guide the generation of a floor-plan concept and supporting information.' },
      { title: 'Review the concept', text: 'Use the generated plan to discuss room placement, circulation, and the space you need. Check the result against your actual site, measurements, and priorities. AI-generated images may contain errors in dimensions, labels, or layout.' },
      { title: 'Save your ideas for the next step', text: 'The workspace includes plan history and download tools so you can return to earlier concepts and share them for review. A qualified architect or engineer must check site conditions, structure, local regulations, and approvals before construction.' },
    ],
    questions: [
      ['What information should I prepare?', 'Have your plot dimensions, desired rooms, number of floors, and design preferences ready. Confirm all measurements before using a generated concept.'],
      ['Are generated plans ready for construction?', 'No. These are design concepts. A qualified professional must review and prepare the required construction drawings and approvals.'],
    ], cta: 'Open the house planning workspace',
  },
  {
    path: '/property-document-verification', title: 'Property Document Analysis & Verification Tools | BoolokOne',
    description: 'Learn how BoolokOne analyses property documents using OCR, field checks, and supporting EC and Patta comparisons to help you prepare for professional review.',
    eyebrow: 'PROPERTY DOCUMENTS', heading: 'Understand the details behind a property.',
    intro: 'Bring your property documents together for AI-assisted extraction, cross-checking, and a review report.',
    sections: [
      { title: 'Read and organise document information', text: 'Upload a supported property document in the member workspace. The analysis service validates the file, reads its contents using OCR, and extracts details such as owner names and survey numbers. Clear, complete scans improve the quality of extraction.' },
      { title: 'Compare supporting records', text: 'The verification workflow includes checks involving Tamil Nadu property records and supporting documents such as an Encumbrance Certificate (EC) and Patta. Where available, it attempts portal, QR, and signature checks. Actual portal access and provider configuration affect which checks can complete.' },
      { title: 'Know what the report establishes', text: 'Review reported mismatches, missing information, and incomplete checks with a qualified property professional. Automated analysis is not a legal opinion or a guarantee of title. If an official EC cannot be retrieved, supply an actual official document for comparison; generated records are not an official EC.' },
    ],
    questions: [
      ['Can I provide my own EC or Patta?', 'The workflow supports supplying an official EC and Patta as supporting documents for cross-checking. Use genuine, legible records for the property being reviewed.'],
      ['Is every government record lookup guaranteed?', 'No. Portal availability, credentials, provider configuration, and the documents supplied affect the checks. Read the report for incomplete checks and seek professional verification.'],
    ], cta: 'Open the document review workspace',
  },
  {
    path: '/real-estate-network', title: 'Real Estate Professional Network & Messaging | BoolokOne',
    description: 'Connect with the real estate community on BoolokOne. Share property updates, publish photos and videos, follow professionals, and continue conversations in chat.',
    eyebrow: 'THE REAL ESTATE COMMUNITY', heading: 'Property is personal. Build your network.',
    intro: 'Share what you are working on and connect with people across the real estate community.',
    sections: [
      { title: 'Put your professional profile in one place', text: 'Create a profile with your name, professional headline, bio, and location. Follow members to build connections around the property work and conversations that interest you.' },
      { title: 'Share updates with context', text: 'Publish property posts with a description, price, location, and photos or videos. The social feed supports reactions and comments, while the insights feed includes short video posts. Give readers useful, accurate details when sharing a property.' },
      { title: 'Continue the conversation', text: 'Use member messaging to discuss a post or start a professional conversation. The workspace includes live messaging and online presence, plus tools to report concerns and block unwanted interactions.' },
    ],
    questions: [
      ['Who is the network for?', 'Property buyers, sellers, brokers, and other real estate professionals can use the network to share updates and connect with members.'],
      ['Can I publish property photos and videos?', 'Yes. Member posts support media uploads and property details. Only share content you have permission to publish and keep listing information accurate.'],
    ], cta: 'Join the real estate network',
  },
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function structuredData(page) {
  const graph = [
    { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'BoolokOne', alternateName: 'Boolok One', url: `${SITE_URL}/`, logo: `${SITE_URL}/icon-512.png` },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'BoolokOne', alternateName: ['Boolok One'], url: `${SITE_URL}/`, publisher: { '@id': `${SITE_URL}/#organization` } },
    { '@type': 'WebPage', '@id': `${SITE_URL}${page.path}#webpage`, url: `${SITE_URL}${page.path}`, name: page.title, description: page.description, isPartOf: { '@id': `${SITE_URL}/#website` }, inLanguage: 'en' },
  ];
  if (page.path !== '/') graph.push({ '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'BoolokOne', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: page.title.split(' | ')[0], item: `${SITE_URL}${page.path}` },
  ] });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

function renderPage(page) {
  const e = escapeHtml;
  const url = `${SITE_URL}${page.path}`;
  return `<!doctype html>
<html lang="en" data-boolok-public-page>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(page.title)}</title>
  <meta name="description" content="${e(page.description)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="google-site-verification" content="${VERIFICATION}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="BoolokOne">
  <meta property="og:title" content="${e(page.title)}">
  <meta property="og:description" content="${e(page.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE_URL}/icon-512.png">
  <meta property="og:image:alt" content="BoolokOne logo">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${e(page.title)}">
  <meta name="twitter:description" content="${e(page.description)}">
  <meta name="twitter:image" content="${SITE_URL}/icon-512.png">
  <meta name="theme-color" content="#060b13">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="apple-touch-icon" href="/icon-512.png">
  <link rel="stylesheet" href="/marketing.css">
  <script type="application/ld+json">${structuredData(page)}</script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="wrap header">
    <a class="brand" href="/" aria-label="BoolokOne home"><span class="brand-mark" aria-hidden="true">✦</span>Boolok<span>One</span></a>
    <nav aria-label="Main navigation"><a href="/#tools">Tools</a><a href="/real-estate-network">Network</a><a class="button small" href="/login">Sign in <span aria-hidden="true">↗</span></a></nav>
  </header>
  <main id="main" class="wrap">
    ${page.path === '/' ? '' : '<a class="breadcrumb" href="/">BoolokOne /</a>'}
    <section class="hero" aria-labelledby="page-title">
      <p class="eyebrow">${e(page.eyebrow)}</p>
      <h1 id="page-title">${e(page.heading)}</h1>
      <p class="intro">${e(page.intro)}</p>
      <div class="actions"><a class="button" href="/register">${e(page.cta)} <span aria-hidden="true">↗</span></a><a class="text-link" href="/login">Already a member? Sign in</a></div>
      <p class="hero-note">${page.path === '/' ? 'AI tools. Property knowledge. Professional connections.' : 'Part of the BoolokOne real estate workspace.'}</p>
    </section>
    <section class="editorial" aria-label="About this service">${page.sections.map((s, i) => `<article><span class="step" aria-hidden="true">0${i + 1}</span><div><h2>${e(s.title)}</h2><p>${e(s.text)}</p></div></article>`).join('\n')}</section>
    <section id="tools" class="tools" aria-labelledby="tools-title"><p class="eyebrow">YOUR WORKSPACE</p><h2 id="tools-title">A clearer path to your next step.</h2><div class="cards">${pages.slice(1).map((p, i) => `<a class="card" href="${p.path}"${page.path === p.path ? ' aria-current="page"' : ''}><span class="step">0${i + 1}</span><h3>${e(p.title.split(' | ')[0])}</h3><p>${e(p.intro)}</p><span class="card-link">Learn more <span aria-hidden="true">↗</span></span></a>`).join('\n')}</div></section>
    <section class="faq" aria-labelledby="questions-title"><p class="eyebrow">GOOD TO KNOW</p><h2 id="questions-title">Your questions, answered.</h2>${page.questions.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('\n')}</section>
    <section class="closing"><h2>Make your next move with BoolokOne.</h2><a class="button" href="/register">Create your account <span aria-hidden="true">↗</span></a></section>
  </main>
  <footer class="wrap footer"><div><a class="brand" href="/">Boolok<span>One</span></a><p>Boolok One · Real estate, connected.</p></div><nav aria-label="Footer navigation"><a href="/terms?tab=privacy">Privacy</a><a href="/terms">Terms</a><a href="/login">Open workspace</a></nav></footer>
</body>
</html>\n`;
}
module.exports = { SITE_URL, pages, renderPage };
