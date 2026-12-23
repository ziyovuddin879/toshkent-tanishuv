const SUPABASE_URL = 'SIZNING_SUPABASE_URL';
const SUPABASE_KEY = 'SIZNING_SUPABASE_ANON_KEY';

let supabaseClient = null;
if (SUPABASE_URL.startsWith('http')) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
}

const tgUser = tg?.initDataUnsafe?.user || {
    id: 123456789,
    first_name: "Mehmon",
    username: "toshkent_user"
};

let currentUser = null;
let profiles = [];
let currentIndex = 0;

const demoProfiles = [
    {
        telegram_id: 9001,
        name: "Madina",
        age: 22,
        gender: "female",
        district: "Yunusobod",
        bio: "Kofe va kechki Toshkent sayrlarini yaxshi ko'raman ✨",
        username: "madina_tash",
        photo_url: "https://unsplash.com"
    },
    {
        telegram_id: 9002,
        name: "Nilufar",
        age: 24,
        gender: "female",
        district: "Mirobod",
        bio: "Dizaynerman. Yangi qiziqarli insonlar bilan tanishishdan xursandman 🎨",
        username: "nilu_design",
        photo_url: "https://unsplash.com"
    },
    {
        telegram_id: 9003,
        name: "Jasur",
        age: 26,
        gender: "male",
        district: "Chilonzor",
        bio: "IT va sport bilan shug'ullanaman. Jiddiy munosabatlar tarafdori 🚀",
        username: "jasur_dev",
        photo_url: "https://unsplash.com"
    }
];

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

async function initApp() {
    setTimeout(async () => {
        const saved = localStorage.getItem('tashdate_user');
        if (saved) {
            currentUser = JSON.parse(saved);
            await loadFeed();
            renderProfile();
            showScreen('main-screen');
        } else {
            document.getElementById('reg-name').value = tgUser.first_name || '';
            showScreen('register-screen');
        }
    }, 900);
}

document.getElementById('reg-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const defaultImg = document.getElementById('reg-gender').value === 'female'
        ? 'https://unsplash.com'
        : 'https://unsplash.com';

    currentUser = {
        telegram_id: tgUser.id,
        username: tgUser.username || '',
        name: document.getElementById('reg-name').value.trim(),
        age: parseInt(document.getElementById('reg-age').value),
        gender: document.getElementById('reg-gender').value,
        district: document.getElementById('reg-district').value,
        photo_url: document.getElementById('reg-photo').value.trim() || defaultImg,
        bio: document.getElementById('reg-bio').value.trim()
    };

    localStorage.setItem('tashdate_user', JSON.stringify(currentUser));

    if (supabaseClient) {
        await supabaseClient.from('users').upsert(currentUser);
    }

    await loadFeed();
    renderProfile();
    showScreen('main-screen');
});

async function loadFeed() {
    let dbUsers = [];
    if (supabaseClient) {
        const { data } = await supabaseClient
            .from('users')
            .select('*')
            .neq('telegram_id', currentUser.telegram_id);
        if (data && data.length > 0) dbUsers = data;
    }

    const combined = [...dbUsers, ...demoProfiles];
    profiles = combined.filter(u => u.gender !== currentUser.gender);
    if (profiles.length === 0) profiles = combined;
    currentIndex = 0;
    renderCard();
}

function renderCard() {
    const stack = document.getElementById('card-stack');
    stack.innerHTML = '';

    if (currentIndex >= profiles.length) {
        stack.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-heart-circle-check"></i>
                <h3>Hozircha barcha anketalarni ko‘rib chiqdingiz</h3>
                <p style="margin-top:8px;font-size:13px;">Birozdan so‘ng yangi foydalanuvchilar qo‘shiladi</p>
            </div>
        `;
        return;
    }

    const user = profiles[currentIndex];
    const card = document.createElement('div');
    card.className = 'user-card';
    card.innerHTML = `
        <img src="${user.photo_url}" alt="${user.name}">
        <div class="card-gradient">
            <div class="card-name">${user.name}, ${user.age}</div>
            <div class="card-badge"><i class="fa-solid fa-location-dot"></i> ${user.district}</div>
            <div class="card-bio">${user.bio || 'Toshkentdan yangi do‘stlar qidirmoqdaman'}</div>
        </div>
    `;
    stack.appendChild(card);
}

async function handleSwipe(type) {
    if (currentIndex >= profiles.length) return;
    const target = profiles[currentIndex];
    const card = document.querySelector('.user-card');

    if (card) {
        card.style.transform = type === 'dislike'
            ? 'translateX(-120%) rotate(-15deg)'
            : 'translateX(120%) rotate(15deg)';
        card.style.opacity = '0';
    }

    setTimeout(() => {
        if (type === 'like' || type === 'super') {
            saveMatch(target);
        }
        currentIndex++;
        renderCard();
    }, 280);
}

function saveMatch(target) {
    const matches = JSON.parse(localStorage.getItem('tashdate_matches') || '[]');
    if (!matches.find(m => m.telegram_id === target.telegram_id)) {
        matches.push(target);
        localStorage.setItem('tashdate_matches', JSON.stringify(matches));
    }

    document.getElementById('match-text').innerText = `Siz va ${target.name} o‘zaro mos keldingiz!`;
    document.getElementById('match-my-img').src = currentUser.photo_url;
    document.getElementById('match-other-img').src = target.photo_url;
    document.getElementById('match-tg-link').href = target.username
        ? `https://t.me{target.username}`
        : `tg://user?id=${target.telegram_id}`;
    document.getElementById('match-modal').classList.add('active');
    renderMatches();
}

function renderMatches() {
    const list = document.getElementById('matches-list');
    const matches = JSON.parse(localStorage.getItem('tashdate_matches') || '[]');
    if (matches.length === 0) {
        list.innerHTML = '<p class="empty-msg">Hozircha o‘zaro yoqtirishlar yo‘q</p>';
        return;
    }

    list.innerHTML = matches.map(m => `
        <div class="match-item">
            <img src="${m.photo_url}" alt="${m.name}">
            <h4>${m.name}, ${m.age}</h4>
            <p style="font-size:12px;color:#a1a1aa;">${m.district}</p>
            <a href="${m.username ? 'https://t.me' + m.username : 'tg://user?id=' + m.telegram_id}" target="_blank">Yozish</a>
        </div>
    `).join('');
}

function renderProfile() {
    if (!currentUser) return;
    document.getElementById('my-profile-card').innerHTML = `
        <img src="${currentUser.photo_url}" alt="Profile">
        <h2>${currentUser.name}, ${currentUser.age}</h2>
        <p style="color:#a1a1aa;margin:6px 0;"><i class="fa-solid fa-location-dot"></i> ${currentUser.district}</p>
        <p style="font-size:14px;margin:12px 0;">${currentUser.bio || ''}</p>
        <button onclick="resetProfile()" class="btn-ghost" style="color:#ff4b4b;">Anketani qayta to‘ldirish</button>
    `;
}

window.resetProfile = function() {
    localStorage.removeItem('tashdate_user');
    location.reload();
};

document.getElementById('btn-dislike').addEventListener('click', () => handleSwipe('dislike'));
document.getElementById('btn-like').addEventListener('click', () => handleSwipe('like'));
document.getElementById('btn-super').addEventListener('click', () => handleSwipe('super'));
document.getElementById('close-match').addEventListener('click', () => {
    document.getElementById('match-modal').classList.remove('active');
});

document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
        if (btn.dataset.tab === 'tab-matches') renderMatches();
    });
});
