/* Creator Check admin panel. Talks to /api/admin with a session cookie. */
(() => {
  'use strict';
  const app = document.getElementById('app');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const today = () => new Date().toISOString().slice(0, 10);
  const KINDS = { registration: 'SEBI registration', paid_posts: 'Paid posts', earnings: 'How they earn', past_calls: 'Past calls' };
  const SOURCE_KINDS = { sebi_list: 'SEBI list', creator_post: 'Creator post', bio_link: 'Bio link', parrva: 'PaRRVA', news: 'News', other: 'Other' };
  const PLATFORMS = ['instagram', 'youtube', 'x', 'telegram', 'facebook', 'linkedin', 'website', 'other'];
  let me = null;

  async function api(path, opts = {}) {
    const headers = { 'X-CC-Admin': '1' };
    if (opts.body) headers['Content-Type'] = 'application/json';
    const res = await fetch('/api/admin' + path, { credentials: 'same-origin', ...opts, headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== '/login') { me = null; showLogin(); throw new Error('Please sign in.'); }
    if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
    return data;
  }
  const pill = (s) => `<span class="pill ${esc(s)}">${esc(String(s).replace('_', ' '))}</span>`;
  const when = (s) => (s ? esc(String(s).replace('T', ' ').slice(0, 16)) : '');
  const flash = (el, msg, ok) => { el.textContent = msg; el.className = 'status ' + (ok ? 'ok' : 'err'); };

  // ---------- Login ----------
  function showLogin() {
    document.getElementById('anav').hidden = true;
    document.getElementById('who').textContent = '';
    app.innerHTML = `<form class="glass formcard login" id="lf"><h2>Sign in</h2>
<label class="field"><span>Email</span><input name="email" type="email" autocomplete="username" required></label>
<label class="field"><span>Password</span><input name="password" type="password" autocomplete="current-password" required></label>
<button class="btn" type="submit">Sign in</button><div id="ls" class="status" role="status"></div></form>`;
    document.getElementById('lf').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try { await api('/login', { method: 'POST', body: { email: fd.get('email'), password: fd.get('password') } }); await boot(); }
      catch (err) { flash(document.getElementById('ls'), err.message); }
    };
  }

  async function boot() {
    try { me = await api('/me'); } catch (e) { return; }
    document.getElementById('anav').hidden = false;
    document.getElementById('who').innerHTML = `${esc(me.name)} · ${esc(me.role)} · <a href="#account">Account</a> · <a href="#" id="logout">Sign out</a>`;
    document.getElementById('logout').onclick = async (e) => { e.preventDefault(); await api('/logout', { method: 'POST' }); me = null; showLogin(); };
    if (!location.hash) location.hash = 'dashboard'; else render();
  }

  // ---------- Views ----------
  async function dashboard(el) {
    const s = await api('/stats');
    const count = (arr, key, val) => (arr.find((r) => r[key] === val) || {}).n || 0;
    el.innerHTML = `<h1 class="grad2 page-title">Dashboard</h1>
<div class="grid4"><a class="glass stat" href="#suggestions" style="text-decoration:none;color:inherit"><span class="note">New suggestions</span><b>${s.newSuggestions}</b></a>
<a class="glass stat" href="#corrections" style="text-decoration:none;color:inherit"><span class="note">Open corrections</span><b>${s.openCorrections}</b></a>
<a class="glass stat" href="#creators" style="text-decoration:none;color:inherit"><span class="note">Published creators</span><b>${count(s.creators, 'status', 'published')}</b><span class="note">${count(s.creators, 'status', 'draft')} drafts</span></a>
<a class="glass stat" href="#registry" style="text-decoration:none;color:inherit"><span class="note">SEBI records (IA / RA)</span><b>${count(s.registry, 'type', 'IA')} / ${count(s.registry, 'type', 'RA')}</b><span class="note">${s.lastImport ? 'Last import ' + when(s.lastImport.finished_at) + ' ' + pill(s.lastImport.status) : 'Not imported yet'}</span></a></div>
<div class="glass card"><h3>Rules for every edit</h3><ul class="note" style="margin:0;padding-left:18px"><li>Every fact needs a source and the date you checked it.</li><li>Write facts, not opinions. Never rate a creator or say buy, sell or hold.</li><li>Check the official source before accepting a suggestion or correction.</li><li>Everything you change is recorded in the audit log.</li></ul></div>`;
  }

  async function suggestions(el, status = 'new') {
    const { items } = await api('/suggestions?status=' + status);
    el.innerHTML = `<h1 class="grad2 page-title">Suggestions</h1>${tabs('suggestions', ['new', 'accepted', 'rejected', 'all'], status)}
<div class="glass tbl"><table class="atable"><thead><tr><th>Asked for</th><th>Link and note</th><th>Received</th><th>Status</th><th></th></tr></thead><tbody>
${items.map((s) => `<tr><td>${esc(s.query)}</td><td>${s.link ? `<a href="${esc(s.link)}" target="_blank" rel="noopener noreferrer">${esc(s.link)}</a><br>` : ''}<span class="note">${esc(s.note)}</span>${s.reviewer_note ? `<br><span class="note">Moderator: ${esc(s.reviewer_note)}</span>` : ''}</td><td>${when(s.created_at)}</td><td>${pill(s.status)}</td>
<td><div class="row">${s.status === 'new' ? `<a class="btn small" href="#creator/new?name=${encodeURIComponent(s.query)}&suggestion=${s.id}">Create draft</a><button class="btn ghost small" data-act="accepted" data-id="${s.id}">Accept</button><button class="btn ghost small" data-act="rejected" data-id="${s.id}">Reject</button>` : `<span class="note">${esc(s.reviewer || '')}</span>`}</div></td></tr>`).join('') || '<tr><td colspan="5" class="note">Nothing here.</td></tr>'}
</tbody></table></div>`;
    el.querySelectorAll('[data-act]').forEach((b) => (b.onclick = async () => {
      const note = prompt(b.dataset.act === 'rejected' ? 'Why are you rejecting it? (kept in the record)' : 'Note (optional)') ?? null;
      if (note === null) return;
      try { await api('/suggestions/' + b.dataset.id, { method: 'POST', body: { status: b.dataset.act, reviewer_note: note } }); render(); } catch (e) { alert(e.message); }
    }));
  }

  async function corrections(el, status = 'open') {
    const { items } = await api('/corrections?status=' + status);
    el.innerHTML = `<h1 class="grad2 page-title">Corrections and takedowns</h1>${tabs('corrections', ['open', 'resolved', 'rejected', 'all'], status)}
<div class="stack">${items.map((k) => `<div class="glass card"><div class="row"><b>${k.kind === 'takedown' ? 'Takedown request' : 'Error report'}</b>${pill(k.status)}<span class="note">#${k.id} · ${when(k.created_at)}${k.is_creator ? ' · says they are the creator' : ''}</span></div>
<div class="note">Creator: ${k.creator_slug ? `<a href="#creator/${esc(k.creator_slug)}">${esc(k.creator_display)}</a>` : esc(k.creator_name || 'not given')} · Fact: ${esc(KINDS[k.fact_kind] || k.fact_kind)}</div>
<div style="white-space:pre-wrap">${esc(k.message)}</div>
${k.contact ? `<div class="note">Contact: ${esc(k.contact)}</div>` : ''}
${k.upload_key ? `<a href="/api/admin/uploads/${esc(k.upload_key)}" target="_blank" rel="noopener">Open screenshot</a>` : ''}
${k.resolution ? `<div class="note">Resolution: ${esc(k.resolution)} (${esc(k.reviewer || '')})</div>` : ''}
${['new', 'in_review'].includes(k.status) ? `<label class="field"><span>What did you do? (required to close)</span><textarea data-res="${k.id}"></textarea></label><div class="row"><button class="btn ghost small" data-k="${k.id}" data-s="in_review">Mark in review</button><button class="btn small" data-k="${k.id}" data-s="resolved">Resolve</button><button class="btn ghost small" data-k="${k.id}" data-s="rejected">Reject</button></div>` : ''}
</div>`).join('') || '<p class="note">Nothing here.</p>'}</div>`;
    el.querySelectorAll('[data-k]').forEach((b) => (b.onclick = async () => {
      const res = el.querySelector(`[data-res="${b.dataset.k}"]`).value;
      try { await api('/corrections/' + b.dataset.k, { method: 'POST', body: { status: b.dataset.s, resolution: res } }); render(); } catch (e) { alert(e.message); }
    }));
  }

  async function creators(el) {
    const { items } = await api('/creators');
    el.innerHTML = `<div class="row" style="justify-content:space-between"><h1 class="grad2 page-title">Creators</h1><a class="btn" href="#creator/new">Add creator</a></div>
<div class="glass tbl"><table class="atable"><thead><tr><th>Name</th><th>Status</th><th>Facts</th><th>SEBI no.</th><th>Updated</th></tr></thead><tbody>
${items.map((c) => `<tr><td><a href="#creator/${esc(c.slug)}">${esc(c.name)}</a>${c.is_sample ? ' <span class="sample">sample</span>' : ''}</td><td>${pill(c.status)}</td><td>${c.facts}/4</td><td>${esc(c.sebi_reg_no || '—')}</td><td>${when(c.updated_at)}</td></tr>`).join('')}
</tbody></table></div>`;
  }

  let sourcesCache = null;
  const loadSources = async (force) => (sourcesCache = !force && sourcesCache ? sourcesCache : (await api('/sources')).items);

  async function creatorEdit(el, slug, params) {
    const isNew = slug === 'new';
    const data = isNew ? { creator: { name: params.get('name') || '', status: 'draft' }, handles: [], facts: [] } : await api('/creators/' + encodeURIComponent(slug));
    const c = data.creator;
    const sources = await loadSources(true);
    const srcOpts = (sel) => `<option value="">Pick a source…</option>${sources.map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.title)} (${esc(SOURCE_KINDS[s.kind])}, ${esc(s.retrieved_on)})</option>`).join('')}`;
    const handleRow = (h = {}) => `<div class="row"><select name="hp">${PLATFORMS.map((p) => `<option ${p === h.platform ? 'selected' : ''}>${p}</option>`).join('')}</select><input name="hh" class="field" placeholder="handle without @" value="${esc(h.handle || '')}" style="flex:1;background:rgba(255,255,255,.04);border:1px solid var(--edge);border-radius:14px;padding:10px 12px"><button type="button" class="btn ghost small" data-rm>Remove</button></div>`;
    el.innerHTML = `<a class="back" href="#creators">← All creators</a><h1 class="grad2 page-title">${isNew ? 'Add creator' : esc(c.name)}</h1>
<form class="glass formcard" id="cf"><div class="grid2">
<label class="field"><span>Name</span><input name="name" value="${esc(c.name)}" required maxlength="200"></label>
<label class="field"><span>Name in Hindi (optional)</span><input name="name_hi" value="${esc(c.name_hi)}" maxlength="200"></label>
<label class="field"><span>URL slug</span><input name="slug" value="${esc(c.slug || '')}" placeholder="made from the name" maxlength="60"></label>
<label class="field"><span>Followers (display text)</span><input name="followers" value="${esc(c.followers)}" placeholder="1.2M" maxlength="20"></label>
<label class="field"><span>SEBI registration no. (only if verified)</span><input name="sebi_reg_no" value="${esc(c.sebi_reg_no)}" placeholder="INH000012345" maxlength="20"></label>
<label class="field"><span>Status</span><select name="status">${['draft', 'published', 'hidden'].map((s) => `<option ${s === c.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label></div>
<div class="field handles"><span>Handles</span><div id="hl" class="stack">${(data.handles.length ? data.handles : [{}]).map(handleRow).join('')}</div><button type="button" class="btn ghost small" id="addh" style="align-self:flex-start">Add handle</button></div>
<label class="check"><input type="checkbox" name="is_sample" ${c.is_sample ? 'checked' : ''}> Fictional sample creator</label>
<div class="row"><button class="btn" type="submit">${isNew ? 'Create draft' : 'Save creator'}</button>${!isNew ? `<a class="btn ghost" href="/#creator-${esc(c.slug)}" target="_blank" rel="noopener">View public page</a>` : ''}${!isNew && me.role === 'admin' ? '<button type="button" class="btn ghost danger" id="del">Delete</button>' : ''}</div>
<div id="cs" class="status" role="status"></div></form>
${isNew ? '<p class="note">Create the draft first, then add sourced facts and publish.</p>' : `<h2 style="margin-top:12px">Facts</h2><p class="note">Each fact needs a source and the date you checked it. Write what is true and what it means for a beginner. No opinions, no ratings, no buy or sell.</p>
<div class="stack">${Object.entries(KINDS).map(([k, label]) => { const f = data.facts.find((x) => x.kind === k) || {}; return `<form class="glass fact-edit" data-kind="${k}"><h3>${label} ${f.id ? pill(f.status) : '<span class="pill">missing</span>'}</h3>
<label class="field"><span>Fact (English)</span><input name="headline_en" value="${esc(f.headline_en)}" maxlength="200" required></label>
<label class="field"><span>Short label for cards</span><input name="short_en" value="${esc(f.short_en)}" maxlength="60"></label>
<label class="field full"><span>What it means (English)</span><textarea name="detail_en" maxlength="600" required>${esc(f.detail_en)}</textarea></label>
<label class="field"><span>Fact (Hindi)</span><input name="headline_hi" value="${esc(f.headline_hi)}" maxlength="200"></label>
<label class="field"><span>What it means (Hindi)</span><input name="detail_hi" value="${esc(f.detail_hi)}" maxlength="600"></label>
<label class="field"><span>Source</span><select name="source_id" required>${srcOpts(f.source_id)}</select></label>
<label class="field"><span>Checked on</span><input name="checked_on" type="date" value="${esc(f.checked_on || today())}" max="${today()}" required></label>
<label class="field"><span>Visibility</span><select name="status"><option ${f.status !== 'hidden' ? 'selected' : ''}>published</option><option ${f.status === 'hidden' ? 'selected' : ''}>hidden</option></select></label>
<div class="row full"><button class="btn small" type="submit">Save fact</button><a href="#sources" class="note">Need a new source? Add it under Sources.</a><span class="status" role="status"></span></div></form>`; }).join('')}</div>`}`;

    const hl = el.querySelector('#hl');
    el.querySelector('#addh').onclick = () => hl.insertAdjacentHTML('beforeend', handleRow());
    hl.addEventListener('click', (e) => { if (e.target.matches('[data-rm]')) e.target.parentElement.remove(); });
    el.querySelector('#cf').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const body = Object.fromEntries(['name', 'name_hi', 'slug', 'followers', 'sebi_reg_no', 'status'].map((k) => [k, fd.get(k)]));
      body.is_sample = fd.get('is_sample') === 'on';
      body.handles = [...hl.children].map((r) => ({ platform: r.querySelector('[name=hp]').value, handle: r.querySelector('[name=hh]').value })).filter((h) => h.handle.trim());
      try {
        if (isNew) {
          const sug = params.get('suggestion');
          const r = await api('/creators' + (sug ? '?suggestion=' + encodeURIComponent(sug) : ''), { method: 'POST', body });
          location.hash = 'creator/' + r.slug;
        } else {
          const r = await api('/creators/' + c.id, { method: 'PUT', body });
          flash(el.querySelector('#cs'), 'Saved.', true);
          if (r.slug !== c.slug) location.hash = 'creator/' + r.slug;
        }
      } catch (err) { flash(el.querySelector('#cs'), err.message); }
    };
    const del = el.querySelector('#del');
    if (del) del.onclick = async () => {
      if (!confirm(`Delete ${c.name} and all their facts? This cannot be undone. To take them off the site without deleting, set Status to hidden instead.`)) return;
      try { await api('/creators/' + c.id, { method: 'DELETE' }); location.hash = 'creators'; } catch (err) { alert(err.message); }
    };
    el.querySelectorAll('form[data-kind]').forEach((f) => (f.onsubmit = async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(f));
      const st = f.querySelector('.status');
      try { await api(`/creators/${c.id}/facts/${f.dataset.kind}`, { method: 'PUT', body }); flash(st, 'Saved.', true); } catch (err) { flash(st, err.message); }
    }));
  }

  async function sources(el) {
    const items = await loadSources(true);
    el.innerHTML = `<h1 class="grad2 page-title">Sources</h1>
<form class="glass formcard" id="sf"><h3>Add a source</h3><div class="grid2">
<label class="field"><span>Title</span><input name="title" required maxlength="300" placeholder="SEBI RA list entry for …"></label>
<label class="field"><span>Link</span><input name="url" type="url" maxlength="1000" placeholder="https://"></label>
<label class="field"><span>Publisher</span><input name="publisher" maxlength="200" placeholder="SEBI, the creator, a newspaper…"></label>
<label class="field"><span>Kind</span><select name="kind">${Object.entries(SOURCE_KINDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
<label class="field"><span>Date you looked at it</span><input name="retrieved_on" type="date" value="${today()}" max="${today()}" required></label>
<label class="field"><span>Notes (optional)</span><input name="notes" maxlength="1000" placeholder="e.g. archived copy link"></label></div>
<button class="btn" type="submit" style="align-self:flex-start">Add source</button><div id="ss" class="status" role="status"></div></form>
<div class="glass tbl"><table class="atable"><thead><tr><th>Title</th><th>Kind</th><th>Retrieved</th></tr></thead><tbody>
${items.map((s) => `<tr><td>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>` : esc(s.title)}<br><span class="note">${esc(s.publisher || '')} ${esc(s.notes || '')}</span></td><td>${esc(SOURCE_KINDS[s.kind])}</td><td>${esc(s.retrieved_on)}</td></tr>`).join('')}</tbody></table></div>`;
    el.querySelector('#sf').onsubmit = async (e) => {
      e.preventDefault();
      try { await api('/sources', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) }); render(); } catch (err) { flash(el.querySelector('#ss'), err.message); }
    };
  }

  async function glossaryView(el) {
    const { items } = await api('/glossary');
    const form = (g = {}) => `<form class="glass fact-edit" data-id="${g.id || 'new'}"><h3>${g.id ? esc(g.term) : 'Add a term'}</h3>
