// ============================================================
// Verity — prototype front-end logic (mocked RAG responses)
// ============================================================

const DOCS = [
  { id:'q3', name:'Q3_Earnings_Report.pdf', meta:'42 pages', chunks:412, status:'indexed', kind:'pdf' },
  { id:'soc2', name:'SOC2_Typeii_Audit_2026.pdf', meta:'68 pages', chunks:538, status:'indexed', kind:'pdf' },
  { id:'policy', name:'Data_Retention_Policy_v4.docx', meta:'19 pages', chunks:184, status:'indexed', kind:'doc' },
  { id:'api', name:'API_Security_Architecture.md', meta:'—', chunks:216, status:'processing', kind:'md' },
  { id:'vendor', name:'Vendor_SLA_Notes.txt', meta:'12 sheets', chunks:132, status:'indexed', kind:'txt' },
  { id:'board', name:'Board_Deck_Q3_Scan.pdf', meta:'—', chunks:0, status:'failed', kind:'pdf' },
];

const ICON_COLORS = { pdf:'#e5484d', doc:'#4f46e5', md:'#0f6e82', txt:'#d99a1b' };
const ICON_LABEL  = { pdf:'PDF', doc:'DOC', md:'MD', txt:'TXT' };

const CONVERSATIONS = {
  margin: [
    {
      q: "What drove the gross margin expansion in Q3, and how did cloud infrastructure spend compare to our annual forecast?",
      a: "Gross margin expanded by 240 basis points year-over-year to 74.8%, primarily driven by higher enterprise tier adoption and reduced inference unit costs following the Q2 model quantization rollout{{1}}. Cloud infrastructure spend totaled $4.12M in Q3, tracking 6.4% below the $4.40M quarterly forecast due to reserved compute commitments signed in July{{2}}.",
      sources: [
        { doc:'q3', page:14, match:94, snippet:"Consolidated gross margin reached 74.8% in Q3 2026, an increase of 240 bps YoY. Expansion was led by a 19% shift toward annual Enterprise agreements alongside a 31% reduction in per-query inference compute costs following Q2 model quantization.", mark:"Consolidated gross margin reached 74.8% in Q3 2026, an increase of 240 bps YoY" },
        { doc:'q3', page:21, match:88, snippet:"Cloud infrastructure expenditure totaled $4.12M versus $4.40M budgeted (-6.4%), reflecting the multi-year reserved-instance commitments executed in July 2026.", mark:"totaled $4.12M versus $4.40M budgeted (-6.4%)" },
      ]
    },
    {
      q: "Does our current SOC 2 Type II report note any exceptions around third-party subprocessor access controls?",
      a: "No exceptions were recorded for third-party subprocessor access controls during the 2026 audit period{{3}}. The auditors verified that all 14 active subprocessors enforce SSO with hardware MFA and undergo quarterly privilege reviews under Control CC6.2{{4}}.",
      sources: [
        { doc:'soc2', page:31, match:91, snippet:"Testing of subprocessor access governance yielded zero exceptions across the review period. All access grants were traced to an approved onboarding ticket.", mark:"Testing of subprocessor access governance yielded zero exceptions" },
        { doc:'soc2', page:34, match:86, snippet:"Control CC6.2: All 14 active subprocessors enforce SAML SSO with FIDO2 hardware MFA, and undergo quarterly access privilege reviews signed off by the Security Lead.", mark:"All 14 active subprocessors enforce SAML SSO with FIDO2 hardware MFA" },
      ]
    }
  ],
  soc2: [
    {
      q: "What's our current key rotation cadence for production signing keys per the SOC 2 report?",
      a: "Production signing keys are rotated every 90 days under an automated rotation policy, with emergency rotation triggered within 4 hours of any suspected compromise{{1}}.",
      sources: [
        { doc:'soc2', page:22, match:93, snippet:"Signing keys used in production are rotated on a fixed 90-day cadence via the automated KMS rotation job. Emergency rotation procedures require key replacement within 4 hours of a suspected compromise event.", mark:"rotated on a fixed 90-day cadence" },
      ]
    }
  ],
  sla: [
    {
      q: "What penalties apply if a subprocessor misses the SLA uptime commitment two quarters in a row?",
      a: "A second consecutive quarterly SLA miss triggers a 15% service-credit penalty and mandatory remediation plan review, escalating to contract termination rights if a third consecutive miss occurs{{1}}.",
      sources: [
        { doc:'vendor', page:7, match:89, snippet:"Should Subprocessor fail to meet the 99.9% uptime SLA in two consecutive quarters, a 15% service credit shall apply and a remediation plan must be submitted within 10 business days.", mark:"a 15% service credit shall apply" },
      ]
    }
  ],
  gdpr: [
    {
      q: "How long is EU customer data retained after account closure under our current policy?",
      a: "EU customer data is retained for 30 days post-closure for recovery purposes, then permanently purged within 90 days total, consistent with GDPR storage-limitation requirements{{1}}.",
      sources: [
        { doc:'policy', page:9, match:95, snippet:"Upon account closure, EU customer data enters a 30-day recovery window. All remaining personal data is permanently purged no later than 90 days after closure, in accordance with Article 5(1)(e).", mark:"permanently purged no later than 90 days after closure" },
      ]
    }
  ]
};

