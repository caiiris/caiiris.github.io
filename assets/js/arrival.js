function openEnvelope() {
    if (!Element.prototype.animate) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const sheet = document.querySelector('.sheet');
    const mailer = document.querySelector('.mailer');
    const lid = mailer.querySelector('.mail-lid');
    const lining = lid.cloneNode(true);
    lining.classList.add('inside');
    mailer.prepend(lining);
    lining.style.zIndex = 0;

    const paper = sheet.getBoundingClientRect();
    const width = Math.min(innerWidth * .86, innerHeight * 1.04, 640);
    const height = Math.min(innerHeight * .54, width * (innerWidth < 600 ? .86 : .59));
    const scale = Math.min(width / paper.width, height / paper.height) * .94;
    const center = (innerHeight - paper.height) / 2 - paper.top;
    const tilt = -4;
    mailer.style.setProperty('--width', `${width}px`);
    mailer.style.setProperty('--height', `${height}px`);

    // Reduced motion shows the sealed and open poses without any travel.
    const timing = {
        duration: reducedMotion ? 900 : 1900,
        easing: reducedMotion ? 'steps(2, end)' : 'linear',
        fill: 'both'
    };
    const ease = 'cubic-bezier(.45,0,.18,1)';
    const animations = [];
    function move(node, frames) {
        const animation = node.animate(frames, timing);
        animations.push(animation);
        return animation;
    }

    // The hinge changes sides at 90 degrees, behind the actual HTML sheet.
    for (const side of [lid, lining]) {
        const outside = side === lid;
        move(side.querySelector('.flap'), [
            {offset: 0, transform: 'rotateX(0deg)', opacity: outside ? 1 : 0},
            {offset: .10, transform: 'rotateX(0deg)', easing: 'ease-in'},
            {offset: .225, transform: 'rotateX(90deg)', opacity: outside ? 1 : 0},
            {offset: .225, transform: 'rotateX(90deg)', opacity: outside ? 0 : 1, easing: 'ease-out'},
            {offset: .37, transform: 'rotateX(180deg)', opacity: outside ? 0 : 1},
            {offset: 1, transform: 'rotateX(180deg)', opacity: outside ? 0 : 1}
        ]);
    }

    const start = `rotate(${tilt}deg)`;
    for (const layer of mailer.children) {
        move(layer, [
            {offset: 0, transform: start},
            {offset: .34, transform: start, easing: ease},
            {offset: .60, transform: `translateY(${height * .45}px) rotate(-6deg)`, easing: 'ease-in'},
            {offset: .89, transform: 'translateY(120vh) rotate(4deg)'},
            {offset: 1, transform: 'translateY(120vh) rotate(4deg)'}
        ]);
    }
    const tucked = `translateY(${center}px) ${start} scale(${scale})`;
    const pull = move(sheet, [
        {offset: 0, transform: tucked},
        {offset: .32, transform: tucked, easing: ease},
        {offset: .62, transform: `translateY(${center - height * .48}px) rotate(-1deg) scale(${scale})`, easing: 'cubic-bezier(.22,.8,.22,1)'},
        {offset: 1, transform: 'none'}
    ]);
    sheet.inert = true;
    mailer.hidden = false;

    function finish() {
        window.removeEventListener('pagehide', finish);
        mailer.hidden = true;
        sheet.inert = false;
        lining.remove();
        for (const animation of animations) animation.cancel();
    }
    pull.onfinish = finish;
    window.addEventListener('pagehide', finish);
}

openEnvelope();
// History restores may reuse the document without running this script again.
window.addEventListener('pageshow', event => {
    if (event.persisted) openEnvelope();
});
