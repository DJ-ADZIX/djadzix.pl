// --- POJAWIANIE SIĘ ELEMENTÓW (REVEAL) ---
// Każdy element pojawia się raz, gdy wjedzie na ekran, i już nie znika.
// Kilka elementów wchodzących naraz (np. zdjęcia w galerii) pojawia się po kolei.
function initReveal() {
    const items = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduceMotion) {
        items.forEach(el => el.classList.add("active"));
        return;
    }
    const observer = new IntersectionObserver(entries => {
        const visible = entries
            .filter(e => e.isIntersecting)
            .sort((a, b) => (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left));
        visible.forEach((entry, i) => {
            const el = entry.target;
            observer.unobserve(el);
            const delay = Math.min(i, 6) * 90;
            if (delay) el.style.transitionDelay = delay + "ms";
            el.classList.add("active");
            // po animacji usuwamy opóźnienie, żeby efekt najechania myszką działał od razu
            setTimeout(() => { el.style.transitionDelay = ""; }, delay + 1000);
        });
    }, { rootMargin: "0px 0px -80px 0px", threshold: 0.05 });
    items.forEach(el => observer.observe(el));
}
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReveal);
} else {
    initReveal();
}



function handleScrollEffects() {
        const scrollPos = window.scrollY;
        const windowHeight = window.innerHeight;
        
        // --- 1. LOGIKA ZANIKANIA ZDJĘCIA ---
        const heroImg = document.getElementById("heroImage");
        if (heroImg) {
            // Obliczamy opacity: startujemy od 0.6, zanika do 0 na wysokości 80% ekranu
            let opacity = 0.6 - (scrollPos / (windowHeight * 0.8));
            
            // Dodatkowy efekt lekkiego powiększenia przy skrolowaniu (opcjonalne)
            let scale = 1 + (scrollPos / 5000); 

            if (opacity >= 0) {
                heroImg.style.opacity = opacity;
                heroImg.style.transform = `scale(${scale})`;
            } else {
                heroImg.style.opacity = 0;
            }
        }

        // (pojawianie się sekcji obsługuje initReveal na górze pliku)
    }

    // Wywołanie przy skrolowaniu
    window.addEventListener("scroll", handleScrollEffects);
    
    // Wywołanie przy starcie strony
    window.addEventListener("load", handleScrollEffects);


