  // WhatsApp numbers are kept in the site data above ("contacts"). Change them from the Owner Panel.

  // ====== NO NEED TO CHANGE ANYTHING BELOW ======
  let MENU = JSON.parse(document.getElementById('menu-data').textContent);
  let SITE = JSON.parse(document.getElementById('site-data').textContent);
  if (!Array.isArray(SITE.contacts) || !SITE.contacts.length) SITE.contacts = [{ name: 'Bake & Fresh', number: '916303332534' }];
  const waLink = (num, msg) => `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;

  function cleanNumber(v) {
    let d = String(v).replace(/\D/g, '');
    if (d.length === 10) d = '91' + d;
    else if (d.length === 11 && d[0] === '0') d = '91' + d.slice(1);
    return d;
  }

  // Start an order: one number opens WhatsApp directly, several numbers let the customer choose
  function startOrder(msg) {
    const list = SITE.contacts;
    if (list.length === 1) { window.open(waLink(list[0].number, msg), '_blank'); return; }
    if (document.getElementById('pickBox')) return;
    const o = document.createElement('div');
    o.id = 'pickBox';
    o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:150;display:flex;align-items:center;justify-content:center;padding:20px;';
    o.innerHTML = `<div style="background:#fff;border-radius:16px;padding:24px;max-width:340px;width:100%;text-align:center;">
      <h3 style="margin-bottom:6px;font-size:1.2rem;">Who would you like to message?</h3>
      <p style="font-size:.9rem;color:#555;margin-bottom:14px;">Choose a WhatsApp contact to place your order.</p>
      <div id="pickList"></div>
      <button id="pickCancel" style="background:none;border:none;color:#555;cursor:pointer;font-size:1rem;margin-top:4px;">Cancel</button>
    </div>`;
    document.body.appendChild(o);
    const box = document.getElementById('pickList');
    list.forEach(c => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.style.cssText = 'display:block;width:100%;margin-bottom:10px;background:#25d366;';
      b.textContent = '💬 ' + (c.name || 'WhatsApp');
      b.onclick = () => { window.open(waLink(c.number, msg), '_blank'); o.remove(); };
      box.appendChild(b);
    });
    document.getElementById('pickCancel').onclick = () => o.remove();
    o.addEventListener('click', e => { if (e.target === o) o.remove(); });
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const grid = document.getElementById('menuGrid');
  const filters = document.getElementById('filters');
  let active = 'All';

  function render() {
    const cats = ['All', ...new Set(MENU.map(i => i.category))];
    if (!cats.includes(active)) active = 'All';
    filters.innerHTML = '';
    cats.forEach(c => {
      const b = document.createElement('button');
      b.textContent = c;
      if (c === active) b.className = 'active';
      b.onclick = () => { active = c; render(); };
      filters.appendChild(b);
    });
    grid.innerHTML = '';
    MENU.filter(i => active === 'All' || i.category === active).forEach(i => {
      const d = document.createElement('div');
      d.className = 'card';
      d.innerHTML = `<div class="emoji">${esc(i.emoji)}</div><h4>${esc(i.name)}</h4><div class="desc">${esc(i.desc)}</div><div class="price">₹${esc(i.price)}</div>`;
      const btn = document.createElement('button');
      btn.textContent = 'Order on WhatsApp';
      btn.onclick = () => startOrder(`Hello Bake & Fresh! I would like to order: ${i.name} (₹${i.price})`);
      d.appendChild(btn);
      grid.appendChild(d);
    });
  }
  render();

  function renderSite() {
    document.getElementById('aboutText').textContent = SITE.about;
    document.getElementById('addrText').textContent = SITE.address;
    document.getElementById('hoursText').textContent = SITE.hours;
  }
  renderSite();

  const generalMsg = 'Hello Bake & Fresh! I would like to place an order.';
  ['waMain', 'waFloat'].forEach(id => {
    const el = document.getElementById(id);
    el.href = waLink(SITE.contacts[0].number, generalMsg);
    el.addEventListener('click', e => { e.preventDefault(); startOrder(generalMsg); });
  });

  // ====== OWNER PANEL (open it by tapping the footer text 5 times, or add #owner to the page link) ======
  // ====== OWNER LOCK ======
  // Password is stored only as a SHA-256 hash. Default password: 55555555
  const OWNER_HASH = "01c02776d7290e999c60af8413927df1d389690aab8cac12503066cf62e899f6";
  let unlocked = false;

  function toast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#3a2216;color:#fff;padding:12px 18px;border-radius:12px;z-index:100;max-width:90%;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,.3);';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }

  async function sha256(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function openOwner() {
    if (unlocked) { openOwnerPanel(); return; }
    if (document.getElementById('lockBox')) return;
    const o = document.createElement('div');
    o.id = 'lockBox';
    o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:200;display:flex;align-items:center;justify-content:center;padding:20px;';
    o.innerHTML = `<div style="background:#fff;border-radius:16px;padding:24px;max-width:340px;width:100%;text-align:center;">
      <h3 style="margin-bottom:6px;">🔒 Owner login</h3>
      <p style="font-size:.9rem;color:#555;margin-bottom:14px;">Enter the password to continue.</p>
      <input id="lockInput" type="password" placeholder="Password" autocomplete="off" style="width:100%;padding:11px;border:1px solid #ccc;border-radius:8px;font-size:1rem;margin-bottom:8px;">
      <div id="lockMsg" style="color:#c0392b;font-size:.85rem;min-height:20px;margin-bottom:8px;"></div>
      <button class="btn" id="lockOk">Unlock</button>
      <button id="lockCancel" style="margin-left:8px;background:none;border:none;color:#555;cursor:pointer;font-size:1rem;">Cancel</button>
    </div>`;
    document.body.appendChild(o);
    const input = document.getElementById('lockInput');
    input.focus();
    const tryUnlock = async () => {
      let ok = false;
      try { ok = (await sha256(input.value)) === OWNER_HASH; } catch (e) { ok = false; }
      if (ok) { unlocked = true; o.remove(); openOwnerPanel(); }
      else { document.getElementById('lockMsg').textContent = 'Wrong password. Try again.'; input.value = ''; }
    };
    document.getElementById('lockOk').onclick = tryUnlock;
    input.addEventListener('keydown', e => { if (e.key === 'Enter') tryUnlock(); });
    document.getElementById('lockCancel').onclick = () => o.remove();
  }

  function openOwnerPanel() {
    if (document.getElementById('ownerPanel')) {
      document.getElementById('ownerPanel').scrollIntoView();
      return;
    }
    const p = document.createElement('section');
    p.id = 'ownerPanel';
    p.innerHTML = `
      <h3>Owner Panel</h3>
      <p>Change your shop details, WhatsApp numbers or menu items below. When done, tap "Download updated website" and upload that new file to your hosting. Customers will not see changes until you upload it.</p>
      <div class="form">
        <textarea id="sAbout" rows="4" placeholder="About us"></textarea>
        <input id="sAddr" placeholder="Shop address">
        <input id="sHours" placeholder="Opening hours">
        <button class="btn" id="sSave">Save shop details</button>
      </div>
      <p><b>WhatsApp numbers for orders (up to 3)</b></p>
      <div class="form">
        <input id="c0n" placeholder="Name 1 (e.g. Shop)"><input id="c0p" type="tel" inputmode="tel" placeholder="WhatsApp number 1">
        <input id="c1n" placeholder="Name 2"><input id="c1p" type="tel" inputmode="tel" placeholder="WhatsApp number 2">
        <input id="c2n" placeholder="Name 3"><input id="c2p" type="tel" inputmode="tel" placeholder="WhatsApp number 3">
        <button class="btn" id="cSave">Save numbers</button>
      </div>
      <p><b>Add a new menu item</b></p>
      <div class="form">
        <input id="oCat" list="catList" placeholder="Category (e.g. Cakes)">
        <datalist id="catList"></datalist>
        <input id="oEmoji" placeholder="Emoji (e.g. 🍩)" maxlength="4">
        <input id="oName" placeholder="Item name">
        <input id="oDesc" placeholder="Short description">
        <input id="oPrice" type="number" inputmode="numeric" placeholder="Price (₹)">
        <button class="btn" id="oAdd">Add item</button>
      </div>
      <div id="oList"></div>
      <div class="actions"><button class="btn" id="oDownload">⬇ Download updated website</button></div>`;
    document.getElementById('footer').before(p);
    document.getElementById('sAbout').value = SITE.about;
    document.getElementById('sAddr').value = SITE.address;
    document.getElementById('sHours').value = SITE.hours;
    for (let k = 0; k < 3; k++) {
      const c = SITE.contacts[k];
      document.getElementById('c' + k + 'n').value = c ? c.name : '';
      document.getElementById('c' + k + 'p').value = c ? c.number : '';
    }
    document.getElementById('cSave').onclick = () => {
      const list = [];
      for (let k = 0; k < 3; k++) {
        const raw = document.getElementById('c' + k + 'p').value.trim();
        if (!raw) continue;
        const num = cleanNumber(raw);
        if (num.length < 11 || num.length > 15) { toast('Number ' + (k + 1) + ' looks wrong. Please check it.'); return; }
        list.push({ name: document.getElementById('c' + k + 'n').value.trim() || 'WhatsApp', number: num });
      }
      if (!list.length) { toast('Please enter at least one WhatsApp number.'); return; }
      SITE.contacts = list;
      ['waMain', 'waFloat'].forEach(id => { document.getElementById(id).href = waLink(list[0].number, generalMsg); });
      toast('Saved. Now tap "Download updated website" at the bottom of this panel.');
    };
    document.getElementById('sSave').onclick = () => {
      SITE.about = document.getElementById('sAbout').value.trim();
      SITE.address = document.getElementById('sAddr').value.trim();
      SITE.hours = document.getElementById('sHours').value.trim();
      renderSite();
      toast('Saved. Now tap "Download updated website" at the bottom of this panel.');
    };
    document.getElementById('oAdd').onclick = addItem;
    document.getElementById('oDownload').onclick = downloadSite;
    renderOwnerList();
    p.scrollIntoView();
  }

  function renderOwnerList() {
    const dl = document.getElementById('catList');
    dl.innerHTML = [...new Set(MENU.map(i => i.category))].map(c => `<option value="${esc(c)}">`).join('');
    const list = document.getElementById('oList');
    list.innerHTML = '';
    MENU.forEach((item, idx) => {
      const r = document.createElement('div');
      r.className = 'row';
      r.innerHTML = `<span>${esc(item.emoji)} ${esc(item.name)} - ₹${esc(item.price)} <small>(${esc(item.category)})</small></span>`;
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.onclick = () => { MENU.splice(idx, 1); render(); renderOwnerList(); };
      r.appendChild(del);
      list.appendChild(r);
    });
  }

  function addItem() {
    const name = document.getElementById('oName').value.trim();
    const price = document.getElementById('oPrice').value.trim();
    if (!name || !price) { toast('Please enter at least the item name and price.'); return; }
    MENU.push({
      category: document.getElementById('oCat').value.trim() || 'Other',
      emoji: document.getElementById('oEmoji').value.trim() || '🍽️',
      name: name,
      desc: document.getElementById('oDesc').value.trim(),
      price: Number(price)
    });
    ['oCat','oEmoji','oName','oDesc','oPrice'].forEach(id => document.getElementById(id).value = '');
    render();
    renderOwnerList();
  }

  async function downloadSite() {
    const clone = document.documentElement.cloneNode(true);
    const json = '[\n' + MENU.map(i => JSON.stringify(i)).join(',\n') + '\n]';
    clone.querySelector('#menu-data').textContent = '\n' + json.replace(/</g, '\\u003c') + '\n';
    clone.querySelector('#site-data').textContent = '\n' + JSON.stringify(SITE).replace(/</g, '\\u003c') + '\n';
    const pickBox = clone.querySelector('#pickBox');
    if (pickBox) pickBox.remove();
    const lockBox = clone.querySelector('#lockBox');
    if (lockBox) lockBox.remove();
    const panel = clone.querySelector('#ownerPanel');
    if (panel) panel.remove();
    clone.querySelector('#menuGrid').innerHTML = '';
    clone.querySelector('#filters').innerHTML = '';
    const html = '<!DOCTYPE html>\n' + clone.outerHTML;
    if (typeof claude === 'undefined' || !claude.use) {
      // Normal browser or hosted site: save the file directly
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      a.download = 'index.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }
    try {
      const downloads = await claude.use('downloads');
      if (!downloads) { toast('Download is not available here. Open this page in a browser to save it.'); return; }
      await downloads.save({ filename: 'index.html', data: html });
    } catch (e) {
      if (!e || e.code !== 'declined') toast('Could not save the file.');
    }
  }

  document.getElementById('ownerBtn').addEventListener('click', e => { e.stopPropagation(); openOwner(); });

  let taps = 0, tapTimer;
  document.getElementById('footer').addEventListener('click', () => {
    taps++;
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => taps = 0, 2000);
    if (taps >= 5) { taps = 0; openOwner(); }
  });
  if (location.hash === '#owner') openOwner();
  window.addEventListener('hashchange', () => { if (location.hash === '#owner') openOwner(); });
