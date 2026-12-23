window.onerror = function(msg, url, line) {
  alert('Xato: ' + msg + ' (qator: ' + line + ')');
};
var h = 'https://';
var sb = null;
var tg = null;
var u = { id: 123456789, first_name: 'Ziyovuddin', username: '' };
var DEF_IMG = h + 'https://pexels.com';
var profiles = [], idx = 0, me = null;

document.body.innerHTML =
  '<div id="scr-swipe" class="screen active">' +
    '<div id="swipe-card" class="swipe-wrap"><div style="height:100%;display:flex;align-items:center;justify-content:center;color:#8e8e93">Yuklanmoqda...</div></div>' +
    '<div class="actions">' +
      '<button class="act-btn btn-no" onclick="doSwipe(false,false)">✕</button>' +
      '<button class="act-btn btn-gift" onclick="doSwipe(true,true)">🎁</button>' +
      '<button class="act-btn btn-yes" onclick="doSwipe(true,false)">♥</button>' +
    '</div>' +
  '</div>' +
  '<div id="scr-likes" class="screen">' +
    '<div class="page-head">♡ Layklar</div>' +
    '<div id="likes-grid" class="likes-grid"></div>' +
   '<button class="gold-cta" onclick="openVip()">👑 Barcha layklarni korish (VIP)</button>' +
  '</div>' +
  '<div id="scr-chats" class="screen">' +
    '<div class="page-head">💬 Chatlar</div>' +
    '<div style="padding:0 16px"><p style="font-size:13px;color:#f5c451;font-weight:700;margin-bottom:12px">Ozaro yoqtirishlar</p><div id="matches-box"></div></div>' +
  '</div>' +
  '<div id="scr-prof" class="screen">' +
    '<div class="prof-top">' +
      '<img id="prof-img" class="avatar-big" src="' + DEF_IMG + '">' +
      '<h2 id="prof-title">Foydalanuvchi, 22</h2>' +
      '<p id="prof-city" style="color:#8e8e93;font-size:14px;margin-top:2px">Toshkent</p>' +
      '<div class="stats-box">' +
        '<div class="stat-col"><div id="stat-likes" class="stat-num">0</div><div class="stat-lbl">LAYKLAR</div></div>' +
        '<div class="stat-col"><div id="stat-matches" class="stat-num">0</div><div class="stat-lbl">MOSLIK</div></div>' +
        '<div class="stat-col"><div class="stat-num">VIP</div><div class="stat-lbl">STATUS</div></div>' +
      '</div>' +
      '<div class="menu-card" onclick="switchTab(\'edit\')"><span>✏️ Tahrirlash</span><span style="color:#8e8e93">›</span></div>' +
      '<div class="gold-outline-btn" onclick="openVip()">👑 Premium olish (29 000 som)</div>' +
    '</div>' +
  '</div>' +
  '<div id="scr-edit" class="screen">' +
    '<div class="page-head">Anketani toldirish</div>' +
    '<div class="form-box">' +
      '<label style="font-size:13px;color:#8e8e93">Ismingiz</label><input id="inp-name" class="inp" placeholder="Ismingiz">' +
      '<label style="font-size:13px;color:#8e8e93">Yoshingiz</label><input id="inp-age" type="number" class="inp" placeholder="22">' +
      '<label style="font-size:13px;color:#8e8e93">Shahar</label><select id="inp-city" class="inp"><option value="Toshkent">Toshkent</option><option value="Samarqand">Samarqand</option><option value="Buxoro">Buxoro</option><option value="Fargona">Fargona</option><option value="Andijon">Andijon</option><option value="Namangan">Namangan</option></select>' +
      '<label style="font-size:13px;color:#8e8e93">Qiziqishlar (vergul bilan)</label><input id="inp-tags" class="inp" placeholder="Milliy musiqa, Sport, Sayohat">' +
      '<label style="font-size:13px;color:#8e8e93">Ozingiz haqingizda</label><textarea id="inp-bio" class="inp" rows="2"></textarea>' +
      '<label style="font-size:13px;color:#8e8e93">Rasm yuklash</label><input id="inp-photo" type="file" accept="image/*" class="inp">' +
      '<button id="btn-save" class="gold-cta" style="position:static;width:100%;margin-top:8px" onclick="saveProfile()">Saqlash</button>' +
    '</div>' +
  '</div>' +
  '<nav>' +
    '<div class="nav-item active" onclick="switchTab(\'swipe\',this)"><span class="nav-icon">🃏</span>ANKETALAR</div>' +
    '<div class="nav-item" onclick="switchTab(\'likes\',this)"><span id="nav-badge" class="badge" style="display:none">0</span><span class="nav-icon">🤍</span>LAYKLAR</div>' +
    '<div class="nav-item" onclick="switchTab(\'chats\',this)"><span class="nav-icon">💬</span>CHATLAR</div>' +
    '<div class="nav-item" onclick="switchTab(\'prof\',this)"><span class="nav-icon">👤</span>PROFIL</div>' +
  '</nav>';

