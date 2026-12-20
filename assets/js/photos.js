const viewer = document.querySelector('#viewer');
const photos = [...document.querySelectorAll('.album a')];
const image = viewer.querySelector('img');
const [prev, next] = viewer.querySelectorAll('.actions button');
let current = 0;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.gallery').forEach((gallery, index) => {
    const slides = [...gallery.querySelectorAll('.album a')];
    gallery.append(document.querySelector('#controls').content.cloneNode(true));
    const dots = gallery.querySelector('.dots');
    let active = 0;
    let timer;

    function schedule() {
        clearTimeout(timer);
        if (reducedMotion.matches || document.hidden || viewer.open || gallery.matches(':hover, :focus-within')) return;
        timer = setTimeout(() => select(active + 1), 5000 + index * 1300);
    }

    function select(n) {
        active = (n + slides.length) % slides.length;
        slides.forEach((slide, i) => {
            slide.inert = i !== active;
            dots.children[i].setAttribute('aria-current', String(i === active));
        });
        schedule();
    }

    slides.forEach((slide, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Photo ${i + 1} of ${slides.length}`);
        dot.addEventListener('click', () => select(i));
        dots.append(dot);
    });
    gallery.querySelector('.prev').addEventListener('click', () => select(active - 1));
    gallery.querySelector('.next').addEventListener('click', () => select(active + 1));
    reducedMotion.addEventListener('change', schedule);
    gallery.addEventListener('mouseenter', schedule);
    gallery.addEventListener('mouseleave', schedule);
    gallery.addEventListener('focusin', schedule);
    gallery.addEventListener('focusout', () => requestAnimationFrame(schedule));
    document.addEventListener('visibilitychange', schedule);
    viewer.addEventListener('close', schedule);
    select(0);
});

function show(index) {
    current = (index + photos.length) % photos.length;
    image.src = photos[current].href;
    image.alt = photos[current].querySelector('img').alt;
    viewer.querySelector('.actions span').textContent = `${current + 1} / ${photos.length}`;
}

photos.forEach((link, i) => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(i);
    viewer.showModal();
}));
viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
});
prev.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
    if (event.target === viewer && !viewer.matches(':hover')) viewer.close();
});