const INSPIRATION = [
  { org:'Wells Fargo', initials:'WF', color:'#b4232e', pattern:'Live retrieval',
    blurb:'Deployed a <b>RAG-based tool for branch bankers</b> that retrieves policy and procedure documents in real time during customer calls, cutting query-resolution workflow time by roughly 20%.' },
  { org:'AODocs', initials:'AO', color:'#4f46e5', pattern:'Strict grounding',
    blurb:'Its AI Agent answers only from the <b>latest validated version</b> of an organization\'s controlled documents — SOPs, specs, legal policy — never drifting outside what\'s approved.' },
  { org:'S&amp;P Global · Kensho', initials:'SP', color:'#0f6e82', pattern:'Cited data',
    blurb:'The Data Retrieval Agent lets analysts pull <b>cited figures</b> straight out of proprietary datasets instead of trusting an unsourced summary.' },
  { org:'Deutsche Bank', initials:'DB', color:'#0057a8', pattern:'Research grounding',
    blurb:'DB Lumina accelerates research-report drafting by grounding long-document analysis in the <b>source material itself</b>, turning hours of work into minutes.' },
  { org:'Harvey', initials:'HV', color:'#1b1b2f', pattern:'Legal eDiscovery',
    blurb:'Reasons over hundreds of pages of legal material at once, keeping every generated clause or summary <b>traceable</b> back to the source document.' },
  { org:'Hang Seng Bank', initials:'HS', color:'#d99a1b', pattern:'Internal search',
    blurb:'Powers a knowledge-management platform so contact-center staff can <b>retrieve answers</b> from millions of product and regulation documents instead of escalating.' },
  { org:'Cintas', initials:'CT', color:'#17a673', pattern:'Internal search',
    blurb:'Built an internal knowledge center so customer-service and sales teams can find <b>key information</b> without digging through shared drives.' },
  { org:'wealth.com', initials:'WC', color:'#6366f1', pattern:'Document extraction',
    blurb:'Its Ester agent extracts specific facts out of lengthy <b>trusts and wills</b> — a narrow, high-stakes retrieval task close to Verity\'s own source-verification panel.' },
  { org:'Ipsos', initials:'IP', color:'#e5484d', pattern:'Search grounding',
    blurb:'Pairs retrieval with grounding so market-research answers stay anchored to <b>real, current data</b> rather than model memory alone.' },
];

let state = {
  view: 'chat',
  convo: 'margin',
  turnIndex: 0,
};

// ---------- boot ----------
window.addEventListener('DOMContentLoaded', () => {
  renderDocGrid();
  renderInspirationGrid();
  loadConversation('margin', true);
  wireNav();
  wireComposer();
  wireLibrary();
  wirePanel();
  setTimeout(() => showToast('Vector index synced · 6 documents ready'), 2900);
});

function renderInspirationGrid(){
  const grid = document.getElementById('inspGrid');
  if(!grid) return;
  grid.innerHTML = '';
  INSPIRATION.forEach((item, i)=>{
    const card = document.createElement('div');
    card.className = 'insp-card';
    card.style.animationDelay = (i*60)+'ms';
    card.innerHTML = `
      <div class="insp-head">
        <div class="insp-avatar" style="background:${item.color}">${item.initials}</div>
        <div class="insp-org">${item.org}</div>
        <span class="insp-pattern">${item.pattern}</span>
      </div>
      <div class="insp-blurb">${item.blurb}</div>
      <div class="insp-footer">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
        Retrieval + citation as the product
      </div>`;
    grid.appendChild(card);
  });
}

// ---------- nav ----------
function wireNav(){
  document.querySelectorAll('.nav-item').forEach(btn=>{
    btn.addEventListener('click', ()=> switchView(btn.dataset.view));
  });
  document.querySelectorAll('.history-item').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('.history-item').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      switchView('chat');
      loadConversation(btn.dataset.convo, true);
    });
  });
  document.getElementById('addDocsBtn').addEventListener('click', ()=>{
    switchView('library');
  });
}

