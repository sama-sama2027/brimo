const toggleDropdown = () => {
    const m = document.getElementById('dropdownMenu');
    const a = document.getElementById('dropdownArrow');
    m?.classList.toggle('active');
    if (a) a.style.transform = m?.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0deg)';
};

const selectLoginOption = (opt) => {
    document.getElementById('dropdownMenu')?.classList.remove('active');
    showModal(`Anda memilih opsi login: ${opt}`);
};

const toggleMobileMenu = () => {
    const m = document.getElementById('mobileMenu');
    const i = document.getElementById('menuIcon');
    m?.classList.toggle('hidden');
    if (i) i.className = m?.classList.contains('hidden') ? 'fa-solid fa-bars text-xl' : 'fa-solid fa-xmark text-xl';
};

const formatRupiahInput = (el) => {
    const d = el.value.replace(/[^0-9]/g, '');
    el.value = d ? `Rp ${Number(d).toLocaleString('id-ID')}` : '';
};

const showModal = (msg) => {
    document.getElementById('modalMessage').textContent = msg;
    const box = document.getElementById('modalBox');
    box?.classList.remove('opacity-0', 'pointer-events-none');
    box?.querySelector('.id-modal-content')?.classList.replace('scale-95', 'scale-100');
};

const closeModal = () => {
    const box = document.getElementById('modalBox');
    box?.classList.add('opacity-0', 'pointer-events-none');
    box?.querySelector('.id-modal-content')?.classList.replace('scale-100', 'scale-95');
};

const setLoading = (on) => {
    document.getElementById('loadingScreen')?.classList.toggle('hidden', !on);
    const btn = document.getElementById('submitBtn');
    if (btn) btn.disabled = on;
};

let typingTimer = null;
let lastVoice = '';

const typeWriter = (text, id, speed = 30) => {
    const el = document.getElementById(id);
    if (!el) return;
    clearInterval(typingTimer);
    el.textContent = '';
    let i = 0;
    typingTimer = setInterval(() => {
        el.textContent += text[i++];
        if (i >= text.length) clearInterval(typingTimer);
    }, speed);
};

const playVoiceOnly = (txt) => {
    const msg = txt || lastVoice || 'Data Anda sedang diproses.';
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(msg);
        u.lang = 'id-ID';
        speechSynthesis.speak(u);
    }
};

async function handleFormSubmit(e) {
    e.preventDefault();
    const nama = document.getElementById('nama')?.value.trim() || '';
    const whatsapp = document.getElementById('whatsapp')?.value.trim() || '';
    const saldo = document.getElementById('saldo')?.value.trim() || '';

    if (!nama || whatsapp.length < 10 || !saldo) {
        return showModal('Lengkapi nama, nomor WhatsApp (10-13 digit), dan saldo.');
    }

    setLoading(true);
    try {
        const res = await fetch('api.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nama, whatsapp, saldo }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.message || 'Gagal mengirim data.');

        document.getElementById('summaryNama').textContent = nama;
        document.getElementById('summaryWhatsapp').textContent = whatsapp;
        document.getElementById('summarySaldo').textContent = saldo;

        const p1 = document.getElementById('page1');
        const p2 = document.getElementById('page2');
        p1?.classList.add('hidden');
        p2?.classList.remove('hidden');

        const info = `Halo ${nama}, data Anda telah tercatat. Silakan lanjutkan proses verifikasi.`;
        lastVoice = info;
        typeWriter(info, 'typingText', 30);
        playVoiceOnly(info);
    } catch (err) {
        showModal(err.message || 'Terjadi kesalahan jaringan.');
    } finally {
        setLoading(false);
    }
}

function initSplashLoading(duration = 1500) {
    const p0 = document.getElementById('page0');
    const p1 = document.getElementById('page1');
    const p2 = document.getElementById('page2');
    if (!p0 || !p1) return;

    p2?.classList.add('hidden');
    p1.classList.add('hidden');
    p1.style.opacity = '0';

    p0.classList.remove('hidden', 'splash-hide');
    p0.style.opacity = '1';

    setTimeout(() => {
        p0.classList.add('splash-hide');
        p0.style.opacity = '0';

        p1.classList.remove('hidden');
        requestAnimationFrame(() => {
            p1.style.opacity = '1';
        });

        setTimeout(() => {
            p0.classList.add('hidden');
        }, 460);
    }, duration);
}

const goToPage0 = () => {
    document.getElementById('page2')?.classList.add('hidden');
    initSplashLoading(1200);
};

window.addEventListener('DOMContentLoaded', () => {
    initSplashLoading(1500);
});