// REGISTRASI SERVICE WORKER
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js');
    });
}

// LOGIKA NOTIFIKASI INSTALASI
let deferredPrompt;
const installBanner = document.getElementById('installBanner');
const btnInstall = document.getElementById('btnInstall');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBanner.style.display = 'flex'; // Munculkan notifikasi di atas
});

btnInstall.addEventListener('click', async () => {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') installBanner.style.display = 'none';
        deferredPrompt = null;
    }
});

// LOGIKA ZAAMTUBE
const searchInput = document.getElementById('searchInput');
const homeView = document.getElementById('home-view');
const player = document.getElementById('player');
const vTitle = document.getElementById('v-title');
const sideList = document.getElementById('side-list');
let videos = [];

async function searchVideo(query) {
    homeView.innerHTML = '<p style="grid-column:1/-1; text-align:center; opacity:0.5;">Memuat...</p>';
    try {
        const res = await fetch(`https://kyzznekoo.zone.id/api/search/youtube?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        videos = data.results || [];
        renderHome();
    } catch (e) { homeView.innerHTML = '<p>Error koneksi.</p>'; }
}

function renderHome() {
    homeView.innerHTML = videos.map((v, i) => `
        <div class="card" onclick="startWatch(${i})">
            <div class="thumb"><img src="${v.thumbnail}" loading="lazy"></div>
            <div class="v-title">${v.title}</div>
        </div>
    `).join('');
}

function startWatch(index) {
    const v = videos[index];
    document.body.classList.add('is-watching');
    // Mencegah Error Chrome dengan nocookie
    player.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.videoId}?autoplay=1&rel=0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    vTitle.innerText = v.title;
    window.scrollTo(0,0);

    // Render Side List untuk Mode Samping
    sideList.innerHTML = `<h3 style="font-size:14px; margin-bottom:10px;">Rekomendasi</h3>` + 
    videos.map((item, idx) => idx !== index ? `
        <div class="card" onclick="startWatch(${idx})" style="display:flex; gap:12px; margin-bottom:10px;">
            <div class="thumb" style="width:130px; height:75px; flex-shrink:0;"><img src="${item.thumbnail}"></div>
            <div class="v-title" style="font-size:12px; margin-top:0;">${item.title}</div>
        </div>
    ` : '').join('');
}

// ACTION BUTTONS
document.getElementById('backBtn').onclick = () => {
    document.body.classList.remove('is-watching', 'side-mode');
    player.innerHTML = '';
};

document.getElementById('toggleSideBtn').onclick = () => {
    document.body.classList.toggle('side-mode');
};

searchInput.onkeypress = (e) => {
    if (e.key === 'Enter') searchVideo(searchInput.value);
};

document.querySelectorAll('.tag').forEach(tag => {
    tag.onclick = () => {
        document.querySelector('.tag.active').classList.remove('active');
        tag.classList.add('active');
        searchVideo(tag.dataset.query);
    };
});

// INIT SEARCH
searchVideo('Trending Indonesia');
          