function openVip() { window.open(h + 't.me/ziyovuddin879', '_blank'); }

function loadScript(src, cb) {
  var s = document.createElement('script');
  s.src = src;
  s.onload = cb;
  s.onerror = function() { alert('Skript yuklanmadi: ' + src); };
  document.head.appendChild(s);
}

loadScript(h + 'telegram.org/js/telegram-web-app.js', function() {
  if (window.Telegram && window.Telegram.WebApp) {
    tg = window.Telegram.WebApp;
    tg.expand();
    if (tg.initDataUnsafe && tg.initDataUnsafe.user) u = tg.initDataUnsafe.user;
  }
  loadScript(h + 'cdn.jsdelivr.net/npm/@supabase/supabase-js@2', initApp);
});
async function initApp() {
  try {
    sb = window.supabase.createClient(h + 'covthweechgxgtgrbiln.supabase.co', 'sb_publishable_K1_ek9pNMWcSabouKlpncw_NfnKhxRf');
    var res = await sb.from('profiles').select('*').eq('telegram_id', u.id).maybeSingle();
    if (res.error) { alert('Baza xatosi: ' + res.error.message); return; }
    if (res.data) {
      me = res.data;
      fillProfileUI();
      switchTab('swipe');
    } else {
      document.getElementById('inp-name').value = u.first_name || '';
      switchTab('edit');
    }
    loadFeed();
    loadIncomingLikes();
    loadMatches();
  } catch (e) { alert('Xatolik: ' + e.message); }
}

function fillProfileUI() {
  if (!me) return;
  document.getElementById('prof-img').src = me.photo_url || DEF_IMG;
  document.getElementById('prof-title').innerText = me.name + ', ' + me.age;
  document.getElementById('prof-city').innerText = me.city || 'Toshkent';
  document.getElementById('inp-name').value = me.name || '';
  document.getElementById('inp-age').value = me.age || '';
  document.getElementById('inp-city').value = me.city || 'Toshkent';
  document.getElementById('inp-bio').value = me.bio || '';
  document.getElementById('inp-tags').value = me.tags || '';
}

async function loadFeed() {
  var res = await sb.from('profiles').select('*').neq('telegram_id', u.id).order('is_vip', { ascending: false }).limit(30);
  profiles = res.data || [];
  idx = 0;
  renderCard();
}

function renderCard() {
  var box = document.getElementById('swipe-card');
  if (idx >= profiles.length) {
    box.innerHTML = '<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px;color:#8e8e93"><h3>Hozircha anketalar tugadi</h3><p style="margin-top:8px;font-size:13px">Yangi foydalanuvchilar qoshilishini kuting</p></div>';
    return;
  }
  var p = profiles[idx];
  var tagsHtml = '';
  if (p.tags) {
    p.tags.split(',').forEach(function(t) { if (t.trim()) tagsHtml += '<span class="tag">' + t.trim() + '</span>'; });
  }
  box.innerHTML = '<img src="' + (p.photo_url || DEF_IMG) + '"><div class="card-overlay"><div class="user-title">' + p.name + ', ' + p.age + (p.is_vip ? ' 👑' : '') + '</div><div class="user-city">📍 ' + (p.city || 'Toshkent') + '</div>' + (p.bio ? '<p style="font-size:14px;color:#e4e4e7;margin-top:8px">' + p.bio + '</p>' : '') + (tagsHtml ? '<div class="tags-label">Qiziqishlar</div><div class="tags-row">' + tagsHtml + '</div>' : '') + '</div>';
}

async function doSwipe(isLike, isGift) {
  if (idx >= profiles.length) return;
  var target = profiles[idx];
  await sb.from('likes').upsert({ from_user: u.id, to_user: target.telegram_id, is_like: isLike });
  if (isLike) {
    if (isGift) alert('🎁 ' + target.name + ' ga sovga va super-layk yuborildi!');
    var mutual = await sb.from('likes').select('*').eq('from_user', target.telegram_id).eq('to_user', u.id).eq('is_like', true).maybeSingle();
    if (mutual.data) {
      await sb.from('matches').insert({ user1_id: u.id, user2_id: target.telegram_id });
      alert('🎉 Ozaro moslik! Siz va ' + target.name + ' bir-biringizga yoqdingiz!');
      loadMatches();
    }
  }
  idx++;
  renderCard();
}

