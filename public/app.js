/* Creator Check front end. Plain JS, hash routes, data from /api.
   Design rule: one column, one job per screen, plain words. */
(() => {
  'use strict';

  // ---------- Text in English and Hindi ----------
  const T = {
    en: {
      head: 'Who is behind this stock tip?',
      sub: 'Look up a finance creator before you trust their tip.',
      label: 'Name or @handle', check: 'Check', try: 'Try:', recent: 'Recently added:',
      steps: [['Search', 'a creator’s name'], ['See 4 facts', 'each with a source'], ['Ask 3 questions', 'then decide yourself']],
      note: 'We never rate creators or tell you to buy or sell.',
      back: '← Back', askT: 'Before you act, ask yourself',
      ask: ['Who said this first, and what do they gain?', 'Why this stock? Can I explain it in one line?', 'What if it falls 20% next week?'],
      share: 'Share on WhatsApp', report: 'Report an error', reportQ: 'Something wrong? Tell us',
      shared: 'Copied. Paste it in WhatsApp.',
      nf: "We couldn't find",
      nfM: 'This creator is not in our list yet. That does not mean they are a scam. But if they are not SEBI registered, they should not give you personal stock tips.',
      sug: 'Ask us to add this creator', sugd: 'Thanks. We will check official sources before adding anything.',
      k1: 'Registered with SEBI?', k2: 'Paid posts?', k3: 'How do they make money?', k4: 'Proof of past calls?',
      fol: 'followers', sample: 'Sample creator. Not a real person.', checked: 'Checked', source: 'Source',
      navSearch: 'Search', navPost: 'Check a post', navLearn: 'Learn', navAbout: 'About',
      foot: 'Facts with sources. Not investment advice.',
      lDisc: 'Not investment advice', lPriv: 'Privacy', lTerms: 'Terms', lCorr: 'Corrections and takedowns',
      loading: 'Loading…', error: 'Something went wrong. Please try again.', results: 'Results for',
      regOn: 'On SEBI list', regOff: 'Not on SEBI lists', onSebi: 'Similar names on SEBI’s lists',
      onSebiNote: 'A matching name does not prove it is the same person. Ask them for their registration number.',
      regLive: 'Registration number on SEBI’s list today', regGone: 'This number is no longer on SEBI’s list',
      postT: 'Paste the link or the words from a post you saw. We find the creator and explain the hard words.',
      postBox: 'Link or words from the post', postPh: 'e.g. “XYZ just gave a breakout! Target ₹480 in 2 weeks. Join my premium group…”',
      postGo: 'Check post', explainAI: 'Also explain it in plain words (AI)', postNeed: 'Paste a link or some words first.',
      tapWord: 'Tap an underlined word to see what it means.', noCreator: "We couldn't tell who made this post.",
      noCreatorM: 'Reel links often hide the creator. Add their @handle in the box, or search their name.',
      seeSheet: 'See their 4 facts', noWords: 'No hard words from our list in this text.',
      aiT: 'In plain words', aiNote: 'Written by AI. A filter blocks buy, sell, price or rating words.',
      aiFiltered: 'The AI answer broke our no-advice rule, so we hid it.', aiFail: 'The AI explanation is not available right now.',
      verify: 'Please complete the check below.', send: 'Send',
      learnLead: 'Four things to check before you trust a tip.',
      learn4: [['Registered with SEBI?', 'Only SEBI-registered advisers and analysts may give stock advice. You can complain about them to SEBI.'], ['Paid posts?', 'An #ad or paid-partnership tag means a brand paid for the post.'], ['How do they make money?', 'Paid groups, courses and referral links pay the creator even when their tips fail.'], ['Proof of past calls?', 'Only verified records count. Profit screenshots are easy to fake.']],
      fakeT: 'Don’t trust these', fake: ['Follower count', 'A confident tone', 'Profit screenshots', '“Everyone is buying”'],
      wordsT: 'Words you will see', wordsTap: 'Tap a word to see what it means.',
      checkSebi: 'Check any registration yourself on SEBI’s website.',
      repT: 'Report an error', repLead: 'We check the official source before changing anything.',
      repKind: 'What do you need?', repErr: 'A fact is wrong or old', repTd: 'I am this creator and want something removed',
      repCreator: 'Creator', repMsg: 'What is wrong?', repContact: 'Your email or phone, if you want a reply (optional)',
      repShot: 'Screenshot (optional, up to 5 MB)', repIsCreator: 'I am this creator or speak for them',
      repDone: 'Thanks. We will check the source.', sugT: 'Ask us to add a creator', sugLink: 'Link to their profile (optional)',
      langNote: 'This page is in English for now.',
    },
    hi: {
      head: 'यह स्टॉक टिप किसने दी?',
      sub: 'किसी फाइनेंस क्रिएटर की टिप पर भरोसा करने से पहले उन्हें देखें।',
      label: 'नाम या @हैंडल', check: 'जाँचें', try: 'आज़माएँ:', recent: 'हाल में जोड़े गए:',
      steps: [['खोजें', 'क्रिएटर का नाम'], ['4 तथ्य देखें', 'हर एक का स्रोत'], ['3 सवाल पूछें', 'फिर खुद तय करें']],
      note: 'हम कभी क्रिएटर को रेट नहीं करते और न खरीदने-बेचने को कहते हैं।',
      back: '← वापस', askT: 'कुछ करने से पहले खुद से पूछें',
      ask: ['यह बात सबसे पहले किसने कही, और उन्हें क्या फायदा?', 'यही स्टॉक क्यों? क्या मैं एक लाइन में समझा सकता हूँ?', 'अगर अगले हफ्ते 20% गिर गया तो?'],
      share: 'WhatsApp पर शेयर करें', report: 'गलती बताएं', reportQ: 'कुछ गलत है? हमें बताएं',
      shared: 'कॉपी हो गया। WhatsApp में पेस्ट करें।',
      nf: 'हमें नहीं मिला',
      nfM: 'यह क्रिएटर अभी हमारी सूची में नहीं है। इसका मतलब यह नहीं कि वे धोखेबाज़ हैं। लेकिन अगर वे सेबी में रजिस्टर्ड नहीं हैं, तो उन्हें आपको निजी स्टॉक टिप नहीं देनी चाहिए।',
      sug: 'इस क्रिएटर को जोड़ने को कहें', sugd: 'धन्यवाद। कुछ भी जोड़ने से पहले हम आधिकारिक स्रोत जाँचेंगे।',
      k1: 'सेबी में रजिस्टर्ड?', k2: 'पेड पोस्ट?', k3: 'वे पैसे कैसे कमाते हैं?', k4: 'पिछली कॉल का सबूत?',
      fol: 'फॉलोअर्स', sample: 'सैंपल क्रिएटर। असली व्यक्ति नहीं।', checked: 'जाँचा गया', source: 'स्रोत',
      navSearch: 'खोजें', navPost: 'पोस्ट जाँचें', navLearn: 'सीखें', navAbout: 'हमारे बारे में',
      foot: 'स्रोत के साथ तथ्य। निवेश सलाह नहीं।',
      lDisc: 'निवेश सलाह नहीं', lPriv: 'प्राइवेसी', lTerms: 'नियम', lCorr: 'सुधार और हटाने का अनुरोध',
      loading: 'लोड हो रहा है…', error: 'कुछ गड़बड़ हुई। फिर से कोशिश करें।', results: 'नतीजे:',
      regOn: 'सेबी सूची में', regOff: 'सेबी सूची में नहीं', onSebi: 'सेबी सूची में मिलते-जुलते नाम',
      onSebiNote: 'नाम मिलना इस बात का सबूत नहीं कि यह वही व्यक्ति है। उनसे रजिस्ट्रेशन नंबर माँगें।',
      regLive: 'रजिस्ट्रेशन नंबर आज सेबी की सूची में है', regGone: 'यह नंबर अब सेबी की सूची में नहीं है',
      postT: 'देखी हुई पोस्ट का लिंक या शब्द पेस्ट करें। हम क्रिएटर ढूँढते हैं और कठिन शब्द समझाते हैं।',
      postBox: 'पोस्ट का लिंक या शब्द', postPh: 'जैसे “XYZ ने ब्रेकआउट दिया! 2 हफ्ते में टारगेट ₹480। मेरे प्रीमियम ग्रुप में जुड़ें…”',
      postGo: 'पोस्ट जाँचें', explainAI: 'आसान भाषा में भी समझाएँ (AI)', postNeed: 'पहले कोई लिंक या शब्द पेस्ट करें।',
      tapWord: 'मतलब देखने के लिए रेखांकित शब्द पर टैप करें।', noCreator: 'हम नहीं बता सके कि यह पोस्ट किसने बनाई।',
      noCreatorM: 'रील लिंक में अक्सर क्रिएटर नहीं दिखता। बॉक्स में उनका @हैंडल जोड़ें या नाम खोजें।',
      seeSheet: 'उनके 4 तथ्य देखें', noWords: 'इस टेक्स्ट में हमारी सूची का कोई कठिन शब्द नहीं।',
      aiT: 'आसान शब्दों में', aiNote: 'AI ने लिखा। एक फ़िल्टर खरीद, बिक्री, भाव या रेटिंग वाले शब्द रोकता है।',
      aiFiltered: 'AI का जवाब हमारे "सलाह नहीं" नियम के ख़िलाफ़ था, इसलिए छिपा दिया।', aiFail: 'AI से समझाना अभी उपलब्ध नहीं।',
      verify: 'कृपया नीचे की जाँच पूरी करें।', send: 'भेजें',
      learnLead: 'किसी टिप पर भरोसा करने से पहले चार बातें जाँचें।',
      learn4: [['सेबी में रजिस्टर्ड?', 'सिर्फ़ सेबी में रजिस्टर्ड सलाहकार और एनालिस्ट ही स्टॉक सलाह दे सकते हैं। आप सेबी से उनकी शिकायत कर सकते हैं।'], ['पेड पोस्ट?', '#ad या पेड पार्टनरशिप टैग का मतलब है कि किसी ब्रांड ने पोस्ट के पैसे दिए।'], ['वे पैसे कैसे कमाते हैं?', 'पेड ग्रुप, कोर्स और रेफ़रल लिंक से क्रिएटर कमाते हैं, चाहे टिप गलत निकले।'], ['पिछली कॉल का सबूत?', 'सिर्फ़ जाँचा हुआ रिकॉर्ड मायने रखता है। मुनाफ़े के स्क्रीनशॉट आसानी से नकली बनते हैं।']],
      fakeT: 'इन पर भरोसा न करें', fake: ['फॉलोअर्स की गिनती', 'पक्के भरोसे वाला लहजा', 'मुनाफ़े के स्क्रीनशॉट', '“सब खरीद रहे हैं”'],
      wordsT: 'शब्द जो आप देखेंगे', wordsTap: 'मतलब देखने के लिए शब्द पर टैप करें।',
      checkSebi: 'कोई भी रजिस्ट्रेशन खुद सेबी की वेबसाइट पर जाँचें।',
      repT: 'गलती बताएं', repLead: 'कुछ भी बदलने से पहले हम आधिकारिक स्रोत जाँचते हैं।',
      repKind: 'आपको क्या चाहिए?', repErr: 'कोई तथ्य गलत या पुराना है', repTd: 'मैं यही क्रिएटर हूँ और कुछ हटवाना चाहता/चाहती हूँ',
      repCreator: 'क्रिएटर', repMsg: 'क्या गलत है?', repContact: 'जवाब चाहिए तो ईमेल या फ़ोन (वैकल्पिक)',
      repShot: 'स्क्रीनशॉट (वैकल्पिक, 5 MB तक)', repIsCreator: 'मैं यही क्रिएटर हूँ या उनकी ओर से हूँ',
      repDone: 'धन्यवाद। हम स्रोत जाँचेंगे।', sugT: 'क्रिएटर जोड़ने को कहें', sugLink: 'उनकी प्रोफ़ाइल का लिंक (वैकल्पिक)',
      langNote: 'यह पेज अभी अंग्रेज़ी में है।',
    },
  };

  let lang = 'en';
  try { lang = localStorage.getItem('cc-lang') || 'en'; } catch (e) { /* storage blocked */ }
  const t = (k) => (T[lang][k] ?? T.en[k]);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmtDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso.length === 10 ? iso + 'T00:00:00Z' : iso.replace(' ', 'T') + 'Z');
    return Number.isNaN(d.getTime()) ? esc(iso) : d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  };
  const app = document.getElementById('app');

  // ---------- API ----------
  async function api(path, opts = {}) {
    const res = await fetch('/api' + path, { headers: opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}, ...opts });
    let data = null;
    try { data = await res.json(); } catch (e) { /* not JSON */ }
    if (!res.ok) { const err = new Error((data && data.error) || t('error')); err.status = res.status; throw err; }
    return data;
  }
  let configP = null;
  const config = () => (configP ||= api('/config').catch(() => ({ turnstileSiteKey: '', aiEnabled: false, contactEmail: '' })));
  let glossaryP = null;
  const glossary = () => (glossaryP ||= api('/glossary').then((d) => d.terms));

  // ---------- Turnstile (loaded only when a form needs it) ----------
  let tsP = null;
  function loadTurnstile() {
    return (tsP ||= new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true; s.onload = () => resolve(window.turnstile); s.onerror = reject;
      document.head.appendChild(s);
    }));
  }
  async function mountTurnstile(el) {
    const [{ turnstileSiteKey }, ts] = await Promise.all([config(), loadTurnstile()]);
    const id = ts.render(el, { sitekey: turnstileSiteKey, theme: 'dark', language: lang === 'hi' ? 'hi' : 'en' });
    return { token: () => ts.getResponse(id), reset: () => ts.reset(id) };
  }

  // ---------- Building blocks ----------
  const KIND = { registration: ['k1', 0], paid_posts: ['k2', 1], earnings: ['k3', 1], past_calls: ['k4', 0] };
  const ORDER = ['registration', 'paid_posts', 'earnings', 'past_calls'];
  const pick = (f, field) => (lang === 'hi' && f[field + '_hi']) || f[field + '_en'];
  const srcLine = (f) => {
    const label = `${t('source')}: ${esc(f.source.title)} · ${t('checked')} ${fmtDate(f.checked_on)}`;
    return f.source.url ? `<a class="src" href="${esc(f.source.url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : `<span class="src">${label}</span>`;
  };
  const factRow = (f) => {
    const [k, money] = KIND[f.kind] || ['k1', 0];
    return `<div class="fact${money ? ' money' : ''}"><div class="lab">${t(k)}</div><div class="val">${esc(pick(f, 'headline'))}</div><div class="body">${esc(pick(f, 'detail'))}</div>${srcLine(f)}</div>`;
  };
  const ask = () => `<div class="glass ask"><h3>${t('askT')}</h3><ol>${t('ask').map((q) => `<li>${esc(q)}</li>`).join('')}</ol></div>`;
  const initial = (name) => esc((name || '?').trim()[0] || '?');
  const handlesText = (c) => [...new Set((c.handles || []).map((h) => '@' + h.handle))].join(', ');
  const factOf = (c, kind) => c.facts.find((f) => f.kind === kind);
  const back = (href = '#home') => `<a class="back" href="${href}">${t('back')}</a>`;
  const skeleton = (n = 2) => Array.from({ length: n }, () => '<div class="skeleton"></div>').join('');
  const status = (id, msg, kind) => { const el = document.getElementById(id); if (el) { el.textContent = msg; el.className = 'status' + (kind ? ' ' + kind : ''); } };

  // ---------- Views ----------
  async function viewHome(el) {
    el.innerHTML = `<section class="hero"><h1 class="grad">${t('head')}</h1><p class="lead">${t('sub')}</p>
<form class="search glass" id="sf" role="search"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="6" stroke="#A3A9B6" stroke-width="1.6"/><path d="M13.5 13.5L17 17" stroke="#A3A9B6" stroke-width="1.6" stroke-linecap="round"/></svg><label for="q" class="sr">${t('label')}</label><input id="q" type="search" autocomplete="off" maxlength="200" placeholder="${t('label')}" required minlength="2"><button class="btn" type="submit">${t('check')}</button></form>
<div class="chips" id="featured"></div>
<ol class="steps">${t('steps').map(([a, b]) => `<li><span><b>${a}</b><br>${b}</span></li>`).join('')}</ol>
<p class="note" style="margin-top:16px">${t('note')}</p></section>`;
    try {
      const { creators } = await api('/creators');
      document.getElementById('featured').innerHTML = creators.length ? `${creators.every((c) => c.is_sample) ? t('try') : t('recent')} ${creators.slice(0, 3).map((c) => `<a class="chip" href="#creator-${esc(c.slug)}">${esc(c.name)}</a>`).join('')}` : '';
    } catch (e) { /* chips are optional */ }
  }

  async function viewCreator(el, slug) {
    el.innerHTML = back() + skeleton(2);
    let c;
    try { c = await api('/creators/' + encodeURIComponent(slug)); } catch (e) {
      if (e.status === 404) { location.replace('#search=' + encodeURIComponent(slug)); return; }
      el.innerHTML = `${back()}<p class="status err">${esc(e.message)}</p>`; return;
    }
    const facts = ORDER.map((k) => factOf(c, k)).filter(Boolean);
    const regLine = c.registry ? `<span class="src">${c.registry.active ? t('regLive') : t('regGone')}: ${esc(c.registry.reg_no)}</span>` : '';
    el.innerHTML = `${back()}<div class="who"><div class="av" aria-hidden="true">${initial(c.name)}</div><div><h1 class="page-title">${esc((lang === 'hi' && c.name_hi) || c.name)}</h1><div class="meta">${esc(handlesText(c))}${c.followers ? ` · ${esc(c.followers)} ${t('fol')}` : ''}</div>${c.is_sample ? `<span class="sample">${t('sample')}</span>` : ''}</div></div>
<div class="glass facts">${facts.map(factRow).join('')}${regLine ? `<div class="fact">${regLine}</div>` : ''}</div>
${ask()}
<div class="actions"><button class="btn wide" id="share" type="button">${t('share')}</button><div id="msg" class="note" role="status"></div><a class="note" href="#report-${esc(c.slug)}">${t('reportQ')}</a></div>`;
    document.getElementById('share').onclick = async () => {
      const lines = facts.map((f) => `- ${pick(f, 'headline')}`).join('\n');
      const url = location.origin + '/#creator-' + c.slug;
      const txt = `Creator Check: ${c.name}\n${lines}\n${t('askT')}: ${t('ask').join(' / ')}\n${url}`;
      if (navigator.share) { try { await navigator.share({ title: 'Creator Check: ' + c.name, text: txt }); return; } catch (e) { /* cancelled */ } }
      let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) { /* blocked */ }
      if (ok) document.getElementById('msg').textContent = t('shared');
      else window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    };
  }

  async function viewSearch(el, q) {
    el.innerHTML = back() + skeleton(2);
    let r;
    try { r = await api('/search?q=' + encodeURIComponent(q)); } catch (e) { el.innerHTML = `${back()}<p class="status err">${esc(e.message)}</p>`; return; }
    if (r.creators.length === 1) { location.replace('#creator-' + r.creators[0].slug); return; }
    const reg = r.registry.length
      ? `<div class="glass card"><div class="lab">${t('onSebi')}</div>${r.registry.slice(0, 5).map((x) => `<div class="row"><span>${esc(x.name)}</span><b>${esc(x.type)} · ${esc(x.reg_no)}</b></div>`).join('')}<p class="note">${t('onSebiNote')}</p></div>`
      : '';
    if (r.creators.length > 1) {
      el.innerHTML = `${back()}<h1 class="page-title">${t('results')} “${esc(q)}”</h1>${r.creators.map((c) => `<a class="glass result" href="#creator-${esc(c.slug)}"><div class="av s" aria-hidden="true">${initial(c.name)}</div><div style="flex:1"><div style="font-weight:500">${esc(c.name)}</div><div class="note">${esc(c.handles)}</div></div><span class="note">${c.registered ? t('regOn') : t('regOff')}</span></a>`).join('')}${reg}`;
      return;
    }
    el.innerHTML = `${back()}<h1 class="page-title">${t('nf')} “${esc(q)}”</h1>
<div class="glass card"><p class="body" style="color:var(--ink);margin:0">${t('nfM')}</p></div>${reg}${ask()}
<div class="actions" id="sugBox"><button class="btn ghost" id="sugOpen" type="button">${t('sug')}</button></div>`;
    document.getElementById('sugOpen').onclick = () => suggestForm(document.getElementById('sugBox'), q);
  }

  async function suggestForm(box, q) {
    box.outerHTML = `<form class="glass formcard" id="sugForm"><h3>${t('sugT')}</h3>
<label class="field"><span>${t('repCreator')}</span><input name="query" value="${esc(q)}" maxlength="200" required minlength="2"></label>
<label class="field"><span>${t('sugLink')}</span><input name="link" type="url" maxlength="500" placeholder="https://"></label>
<div id="sugTs"></div><button class="btn" type="submit">${t('send')}</button><div id="sugStatus" class="status" role="status"></div></form>`;
    const form = document.getElementById('sugForm');
    let ts; try { ts = await mountTurnstile(document.getElementById('sugTs')); } catch (e) { status('sugStatus', t('error'), 'err'); }
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const token = ts && ts.token(); if (!token) { status('sugStatus', t('verify'), 'err'); return; }
      const fd = new FormData(form); const btn = form.querySelector('button'); btn.disabled = true;
      try {
        await api('/suggestions', { method: 'POST', body: JSON.stringify({ query: fd.get('query'), link: fd.get('link'), turnstileToken: token }) });
        form.outerHTML = `<div class="glass formcard"><p class="status ok" role="status">${t('sugd')}</p></div>`;
      } catch (e) { status('sugStatus', e.message, 'err'); ts.reset(); btn.disabled = false; }
    };
  }

  // One box: a link, words, or both. The first http(s) link becomes the link; the rest is the text.
  const splitPost = (raw) => {
    const m = raw.match(/https?:\/\/\S+/i);
    const link = m ? m[0] : '';
    const text = (m ? raw.replace(m[0], ' ') : raw).replace(/\s+/g, ' ').trim();
    return { link, text: text ? raw.trim() : '' };
  };

  async function viewCheckPost(el) {
    const cfg = await config();
    el.innerHTML = `<h1 class="page-title">${t('navPost')}</h1><p class="lead">${t('postT')}</p>
<form class="glass formcard" id="pf">
<label class="field"><span>${t('postBox')}</span><textarea name="post" maxlength="2400" placeholder="${esc(t('postPh'))}"></textarea></label>
${cfg.aiEnabled ? `<label class="check"><input type="checkbox" name="explain" id="explain"> ${t('explainAI')}</label><div id="pfTs" hidden></div>` : ''}
<button class="btn" type="submit">${t('postGo')}</button><div id="pfStatus" class="status" role="status"></div></form>
<div id="pfOut" class="view"></div>`;
    let ts = null;
    const form = document.getElementById('pf');
    const explain = document.getElementById('explain');
    if (explain) explain.onchange = async () => {
      const box = document.getElementById('pfTs'); box.hidden = !explain.checked;
      if (explain.checked && !ts) { try { ts = await mountTurnstile(box); } catch (e) { status('pfStatus', t('error'), 'err'); } }
    };
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const { link, text } = splitPost(String(new FormData(form).get('post') || ''));
      if (!link && !text) { status('pfStatus', t('postNeed'), 'err'); return; }
      const wantAI = !!(explain && explain.checked);
      const token = wantAI && ts ? ts.token() : null;
      if (wantAI && !token) { status('pfStatus', t('verify'), 'err'); return; }
      const btn = form.querySelector('button[type=submit]'); btn.disabled = true; status('pfStatus', t('loading'));
      try {
        const r = await api('/check-post', { method: 'POST', body: JSON.stringify({ link, text, explain: wantAI, turnstileToken: token }) });
        status('pfStatus', '');
        renderPostResult(r, text);
      } catch (e) { status('pfStatus', e.message, 'err'); }
      finally { btn.disabled = false; if (ts) ts.reset(); }
    };
  }

  function renderPostResult(r, text) {
    const out = document.getElementById('pfOut');
    const byId = new Map(r.terms.map((g) => [g.id, g]));
    const c = r.creator;
    const who = c
      ? `<div class="glass card"><div class="who"><div class="av s" aria-hidden="true">${initial(c.name)}</div><div><div style="font-weight:500">${esc(c.name)}</div><div class="note">${esc((factOf(c, 'registration') || {}).short_en || '')}</div></div></div><a class="btn" href="#creator-${esc(c.slug)}">${t('seeSheet')}</a></div>`
      : `<div class="glass card"><h3>${t('noCreator')}</h3><p class="body" style="margin:0">${t('noCreatorM')}</p></div>`;
    const marked = text ? `<div class="glass card"><div style="font-size:18px;line-height:1.7;white-space:pre-wrap">${r.segments.map((s) => s.termId ? `<button class="term" type="button" data-w="${s.termId}">${esc(s.text)}</button>` : esc(s.text)).join('')}</div><p class="note">${r.terms.length ? t('tapWord') : t('noWords')}</p><div id="meaning" role="status"></div></div>` : '';
    let ai = '';
    if (r.explanation) ai = `<div class="glass card meaning"><div class="lab">${t('aiT')}</div><div style="font-size:16px">${esc(r.explanation)}</div><span class="src">${t('aiNote')}</span></div>`;
    else if (r.aiNote === 'filtered') ai = `<p class="note">${t('aiFiltered')}</p>`;
    else if (r.aiNote) ai = `<p class="note">${t('aiFail')}</p>`;
    out.innerHTML = who + marked + ai + ask();
    out.querySelectorAll('.term').forEach((b) => (b.onclick = () => {
      const g = byId.get(Number(b.dataset.w));
      document.getElementById('meaning').innerHTML = `<div class="glass card meaning"><b>${esc((lang === 'hi' && g.term_hi) || g.term)}</b><div class="body" style="color:var(--ink)">${esc((lang === 'hi' && g.meaning_hi) || g.meaning_en)}</div></div>`;
    }));
  }

  async function viewLearn(el) {
    el.innerHTML = `<h1 class="page-title">${t('navLearn')}</h1><p class="lead">${t('learnLead')}</p>
<div class="glass facts">${t('learn4').map(([a, b], i) => `<div class="fact${i === 1 || i === 2 ? ' money' : ''}"><div class="lab">${a}</div><div class="body" style="color:var(--ink)">${b}</div></div>`).join('')}</div>
<div class="glass card"><h3>${t('fakeT')}</h3><div class="chips" style="justify-content:flex-start">${t('fake').map((x) => `<span class="chip">${x}</span>`).join('')}</div></div>
<h2 style="margin-top:20px">${t('wordsT')}</h2><p class="note">${t('wordsTap')}</p><div class="glass facts" id="words">${skeleton(1)}</div>
<p class="note"><a href="https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognised=yes" target="_blank" rel="noopener noreferrer">${t('checkSebi')}</a></p>`;
    const box = document.getElementById('words');
    try {
      const terms = await glossary();
      box.innerHTML = terms.map((g) => `<details class="acc"><summary>${esc((lang === 'hi' && g.term_hi) || g.term)}</summary><p>${esc((lang === 'hi' && g.meaning_hi) || g.meaning_en)}</p></details>`).join('');
    } catch (e) { box.innerHTML = `<p class="status err">${esc(e.message)}</p>`; }
  }

  function viewAbout(el) {
    el.innerHTML = `<h1 class="page-title">${t('navAbout')}</h1><div class="prose">
<p>Creator Check helps beginners see who is behind a stock tip. It shows facts, not ratings, and never tells you what to buy.</p>
<h2>Where facts come from</h2><p>SEBI's public lists of registered advisers and analysts (synced daily), creators' own public posts and bio links, and PaRRVA for registered people once it opens. Every fact shows its source and the date we checked it.</p>
<h2>What we never do</h2><p>Rate creators, recommend stocks, show live prices, or read your chats.</p>
<h2>Corrections</h2><p>Anyone can <a href="#report">report an error</a>. We check the official source before anything changes. Read the <a href="#corrections-policy">corrections and takedown policy</a>.</p>
<h2>Sample creators</h2><p>Creators marked "Sample" are made up. They only show how a fact sheet looks.</p></div>`;
  }

  async function viewReport(el, slug) {
    el.innerHTML = `${back(slug ? '#creator-' + esc(slug) : '#home')}<h1 class="page-title">${t('repT')}</h1><p class="lead">${t('repLead')}</p>
<form class="glass formcard" id="rf" enctype="multipart/form-data">
<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="note" style="margin-bottom:6px">${t('repKind')}</legend>
<label class="check"><input type="radio" name="kind" value="error" checked> ${t('repErr')}</label><label class="check"><input type="radio" name="kind" value="takedown"> ${t('repTd')}</label></fieldset>
<label class="field"><span>${t('repCreator')}</span><input name="creatorName" id="rfName" maxlength="200" placeholder="@handle"></label>
<input type="hidden" name="creator" value="${esc(slug || '')}"><input type="hidden" name="factKind" value="other">
<label class="field"><span>${t('repMsg')}</span><textarea name="message" required minlength="10" maxlength="3000"></textarea></label>
<label class="field"><span>${t('repContact')}</span><input name="contact" maxlength="200" autocomplete="email"></label>
${(await config()).uploadsEnabled ? `<label class="field"><span>${t('repShot')}</span><input name="screenshot" type="file" accept="image/png,image/jpeg,image/webp"></label>` : ''}
<label class="check" id="rfIsC" hidden><input type="checkbox" name="isCreator" value="true"> ${t('repIsCreator')}</label>
<div id="rfTs"></div><button class="btn" type="submit">${t('send')}</button><div id="rfStatus" class="status" role="status"></div>
<p class="note">See our <a href="#privacy">privacy notice</a>.</p></form>`;
    if (slug) api('/creators/' + encodeURIComponent(slug)).then((c) => { document.getElementById('rfName').value = c.name; }).catch(() => {});
    const form = document.getElementById('rf');
    form.querySelectorAll('input[name=kind]').forEach((r) => (r.onchange = () => { document.getElementById('rfIsC').hidden = form.kind.value !== 'takedown'; }));
    let ts; try { ts = await mountTurnstile(document.getElementById('rfTs')); } catch (e) { status('rfStatus', t('error'), 'err'); }
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const token = ts && ts.token(); if (!token) { status('rfStatus', t('verify'), 'err'); return; }
      const fd = new FormData(form); fd.set('turnstileToken', token);
      const file = fd.get('screenshot'); if (file && file.size > 5 * 1024 * 1024) { status('rfStatus', 'Max 5 MB', 'err'); return; }
      if (file && !file.size) fd.delete('screenshot');
      const btn = form.querySelector('button'); btn.disabled = true;
      try {
        await api('/corrections', { method: 'POST', body: fd });
        form.outerHTML = `<div class="glass formcard"><p class="status ok" role="status">${t('repDone')}</p></div>`;
      } catch (e) { status('rfStatus', e.message, 'err'); ts.reset(); btn.disabled = false; }
    };
  }
  // ---------- Legal pages (drafts for the site owner to review) ----------
  async function viewLegal(el, which) {
    const { contactEmail } = await config();
    const mail = `<a href="mailto:${esc(contactEmail)}">${esc(contactEmail)}</a>`;
    const updated = '8 December 2026';
    const pages = {
      disclaimer: ['Not investment advice', `
<p><b>Creator Check does not give investment advice.</b> It is not registered with SEBI as an Investment Adviser or Research Analyst, and nothing on this site is a recommendation to buy, sell or hold any security.</p>
<p>We show facts about finance creators, such as whether a name appears on SEBI's public lists, whether posts are tagged as paid, and how a creator earns. Each fact links to its source and shows the date we last checked it. Facts can go out of date between checks.</p>
<p>We never rate or rank creators. A creator being registered does not mean their views are right, and a creator not being registered does not mean they are dishonest.</p>
<p>Before you invest, think about your own goals and risk, and consider speaking to a SEBI-registered Investment Adviser. You can verify a registration on <a href="https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognised=yes" target="_blank" rel="noopener noreferrer">SEBI's website</a>.</p>
<p>The optional AI explanation in Check a post only explains jargon. A filter blocks any answer that mentions buying, selling, prices or ratings, but AI can still be wrong. Use the glossary meanings as the reference.</p>`],
      privacy: ['Privacy notice', `
<p>This notice explains what personal data Creator Check processes and your rights under India's Digital Personal Data Protection Act, 2023 (DPDP Act).</p>
<h2>Who we are</h2><p>Creator Check is the data fiduciary for the data described here. Contact and grievance officer: ${mail}.</p>
<h2>What we collect and why</h2><ul>
<li><b>Searches and post checks.</b> What you type is used to answer your request. We do not tie it to your identity or store it with your IP address. Results may be cached for up to an hour without any personal details.</li>
<li><b>Suggestions, error reports and takedown requests.</b> We store what you type in the form, an optional contact (email or phone) and an optional screenshot, so a moderator can check the facts and reply to you.</li>
<li><b>Security.</b> We use Cloudflare Turnstile to block bots on forms, and a one-way hash of your IP address for rate limiting. The hash is not stored with your submissions.</li>
<li><b>Analytics.</b> We use Cloudflare Web Analytics, which does not use cookies or track you across sites.</li>
<li><b>Creators.</b> Fact sheets contain information that creators have made public (their handles, public posts and bio links) and information from SEBI's public registers.</li></ul>
<h2>How long we keep it</h2><ul><li>Screenshots: deleted 90 days after the report is closed.</li><li>Report and suggestion text and contacts: kept for up to 2 years so we have a record of corrections, then deleted.</li><li>Server logs: kept by Cloudflare for a limited period for security and debugging.</li></ul>
<h2>Who we share it with</h2><p>Our hosting provider, Cloudflare, processes data on our behalf. We do not sell personal data or share it for advertising.</p>
<h2>Your rights</h2><p>You can ask to access, correct or erase personal data about you, withdraw consent, or nominate someone to act for you. Write to ${mail}. We aim to reply within 30 days. If you are not satisfied, you can complain to the Data Protection Board of India.</p>
<h2>Cookies</h2><p>We store your language choice in your browser's local storage. Moderators' sign-in uses a single security cookie. We use no advertising or tracking cookies.</p>`],
      terms: ['Terms of use', `
<p>By using Creator Check you agree to these terms.</p>
<h2>What the service is</h2><p>Creator Check is a free information service that shows sourced facts about public finance creators. It is not investment advice; see <a href="#disclaimer">Not investment advice</a>.</p>
<h2>Accuracy</h2><p>We check facts against the sources shown and date each check, but sources can change and we can make mistakes. If you spot an error, <a href="#report">report it</a>. The service is provided "as is" and we are not liable for decisions you make using it.</p>
<h2>Acceptable use</h2><ul><li>Do not submit false reports, abuse, or other people's personal data.</li><li>Do not scrape the site at high volume or try to get around rate limits or bot checks.</li><li>Do not use the site to harass creators.</li></ul>
<h2>Content you send</h2><p>When you send a suggestion or report, you confirm it is accurate to the best of your knowledge and allow us to use it to check and update fact sheets.</p>
<h2>Changes</h2><p>We may update these terms. The date below shows the latest version.</p>
<h2>Law</h2><p>These terms are governed by the laws of India. Contact: ${mail}.</p>`],
      'corrections-policy': ['Corrections and takedown policy', `
<p>We want every fact on Creator Check to be accurate and fair. Anyone can <a href="#report">report an error</a>, and creators can ask for a takedown.</p>
<h2>How we handle a report</h2><ol><li>A moderator reviews every report, usually within 7 days.</li><li>They check the official source: SEBI's registers, the creator's own public posts and bio links, or PaRRVA.</li><li>If a fact is wrong or out of date, we correct it and update its checked date. If it is right, we keep it and tell you why when you leave a contact.</li><li>Every change is recorded in an internal audit log.</li></ol>
<h2>Takedown requests from creators</h2><p>Creators can ask us to remove information. We will remove or correct anything that is not supported by an official or public source, and we will hide a fact while we review it if its source cannot be confirmed. Facts taken from SEBI's public registers or a creator's own public posts generally stay up, because they help investors, but we will correct how they are worded if they are unfair.</p>
<p>We aim to respond to takedown requests within 7 days. For urgent issues write to ${mail}.</p>
<h2>What we never do</h2><p>We never rate creators, accept payment to change a fact sheet, or remove accurate facts in exchange for anything.</p>`],
    };
    const [title, body] = pages[which];
    el.innerHTML = `${back()}<div class="prose"><h1 class="page-title">${title}</h1>${lang === 'hi' ? `<p class="note">${t('langNote')}</p>` : ''}${body}<p class="note" style="margin-top:32px">Last updated ${updated}.</p></div>`;
  }

  // ---------- Router ----------
  const TITLES = { home: '', 'check-post': 'navPost', learn: 'navLearn', about: 'navAbout' };
  const ALIAS = { 'how-to-read': 'learn', words: 'learn' }; // old links still work
  async function render() {
    let raw = decodeURIComponent(location.hash.slice(1)) || 'home';
    raw = ALIAS[raw] || raw;
    app.innerHTML = '<div class="view"></div>';
    const el = app.firstChild;
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = t(e.dataset.t)));
    document.getElementById('en').setAttribute('aria-pressed', lang === 'en');
    document.getElementById('hi').setAttribute('aria-pressed', lang === 'hi');
    document.querySelectorAll('header nav a').forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + raw));
    document.title = TITLES[raw] ? `${t(TITLES[raw])} · Creator Check` : 'Creator Check: who is behind this stock tip?';
    if (raw.startsWith('creator-')) return viewCreator(el, raw.slice(8));
    if (raw.startsWith('search=')) return viewSearch(el, raw.slice(7));
    if (raw === 'report' || raw.startsWith('report-')) return viewReport(el, raw.slice(7));
    if (['disclaimer', 'privacy', 'terms', 'corrections-policy'].includes(raw)) return viewLegal(el, raw);
    const views = { home: viewHome, 'check-post': viewCheckPost, learn: viewLearn, about: viewAbout };
    return (views[raw] || viewHome)(el);
  }

  app.addEventListener('submit', (e) => {
    if (e.target.id !== 'sf') return;
    e.preventDefault();
    const q = document.getElementById('q').value.trim();
    if (q.length >= 2) location.hash = 'search=' + encodeURIComponent(q);
  });
  const setLang = (l) => { lang = l; try { localStorage.setItem('cc-lang', l); } catch (e) { /* blocked */ } render(); };
  document.getElementById('en').onclick = () => setLang('en');
  document.getElementById('hi').onclick = () => setLang('hi');
  addEventListener('hashchange', () => { render(); scrollTo(0, 0); app.focus({ preventScroll: true }); });
  render();
})();