<label class="field"><span>Term</span><input name="term" value="${esc(g.term)}" required maxlength="80"></label>
<label class="field"><span>Term in Hindi</span><input name="term_hi" value="${esc(g.term_hi)}" maxlength="80"></label>
<label class="field full"><span>Meaning (English)</span><textarea name="meaning_en" required maxlength="500">${esc(g.meaning_en)}</textarea></label>
<label class="field full"><span>Meaning (Hindi)</span><textarea name="meaning_hi" maxlength="500">${esc(g.meaning_hi)}</textarea></label>
<label class="field"><span>Other spellings to match in posts (comma-separated)</span><input name="aliases" value="${esc(g.aliases)}" maxlength="300"></label>
<label class="field"><span>Order</span><input name="sort" type="number" value="${esc(g.sort ?? 100)}"></label>
<div class="row full"><button class="btn small" type="submit">Save</button>${g.id ? '<button class="btn ghost small danger" type="button" data-del>Delete</button>' : ''}<span class="status" role="status"></span></div></form>`;
    el.innerHTML = `<h1 class="grad2 page-title">Glossary</h1><p class="note">These meanings power Words explained and Check a post. Explain the word; never say whether to act on it.</p><div class="stack">${form()}${items.map(form).join('')}</div>`;
    el.querySelectorAll('form[data-id]').forEach((f) => {
      f.onsubmit = async (e) => {
        e.preventDefault();
        try { await api('/glossary/' + f.dataset.id, { method: 'PUT', body: Object.fromEntries(new FormData(f)) }); if (f.dataset.id === 'new') render(); else flash(f.querySelector('.status'), 'Saved.', true); }
        catch (err) { flash(f.querySelector('.status'), err.message); }
      };
      const d = f.querySelector('[data-del]');
      if (d) d.onclick = async () => { if (confirm('Delete this term?')) { await api('/glossary/' + f.dataset.id, { method: 'DELETE' }); render(); } };
    });
  }

  async function registry(el) {
    const imp = await api('/imports');
    el.innerHTML = `<h1 class="grad2 page-title">SEBI lists</h1>
