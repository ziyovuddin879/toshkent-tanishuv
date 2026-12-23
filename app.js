const SUPABASE_URL = ["https:/", "covthwkeehgxxtgrbiln.supabase.co"].join("/");
const SUPABASE_ANON_KEY = "sb_publishable_Kl_eK9pNMWcSabouKlpncw_NFnKhxRt";

let db = null;
let tg = null;
let currentUserId = 1000001;
let currentUsername = "";
let discoverUsers = [];
let currentIndex = 0;
let myProfile = null;

function loadExternalScript(src) {
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
    });
}

async function bootApp() {
    try {
        await loadExternalScript(["https:/", "telegram.org", "js", "telegram-web-app.js"].join("/"));
    } catch (e) {}

    tg = window.Telegram?.WebApp;
    if (tg) {
        tg.ready();
        tg.expand();
    }

    const tgUser = tg?.initDataUnsafe?.user;
    if (tgUser?.id) currentUserId = tgUser.id;
    if (tgUser?.username) currentUsername = tgUser.username;

    myProfile = {
        telegram_id: currentUserId,
        username: currentUsername,
        name: tgUser?.first_name || "Ziyovuddin",
        age: 27,
        district: "Chilonzor",
        bio: "Yangi do'stlar va samimiy suhbat izlayapman.",
        photo_url: null
    };
    renderProfile();

    try {
        await loadExternalScript(["https:/", "cdn.jsdelivr.net", "npm", "@supabase", "supabase-js@2"].join("/"));
        db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        await loadMyProfile();
        await loadDiscoverUsers();
        await loadMatches();
    } catch (err) {
        document.getElementById('cards-container').innerHTML =
            `<div class="loader">Bazaga ulanishda xatolik: ${err.message}</div>`;
    }
}

document.getElementById('input-photo').addEventListener('change', (e) => {
    const label = document.getElementById('photo-label-text');
    if (e.target.files && e.target.files[0]) {
        label.textContent = "✅ Tanlandi: " + e.target.files[0].name;
    } else {
        label.textContent = "📷 Rasm yuklash (ixtiyoriy)";
    }
});

async function loadMyProfile() {
    if (!db) return;
    const { data } = await db
        .from('profiles')
        .select('*')
        .eq('telegram_id', currentUserId)
        .maybeSingle();

    if (data) {
        myProfile = data;
        renderProfile();
    }
}

async function loadDiscoverUsers() {
    const container = document.getElementById('cards-container');
    container.innerHTML = `<div class="loader">Anketalar yuklanmoqda...</div>`;

    const { data: likedRows } = await db
        .from('likes')
        .select('to_user')
        .eq('from_user', currentUserId);

    const excludedIds = (likedRows || []).map(r => r.to_user);
    excludedIds.push(currentUserId);

    const { data: profiles, error } = await db
        .from('profiles')
        .select('*')
        .not('telegram_id', 'in', `(${excludedIds.join(',')})`)
        .limit(30);

    if (error) {
        container.innerHTML = `<div class="loader">Xatolik: ${error.message}</div>`;
        return;
    }

    discoverUsers = profiles || [];
    currentIndex = 0;
    renderCard();
}

function renderCard() {
    const container = document.getElementById('cards-container');
    if (currentIndex >= discoverUsers.length) {
        container.innerHTML = `<div style="text-align:center; color:#9e9ea7;"><h3>Hozircha yangi anketalar tugadi</h3><p style="margin-top:8px;">Birozdan so'ng qayta tekshiring</p></div>`;
        return;
    }

    const user = discoverUsers[currentIndex];
    const firstLetter = user.name.charAt(0).toUpperCase();
    const bgStyle = user.photo_url ? `background-image: url('${user.photo_url}');` : '';

    container.innerHTML = `
        <div class="profile-swipe-card" style="${bgStyle}">
            ${user.photo_url ? '<div class="card-overlay"></div>' : `<div class="card-letter">${firstLetter}</div>`}
            <div class="card-info">
                <h3>${user.name}, ${user.age}</h3>
                <div class="card-district">📍 ${user.district}</div>
                <p class="card-bio">${user.bio || ""}</p>
            </div>
        </div>
    `;
}

async function handleSwipe(isLike) {
    if (!db || currentIndex >= discoverUsers.length) return;
    const targetUser = discoverUsers[currentIndex];

    currentIndex++;
    renderCard();

    await db.from('likes').upsert({
        from_user: currentUserId,
        to_user: targetUser.telegram_id,
        is_like: isLike
    });

    if (isLike) {
        const { data: mutual } = await db
            .from('likes')
            .select('*')
            .eq('from_user', targetUser.telegram_id)
            .eq('to_user', currentUserId)
            .eq('is_like', true)
            .maybeSingle();

        if (mutual) {
            alert(`🎉 Tabriklaymiz! ${targetUser.name} bilan o'zaro moslik!`);
            await loadMatches();
        }
    }
}