function handleHeroEffects() {
        const scrollPos = window.scrollY;
        const windowHeight = window.innerHeight;
        const heroImg = document.getElementById("heroImage");
        const welcomeText = document.getElementById("welcomeText");
        // Efekt dotyczy tylko strony głównej - na podstronach nie ma tych elementów
        if (!heroImg || !welcomeText) return;

        // --- FAZA 1 i 2: Rozmycie zdjęcia i pojawianie się tekstu ---
        // Blur rośnie od 0 do 10px na dystansie pierwszych 400px scrolla
        let blurVal = Math.min(scrollPos / 40, 10);
        heroImg.style.filter = `blur(${blurVal}px) brightness(${1 - (blurVal/20)})`;

        // Tekst pojawia się, gdy scroll minie 200px
        if (scrollPos > 200 && scrollPos < windowHeight * 2) {
            welcomeText.style.opacity = "1";
            welcomeText.style.transform = "translateY(0)";
        } else if (scrollPos <= 200) {
            welcomeText.style.opacity = "0";
            welcomeText.style.transform = "translateY(30px)";
        } else {
            // Tekst znika, gdy schodzimy do sekcji niżej
            welcomeText.style.opacity = "0";
        }

        // --- FAZA 3: Całkowite znikanie zdjęcia ---
        // Zdjęcie zaczyna znikać dopiero po przejechaniu 80% wysokości ekranu
        let fadeStart = windowHeight * 0.5;
        let opacity = 1 - ((scrollPos - fadeStart) / (windowHeight * 0.5));
        
        if (scrollPos > fadeStart) {
            heroImg.style.opacity = Math.max(opacity, 0);
        } else {
            heroImg.style.opacity = 1;
        }

    }

    window.addEventListener("scroll", handleHeroEffects);
    window.addEventListener("load", handleHeroEffects);

    // --- DYNAMICZNE DOŁADOWANIE NAV Z index.html ---
    function includeNavFromIndex() {
        // Jeśli już jest <nav> na stronie, nic nie robimy
        if (document.querySelector('nav')) return;
        // Najpierw próbujemy pobrać nav z index.html (działa gdy strona jest serwowana)
        fetch('index.html')
            .then(response => {
                if (!response.ok) throw new Error('Brak odpowiedzi');
                return response.text();
            })
            .then(html => {
                const tmp = document.createElement('div');
                tmp.innerHTML = html;
                const nav = tmp.querySelector('nav');
                if (nav) insertNavAndMarkActive(nav);
                else throw new Error('Brak <nav> w index.html');
            })
            .catch(err => {
                // Jeśli fetch się nie uda (np. file:// blokuje żądanie), używamy fallbacku
                console.warn('Nie udało się pobrać nav z index.html, używam fallbacku:', err);
                const tmp = document.createElement('div');
                tmp.innerHTML = `
<nav>
    <div class="logo">
        <a href="index.html"><img src="GRAFIKI/PNG/A_LOGO.png" alt="LOGO_ADIZXPL"></a>
    </div>
    <div class="nav-links">
        <a href="index.html">O NAS</a>
        <a href="dj.html">DJ / EVENTY</a>
        <a href="technika.html">TECHNIKA</a>
        <a href="montaz.html">VIDEO</a>
        <a href="oferta.html">OFERTA</a>
        <a href="kontakt.html">KONTAKT</a>
    </div>
</nav>
                `;
                const nav = tmp.querySelector('nav');
                if (nav) insertNavAndMarkActive(nav);
            });
    }

    window.addEventListener('DOMContentLoaded', includeNavFromIndex);

    function insertNavAndMarkActive(nav) {
        document.body.insertBefore(nav, document.body.firstChild);
        const links = nav.querySelectorAll('.nav-links a');
        const path = window.location.pathname.split('/').pop().toLowerCase();

        // Mapowanie podstron do sekcji w menu (np. reels -> VIDEO)
        const subPageMap = {
            'reels.html': 'montaz.html',
            'imprezy.html': 'montaz.html',
            'klasyczne.html': 'montaz.html'
        };

        links.forEach(a => {
            a.classList.remove('active');
            const href = a.getAttribute('href');
            if (href === path || (href === 'index.html' && (path === '' || path === 'index.html')) || subPageMap[path] === href) {
                a.classList.add('active');
            }
        });
    }



// Opcjonalnie: blokada skrótów klawiszowych (np. Ctrl+U, Ctrl+S)
document.addEventListener('keydown', function(e) {
    // Blokuje F12 (Narzędzia deweloperskie)
    if (e.keyCode == 123) {
        e.preventDefault();
    }
    // Blokuje Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U (Podgląd kodu)
    if (e.ctrlKey && (e.shiftKey && (e.keyCode == 73 || e.keyCode == 74) || e.keyCode == 85)) {
        e.preventDefault();
    }
}, false);

 // Blokada prawego przycisku myszy
document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
}, false);

// Opcjonalnie: blokada skrótów klawiszowych (np. Ctrl+U, Ctrl+S)
document.addEventListener('keydown', function(e) {
    // Blokuje F12 (Narzędzia deweloperskie)
    if (e.keyCode == 123) {
        e.preventDefault();
    }
    // Blokuje Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U (Podgląd kodu)
    if (e.ctrlKey && (e.shiftKey && (e.keyCode == 73 || e.keyCode == 74) || e.keyCode == 85)) {
        e.preventDefault();
    }
}, false);

// Hide the hero section on scroll
window.addEventListener('scroll', () => {
    const heroContainer = document.querySelector('.hero-image-container');
    if (!heroContainer) return;
    if (window.scrollY > 50) { // Adjust the scroll threshold as needed
        heroContainer.classList.add('hidden');
    } else {
        heroContainer.classList.remove('hidden');
    }
});

