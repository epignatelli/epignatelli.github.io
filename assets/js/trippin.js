// The rain's glyphs (matrix.js).
const matrixChars = 'ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ012345789Z:.=*+-<>¦|';

// The glitch is for when you haven't taken the red pill (matrix.js).
function inMatrix() {
    return document.documentElement.classList.contains('is-matrix');
}

// A dropped frame, as BOLD.OS's hints do to the whole screen: twice, the word is a still of the rain, the second
// a little off, then itself again. Drawn over the word (_matrix.scss, .mx-drop): its text and width never change.
function dropFrame(el) {
    if (el._glitching || inMatrix() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el._glitching = true;
    const glyphs = () => {
        el.dataset.glyphs = Array.from(el.textContent.trim(), () => matrixChars[Math.floor(Math.random() * matrixChars.length)]).join('');
    };
    glyphs();
    el.classList.add('mx-drop');
    setTimeout(() => el.classList.remove('mx-drop'), 110);
    setTimeout(() => { glyphs(); el.classList.add('mx-drop', 'is-off'); }, 180);
    setTimeout(() => { el.classList.remove('mx-drop', 'is-off'); el._glitching = false; }, 260);
}

// Each word glitches under the mouse
function setupHoverGlitch() {
    document.querySelectorAll('h1, h2, h3, h4, h5, p, ol, ul, li, span, a').forEach(el => {
        if (el.classList.contains("matrix-glitched") || el.id === "init" || el.id === "reset" || el.id === "author") return;
        el.classList.add("matrix-glitched");

        el.childNodes.forEach(node => {
            if (node.nodeType === Node.TEXT_NODE) {
                const words = node.textContent.split(/(\s+)/);
                const fragment = document.createDocumentFragment();

                words.forEach(word => {
                    if (/\s+/.test(word)) {
                        fragment.appendChild(document.createTextNode(word));
                    } else {
                        const span = document.createElement("span");
                        span.textContent = word;

                        span.addEventListener("mouseenter", () => dropFrame(span));

                        fragment.appendChild(span);
                    }
                });

                node.replaceWith(fragment);
            }
        });
    });
}

window.addEventListener("load", () => {
    setupHoverGlitch();

    const authorName = document.getElementById("author-name");
    const authorSurname = document.getElementById("author-surname");
    if (authorName) {
        setInterval(() => {
            if (Math.random() < 0.5) return; // random chance to skip glitch cycle
            dropFrame(authorName);
        }, 1000);
    }
    if (authorSurname) {
        setInterval(() => {
            if (Math.random() < 0.5) return; // random chance to skip glitch cycle
            dropFrame(authorSurname);
        }, 1000);
    }
});