async function loadMatches() {
    if (!db) return;
    const grid = document.getElementById('matches-grid');

    const { data: myLikes } = await db
        .from('likes')
        .select('to_user')
        .eq('from_user', currentUserId)
        .eq('is_like', true);

    const myLikedIds = (myLikes || []).map(l => l.to_user);
    if (myLikedIds.length === 0) {
        grid.innerHTML = `<p style="color:#9e9ea7; grid-column: 1/-1;">Hozircha o'zaro mosliklar yo'q. Ko'proq anketa ko'ring!</p>`;
        return;
    }

    const { data: mutualLikes } = await db
        .from('likes')
        .select('from_user')
        .eq('to_user', currentUserId)
        .eq('is_like', true)
        .in('from_user', myLikedIds);

    const matchedIds = (mutualLikes || []).map(m => m.from_user);
    if (matchedIds.length === 0) {
        grid.innerHTML = `<p style="color:#9e9ea7; grid-column: 1/-1;">Hozircha o'zaro mosliklar yo'q.</p>`;
        return;
    }

    const { data: matchedUsers } = await db
        .from('profiles')
        .select('*')
        .in('telegram_id', matchedIds);

    grid.innerHTML = (matchedUsers || []).map(m => {
        const avatarStyle = m.photo_url ? `background-image: url('${m.photo_url}');` : '';
        const letter = m.photo_url ? '' : m.name.charAt(0).toUpperCase();
        return `
            <div class="match-card">
                <div class="avatar-circle" style="${avatarStyle}">${letter}</div>
                <h4>${m.name}, ${m.age}</h4>
                <p>${m.district}</p>
                <button class="btn-chat" onclick="openChat('${m.username || ''}', ${m.telegram_id})">Yozish</button>
            </div>
        `;
    }).join('');
}

function openChat(username, userId) {
    const url = username ? ["https:/", "t.me", username].join("/") : `tg://user?id=${userId}`;
    if (tg && tg.openTelegramLink && username) {
        tg.openTelegramLink(url);
    } else {
        window.open(url, '_blank');
    }
}

function renderProfile() {
    const card = document.getElementById('profile-card');
    const firstLetter = myProfile.name.charAt(0).toUpperCase();
    const avatarStyle = myProfile.photo_url ? `background-image: url('${myProfile.photo_url}');` : '';

    card.innerHTML = `
        <div class="profile-avatar-large" style="${avatarStyle}">${myProfile.photo_url ? '' : firstLetter}</div>
        <div class="profile-name-age">${myProfile.name}, ${myProfile.age}</div>
        <div class="profile-location">📍 ${myProfile.district}</div>
        <div class="profile-bio-text">${myProfile.bio || ""}</div>
        <button id="btn-open-edit" class="btn-edit">Anketani qayta to'ldirish</button>
    `;

    document.getElementById('btn-open-edit').addEventListener('click', () => {
        document.getElementById('input-name').value = myProfile.name;
        document.getElementById('input-age').value = myProfile.age;
        document.getElementById('input-district').value = myProfile.district;
        document.getElementById('input-bio').value = myProfile.bio || "";
        
        card.classList.add('hidden');
        document.getElementById('profile-form').classList.remove('hidden');
    });
}

document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!db) {
        alert("Baza bilan aloqa yo'q, sahifani yangilang.");
        return;
    }

    const saveBtn = document.getElementById('btn-save-profile');
    saveBtn.textContent = "Saqlanmoqda...";
    saveBtn.disabled = true;

    let photoUrl = myProfile.photo_url;
    const fileInput = document.getElementById('input-photo');
    
    if (fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        const fileExt = file.name.split('.').pop();
        const fileName = `${currentUserId}_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await db.storage
            .from('avatars')
            .upload(fileName, file, { upsert: true });

        if (!uploadError) {
            const { data: publicUrlData } = db.storage
                .from('avatars')
                .getPublicUrl(fileName);
            photoUrl = publicUrlData.publicUrl;
        }
    }

    const updatedProfile = {
        telegram_id: currentUserId,
        username: currentUsername,
        name: document.getElementById('input-name').value.trim(),
        age: parseInt(document.getElementById('input-age').value),
        district: document.getElementById('input-district').value,
        bio: document.getElementById('input-bio').value.trim(),
        photo_url: photoUrl
    };

    const { error } = await db.from('profiles').upsert(updatedProfile);

    saveBtn.textContent = "Saqlash";
    saveBtn.disabled = false;

    if (!error) {
        myProfile = updatedProfile;
        document.getElementById('profile-form').classList.add('hidden');
        document.getElementById('profile-card').classList.remove('hidden');
        renderProfile();
    } else {
alert("Saqlashda xatolik: " + error.message);
}
});
document.getElementById('btn-dislike').addEventListener('click', () => handleSwipe(false));
document.getElementById('btn-superlike').addEventListener('click', () => handleSwipe(true));
document.getElementById('btn-like').addEventListener('click', () => handleSwipe(true));
document.querySelectorAll('.nav-item').forEach(btn => {
btn.addEventListener('click', () => {
document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));
btn.classList.add('active');
document.getElementById(tab-${btn.dataset.tab}).classList.add('active');
});
});
bootApp();