// Dynamically load the footer from a single file
function loadFooter() {
    // Sprawdzamy czy FontAwesome jest załadowane, jeśli nie - dodajemy (dla ikonek)
    if (!document.querySelector('link[href*="font-awesome"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
        document.head.appendChild(link);
    }

    const footerHTML = `
        <footer>
            <div class="footer-inner">
                <p>&copy; 2027 djadzix. Wszelkie prawa zastrzeżone.</p>
                <div class="footer-socials">
                    <a href="https://www.facebook.com/djadzix" target="_blank"><i class="fa-brands fa-facebook-f"></i></a>
                    <a href="https://www.instagram.com/xjestemadzix" target="_blank"><i class="fa-brands fa-instagram"></i></a>
                    <a href="https://www.youtube.com/@AdzixPL" target="_blank"><i class="fa-brands fa-youtube"></i></a>
                </div>
            </div>
        </footer>`;
    document.body.insertAdjacentHTML('beforeend', footerHTML);
}

window.addEventListener('DOMContentLoaded', loadFooter);

// Change hero image to black after scrolling down
function handleHeroImageChange() {
    const heroImg = document.getElementById("heroImage");
    if (!heroImg) return;
    const scrollThreshold = 200; // Adjust the scroll threshold as needed

    if (window.scrollY > scrollThreshold) {
        heroImg.src = "GRAFIKI/PNG/BLACK.jpg"; // Path to the black image
    } else {
        heroImg.src = "GRAFIKI/PNG/BACKGROUND_GŁÓWNY.png"; // Path to the original image
    }
}

window.addEventListener("scroll", handleHeroImageChange);

function handleTextAndImageAnimation() {
    const welcomeText = document.getElementById("welcomeText");
    // Pobieramy wszystkie elementy z klasą .animated-image (np. główny i ten pod nim)
    const animatedImages = document.querySelectorAll(".animated-image");

    if (welcomeText && animatedImages.length > 0) {
        // Konfiguracja początkowa: pierwsza grafika z lewej, druga z prawej z opóźnieniem
        animatedImages.forEach((img, index) => {
            if (!img.classList.contains('pos-set')) {
                img.classList.add('pos-set');
                if (index === 0) {
                    img.classList.add('pos-left');
                    img.parentElement.style.justifyContent = 'flex-start';
                } else {
                    img.classList.add('pos-right', 'delay-500');
                    img.parentElement.style.justifyContent = 'flex-end';
                }
            }
        });

        // Sprawdzamy, czy tekst jest widoczny (opacity ustawione na 1 w handleHeroEffects)
        if (welcomeText.style.opacity === "1") {
            animatedImages.forEach(img => {
                img.classList.add("active");
            });
        } else {
            animatedImages.forEach(img => {
                img.classList.remove("active");
            });
        }
    }
}

// Trigger the animation on scroll and page load
window.addEventListener("scroll", handleTextAndImageAnimation);
window.addEventListener("load", handleTextAndImageAnimation);

// --- SPLASH SCREEN / INTRO ---
function initSplashScreen() {
    // Sprawdzenie czy to strona główna (index.html)
    const path = window.location.pathname;
    const page = path.split("/").pop();
    if (page !== "index.html" && page !== "") return;

    // Tworzenie kontenera intro dynamicznie
    const splashDiv = document.createElement('div');
    splashDiv.id = 'splash-screen';
    
    const splashImg = document.createElement('img');
    splashImg.src = "GRAFIKI/PNG/ADZIX_TAPETAv1.png"; // Ścieżka do Twojej grafiki
    splashImg.alt = 'AdzixPL';
    
    splashDiv.appendChild(splashImg);
    document.body.appendChild(splashDiv);
    
    // Blokada scrollowania (body i html)
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    window.scrollTo(0, 0); // Wymuszenie startu od góry

    setTimeout(() => {
        splashDiv.classList.add('hidden'); // Rozpocznij zanikanie
        document.body.style.overflow = ''; // Odblokuj scrollowanie body
        document.documentElement.style.overflow = ''; // Odblokuj scrollowanie html
        window.scrollTo(0, 0); // Upewnij się, że strona jest na górze po animacji
        setTimeout(() => splashDiv.remove(), 3000); // Usuń element z DOM po zakończeniu animacji
    }, 1500); // Czas wyświetlania intro (1 sekunda)
}

window.addEventListener('DOMContentLoaded', initSplashScreen);

// --- AUTOMATYCZNY SLIDESHOW ---
function initSlideshow() {
    const slideshows = document.querySelectorAll('.slideshow-container');
    
    slideshows.forEach(container => {
        const slides = container.querySelectorAll('.slideshow-slide');
        if (slides.length < 2) return; // Jeśli mniej niż 2 zdjęcia, nie animuj

        let currentIndex = 0;
        
        // Jeśli żaden slajd nie ma klasy active, ustawiamy pierwszy
        if (!container.querySelector('.slideshow-slide.active')) {
            slides[0].classList.add('active');
        }

        setInterval(() => {
            slides[currentIndex].classList.remove('active');
            currentIndex = (currentIndex + 1) % slides.length;
            slides[currentIndex].classList.add('active');
        }, 3000); // Zmiana co 3 sekundy
    });
}

window.addEventListener('DOMContentLoaded', initSlideshow);

// --- MANUAL CAROUSEL LOGIC (SLIDER ZE STRZAŁKAMI) ---
function initManualCarousels() {
    const carousels = document.querySelectorAll('.carousel-container');

    carousels.forEach(carousel => {
        const track = carousel.querySelector('.carousel-track');
        const slides = Array.from(track.children);
        const nextBtn = carousel.querySelector('.next-btn');
        const prevBtn = carousel.querySelector('.prev-btn');
        const dotsNav = carousel.querySelector('.carousel-dots');

        if (slides.length === 0) return;

        // Generowanie kropek na podstawie liczby zdjęć
        slides.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (index === 0) dot.classList.add('active');
            dotsNav.appendChild(dot);
            
            // Kliknięcie w kropkę
            dot.addEventListener('click', () => {
                moveToSlide(track, index, dotsNav);
            });
        });

        let currentIndex = 0;

        const moveToSlide = (track, targetIndex, dotsNav) => {
            track.style.transform = 'translateX(-' + (targetIndex * 100) + '%)';
            currentIndex = targetIndex;
            
            // Aktualizacja aktywnej kropki
            const currentDot = dotsNav.querySelector('.active');
            const targetDot = dotsNav.children[targetIndex];
            if(currentDot) currentDot.classList.remove('active');
            if(targetDot) targetDot.classList.add('active');
        };

        nextBtn.addEventListener('click', () => {
            let nextIndex = currentIndex + 1;
            if (nextIndex >= slides.length) {
                nextIndex = 0; // Pętla do początku
            }
            moveToSlide(track, nextIndex, dotsNav);
        });

        prevBtn.addEventListener('click', () => {
            let prevIndex = currentIndex - 1;
            if (prevIndex < 0) {
                prevIndex = slides.length - 1; // Pętla do końca
            }
            moveToSlide(track, prevIndex, dotsNav);
        });
    });
}