async function loadIncomingLikes() {
  var res = await sb.from('likes').select('from_user').eq('to_user', u.id).eq('is_like', true);
  var ids = (res.data || []).map(function(x) { return x.from_user; });
  document.getElementById('stat-likes').innerText = ids.length;
  document.getElementById('nav-badge').innerText = ids.length;
  document.getElementById('nav-badge').style.display = ids.length > 0 ? 'inline-block' : 'none';
  var grid = document.getElementById('likes-grid');
  if (ids.length === 0) { grid.innerHTML = '<p style="grid-column:1/3;text-align:center;color:#71717a;padding:40px 0">Hozircha sizga hech kim layk bosmagan</p>'; return; }
  var profs = await sb.from('profiles').select('*').in('telegram_id', ids);
  var isVip = me && me.is_vip;
  grid.innerHTML = '';
  (profs.data || []).forEach(function(p) {
    grid.innerHTML += '<div class="like-card ' + (isVip ? 'unlocked' : '') + '"><img src="' + (p.photo_url || DEF_IMG) + '">' + (isVip ? '' : '<div class="lock-circle">🔒</div>') + '<div class="like-info"><b>' + (isVip ? p.name + ', ' + p.age : p.age + ' yosh') + '</b><div style="font-size:11px;color:#a1a1aa">' + (isVip ? p.city : 'Ism yashirilgan') + '</div></div></div>';
  });
}

async function loadMatches() {
  var res = await sb.from('matches').select('*').or('user1_id.eq.' + u.id + ',user2_id.eq.' + u.id);
  var list = res.data || [];
  document.getElementById('stat-matches').innerText = list.length;
  var box = document.getElementById('matches-box');
  if (list.length === 0) { box.innerHTML = '<p style="text-align:center;color:#71717a;padding:40px 0">Hozircha ozaro mosliklar yoq</p>'; return; }
  var ids = list.map(function(x) { return x.user1_id === u.id ? x.user2_id : x.user1_id; });
  var profs = await sb.from('profiles').select('*').in('telegram_id', ids);
  box.innerHTML = '';
  (profs.data || []).forEach(function(p) {
    var link = p.username ? (h + 't.me/' + p.username) : ('tg://user?id=' + p.telegram_id);
    box.innerHTML += '<div class="menu-card" onclick="window.open(\'' + link + '\', \'_blank\')"><div style="display:flex;align-items:center;gap:12px"><img src="' + (p.photo_url || DEF_IMG) + '" style="width:52px;height:52px;border-radius:50%;object-fit:cover"><div><b>' + p.name + ', ' + p.age + '</b><div style="font-size:12px;color:#8e8e93">📍 ' + p.city + '</div></div></div><span style="color:#f5c451;font-weight:700">Yozish ›</span></div>';
  });
}

async function saveProfile() {
  var btn = document.getElementById('btn-save');
  var name = document.getElementById('inp-name').value.trim();
  var age = parseInt(document.getElementById('inp-age').value);
  if (!name || !age) return alert('Ism va yoshni kiriting!');
  btn.innerText = 'Saqlanmoqda...';
  btn.disabled = true;
  var photo_url = (me && me.photo_url) ? me.photo_url : DEF_IMG;
  var file = document.getElementById('inp-photo').files[0];
  if (file) {
    var fn = u.id + '_' + Date.now() + '.jpg';
    var up = await sb.storage.from('avatars').upload(fn, file, { upsert: true });
    if (!up.error) photo_url = sb.storage.from('avatars').getPublicUrl(fn).data.publicUrl;
  }
  var payload = { telegram_id: u.id, username: u.username || '', name: name, age: age, city: document.getElementById('inp-city').value, bio: document.getElementById('inp-bio').value.trim(), tags: document.getElementById('inp-tags').value.trim(), photo_url: photo_url };
  var res = await sb.from('profiles').upsert(payload);
  btn.innerText = 'Saqlash';
  btn.disabled = false;
  if (res.error) { alert('Saqlashda xato: ' + res.error.message); }
  else { me = Object.assign({}, me, payload); fillProfileUI(); alert('Anketangiz saqlandi!'); switchTab('swipe'); loadFeed(); }
}

function switchTab(tab, el) {
  document.querySelectorAll('.screen').forEach(function(s) { s.classList.remove('active'); });
  document.getElementById('scr-' + tab).classList.add('active');
  if (el) { document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); }); el.classList.add('active'); }