function switchView(view){
  state.view = view;
  document.querySelectorAll('.nav-item').forEach(b=> b.classList.toggle('active', b.dataset.view===view));
  document.getElementById('view-chat').classList.toggle('active', view==='chat');
  document.getElementById('view-library').classList.toggle('active', view==='library');
  document.getElementById('view-inspiration').classList.toggle('active', view==='inspiration');
}

// ---------- chat ----------
function loadConversation(key, resetAll){
  state.convo = key;
  const thread = document.getElementById('chatThread');
  thread.innerHTML = '';
  const turns = CONVERSATIONS[key];
  const titleMap = {
    margin:'Q3 margin & cloud cost review',
    soc2:'SOC 2 key rotation cadence',
    sla:'Subprocessor SLA penalties',
    gdpr:'EU data residency retention'
  };
  document.querySelector('.view-header h1').textContent = titleMap[key];

  let delay = 0;
  turns.forEach((turn)=>{
    addUserMessage(turn.q, delay); delay += 250;
    addTypingThenAnswer(turn, delay); delay += 700;
  });
}

function addUserMessage(text, delay){
  const thread = document.getElementById('chatThread');
  const div = document.createElement('div');
  div.className = 'msg user';
  div.style.animationDelay = delay+'ms';
  div.innerHTML = `<div class="bubble">${escapeHtml(text)}</div>`;
  thread.appendChild(div);
  thread.scrollTop = thread.scrollHeight;
}

function addTypingThenAnswer(turn, delay){
  const thread = document.getElementById('chatThread');
  const wrap = document.createElement('div');
  wrap.className = 'msg ai';
  wrap.style.animationDelay = delay+'ms';
  wrap.innerHTML = `<div class="ai-tag"><span class="dot"></span>Verity · ${turn.sources.length} sources</div>
                     <div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
  thread.appendChild(wrap);
  thread.scrollTop = thread.scrollHeight;

  setTimeout(()=>{
    const bubble = wrap.querySelector('.bubble');
    const html = turn.a.replace(/\{\{(\d+)\}\}/g, (m, n)=> `<span class="cite" data-idx="${n-1}" data-convo="${state.convo}">${n}</span>`);
    bubble.innerHTML = html;

    const chipRow = document.createElement('div');
    chipRow.className = 'source-chip-row';
    turn.sources.forEach((s)=>{
      const docName = DOCS.find(d=>d.id===s.doc).name;
      const chip = document.createElement('button');
      chip.className = 'source-chip';
      chip.innerHTML = `<svg viewBox="0 0 24 24"><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg> ${docName} · p. ${s.page}`;
      chip.addEventListener('click', ()=> openSourcePanel(turn.sources));
      chipRow.appendChild(chip);
    });
    wrap.appendChild(chipRow);

    wrap.querySelectorAll('.cite').forEach(c=>{
      c.addEventListener('click', ()=> openSourcePanel(turn.sources, parseInt(c.dataset.idx)));
    });

    thread.scrollTop = thread.scrollHeight;
  }, delay + 900);
}

function wireComposer(){
  const form = document.getElementById('composerForm');
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const input = document.getElementById('composerInput');
    const text = input.value.trim();
    if(!text) return;
    addUserMessage(text, 0);
    input.value = '';
    const strict = document.getElementById('strictToggle').checked;
    const thread = document.getElementById('chatThread');
    const wrap = document.createElement('div');
    wrap.className = 'msg ai';
    wrap.innerHTML = `<div class="ai-tag"><span class="dot"></span>Verity</div>
                       <div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
    thread.appendChild(wrap);
    thread.scrollTop = thread.scrollHeight;
    setTimeout(()=>{
      const bubble = wrap.querySelector('.bubble');
      if(strict){
        bubble.innerHTML = `I couldn't find a passage in the indexed documents that directly supports an answer to that — strict mode is holding back a guess. Try rephrasing, or ask about something covered in the uploaded reports.`;
      } else {
        bubble.innerHTML = `Here's my best answer based on general reasoning, though none of your indexed documents directly cover this — treat it as unverified.`;
      }
      thread.scrollTop = thread.scrollHeight;
    }, 1100);
  });
}

// ---------- source panel ----------
function wirePanel(){
  document.getElementById('closePanel').addEventListener('click', closeSourcePanel);
  document.getElementById('panelBackdrop').addEventListener('click', closeSourcePanel);
  document.getElementById('sourcesBtn').addEventListener('click', ()=>{
    const turns = CONVERSATIONS[state.convo];
    const last = turns[turns.length-1];
    openSourcePanel(last.sources);
  });
}