window.addEventListener('DOMContentLoaded', initManualCarousels);

// --- GALERIA MASONRY: równe kolumny, zdjęcia w kolejności czytania ---
// Zapamiętuje kolejność zdjęć z HTML (zanim galeria rozłoży je na kolumny),
// żeby lightbox przewijał je w tej samej kolejności
function indexGalleryImages() {
    document.querySelectorAll('.gallery-item img').forEach((img, i) => {
        if (img.dataset.lb === undefined) img.dataset.lb = i;
    });
}

// Układ galerii: segmenty masonry (równe kolumny, kolejność czytania)
// przedzielone wyróżnionymi rzędami: szerokie zdjęcie na 2 kolumny + pionowe obok
function buildMasonrySegment(items, cols) {
    const GAP = 0.04; // odstęp między zdjęciami (w szerokościach kolumny)
    const seg = document.createElement("div");
    seg.className = "dj-seg";
    const columns = [], heights = [];
    for (let i = 0; i < cols; i++) {
        const col = document.createElement("div");
        col.className = "dj-col";
        columns.push(col);
        heights.push(0);
    }
    const ratios = items.map(item => {
        const img = item.querySelector("img");
        return (img && img.getAttribute("width") && img.getAttribute("height"))
            ? img.getAttribute("height") / img.getAttribute("width")
            : 1;
    });
    const assign = new Array(ratios.length);
    // zdjęcia z zapisaną kolumną (data-col) zostają dokładnie tam, gdzie je ustawiono
    const fixed = cols === 3 && items.every(it => it.dataset.col !== undefined);
    if (fixed) items.forEach((it, n) => { assign[n] = +it.dataset.col; heights[assign[n]] += ratios[n] + GAP; });
    // ostatnie zdjęcia (do ~600 tys. kombinacji) dobieramy tak, żeby kolumny kończyły się możliwie równo
    const tail = (cols > 1 && !fixed) ? Math.min(Math.floor(Math.log(600000) / Math.log(cols)), ratios.length) : 0;
    const headCount = fixed ? 0 : ratios.length - tail;
    for (let n = 0; n < headCount; n++) {
        let target = 0;
        for (let i = 1; i < cols; i++) if (heights[i] < heights[target] - 0.02) target = i;
        assign[n] = target;
        heights[target] += ratios[n] + GAP;
    }
    if (tail) {
        // 1) jak najrówniejsze kolumny, 2) przy remisie - jak najbliżej kolejności czytania
        //    (wcześniejsze zdjęcie wyżej / bardziej na lewo niż późniejsze)
        let best = null, bestSpread = Infinity, bestInv = Infinity;
        const combos = Math.pow(cols, tail);
        const pick = new Array(tail), key = new Array(tail);
        for (let c = 0; c < combos; c++) {
            const h = heights.slice();
            let x = c;
            for (let k = 0; k < tail; k++) {
                const col = x % cols;
                x = (x - col) / cols;
                pick[k] = col;
                key[k] = h[col] + col * 0.05; // pozycja górnej krawędzi zdjęcia
                h[col] += ratios[headCount + k] + GAP;
            }
            let mx = -Infinity, mn = Infinity;
            for (let i = 0; i < cols; i++) { if (h[i] > mx) mx = h[i]; if (h[i] < mn) mn = h[i]; }
            if (mn === 0) continue; // każda kolumna musi mieć choć jedno zdjęcie
            const spread = mx / mn;
            if (spread > bestSpread + 0.004) continue;
            let inv = 0;
            for (let i = 0; i < tail; i++) for (let j = i + 1; j < tail; j++) if (key[i] > key[j] + 0.02) inv++;
            if (spread < bestSpread - 0.004 || inv < bestInv) {
                bestSpread = Math.min(bestSpread, spread); bestInv = inv; best = pick.slice();
            }
        }
        if (best) best.forEach((col, k) => { assign[headCount + k] = col; heights[col] += ratios[headCount + k] + GAP; });
        else for (let k = 0; k < tail; k++) assign[headCount + k] = k % cols;
    }
    items.forEach((item, n) => {
        // wyrównanie kolumn rozkłada się proporcjonalnie do wysokości zdjęcia
        item.style.flexGrow = ratios[n].toFixed(3);
        columns[assign[n]].appendChild(item);
    });
    columns.forEach(col => { if (col.children.length) seg.appendChild(col); });
    return seg;
}

