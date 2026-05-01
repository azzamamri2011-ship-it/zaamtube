/* --- LOGIKA NOTIFIKASI PWA (OTOMATIS) --- */
let deferredPrompt;
const installBanner = document.getElementById('installBanner');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Otomatis muncul setelah 2 detik web dibuka
    setTimeout(() => {
        installBanner.classList.add('show-notif');
    }, 2000);
});

document.getElementById('btnInstall').addEventListener('click', async () => {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') installBanner.classList.remove('show-notif');
        deferredPrompt = null;
    }
});

/* --- LOGIKA CORE ZAAMTUBE --- */
const searchInput = document.getElementById('searchInput');
const homeView = document.getElementById('home-view');
const player = document.getElementById('player');
const vTitle = document.getElementById('v-title');
const recomList = document.getElementById('recom-list');
let videos = [];

async function searchVideo(query) {
    homeView.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:50px; opacity:0.5;">Memuat video...</div>';
    try {
        const res = await fetch(`https://kyzznekoo.zone.id/api/search/youtube?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        videos = data.results || [];
        renderHome();
    } catch (e) {
        homeView.innerHTML = '<p style="text-align:center; padding:20px;">Gagal memuat.</p>';
    }
}

function renderHome() {
    homeView.innerHTML = videos.map((v, i) => `
        <div class="v-card" onclick="startWatch(${i})">
            <div class="v-thumb"><img src="${v.thumbnail}" loading="lazy"></div>
            <div class="v-meta">
                <div class="v-avatar"></div>
                <div class="v-text">
                    <h3>${v.title}</h3>
                    <p>ZAAMTUBE PREMIUM • 1M x ditonton</p>
                </div>
            </div>
        </div>
    `).join('');
}

function startWatch(index) {
    const v = videos[index];
    document.body.classList.add('is-watching');
    window.scrollTo(0, 0);

    // YouTube No-Cookie Player
    player.innerHTML = `
        <iframe src="https://www.youtube-nocookie.com/embed/${v.videoId}?autoplay=1&rel=0&modestbranding=1" 
                allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    
    vTitle.innerText = v.title;

    // Render Rekomendasi
    recomList.innerHTML = videos.map((item, idx) => idx !== index ? `
        <div class="recom-item" onclick="startWatch(${idx})">
            <div class="recom-thumb"><img src="${item.thumbnail}"></div>
            <div class="recom-txt">
                <h4>${item.title}</h4>
                <p style="font-size:11px; color:#aaa; margin-top:4px;">ZAAMTUBE PREMIUM</p>
            </div>
        </div>
    ` : '').join('');
}

/* --- NAVIGASI --- */
document.getElementById('backBtn').onclick = () => {
    document.body.classList.remove('is-watching', 'side-mode');
    player.innerHTML = '';
    window.scrollTo(0, 0);
};

document.getElementById('btnSide').onclick = () => {
    document.body.classList.toggle('side-mode');
    const isSide = document.body.classList.contains('side-mode');
    document.getElementById('btnSide').innerHTML = isSide ? 
        '<i class="fas fa-th-list"></i> AKTIFKAN MODE VERTIKAL' : 
        '<i class="fas fa-columns"></i> AKTIFKAN MODE SAMPING';
};

searchInput.onkeypress = (e) => {
    if (e.key === 'Enter') {
        searchVideo(searchInput.value);
        searchInput.blur();
    }
};

document.querySelectorAll('.tag').forEach(tag => {
    tag.onclick = () => {
        document.querySelector('.tag.active').classList.remove('active');
        tag.classList.add('active');
        searchVideo(tag.dataset.query);
    };
});

// Init Load
searchVideo('Trending Indonesia');
