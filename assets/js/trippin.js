const matrixChars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// The glitch is for when you haven't taken the red pill (matrix.js).
function inMatrix() {
    return document.documentElement.classList.contains('is-matrix');
}

// Hover glitch effect on individual characters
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

                        span.addEventListener("mouseenter", () => {
                            if (span._glitching || inMatrix()) return;
                            span._glitching = true;

                            const originalText = span.textContent;
                            const glitchText = originalText.split('')
                                .map(char => matrixChars[Math.floor(Math.random() * matrixChars.length)])
                                .join('');

                            span.textContent = glitchText;
                            span.style.textShadow = '1px 0 red, -1px 0 lime';
                            span.style.transform = 'translate(1px, -1px) scale(-1, 1)';
                            span.style.transition = 'transform 0.05s ease, text-shadow 0.05s ease';

                            setTimeout(() => {
                                span.textContent = originalText;
                                span.style.textShadow = '';
                                span.style.transform = '';
                                span._glitching = false;
                            }, 80);
                        });

                        fragment.appendChild(span);
                    }
                });

                node.replaceWith(fragment);
            }
        });
    });
}

function glitchCharSpan(charSpan) {
    const originalChar = charSpan.textContent;
    const randomChar = originalChar.split('')
        .map(char => matrixChars[Math.floor(Math.random() * matrixChars.length)])
        .join('');
    charSpan.style.transition = 'transform 0.2s ease, text-shadow 0.2s ease';
    charSpan.style.transform = 'scaleX(-1)';
    charSpan.textContent = randomChar;
    charSpan.style.textShadow = '1px 0 red, -1px 0 lime';
    setTimeout(() => {
        charSpan.style.transform = '';
        charSpan.textContent = originalChar;
        charSpan.style.textShadow = '';
    }, 80);
}

window.addEventListener("load", () => {
    setupHoverGlitch();

    const authorName = document.getElementById("author-name");
    const authorSurname = document.getElementById("author-surname");
    if (authorName) {
        setInterval(() => {
            if (inMatrix() || Math.random() < 0.5) return; // random chance to skip glitch cycle
            glitchCharSpan(authorName);
        }, 1000);
    }
    if (authorSurname) {
        setInterval(() => {
            if (inMatrix() || Math.random() < 0.5) return; // random chance to skip glitch cycle
            glitchCharSpan(authorSurname);
        }, 1000);
    }
});