function balanceGalleries() {
    indexGalleryImages();
    document.querySelectorAll(".dj-gallery").forEach(gallery => {
        if (!gallery._items) {
            gallery._items = Array.from(gallery.querySelectorAll(".gallery-item"));
        }
        const w = window.innerWidth;
        const cols = w > 768 ? 3 : 1; // od tabletu wzwyż 3 kolumny, na telefonie 1
        if (gallery._cols === cols) return;
        gallery._cols = cols;

        const blocks = [];
        let pending = [];
        const flush = () => { if (pending.length) { blocks.push(buildMasonrySegment(pending, cols)); pending = []; } };
        const items = gallery._items;
        for (let n = 0; n < items.length; n++) {
            const item = items[n];
            item.style.flexGrow = "";
            if (item.classList.contains("is-featured") && cols > 1) {
                flush();
                const row = document.createElement("div");
                row.className = "dj-feature-row";
                // zdjęcia towarzyszące: jedno pionowe albo dwa poziome jedno nad drugim
                const companions = [];
                while (items[n + 1] && items[n + 1].classList.contains("is-companion")) companions.push(items[++n]);
                companions.forEach(c => { c.style.flexGrow = ""; });
                if (cols === 3 && companions.length) {
                    let side = companions[0];
                    if (companions.length > 1) {
                        side = document.createElement("div");
                        side.className = "dj-stack";
                        side.append(...companions);
                    }
                    if (item.dataset.side === "right") row.append(side, item);
                    else row.append(item, side);
                } else {
                    // na 2 kolumnach (albo bez pary) wyróżnione zdjęcie idzie na całą szerokość,
                    // a zdjęcia towarzyszące trafiają do kolejnego segmentu
                    row.classList.add("is-full");
                    row.append(item);
                    pending.push(...companions);
                }
                blocks.push(row);
            } else {
                // seg-break: zaczyna nową grupę zdjęć (osobna, równo zakończona siatka)
                if (item.classList.contains("seg-break")) flush();
                pending.push(item);
            }
        }
        flush();
        gallery.replaceChildren(...blocks);
        gallery.classList.add("is-balanced");
    });
}

