const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
}

const users = [
    { id: 1, name: "Madina", age: 22, district: "Yunusobod", bio: "Kofe va kechki sayrlarni yaxshi ko'raman ✨", username: "telegram" },
    { id: 2, name: "Nilufar", age: 24, district: "Mirobod", bio: "Kitob o'qish va sayohat qilish jonu dilim 📚✈️", username: "telegram" },
    { id: 3, name: "Aziza", age: 21, district: "Mirzo Ulug'bek", bio: "Musiqa va yangi tanishuvlar 🎶", username: "telegram" }
];

let currentIndex = 0;
let matches = [...users];

let myProfile = JSON.parse(localStorage.getItem('tashdate_profile')) || {
    name: tg?.initDataUnsafe?.user?.first_name || "Ziyovuddin",
    age: 27,
    district: "Chilonzor",
    bio: "Yangi do'stlar va samimiy suhbat izlayapman."
};

function renderCard() {
    const container = document.getElementById('cards-container');
    if (currentIndex >= users.length) {
        container.innerHTML = `<div style="text-align:center; color:#9e9ea7;"><h3>Hozircha anketalar tugadi</h3><p style="margin-top:8px;">Birozdan so'ng qayta tekshiring</p></div>`;
        return;
    }

    const user = users[currentIndex];
    const firstLetter = user.name.charAt(0).toUpperCase();

    container.innerHTML = `
        <div class="profile-swipe-card">
            <div class="card-letter">${firstLetter}</div>
            <div class="card-info">
                <h3>${user.name}, ${user.age}</h3>
                <div class="card-district">📍 ${user.district}</div>
                <p class="card-bio">${user.bio}</p>
            </div>
        </div>
    `;
}

function renderMatches() {
    const grid = document.getElementById('matches-grid');
    grid.innerHTML = matches.map(m => `
        <div class="match-card">
            <div class="avatar-circle">${m.name.charAt(0).toUpperCase()}</div>
            <h4>${m.name}, ${m.age}</h4>
            <p>${m.district}</p>
            <button class="btn-chat" onclick="openChat('${m.username}')">Yozish</button>
        </div>
    `).join('');
}

function openChat(username) {
    const url = "https://t.me" + username;
    if (tg && tg.openTelegramLink) {
        tg.openTelegramLink(url);
    } else {
        window.open(url, '_blank');
    }
}

function renderProfile() {
    const card = document.getElementById('profile-card');
    const firstLetter = myProfile.name.charAt(0).toUpperCase();

    card.innerHTML = `
        <div class="profile-avatar-large">${firstLetter}</div>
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

document.getElementById('profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    myProfile = {
        name: document.getElementById('input-name').value.trim(),
        age: parseInt(document.getElementById('input-age').value),
        district: document.getElementById('input-district').value,
        bio: document.getElementById('input-bio').value.trim()
    };
    localStorage.setItem('tashdate_profile', JSON.stringify(myProfile));
    
    document.getElementById('profile-form').classList.add('hidden');
    document.getElementById('profile-card').classList.remove('hidden');
    renderProfile();
});

document.getElementById('btn-dislike').addEventListener('click', () => {
    currentIndex++;
    renderCard();
});

document.getElementById('btn-superlike').addEventListener('click', () => {
    currentIndex++;
    renderCard();
});

document.getElementById('btn-like').addEventListener('click', () => {
    currentIndex++;
    renderCard();
});

document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));

        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
});

renderCard();
renderMatches();
renderProfile();
