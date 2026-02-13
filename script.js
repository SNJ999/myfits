let workouts = JSON.parse(localStorage.getItem('snj_v6_db')) || [];

window.onload = () => refreshUI();

function toggleAddModal() {
    const m = document.getElementById('add-modal');
    m.style.display = (m.style.display === 'flex') ? 'none' : 'flex';
}

function extractID(url) {
    let id = "";
    if(url.includes("v=")) id = url.split("v=")[1].split("&")[0];
    else if(url.includes("youtu.be/")) id = url.split("youtu.be/")[1].split("?")[0];
    else if(url.includes("shorts/")) id = url.split("shorts/")[1].split("?")[0];
    else id = url.trim();
    return id;
}

function addNewWorkout() {
    const name = document.getElementById('inp-name').value;
    const link = document.getElementById('inp-link').value;
    const folder = document.getElementById('inp-folder').value || 'Общее';
    const vid = extractID(link);

    if(!name || !vid) return alert("Нужно название и ссылка!");

    workouts.unshift({ id: Date.now(), name, vid, folder, desc: document.getElementById('inp-desc').value });
    localStorage.setItem('snj_v6_db', JSON.stringify(workouts));
    location.reload();
}

function refreshUI() {
    const folderList = document.getElementById('folder-list');
    const cats = ['all', ...new Set(workouts.map(w => w.folder))];
    folderList.innerHTML = cats.map(c => `
        <button class="chip ${c==='all'?'active':''}" onclick="filterCategory('${c}', this)">${c.toUpperCase()}</button>
    `).join('');
    renderWorkouts('all');
}

function renderWorkouts(filter) {
    const grid = document.getElementById('main-grid');
    const list = filter === 'all' ? workouts : workouts.filter(w => w.folder === filter);
    grid.innerHTML = list.map(w => `
        <div class="card" onclick="openSheet('${w.name}', '${w.desc}', '${w.vid}', ${w.id})">
            <div class="card-img" style="background-image:url('https://img.youtube.com/vi/${w.vid}/mqdefault.jpg')">
                <div class="play-btn">▶</div>
            </div>
            <div class="card-info"><h3>${w.name}</h3><p style="color:var(--accent); font-size:11px; font-weight:700;">${w.folder.toUpperCase()}</p></div>
        </div>
    `).join('');
}

function filterCategory(cat, btn) {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    renderWorkouts(cat);
}

function openSheet(title, desc, vid, id) {
    const content = document.getElementById('video-content');
    
    // ВАЖНО: Мы используем origin=null для file:// и специальный параметр встраивания
    content.innerHTML = `
        <div class="video-container">
            <iframe src="https://www.youtube.com/embed/${vid}?autoplay=1&origin=http://127.0.0.1:5500" allow="autoplay; encrypted-media" allowfullscreen></iframe>
        </div>
        <div style="margin-bottom:20px">
            <h2 style="font-family:'Oswald'; text-transform:uppercase; margin-bottom:5px; color:var(--accent)">${title}</h2>
            <p style="color:#ccc; font-size:14px; line-height:1.4">${desc || 'Нет описания'}</p>
        </div>
        <a href="https://www.youtube.com/watch?v=${vid}" target="_blank" class="external-btn">ЗАПУСТИТЬ В YOUTUBE</a>
        <button class="close-btn" onclick="closeSheet()">ЗАКРЫТЬ</button>
        <a href="#" class="del-link" onclick="deleteWorkout(${id})">Удалить тренировку из базы</a>
    `;

    document.getElementById('sheet').classList.add('active');
    document.getElementById('overlay').style.display = 'block';
}

function deleteWorkout(id) {
    if(confirm('Удалить?')) {
        workouts = workouts.filter(w => w.id !== id);
        localStorage.setItem('snj_v6_db', JSON.stringify(workouts));
        location.reload();
    }
}

function closeSheet() {
    document.getElementById('sheet').classList.remove('active');
    document.getElementById('overlay').style.display = 'none';
    document.getElementById('video-content').innerHTML = "";
}