<p class="note">Imported from SEBI's public registers of Investment Advisers (IA) and Research Analysts (RA). A full refresh runs every night between 05:30 and 09:30 IST, a batch of pages every 10 minutes.</p>
<form class="search glass" id="rq" style="width:100%"><input name="q" placeholder="Name, contact person or registration number" minlength="2" required><button class="btn" type="submit">Search</button></form><div id="rr"></div>
<div class="row" style="justify-content:space-between"><h2>Import runs</h2>${me.role === 'admin' ? '<button class="btn ghost small" id="run">Run a batch now</button>' : ''}</div><div id="runs" class="status" role="status"></div>
${imp.inProgress ? `<p class="note">In progress: ${esc(imp.inProgress.type)} list, next page ${imp.inProgress.page}.</p>` : ''}
<div class="glass tbl"><table class="atable"><thead><tr><th>When</th><th>List</th><th>Pages</th><th>Records</th><th>Status</th></tr></thead><tbody>
${imp.runs.map((r) => `<tr><td>${when(r.finished_at || r.started_at)}</td><td>${esc(r.type)}</td><td>${esc(r.pages || '')}</td><td>${r.records}${r.total ? ' of ' + r.total : ''}</td><td>${pill(r.status)}${r.error ? `<br><span class="note">${esc(r.error)}</span>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="note">No imports yet.</td></tr>'}</tbody></table></div>`;
    el.querySelector('#rq').onsubmit = async (e) => {
      e.preventDefault();
      const { items } = await api('/registry?q=' + encodeURIComponent(new FormData(e.target).get('q')));
      el.querySelector('#rr').innerHTML = `<div class="glass tbl"><table class="atable"><thead><tr><th>Name</th><th>Reg. no.</th><th>Contact person</th><th>Validity</th><th>On current list</th></tr></thead><tbody>${items.map((r) => `<tr><td>${esc(r.name)}<br><span class="note">${esc(r.email || '')} ${esc(r.address || '')}</span></td><td>${esc(r.type)} · ${esc(r.reg_no)}</td><td>${esc(r.contact_person || '')}</td><td>${esc(r.validity || '')}</td><td>${r.active ? 'Yes' : 'No'}</td></tr>`).join('') || '<tr><td colspan="5" class="note">No matches.</td></tr>'}</tbody></table></div>`;
    };
    const run = el.querySelector('#run');
    if (run) run.onclick = async () => {
      run.disabled = true; flash(el.querySelector('#runs'), 'Running…', true);
      try { const r = await api('/imports/run', { method: 'POST' }); flash(el.querySelector('#runs'), `${r.note} ${r.pages} pages, ${r.records} records.`, true); setTimeout(render, 1500); }
      catch (err) { flash(el.querySelector('#runs'), err.message); run.disabled = false; }
    };
  }

  async function auditView(el) {
    const { items } = await api('/audit');
    el.innerHTML = `<h1 class="grad2 page-title">Audit log</h1><div class="glass tbl"><table class="atable"><thead><tr><th>When</th><th>Who</th><th>What</th><th>Before → after</th></tr></thead><tbody>
${items.map((a) => `<tr><td>${when(a.at)}</td><td>${esc(a.admin || '—')}</td><td>${esc(a.action)} ${esc(a.entity)} ${esc(a.entity_id || '')}</td><td>${a.before ? `<pre class="diff">${esc(a.before)}</pre>` : ''}${a.after ? `<pre class="diff">→ ${esc(a.after)}</pre>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
  }

  async function team(el) {
    const { items } = await api('/admins');
    el.innerHTML = `<h1 class="grad2 page-title">Team</h1><div class="glass tbl"><table class="atable"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Last sign-in</th><th></th></tr></thead><tbody>
${items.map((a) => `<tr><td>${esc(a.name)}</td><td>${esc(a.email)}</td><td>${esc(a.role)}</td><td>${when(a.last_login)}</td><td>${me.role === 'admin' && a.id !== me.adminId ? `<button class="btn ghost small" data-a="${a.id}" data-on="${a.active ? 0 : 1}">${a.active ? 'Deactivate' : 'Reactivate'}</button>` : a.active ? '' : 'inactive'}</td></tr>`).join('')}</tbody></table></div>
${me.role === 'admin' ? `<form class="glass formcard" id="tf"><h3>Add a moderator</h3><div class="grid2"><label class="field"><span>Name</span><input name="name" required></label><label class="field"><span>Email</span><input name="email" type="email" required></label><label class="field"><span>Temporary password (12+ characters)</span><input name="password" type="password" minlength="12" required autocomplete="new-password"></label><label class="field"><span>Role</span><select name="role"><option>moderator</option><option>admin</option></select></label></div><button class="btn" type="submit" style="align-self:flex-start">Add</button><div id="ts" class="status" role="status"></div></form>` : ''}`;
    el.querySelectorAll('[data-a]').forEach((b) => (b.onclick = async () => { await api(`/admins/${b.dataset.a}/active`, { method: 'POST', body: { active: b.dataset.on === '1' } }); render(); }));
    const tf = el.querySelector('#tf');
    if (tf) tf.onsubmit = async (e) => { e.preventDefault(); try { await api('/admins', { method: 'POST', body: Object.fromEntries(new FormData(tf)) }); render(); } catch (err) { flash(el.querySelector('#ts'), err.message); } };
  }

  function account(el) {
    el.innerHTML = `<h1 class="grad2 page-title">Account</h1><form class="glass formcard login" id="pf" style="margin:0"><h3>Change password</h3>
<label class="field"><span>Current password</span><input name="currentPassword" type="password" required autocomplete="current-password"></label>
<label class="field"><span>New password (12+ characters)</span><input name="newPassword" type="password" minlength="12" required autocomplete="new-password"></label>
<button class="btn" type="submit">Change password</button><div id="ps" class="status" role="status"></div></form>`;
    el.querySelector('#pf').onsubmit = async (e) => {
      e.preventDefault();
      try { await api('/password', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) }); flash(el.querySelector('#ps'), 'Password changed.', true); e.target.reset(); }
      catch (err) { flash(el.querySelector('#ps'), err.message); }
    };
  }

  const tabs = (base, list, cur) => `<div class="tabs" style="margin:16px 0">${list.map((s) => `<a href="#${base}?status=${s}" ${s === cur ? 'aria-current="page"' : ''}>${s.replace('_', ' ')}</a>`).join('')}</div>`;

  async function render() {
    if (!me) return;
    const [path, qs] = location.hash.slice(1).split('?');
    const params = new URLSearchParams(qs || '');
    document.querySelectorAll('#anav a').forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + path.split('/')[0] || (path.startsWith('creator/') && a.getAttribute('href') === '#creators')));
    app.innerHTML = '<div class="wrap view"><div class="skeleton"></div></div>';
    const el = app.firstChild;
    try {
      if (path.startsWith('creator/')) return await creatorEdit(el, decodeURIComponent(path.slice(8)), params);
      const views = { dashboard, suggestions: (e) => suggestions(e, params.get('status') || 'new'), corrections: (e) => corrections(e, params.get('status') || 'open'), creators, sources, glossary: glossaryView, registry, audit: auditView, team, account };
      await (views[path] || dashboard)(el);
    } catch (e) {
      if (me) el.innerHTML = `<p class="status err">${esc(e.message)}</p>`;
    }
  }

  addEventListener('hashchange', render);
  function showSetup() {
    app.innerHTML = `<form class="glass formcard login" id="suf"><h2>Set up the first admin</h2><p class="note">Use the one-time setup code you were given. It stops working once this account exists.</p>
<label class="field"><span>Setup code</span><input name="code" required autocomplete="off"></label>
<label class="field"><span>Your name</span><input name="name" required maxlength="100"></label>
<label class="field"><span>Email</span><input name="email" type="email" required autocomplete="username"></label>
<label class="field"><span>Password (12+ characters)</span><input name="password" type="password" minlength="12" required autocomplete="new-password"></label>
<button class="btn" type="submit">Create admin account</button><div id="sus" class="status" role="status"></div></form>`;
    document.getElementById('suf').onsubmit = async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(e.target));
      try {
        await api('/setup', { method: 'POST', body });
        await api('/login', { method: 'POST', body: { email: body.email, password: body.password } });
        await boot();
      } catch (err) { flash(document.getElementById('sus'), err.message); }
    };
  }

  fetch('/api/admin/me', { credentials: 'same-origin' }).then(async (r) => {
    if (r.ok) return boot();
    const s = await fetch('/api/admin/setup-status').then((x) => x.json()).catch(() => ({}));
    return s.needsSetup ? showSetup() : showLogin();
  });
})();