balanceGalleries();
window.addEventListener('resize', balanceGalleries);

// --- LIGHTBOX: powiększanie zdjęć z galerii po kliknięciu ---
function initLightbox() {
    indexGalleryImages();
    const getImages = () => Array.from(document.querySelectorAll('.gallery-item img'))
        .sort((a, b) => a.dataset.lb - b.dataset.lb);
    if (!getImages().length) return;

    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Podgląd zdjęcia');
    box.innerHTML = `
        <button class="lb-btn lb-close" aria-label="Zamknij">&times;</button>
        <button class="lb-btn lb-prev" aria-label="Poprzednie zdjęcie">&#10094;</button>
        <figure class="lb-stage"><img class="lb-img" alt=""></figure>
        <button class="lb-btn lb-next" aria-label="Następne zdjęcie">&#10095;</button>
        <div class="lb-counter"></div>`;
    document.body.appendChild(box);

    const img = box.querySelector('.lb-img');
    const counter = box.querySelector('.lb-counter');
    let list = [], index = 0, lastFocus = null;

    function show(i) {
        index = (i + list.length) % list.length;
        const src = list[index];
        img.classList.remove('lb-loaded');
        img.onload = () => img.classList.add('lb-loaded');
        img.src = src.currentSrc || src.src;
        img.alt = src.alt;
        if (img.complete) img.classList.add('lb-loaded');
        counter.textContent = (index + 1) + ' / ' + list.length;
        // wczytaj z wyprzedzeniem sąsiednie zdjęcia
        [index + 1, index - 1].forEach(n => { const p = list[(n + list.length) % list.length]; if (p) new Image().src = p.src; });
    }
    function open(target) {
        list = getImages();
        lastFocus = document.activeElement;
        box.classList.add('open');
        document.documentElement.classList.add('lb-lock');
        show(list.indexOf(target));
        box.querySelector('.lb-close').focus();
    }
    function close() {
        box.classList.remove('open');
        document.documentElement.classList.remove('lb-lock');
        if (lastFocus) lastFocus.focus();
    }

    document.addEventListener('click', e => {
        const target = e.target.closest('.gallery-item');
        if (target && !box.contains(target)) {
            const t = target.querySelector('img');
            if (t) open(t);
        }
    });
    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', () => show(index - 1));
    box.querySelector('.lb-next').addEventListener('click', () => show(index + 1));
    box.addEventListener('click', e => { if (e.target === box || e.target.classList.contains('lb-stage')) close(); });
    document.addEventListener('keydown', e => {
        if (!box.classList.contains('open')) return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight') show(index + 1);
        else if (e.key === 'ArrowLeft') show(index - 1);
    });

    // przesuwanie palcem na telefonie
    let startX = null, startY = null;
    box.addEventListener('touchstart', e => { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', e => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
        else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
        startX = null;
    });
}

// --- PRZYCISK "DO GÓRY" ---
function initBackToTop() {
    const btn = document.createElement('button');
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Przewiń do góry');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    document.body.appendChild(btn);
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    const update = () => btn.classList.toggle('visible', window.scrollY > window.innerHeight * 0.8);
    window.addEventListener('scroll', update, { passive: true });
    update();
}

function initExtras() { initLightbox(); initBackToTop(); }
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initExtras);
} else {
    initExtras();
}
