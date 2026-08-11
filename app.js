const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');

let userImage = null;
let activeFrameImage = null;

let scale = 1;
let originX = 0;
let originY = 0;
let isDragging = false;
let startX = 0;
let startY = 0;

let mediaStream = null;

const FRAMES = [
    {
        id: 'frame1',
        title: 'Juara Merdeka',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080">
            <path d="M 0 0 L 1080 0 L 1080 140 C 800 180 280 100 0 160 Z" fill="#D90429"/>
            <path d="M 0 160 C 280 100 800 180 1080 140 L 1080 220 C 700 240 300 180 0 220 Z" fill="#FFFFFF"/>
            <rect x="30" y="30" width="1020" height="1020" fill="none" stroke="#D90429" stroke-width="20" rx="40"/>
            <rect x="55" y="55" width="970" height="970" fill="none" stroke="#FFB703" stroke-width="8" rx="25"/>
            <circle cx="540" cy="940" r="100" fill="#FFB703" stroke="#D90429" stroke-width="8"/>
            <text x="540" y="930" font-family="sans-serif" font-weight="900" font-size="38" fill="#D90429" text-anchor="middle">HUT RI</text>
            <text x="540" y="975" font-family="sans-serif" font-weight="900" font-size="48" fill="#D90429" text-anchor="middle">81</text>
            <text x="100" y="980" font-size="80">🇲🇨</text>
            <text x="900" y="980" font-size="80">🇲🇨</text>
            <text x="540" y="90" font-family="sans-serif" font-weight="900" font-size="52" fill="#FFFFFF" text-anchor="middle">17 AGUSTUS 2026</text>
        </svg>`
    },
    {
        id: 'frame2',
        title: 'Pita & Bambu',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080">
            <rect x="0" y="0" width="1080" height="1080" fill="none" stroke="#D90429" stroke-width="60"/>
            <rect x="30" y="30" width="1020" height="1020" fill="none" stroke="#FFFFFF" stroke-width="20"/>
            <text x="80" y="140" font-size="90">🎈</text>
            <text x="920" y="140" font-size="90">🎈</text>
            <text x="80" y="980" font-size="90">🎋</text>
            <text x="920" y="980" font-size="90">🎋</text>
            <rect x="180" y="880" width="720" height="120" rx="30" fill="#D90429" stroke="#FFB703" stroke-width="6"/>
            <text x="540" y="955" font-family="sans-serif" font-weight="900" font-size="46" fill="#FFFFFF" text-anchor="middle">INDONESIA MERDEKA! 🇮🇩</text>
        </svg>`
    },
    {
        id: 'frame3',
        title: 'Lomba Kerupuk',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080">
            <rect x="40" y="40" width="1000" height="1000" fill="none" stroke="#EF233C" stroke-width="30" rx="60"/>
            <path d="M 60 80 Q 270 200 540 80 Q 810 200 1020 80" fill="none" stroke="#2B2D42" stroke-width="6"/>
            <polygon points="120,105 170,180 220,105" fill="#D90429"/>
            <polygon points="260,115 310,190 360,115" fill="#FFFFFF" stroke="#ccc" stroke-width="2"/>
            <polygon points="400,110 450,185 500,110" fill="#D90429"/>
            <polygon points="580,110 630,185 680,110" fill="#FFFFFF" stroke="#ccc" stroke-width="2"/>
            <polygon points="720,115 770,190 820,115" fill="#D90429"/>
            <polygon points="860,105 910,180 960,105" fill="#FFFFFF" stroke="#ccc" stroke-width="2"/>
            <text x="140" y="970" font-size="100">🥨</text>
            <text x="840" y="970" font-size="100">🏆</text>
            <rect x="240" y="890" width="600" height="100" rx="50" fill="#FFB703"/>
            <text x="540" y="955" font-family="sans-serif" font-weight="900" font-size="42" fill="#2B2D42" text-anchor="middle">SEMANGAT 17-AN! 🎉</text>
        </svg>`
    }
];

function initFrames() {
    const container = document.getElementById('frameContainer');
    container.innerHTML = '';

    FRAMES.forEach((frame, index) => {
        const svgBlob = new Blob([frame.svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        const div = document.createElement('div');
        div.className = `frame-option ${index === 0 ? 'active' : ''}`;
        div.onclick = () => selectFrame(index, div, url);

        const img = document.createElement('img');
        img.src = url;
        img.alt = frame.title;

        div.appendChild(img);
        container.appendChild(div);

        if (index === 0) loadFrameImage(url);
    });
}

function selectFrame(index, element, url) {
    document.querySelectorAll('.frame-option').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
    loadFrameImage(url);
}

function loadFrameImage(url) {
    const img = new Image();
    img.src = url;
    img.onload = () => {
        activeFrameImage = img;
        renderCanvas();
    };
}

document.getElementById('fileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
            const img = new Image();
            img.src = evt.target.result;
            img.onload = () => {
                userImage = img;
                scale = 1;
                originX = (canvas.width - img.width) / 2;
                originY = (canvas.height - img.height) / 2;
                
                document.getElementById('uploadPlaceholder').classList.add('hidden');
                document.getElementById('adjustmentsBox').classList.remove('hidden');
                document.getElementById('btnDownload').disabled = false;
                
                renderCanvas();
            };
        };
        reader.readAsDataURL(file);
    }
});

function renderCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (userImage) {
        ctx.save();
        ctx.translate(originX + (userImage.width * scale) / 2, originY + (userImage.height * scale) / 2);
        ctx.scale(scale, scale);
        ctx.drawImage(userImage, -userImage.width / 2, -userImage.height / 2);
        ctx.restore();
    } else {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (activeFrameImage) {
        ctx.drawImage(activeFrameImage, 0, 0, canvas.width, canvas.height);
    }
}

document.getElementById('zoomRange').addEventListener('input', (e) => {
    scale = parseFloat(e.target.value);
    renderCanvas();
});

canvas.addEventListener('mousedown', (e) => {
    if (!userImage) return;
    isDragging = true;
    startX = e.clientX - originX;
    startY = e.clientY - originY;
});

window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    originX = e.clientX - startX;
    originY = e.clientY - startY;
    renderCanvas();
});

window.addEventListener('mouseup', () => { isDragging = false; });

canvas.addEventListener('touchstart', (e) => {
    if (!userImage || e.touches.length !== 1) return;
    isDragging = true;
    startX = e.touches[0].clientX - originX;
    startY = e.touches[0].clientY - originY;
});

canvas.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    originX = e.touches[0].clientX - startX;
    originY = e.touches[0].clientY - startY;
    renderCanvas();
});

canvas.addEventListener('touchend', () => { isDragging = false; });

function openCameraModal() {
    const modal = document.getElementById('cameraModal');
    const video = document.getElementById('webcam');
    modal.classList.remove('hidden');

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
        .then(stream => {
            mediaStream = stream;
            video.srcObject = stream;
        })
        .catch(err => {
            alert('Gagal mengakses kamera. Gunakan tombol "Unggah dari Galeri" jika browser memblokir kamera.');
            closeCameraModal();
        });
}

function closeCameraModal() {
    const modal = document.getElementById('cameraModal');
    modal.classList.add('hidden');
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }
}

function captureFromCamera() {
    const video = document.getElementById('webcam');
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth || 800;
    tempCanvas.height = video.videoHeight || 800;
    
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);

    const img = new Image();
    img.src = tempCanvas.toDataURL('image/png');
    img.onload = () => {
        userImage = img;
        scale = 1;
        originX = (canvas.width - img.width) / 2;
        originY = (canvas.height - img.height) / 2;

        document.getElementById('uploadPlaceholder').classList.add('hidden');
        document.getElementById('adjustmentsBox').classList.remove('hidden');
        document.getElementById('btnDownload').disabled = false;

        closeCameraModal();
        renderCanvas();
    };
}

function downloadImage() {
    const link = document.createElement('a');
    link.download = `Foto-Merdeka-17Agustus-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

window.onload = () => {
    initFrames();
};