function openSourcePanel(sources, focusIdx){
  const body = document.getElementById('sourcePanelBody');
  body.innerHTML = '';
  sources.forEach((s, i)=>{
    const doc = DOCS.find(d=>d.id===s.doc);
    const card = document.createElement('div');
    card.className = 'src-card';
    card.style.animationDelay = (i*90)+'ms';
    card.style.setProperty('--m', s.match+'%');
    const highlighted = s.snippet.replace(s.mark, `<mark>${s.mark}</mark>`);
    card.innerHTML = `
      <div class="src-card-head">
        <svg viewBox="0 0 24 24" style="color:${ICON_COLORS[doc.kind]}"><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        ${doc.name}
        <span class="pagetag">p. ${s.page}</span>
      </div>
      <div class="src-sub">Retrieved chunk #${40+i} · Tokens 142–218</div>
      <div class="match-row">
        <span class="match-label">Relevance</span>
        <div class="match-bar"><div class="match-fill"></div></div>
        <span class="match-val">${s.match}%</span>
      </div>
      <div class="src-text">${highlighted}</div>
      <div class="src-actions">
        <button class="act-open"><svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/></svg>Open full document</button>
        <button class="act-copy"><svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>Copy citation</button>
      </div>`;
    card.querySelector('.act-copy').addEventListener('click', ()=> showToast('Citation copied to clipboard'));
    card.querySelector('.act-open').addEventListener('click', ()=> showToast(`Opening ${doc.name} at page ${s.page}…`));
    body.appendChild(card);
  });
  document.getElementById('sourcePanel').classList.add('show');
  document.getElementById('panelBackdrop').classList.add('show');
  if(typeof focusIdx === 'number'){
    setTimeout(()=>{
      const cards = body.querySelectorAll('.src-card');
      if(cards[focusIdx]) cards[focusIdx].scrollIntoView({behavior:'smooth', block:'center'});
    }, 420);
  }
}
function closeSourcePanel(){
  document.getElementById('sourcePanel').classList.remove('show');
  document.getElementById('panelBackdrop').classList.remove('show');
}

// ---------- library ----------
function renderDocGrid(){
  const grid = document.getElementById('docGrid');
  grid.innerHTML = '';
  DOCS.forEach((d, i)=>{
    const card = document.createElement('div');
    card.className = 'doc-card';
    card.style.animationDelay = (i*70)+'ms';
    card.innerHTML = `
      <div class="doc-icon" style="background:${ICON_COLORS[d.kind]}">${ICON_LABEL[d.kind]}</div>
      <div class="doc-name">${d.name}</div>
      <div class="doc-meta">${d.meta}${d.meta!=='—'?' · ':''}uploaded recently</div>
      ${d.status==='processing' ? `<div class="proc-bar"><div class="proc-bar-fill"></div></div>` : ''}
      <div class="doc-foot" style="margin-top:10px;">
        <span class="doc-chunks">${d.chunks} chunks</span>
        <span class="badge ${d.status}">${capitalize(d.status)}</span>
      </div>`;
    card.addEventListener('click', ()=>{
      if(d.status==='indexed') showToast(`${d.name} · ${d.chunks} chunks indexed`);
      else if(d.status==='processing') showToast(`${d.name} is still embedding…`);
      else showToast(`${d.name} failed to parse — try re-uploading`);
    });
    grid.appendChild(card);
  });
}

function wireLibrary(){
  const filter = document.getElementById('docFilter');
  filter.addEventListener('input', ()=>{
    const q = filter.value.toLowerCase();
    document.querySelectorAll('.doc-card').forEach((card, i)=>{
      const match = DOCS[i].name.toLowerCase().includes(q);
      card.style.display = match ? '' : 'none';
    });
  });

  const dz = document.getElementById('dropzone');
  ['dragenter','dragover'].forEach(ev=> dz.addEventListener(ev, (e)=>{ e.preventDefault(); dz.classList.add('drag'); }));
  ['dragleave','drop'].forEach(ev=> dz.addEventListener(ev, (e)=>{ e.preventDefault(); dz.classList.remove('drag'); }));
  dz.addEventListener('drop', ()=> showToast('Upload received — chunking & embedding…'));
  dz.addEventListener('click', ()=> showToast('Upload received — chunking & embedding…'));
}

// ---------- toast ----------
let toastTimer;
function showToast(msg){
  const t = document.getElementById('toast');
  t.innerHTML = `<span class="tdot"></span>${msg}`;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> t.classList.remove('show'), 3200);
}

// ---------- utils ----------
function escapeHtml(s){
  return s.replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function capitalize(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
