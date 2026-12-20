const letter = document.querySelector('#letter');
const poem = letter.querySelector('.poem');
const excerpt = poem.querySelector('blockquote');
const source = letter.querySelector('.actions a');
const next = letter.querySelector('.actions button');
const remaining = [];
let previous;

function drawPoem() {
    // Draw without replacement, including when we start the next deck.
    if (!remaining.length) remaining.push(...poems);
    let index = Math.floor(Math.random() * remaining.length);
    if (remaining[index] === previous) index = (index + 1) % remaining.length;
    const [pick] = remaining.splice(index, 1);
    previous = pick;

    poem.querySelector('h2').textContent = pick.t.slice(1, -1);
    poem.querySelector('.author').textContent = pick.a;
    excerpt.textContent = pick.lines + ' …';
    source.href = pick.h;
    letter.scrollTop = 0;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        poem.animate([{opacity: 0.25, transform: 'translateY(5px)'}, {opacity: 1, transform: 'none'}],
            {duration: 350, easing: 'ease-out'});
    }
}

document.querySelector('.envelope').addEventListener('click', () => {
    drawPoem();
    letter.showModal();
});
next.addEventListener('click', drawPoem);
letter.querySelector('.close').addEventListener('click', () => letter.close());
letter.addEventListener('click', event => {
    if (event.target === letter && !letter.matches(':hover')) letter.close();
});
