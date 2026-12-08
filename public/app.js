/* Creator Check front end. Plain JS, hash routes, data from /api. */
(() => {
  'use strict';

  // ---------- Text in English and Hindi ----------
  const T = {
    en: {
      head: 'Who is behind this stock tip?',
      sub: 'Look up a finance creator before you act on their tip. We show facts with sources, never ratings.',
      label: 'Creator name, @handle, or post link', check: 'Check', post: 'Check a post', try: 'Try a sample creator:', recent: 'Recently added:',
      note: "We don't rate creators or tell you what to buy. Every fact shows its source and date.",
      back: '← Back to search', askT: 'Ask before you act',
      ask: ['Who said this first, and what do they gain?', 'Why this stock, in one line I understand?', 'What if it falls 20% next week?'],
      share: 'Share this card', report: 'Report an error', shared: 'Copied a short summary. Paste it in WhatsApp.',
      nf: "We couldn't find", nfMK: 'What this means',
      nfM: "This name is not in our directory yet. Check SEBI's lists below for a registration.",
      nfNK: 'What it does not mean',
      nfN: "It doesn't mean they are a scam. Many creators only teach. But if they are not registered, they should not give you personal stock calls.",
      sug: 'Suggest adding this creator', sugd: 'Thanks. A moderator will check official sources before adding anything.',
      k1: '1 · SEBI registration', k2: '2 · Paid posts', k3: '3 · How they earn', k4: '4 · Past calls',
      fol: 'Followers', sample: 'Sample creator. Not a real person.', checked: 'Checked',
      navSearch: 'Search', navPost: 'Check a post', navHow: 'How to read a creator', navWords: 'Words explained', navAbout: 'About',
      foot: 'Creator Check shows facts with sources. It does not give investment advice, rate creators or tell you what to buy or sell.',
      lDisc: 'Not investment advice', lPriv: 'Privacy', lTerms: 'Terms', lCorr: 'Corrections and takedowns',
      loading: 'Loading…', error: 'Something went wrong. Please try again.', results: 'Results for', sources: 'Sources',
      fact: 'Fact', source: 'Source', lastChecked: 'Last checked', notAvail: 'Not available',
      regOn: 'On SEBI list', regOff: 'Not on SEBI lists', onSebi: 'Names on SEBI lists that match',
      onSebiNote: 'A matching name is not proof it is the same person. Ask for the registration number and compare it here.',
      sebiNone: 'No matching name on SEBI\'s adviser or analyst lists.', listUpdated: 'SEBI lists last synced',
      never: 'Every fact links to its source. We never say buy or sell.',
      regLive: 'This registration number is on SEBI\'s current list', regGone: 'This number is no longer on SEBI\'s current list',
      postT: 'Paste the reel, video or post you just saw. We find the creator and explain the jargon.',
      postLink: 'Post link', postText: 'Words from the post (optional)', postTextHint: 'Paste the caption or type what was said. We never read your chats.',
      postGo: 'Check post', explainAI: 'Also explain the jargon in plain words (AI)',
      tapWord: 'Tap an underlined word to see what it means.', noCreator: "We couldn't tell who made this post.",
      noCreatorM: 'Reel and video links often hide the creator. Paste their @handle in the words box, or search their name.',
      seeSheet: 'See full fact sheet', wordsFound: 'Words explained in this post', noWords: 'No jargon from our list in this text.',
      aiT: 'In plain words', aiNote: 'Written by AI. A filter blocks any buy, sell, price or rating words.',
      aiFiltered: 'The AI answer broke our no-advice rule, so we hid it. The word meanings above are from our glossary.',
      aiFail: 'The AI explanation is not available right now. The word meanings above are from our glossary.',
      verify: 'Please complete the check below.', send: 'Send',
      repT: 'Report an error or ask for a takedown', repLead: 'A moderator checks the official source before anything changes. We reply if you leave a contact.',
      repKind: 'What do you need?', repErr: 'A fact is wrong or out of date', repTd: 'I am this creator and want something removed',
      repCreator: 'Creator', repFact: 'Which fact?', repOther: 'Something else', repMsg: 'What is wrong? Link to proof if you can.',
      repContact: 'Your email or phone (optional, only used to reply)', repShot: 'Screenshot (optional, PNG/JPG/WebP, up to 5 MB)',
      repIsCreator: 'I am this creator or their authorised representative', repDone: 'Thanks. Your report is in the queue. A moderator will check the source.',
      sugT: 'Suggest a creator', sugLink: 'Link to their profile (optional)', sugNote: 'Why should we add them? (optional)',
      langNote: 'This page is in English for now.',
    },
    hi: {
      head: 'यह स्टॉक टिप किसने दी?',
      sub: 'किसी फाइनेंस क्रिएटर की टिप पर काम करने से पहले उन्हें देखें। हम स्रोत के साथ तथ्य दिखाते हैं, कभी रेटिंग नहीं।',
      label: 'क्रिएटर का नाम, @हैंडल या पोस्ट लिंक', check: 'जाँचें', post: 'पोस्ट जाँचें', try: 'सैंपल क्रिएटर आज़माएँ:', recent: 'हाल में जोड़े गए:',
      note: 'हम क्रिएटर को रेट नहीं करते और न बताते हैं कि क्या खरीदें। हर तथ्य के साथ स्रोत और तारीख है।',
      back: '← खोज पर वापस', askT: 'काम करने से पहले पूछें',
      ask: ['यह बात सबसे पहले किसने कही, और उन्हें क्या फायदा?', 'यही स्टॉक क्यों, एक आसान लाइन में?', 'अगर अगले हफ्ते 20% गिर गया तो?'],
      share: 'यह कार्ड शेयर करें', report: 'गलती बताएं', shared: 'छोटा सारांश कॉपी हो गया। इसे WhatsApp में पेस्ट करें।',
      nf: 'हमें नहीं मिला', nfMK: 'इसका मतलब',
      nfM: 'यह नाम अभी हमारी डायरेक्टरी में नहीं है। रजिस्ट्रेशन के लिए नीचे सेबी की सूची देखें।',
      nfNK: 'इसका मतलब यह नहीं',
      nfN: 'इसका मतलब यह नहीं कि वे धोखेबाज़ हैं। कई क्रिएटर सिर्फ़ सिखाते हैं। लेकिन रजिस्टर्ड नहीं हैं तो उन्हें आपको निजी स्टॉक कॉल नहीं देनी चाहिए।',
      sug: 'इस क्रिएटर को जोड़ने का सुझाव दें', sugd: 'धन्यवाद। कुछ भी जोड़ने से पहले मॉडरेटर आधिकारिक स्रोत जाँचेंगे।',
      k1: '1 · सेबी रजिस्ट्रेशन', k2: '2 · पेड पोस्ट', k3: '3 · वे कैसे कमाते हैं', k4: '4 · पिछली कॉल',
      fol: 'फॉलोअर्स', sample: 'सैंपल क्रिएटर। असली व्यक्ति नहीं।', checked: 'जाँचा गया',
      navSearch: 'खोजें', navPost: 'पोस्ट जाँचें', navHow: 'क्रिएटर को कैसे समझें', navWords: 'शब्दों के अर्थ', navAbout: 'हमारे बारे में',
      foot: 'Creator Check स्रोत के साथ तथ्य दिखाता है। यह निवेश सलाह नहीं देता, क्रिएटर को रेट नहीं करता और न बताता है कि क्या खरीदें या बेचें।',
      lDisc: 'निवेश सलाह नहीं', lPriv: 'प्राइवेसी', lTerms: 'नियम', lCorr: 'सुधार और हटाने का अनुरोध',
      loading: 'लोड हो रहा है…', error: 'कुछ गड़बड़ हुई। फिर से कोशिश करें।', results: 'नतीजे:', sources: 'स्रोत',
      fact: 'तथ्य', source: 'स्रोत', lastChecked: 'आख़िरी जाँच', notAvail: 'उपलब्ध नहीं',
      regOn: 'सेबी सूची में', regOff: 'सेबी सूची में नहीं', onSebi: 'सेबी सूची में मिलते-जुलते नाम',
      onSebiNote: 'नाम मिलना इस बात का सबूत नहीं कि यह वही व्यक्ति है। रजिस्ट्रेशन नंबर माँगें और यहाँ मिलाएँ।',
      sebiNone: 'सेबी की सलाहकार या एनालिस्ट सूची में ऐसा कोई नाम नहीं।', listUpdated: 'सेबी सूची आख़िरी बार मिलाई गई',
      never: 'हर तथ्य अपने स्रोत से जुड़ा है। हम कभी खरीदने या बेचने को नहीं कहते।',
      regLive: 'यह रजिस्ट्रेशन नंबर सेबी की मौजूदा सूची में है', regGone: 'यह नंबर अब सेबी की मौजूदा सूची में नहीं है',
      postT: 'अभी देखी रील, वीडियो या पोस्ट पेस्ट करें। हम क्रिएटर ढूँढते हैं और कठिन शब्द समझाते हैं।',
      postLink: 'पोस्ट लिंक', postText: 'पोस्ट के शब्द (वैकल्पिक)', postTextHint: 'कैप्शन पेस्ट करें या जो कहा गया वह लिखें। हम आपकी चैट कभी नहीं पढ़ते।',
      postGo: 'पोस्ट जाँचें', explainAI: 'कठिन शब्द आसान भाषा में भी समझाएँ (AI)',
      tapWord: 'मतलब देखने के लिए रेखांकित शब्द पर टैप करें।', noCreator: 'हम नहीं बता सके कि यह पोस्ट किसने बनाई।',
      noCreatorM: 'रील और वीडियो लिंक में अक्सर क्रिएटर नहीं दिखता। शब्दों वाले बॉक्स में उनका @हैंडल डालें या नाम खोजें।',
      seeSheet: 'पूरी फ़ैक्ट शीट देखें', wordsFound: 'इस पोस्ट के शब्दों के अर्थ', noWords: 'इस टेक्स्ट में हमारी सूची का कोई कठिन शब्द नहीं।',
      aiT: 'आसान शब्दों में', aiNote: 'AI ने लिखा। एक फ़िल्टर खरीद, बिक्री, भाव या रेटिंग वाले शब्द रोकता है।',
      aiFiltered: 'AI का जवाब हमारे "सलाह नहीं" नियम के ख़िलाफ़ था, इसलिए छिपा दिया। ऊपर के अर्थ हमारी शब्दावली से हैं।',
      aiFail: 'AI से समझाना अभी उपलब्ध नहीं। ऊपर के अर्थ हमारी शब्दावली से हैं।',
      verify: 'कृपया नीचे की जाँच पूरी करें।', send: 'भेजें',
      repT: 'गलती बताएं या हटाने का अनुरोध करें', repLead: 'कुछ भी बदलने से पहले मॉडरेटर आधिकारिक स्रोत जाँचते हैं। संपर्क छोड़ें तो हम जवाब देंगे।',
      repKind: 'आपको क्या चाहिए?', repErr: 'कोई तथ्य गलत या पुराना है', repTd: 'मैं यही क्रिएटर हूँ और कुछ हटवाना चाहता/चाहती हूँ',
      repCreator: 'क्रिएटर', repFact: 'कौन सा तथ्य?', repOther: 'कुछ और', repMsg: 'क्या गलत है? हो सके तो सबूत का लिंक दें।',
      repContact: 'आपका ईमेल या फ़ोन (वैकल्पिक, सिर्फ़ जवाब के लिए)', repShot: 'स्क्रीनशॉट (वैकल्पिक, PNG/JPG/WebP, 5 MB तक)',
      repIsCreator: 'मैं यही क्रिएटर या उनका अधिकृत प्रतिनिधि हूँ', repDone: 'धन्यवाद। आपकी रिपोर्ट कतार में है। मॉडरेटर स्रोत जाँचेंगे।',
      sugT: 'क्रिएटर का सुझाव दें', sugLink: 'उनकी प्रोफ़ाइल का लिंक (वैकल्पिक)', sugNote: 'उन्हें क्यों जोड़ें? (वैकल्पिक)',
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
  const pick = (f, field) => (lang === 'hi' && f[field + '_hi']) || f[field + '_en'];
  const srcChip = (f) => {
    const label = `${t('checked')} ${fmtDate(f.checked_on)} · ${esc(f.source.title)}`;
    return f.source.url ? `<a class="src" href="${esc(f.source.url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : `<span class="src">${label}</span>`;
  };
  const factCard = (f) => {
    const [k, money] = KIND[f.kind] || ['k1', 0];
    return `<div class="glass fact${money ? ' money' : ''}"><div class="lab">${t(k)}</div><div class="val">${esc(pick(f, 'headline'))}</div><div class="body">${esc(pick(f, 'detail'))}</div>${srcChip(f)}</div>`;
  };
  const ask = () => `<div class="glass ask"><h3>${t('askT')}</h3><ol>${t('ask').map((q) => `<li>${esc(q)}</li>`).join('')}</ol></div>`;
  const initial = (name) => esc((name || '?').trim()[0] || '?');
  const handlesText = (c) => (c.handles || []).map((h) => `@${h.handle}`).filter((v, i, a) => a.indexOf(v) === i).join(', ') + (c.handles?.length ? ' · ' + [...new Set(c.handles.map((h) => h.platform))].map((p) => p[0].toUpperCase() + p.slice(1)).join(', ') : '');
  const factOf = (c, kind) => c.facts.find((f) => f.kind === kind);
  const preview = (c) => {
    const row = (kind, m) => { const f = factOf(c, kind); return f ? `<div class="prow${m ? ' m' : ''}"><i></i><span>${t(KIND[kind][0]).slice(4)}</span><b>${esc(f.short_en || f.headline_en)}</b></div>` : ''; };
    return `<a class="glass preview" href="#creator-${esc(c.slug)}" style="text-decoration:none;color:inherit"><div class="who"><div class="av" aria-hidden="true">${initial(c.name)}</div><div><div style="font-size:18px;font-weight:500">${esc(c.name)}</div><div class="note" style="font-size:12px">${esc(handlesText(c))}</div></div></div>${c.is_sample ? `<span class="sample">${t('sample')}</span>` : ''}${row('registration')}${row('paid_posts', 1)}${row('earnings', 1)}${row('past_calls')}</a>`;
  };
  const skeleton = (n = 2) => Array.from({ length: n }, () => '<div class="skeleton"></div>').join('');
  const status = (id, msg, kind) => { const el = document.getElementById(id); if (el) { el.textContent = msg; el.className = 'status' + (kind ? ' ' + kind : ''); } };

  // ---------- Views ----------
  async function viewHome(el) {
    el.innerHTML = `<section class="panel"><div class="hero"><a class="badge" href="#how-to-read"><b>New</b>Facts, not ratings →</a><h1 class="grad">${t('head')}</h1><p class="lead">${t('sub')}</p>
<form class="search glass" id="sf" role="search"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="6" stroke="#9AA0AE" stroke-width="1.6"/><path d="M13.5 13.5L17 17" stroke="#9AA0AE" stroke-width="1.6" stroke-linecap="round"/></svg><label for="q" class="sr">${t('label')}</label><input id="q" type="search" autocomplete="off" maxlength="200" placeholder="${t('label')}" required minlength="2"><button class="btn" type="submit">${t('check')}</button></form>
<div class="chips" id="featured"></div></div><div class="stage" id="stage">${skeleton(3)}</div></section>
<section class="center"><h2>Three steps. No ratings.</h2><div class="steps">${[['Search', 'Type a name or @handle, or paste the reel link you just saw.'], ['See 4 facts', 'Registration, paid posts, how they earn, past calls. Same order, every creator.'], ['Ask 3 questions', 'Then decide for yourself. We never say buy or sell.']].map(([a, b], i) => `<div class="glass step"><div class="ic">${i + 1}</div><h3>${a}</h3><div class="body" style="font-size:15px">${b}</div></div>`).join('')}</div><p class="note" style="margin-top:28px">${t('note')}</p></section>`;
    try {
      const { creators } = await api('/creators');
      document.getElementById('featured').innerHTML = creators.length ? `${creators.every((c) => c.is_sample) ? t('try') : t('recent')} ${creators.map((c) => `<a class="chip" href="#creator-${esc(c.slug)}">${esc(c.name)}</a>`).join('')}` : '';
      const first = creators[0];
      const stage = document.getElementById('stage');
      if (!first) { stage.remove(); return; }
      const c = await api('/creators/' + encodeURIComponent(first.slug));
      const reg = factOf(c, 'registration'); const earn = factOf(c, 'earnings');
      stage.innerHTML = `${reg ? factCard(reg) : '<div></div>'}${preview(c)}${earn ? factCard(earn) : '<div></div>'}`;
    } catch (e) { document.getElementById('stage')?.remove(); }
  }

  async function viewCreator(el, slug) {
    el.innerHTML = `<a class="back" href="#home">${t('back')}</a>${skeleton(2)}`;
    let c;
    try { c = await api('/creators/' + encodeURIComponent(slug)); } catch (e) {
      if (e.status === 404) { location.replace('#search=' + encodeURIComponent(slug)); return; }
      el.innerHTML = `<a class="back" href="#home">${t('back')}</a><p class="status err">${esc(e.message)}</p>`; return;
    }
    const regLine = c.registry ? `<p class="note" style="margin:0">${c.registry.active ? t('regLive') : t('regGone')}: <b>${esc(c.registry.reg_no)}</b> (${esc(c.registry.type)}, ${esc(c.registry.name)}). ${t('listUpdated')}: ${fmtDate(c.registry.last_seen)}.</p>` : '';
    const rows = ['registration', 'paid_posts', 'earnings', 'past_calls'].map((k) => {
      const f = factOf(c, k);
      return `<tr><td>${t(KIND[k][0]).slice(4)}</td><td>${f ? (f.source.url ? `<a href="${esc(f.source.url)}" target="_blank" rel="noopener noreferrer">${esc(f.source.title)}</a>` : esc(f.source.title)) : '—'}</td><td>${f ? fmtDate(f.checked_on) : t('notAvail')}</td></tr>`;
    }).join('');
    el.innerHTML = `<a class="back" href="#home">${t('back')}</a><div class="head"><div class="av" aria-hidden="true">${initial(c.name)}</div><div><h1 class="grad2 page-title">${esc((lang === 'hi' && c.name_hi) || c.name)}</h1><div class="meta"><span>${esc(handlesText(c))}</span>${c.followers ? `<span>·</span><span style="font-size:13px">${t('fol')}: ${esc(c.followers)}</span>` : ''}${c.is_sample ? `<span class="sample">${t('sample')}</span>` : ''}</div></div></div>
<div class="sheet"><div class="stack"><div class="facts">${c.facts.map(factCard).join('')}</div>${regLine}
<div class="glass tbl"><h3>${t('sources')}</h3><table><thead><tr><th>${t('fact')}</th><th>${t('source')}</th><th>${t('lastChecked')}</th></tr></thead><tbody>${rows}</tbody></table></div></div>
<aside class="aside">${ask()}<button class="btn" id="share" type="button">${t('share')}</button><a class="btn ghost" href="#report-${esc(c.slug)}">${t('report')}</a><div id="msg" class="note" role="status"></div><p class="note" style="margin:0">${t('never')}</p></aside></div>`;
    document.getElementById('share').onclick = async () => {
      const lines = c.facts.map((f) => `- ${pick(f, 'headline')}`).join('\n');
      const url = location.origin + '/#creator-' + c.slug;
      const txt = `Creator Check: ${c.name}\n${lines}\n${t('askT')}: ${t('ask').join(' / ')}\n${url}`;
      if (navigator.share) { try { await navigator.share({ title: 'Creator Check: ' + c.name, text: txt }); return; } catch (e) { /* cancelled */ } }
      let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) { /* blocked */ }
      if (ok) document.getElementById('msg').textContent = t('shared');
      else window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    };
  }

  async function viewSearch(el, q) {
    el.innerHTML = `<a class="back" href="#home">${t('back')}</a>${skeleton(2)}`;
    let r;
    try { r = await api('/search?q=' + encodeURIComponent(q)); } catch (e) { el.innerHTML = `<a class="back" href="#home">${t('back')}</a><p class="status err">${esc(e.message)}</p>`; return; }
    if (r.creators.length === 1) { location.replace('#creator-' + r.creators[0].slug); return; }
    const reg = r.registry.length
      ? `<div class="glass fact"><div class="lab">${t('onSebi')}</div>${r.registry.map((x) => `<div class="prow"><i></i><span>${esc(x.name)}</span><b>${esc(x.type)} · ${esc(x.reg_no)}</b></div>`).join('')}<div class="body">${t('onSebiNote')}</div>${r.registryUpdated ? `<span class="src">${t('listUpdated')} ${fmtDate(r.registryUpdated)}</span>` : ''}</div>`
      : (r.link ? '' : `<div class="glass fact"><div class="lab">${t('onSebi')}</div><div class="val" style="font-size:16px;font-weight:400">${t('sebiNone')}</div>${r.registryUpdated ? `<span class="src">${t('listUpdated')} ${fmtDate(r.registryUpdated)}</span>` : ''}</div>`);
    if (r.creators.length > 1) {
      el.innerHTML = `<a class="back" href="#home">${t('back')}</a><h1 class="grad2 page-title" style="margin-bottom:24px">${t('results')} “${esc(q)}”</h1><div class="sheet"><div class="stack">${r.creators.map((c) => `<a class="glass result" href="#creator-${esc(c.slug)}"><div class="av" aria-hidden="true">${initial(c.name)}</div><div style="flex:1"><div style="font-weight:500">${esc(c.name)}</div><div class="note">${esc(c.handles)}</div></div><span class="src">${c.registered ? t('regOn') : t('regOff')}</span></a>`).join('')}${reg}</div><aside class="aside">${ask()}</aside></div>`;
      return;
    }
    el.innerHTML = `<a class="back" href="#home">${t('back')}</a><div class="sheet" style="margin-top:12px"><div class="stack"><div class="ring" aria-hidden="true">?</div><h1 class="grad2" style="font-size:clamp(30px,4.4vw,46px)">${t('nf')} “${esc(q)}”</h1>
<div class="glass fact"><div class="lab">${t('nfMK')}</div><div class="val" style="font-size:16px;font-weight:400">${t('nfM')}</div></div>${reg}<div class="glass fact"><div class="lab">${t('nfNK')}</div><div class="val" style="font-size:16px;font-weight:400">${t('nfN')}</div></div></div>
<aside class="aside">${ask()}<button class="btn ghost" id="sugOpen" type="button">${t('sug')}</button><div id="sugBox"></div></aside></div>`;
    document.getElementById('sugOpen').onclick = (ev) => { ev.target.remove(); suggestForm(document.getElementById('sugBox'), q); };
  }

  async function suggestForm(box, q) {
    box.innerHTML = `<form class="glass formcard" id="sugForm"><h3>${t('sugT')}</h3>
<label class="field"><span>${t('repCreator')}</span><input name="query" value="${esc(q)}" maxlength="200" required minlength="2"></label>
<label class="field"><span>${t('sugLink')}</span><input name="link" type="url" maxlength="500" placeholder="https://"></label>
<label class="field"><span>${t('sugNote')}</span><textarea name="note" maxlength="1000"></textarea></label>
<div id="sugTs"></div><button class="btn" type="submit">${t('send')}</button><div id="sugStatus" class="status" role="status"></div></form>`;
    const form = document.getElementById('sugForm');
    let ts; try { ts = await mountTurnstile(document.getElementById('sugTs')); } catch (e) { status('sugStatus', t('error'), 'err'); }
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const token = ts && ts.token(); if (!token) { status('sugStatus', t('verify'), 'err'); return; }
      const fd = new FormData(form); const btn = form.querySelector('button'); btn.disabled = true;
      try {
        await api('/suggestions', { method: 'POST', body: JSON.stringify({ query: fd.get('query'), link: fd.get('link'), note: fd.get('note'), turnstileToken: token }) });
        box.innerHTML = `<div class="glass formcard"><p class="status ok" role="status">${t('sugd')}</p></div>`;
      } catch (e) { status('sugStatus', e.message, 'err'); ts.reset(); btn.disabled = false; }
    };
  }

  async function viewCheckPost(el) {
    const cfg = await config();
    el.innerHTML = `<a class="back" href="#home">${t('back')}</a><h1 class="grad2 page-title">${t('post')}</h1><p class="lead" style="margin:14px 0 24px">${t('postT')}</p>
<div class="sheet"><div class="stack"><form class="glass formcard" id="pf">
<label class="field"><span>${t('postLink')}</span><input name="link" type="url" inputmode="url" maxlength="500" placeholder="https://instagram.com/reel/…"></label>
<label class="field"><span>${t('postText')}</span><textarea name="text" maxlength="2000" placeholder="“XYZ just gave a breakout! My target is ₹480 in 2 weeks. Join my premium group…”"></textarea><span class="note">${t('postTextHint')}</span></label>
${cfg.aiEnabled ? `<label class="check"><input type="checkbox" name="explain" id="explain"> ${t('explainAI')}</label><div id="pfTs" hidden></div>` : ''}
<button class="btn" type="submit">${t('postGo')}</button><div id="pfStatus" class="status" role="status"></div></form><div id="pfOut" class="stack"></div></div>
<aside class="aside" id="pfAside">${ask()}</aside></div>`;
    let ts = null;
    const form = document.getElementById('pf');
    const explain = document.getElementById('explain');
    if (explain) explain.onchange = async () => {
      const box = document.getElementById('pfTs'); box.hidden = !explain.checked;
      if (explain.checked && !ts) { try { ts = await mountTurnstile(box); } catch (e) { status('pfStatus', t('error'), 'err'); } }
    };
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      const link = String(fd.get('link') || '').trim(); const text = String(fd.get('text') || '').trim();
      if (!link && !text) { status('pfStatus', T[lang].postLink + '?', 'err'); return; }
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
    const out = document.getElementById('pfOut'); const aside = document.getElementById('pfAside');
    const byId = new Map(r.terms.map((g) => [g.id, g]));
    const marked = text ? `<div class="glass fact" style="gap:14px"><div style="font-size:17px;line-height:1.7;white-space:pre-wrap">${r.segments.map((s) => s.termId ? `<button class="term" type="button" data-w="${s.termId}">${esc(s.text)}</button>` : esc(s.text)).join('')}</div>${r.terms.length ? `<div class="note" style="font-size:12px">${t('tapWord')}</div>` : ''}<div id="meaning" role="status"></div></div>` : '';
    const words = text ? `<div class="glass fact"><div class="lab">${t('wordsFound')}</div>${r.terms.length ? r.terms.map((g) => `<div class="prow"><i></i><span><b style="color:var(--ink)">${esc((lang === 'hi' && g.term_hi) || g.term)}</b> — ${esc((lang === 'hi' && g.meaning_hi) || g.meaning_en)}</span></div>`).join('') : `<div class="body">${t('noWords')}</div>`}</div>` : '';
    let ai = '';
    if (r.explanation) ai = `<div class="glass fact explain"><div class="lab">${t('aiT')}</div><div class="body" style="color:var(--ink);font-size:15px">${esc(r.explanation)}</div><span class="src">${t('aiNote')}</span></div>`;
    else if (r.aiNote === 'filtered') ai = `<p class="note">${t('aiFiltered')}</p>`;
    else if (r.aiNote) ai = `<p class="note">${t('aiFail')}</p>`;
    out.innerHTML = marked + words + ai;
    out.querySelectorAll('.term').forEach((b) => (b.onclick = () => {
      const g = byId.get(Number(b.dataset.w));
      document.getElementById('meaning').innerHTML = `<div class="glass fact" style="border-color:rgba(139,124,255,.4)"><div style="color:#C9C1FF;font-weight:500">${esc((lang === 'hi' && g.term_hi) || g.term)}</div><div class="body" style="color:var(--ink)">${esc((lang === 'hi' && g.meaning_hi) || g.meaning_en)}</div></div>`;
    }));
    const c = r.creator;
    const who = c
      ? `<div class="glass fact" style="gap:14px"><div class="who"><div class="av" style="width:44px;height:44px;font-size:18px" aria-hidden="true">${initial(c.name)}</div><div><div style="font-weight:500">${esc(c.name)}</div><div class="note" style="font-size:12px">${esc((factOf(c, 'registration') || {}).short_en || '')}${factOf(c, 'earnings') ? ' · ' + esc(factOf(c, 'earnings').short_en || '') : ''}</div></div></div>${c.is_sample ? `<span class="sample">${t('sample')}</span>` : ''}<a class="btn" href="#creator-${esc(c.slug)}">${t('seeSheet')}</a></div>`
      : `<div class="glass fact"><div class="lab">${t('noCreator')}</div><div class="body">${t('noCreatorM')}</div>${r.handlesTried.length ? `<a class="btn ghost small" href="#search=${encodeURIComponent('@' + r.handlesTried[0])}">@${esc(r.handlesTried[0])}</a>` : ''}</div>`;
    aside.innerHTML = who + ask();
  }

  function viewHow(el) {
    el.innerHTML = `<h1 class="grad2 page-title">${t('navHow')}</h1><p class="lead" style="margin-top:14px">Four facts tell you more than followers do.</p><div class="cards">
${[['SEBI registration', 'Only registered Investment Advisers and Research Analysts may give stock advice. You can complain about them to SEBI.', 0], ['Paid posts', 'A #ad or paid-partnership tag means a brand paid for that post. The view may still be honest, but money is involved.', 1], ['How they earn', 'Paid groups, courses and referral links pay the creator whether or not their calls work.', 1], ['Past calls', 'Only verified records count. Profit screenshots are easy to fake and usually skip the losses.', 0]].map(([a, b, m]) => `<div class="glass fact${m ? ' money' : ''}"><div class="lab">${a}</div><div class="body" style="font-size:15px;color:var(--ink)">${b}</div></div>`).join('')}</div>
<h2 style="margin-top:56px">Easy to fake, so don't rely on them</h2><dl class="glass"><dt>Follower count</dt><dd>Popularity does not track skill.</dd><dt>Confident tone</dt><dd>Everyone sounds sure, even when wrong.</dd><dt>Profit screenshots</dt><dd>Easy to edit, and losses are rarely shared.</dd><dt>"Everyone is buying"</dt><dd>Many posts may repeat one source. Group members can be planted.</dd></dl>
<p class="note" style="margin-top:24px">You can check any registration yourself on <a href="https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognised=yes" target="_blank" rel="noopener noreferrer">SEBI's list of recognised intermediaries</a>, and complain about a registered person on <a href="https://scores.sebi.gov.in/" target="_blank" rel="noopener noreferrer">SEBI SCORES</a>.</p>`;
  }

  async function viewWords(el) {
    el.innerHTML = `<h1 class="grad2 page-title">${t('navWords')}</h1><p class="lead" style="margin-top:14px">Plain meanings for words you will see in finance posts.</p>${skeleton(1)}`;
    try {
      const terms = await glossary();
      el.querySelector('.skeleton').outerHTML = `<dl class="glass">${terms.map((g) => `<dt>${esc((lang === 'hi' && g.term_hi) || g.term)}</dt><dd>${esc((lang === 'hi' && g.meaning_hi) || g.meaning_en)}</dd>`).join('')}</dl>`;
    } catch (e) { el.querySelector('.skeleton').outerHTML = `<p class="status err">${esc(e.message)}</p>`; }
  }

  function viewAbout(el) {
    el.innerHTML = `<h1 class="grad2 page-title">${t('navAbout')}</h1><p class="lead" style="margin-top:14px">Creator Check helps beginners see who is behind a stock tip. It shows facts, not ratings, and never tells you what to buy.</p>
<dl class="glass"><dt>Where facts come from</dt><dd>SEBI's public lists of registered advisers and analysts (synced daily), creators' own public posts and bio links, and PaRRVA for registered people once it opens.</dd><dt>How fresh they are</dt><dd>Every fact shows the date it was last checked and links to its source.</dd><dt>What we never do</dt><dd>Rate creators, recommend stocks, show live prices, or read your chats.</dd><dt>Corrections</dt><dd>Creators and users can <a href="#report">report an error</a>. A moderator checks the official source before anything changes. See the <a href="#corrections-policy">corrections and takedown policy</a>.</dd><dt>Sample creators</dt><dd>Creators marked "Sample" are fictional and only show how a fact sheet looks.</dd></dl>`;
  }

  async function viewReport(el, slug) {
    el.innerHTML = `<a class="back" href="${slug ? '#creator-' + esc(slug) : '#home'}">${t('back')}</a><h1 class="grad2 page-title">${t('repT')}</h1><p class="lead" style="margin:14px 0 24px">${t('repLead')}</p>
<div class="sheet"><form class="glass formcard" id="rf" enctype="multipart/form-data">
<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="note" style="margin-bottom:6px">${t('repKind')}</legend>
<label class="check"><input type="radio" name="kind" value="error" checked> ${t('repErr')}</label><label class="check"><input type="radio" name="kind" value="takedown"> ${t('repTd')}</label></fieldset>
<label class="field"><span>${t('repCreator')}</span><input name="creatorName" id="rfName" maxlength="200" placeholder="@handle"></label>
<input type="hidden" name="creator" value="${esc(slug || '')}">
<label class="field"><span>${t('repFact')}</span><select name="factKind"><option value="registration">${t('k1').slice(4)}</option><option value="paid_posts">${t('k2').slice(4)}</option><option value="earnings">${t('k3').slice(4)}</option><option value="past_calls">${t('k4').slice(4)}</option><option value="other">${t('repOther')}</option></select></label>
<label class="field"><span>${t('repMsg')}</span><textarea name="message" required minlength="10" maxlength="3000"></textarea></label>
<label class="field"><span>${t('repContact')}</span><input name="contact" maxlength="200" autocomplete="email"></label>
${(await config()).uploadsEnabled ? `<label class="field"><span>${t('repShot')}</span><input name="screenshot" type="file" accept="image/png,image/jpeg,image/webp"></label>` : ''}
<label class="check"><input type="checkbox" name="isCreator" value="true"> ${t('repIsCreator')}</label>
<div id="rfTs"></div><button class="btn" type="submit">${t('send')}</button><div id="rfStatus" class="status" role="status"></div>
<p class="note" style="margin:0">See our <a href="#privacy">privacy notice</a> for how we handle what you send.</p></form><aside class="aside">${ask()}</aside></div>`;
    if (slug) api('/creators/' + encodeURIComponent(slug)).then((c) => { document.getElementById('rfName').value = c.name; }).catch(() => {});
    const form = document.getElementById('rf');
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
    el.innerHTML = `<a class="back" href="#home">${t('back')}</a><div class="prose"><h1 class="grad2 page-title">${title}</h1>${lang === 'hi' ? `<p class="note">${t('langNote')}</p>` : ''}${body}<p class="note" style="margin-top:32px">Last updated ${updated}.</p></div>`;
  }

  // ---------- Router ----------
  const TITLES = { home: '', 'check-post': 'navPost', 'how-to-read': 'navHow', words: 'navWords', about: 'navAbout' };
  async function render() {
    const raw = decodeURIComponent(location.hash.slice(1)) || 'home';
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
    const views = { home: viewHome, 'check-post': viewCheckPost, 'how-to-read': viewHow, words: viewWords, about: viewAbout };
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
