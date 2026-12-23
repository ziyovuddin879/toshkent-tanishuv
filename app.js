var h = 'https://';
var sb = null;
var tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
if (tg) tg.expand();

var u = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) ? tg.initDataUnsafe.user : { id: 123456789, first_name: 'Ziyovuddin', username: '' };
var DEF_IMG = h + 'https://pexels.com';

var profiles = [], idx = 0, me = null, myLikes = [];

function loadScript(src, cb) {
  var s = document.createElement('script');
  s.src = src;
  s.onload = cb;
  s.onerror = function() { alert('Skript yuklanmadi: ' + src); };
  document.head.appendChild(s);
}

loadScript(h + 'cdn.jsdelivr.net/npm/@supabase/supabase-js@2', initApp);

async function initApp() {
  try {
    sb = window.supabase.createClient(
      h + 'covthweechgxgtgrbiln.supabase.co',
      'sb_publishable_K1_ek9pNMWcSabouKlpncw_NfnKhxRf'
    );

    var res = await sb.from('profiles').select('*').eq('telegram_id', u.id).maybeSingle();
    if (res.error) {
      alert('Baza xatosi: ' + res.error.message);
      return;
    }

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
  } catch (e) {
    alert('Xatolik: ' + e.message);
  }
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
    box.innerHTML = '<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px;color:#8e8e93"><h3>Hozircha anketalar tugadi 🤷‍♂️</h3><p style="margin-top:8px;font-size:13px">Yangi foydalanuvchilar qo\'shilishini kuting</p></div>';
    return;
  }
  var p = profiles[idx];
  var tagsHtml = '';
  if (p.tags) {
    p.tags.split(',').forEach(function(t) {
      if (t.trim()) tagsHtml += '<span class="tag">' + t.trim() + '</span>';
    });
  }
  box.innerHTML =
    '<img src="' + (p.photo_url || DEF_IMG) + '">' +
    '<div class="card-overlay">' +
      '<div class="user-title">' + p.name + ', ' + p.age + (p.is_vip ? ' 👑' : '') + '</div>' +
      '<div class="user-city">📍 ' + (p.city || 'Toshkent') + '</div>' +
      (p.bio ? '<p style="font-size:14px;color:#e4e4e7;margin-top:8px">' + p.bio + '</p>' : '') +
      (tagsHtml ? '<div class="tags-label">Qiziqishlar</div><div class="tags-row">' + tagsHtml + '</div>' : '') +
    '</div>';
}

async function doSwipe(isLike, isGift) {
  if (idx >= profiles.length) return;
  var target = profiles[idx];
  await sb.from('likes').upsert({ from_user: u.id, to_user: target.telegram_id, is_like: isLike });

  if (isLike) {
    if (isGift) alert('🎁 ' + target.name + ' ga sovg\'a va super-layk yuborildi!');
    var mutual = await sb.from('likes').select('*').eq('from_user', target.telegram_id).eq('to_user', u.id).eq('is_like', true).maybeSingle();
    if (mutual.data) {
      await sb.from('matches').insert({ user1_id: u.id, user2_id: target.telegram_id });
      alert('🎉 O\'zaro moslik! Siz va ' + target.name + ' bir-biringizga yoqdingiz!');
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
  if (ids.length === 0) {
    grid.innerHTML = '<p style="grid-column:1/3;text-align:center;color:#71717a;padding:40px 0">Hozircha sizga hech kim layk bosmagan</p>';
    return;
  }
  var profs = await sb.from('profiles').select('*').in('telegram_id', ids);
  var isVip = me && me.is_vip;
  grid.innerHTML = '';
  (profs.data || []).forEach(function(p) {
    grid.innerHTML +=
      '<div class="like-card ' + (isVip ? 'unlocked' : '') + '">' +
        '<img src="' + (p.photo_url || DEF_IMG) + '">' +
        (isVip ? '' : '<div class="lock-circle">🔒</div>') +
        '<div class="like-info">' +
          '<b>' + (isVip ? p.name + ', ' + p.age : p.age + ' yosh') + '</b>' +
          '<div style="font-size:11px;color:#a1a1aa">' + (isVip ? p.city : 'Ism yashirilgan') + '</div>' +
        '</div>' +
      '</div>';
  });
}

async function loadMatches() {
  var res = await sb.from('matches').select('*').or('user1_id.eq.' + u.id + ',user2_id.eq.' + u.id);
  var list = res.data || [];
  document.getElementById('stat-matches').innerText = list.length;
  var box = document.getElementById('matches-box');
  if (list.length === 0) {
    box.innerHTML = '<p style="text-align:center;color:#71717a;padding:40px 0">Hozircha o\'zaro mosliklar yo\'q 💔</p>';
    return;
  }
  var ids = list.map(function(x) { return x.user1_id === u.id ? x.user2_id : x.user1_id; });
  var profs = await sb.from('profiles').select('*').in('telegram_id', ids);
  box.innerHTML = '';
  (profs.data || []).forEach(function(p) {
    var link = p.username ? (h + 't.me/' + p.username) : ('tg://user?id=' + p.telegram_id);
    box.innerHTML +=
      '<div class="menu-card" onclick="window.open(\'' + link + '\', \'_blank\')">' +
        '<div style="display:flex;align-items:center;gap:12px">' +
          '<img src="' + (p.photo_url || DEF_IMG) + '" style="width:52px;height:52px;border-radius:50%;object-fit:cover">' +
          '<div><b>' + p.name + ', ' + p.age + '</b><div style="font-size:12px;color:#8e8e93">📍 ' + p.city + '</div></div>' +
        '</div>' +
        '<span style="color:#f5c451;font-weight:700">Yozish ›</span>' +
      '</div>';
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
    if (!up.error) {
      photo_url = sb.storage.from('avatars').getPublicUrl(fn).data.publicUrl;
    }
  }

  var payload = {
    telegram_id: u.id,
    username: u.username || '',
    name: name,
    age: age,
    city: document.getElementById('inp-city').value,
    bio: document.getElementById('inp-bio').value.trim(),
    tags: document.getElementById('inp-tags').value.trim(),
    photo_url: photo_url
  };

  var res = await sb.from('profiles').upsert(payload);
  btn.innerText = 'Saqlash';
  btn.disabled = false;

  if (res.error) {
    alert('Saqlashda xato: ' + res.error.message);
  } else {
    me = Object.assign({}, me, payload);
    fillProfileUI();
    alert('Anketangiz saqlandi! ✅');
    switchTab('swipe');
    loadFeed();
  }
}

function switchTab(tab, el) {
  document.querySelectorAll('.screen').forEach(function(s) { s.classList.remove('active'); });
  document.getElementById('scr-' + tab).classList.add('active');
  if (el) {
    document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); });
    el.classList.add('active');
  }
}
