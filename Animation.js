
const style = document.createElement("style");

style.textContent = `
    * {
        box-sizing: border-box;
    }

    body {
        opacity: 0;
        animation: pageEnter 0.8s ease forwards;
        overflow-x: hidden;
    }

    @keyframes pageEnter {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    nav {
        animation: navEnter 0.8s cubic-bezier(.22,1,.36,1);
    }

    @keyframes navEnter {
        from {
            opacity: 0;
            transform: translateY(-40px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .reveal {
        opacity: 0;
        transform: translateY(45px);
        transition:
            opacity 0.9s ease,
            transform 0.9s cubic-bezier(.22,1,.36,1);
    }

    .reveal.active {
        opacity: 1;
        transform: translateY(0);
    }

    /* ANIMASI GAMBAR 3D */

    img:not(#viewerImage) {
        transition:
            transform 0.4s cubic-bezier(.2,.8,.2,1),
            box-shadow 0.4s ease,
            opacity 0.7s ease;

        transform: perspective(1000px) translateZ(0);
        will-change: transform;
        cursor: zoom-in;
    }

    img:not(#viewerImage):hover {
        transform:
            perspective(1000px)
            translateZ(4px)
            scale(1.01);

        box-shadow: 0 5px 12px rgba(0,0,0,0.12);
    }

    img.reveal.active:hover {
        transform:
            translateY(0)
            perspective(1000px)
            translateZ(4px)
            scale(1.01);
    }

    a, button {
        transition: all 0.3s ease;
    }

    body.page-leave {
        animation: pageLeave 0.45s ease forwards;
    }

    @keyframes pageLeave {
        to {
            opacity: 0;
            transform: translateY(-20px);
        }
    }

    /* RESPONSIVE ANIMATION */

    @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
        }

        .reveal {
            opacity: 1;
            transform: none;
        }
    }
`;

document.head.appendChild(style);


const elements = document.querySelectorAll(
    "h1, h2, h3, p, img, section, article, .flex, .grid"
);

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});

elements.forEach((element, index) => {
    if (element.closest("nav")) return;

    element.classList.add("reveal");

    element.style.transitionDelay =
        `${(index % 4) * 0.1}s`;

    observer.observe(element);
});


document.querySelectorAll("a[href]").forEach((link) => {

    link.addEventListener("click", function(event) {

        const url = new URL(this.href, window.location.href);

        if (
            url.origin !== window.location.origin ||
            url.pathname === window.location.pathname ||
            this.target === "_blank" ||
            this.hasAttribute("download") ||
            this.getAttribute("href").startsWith("#")
        ) {
            return;
        }

        event.preventDefault();

        document.body.classList.add("page-leave");

        setTimeout(() => {
            window.location.href = url.href;
        }, 450);

    });

});


document.querySelectorAll("img").forEach((image) => {
    image.addEventListener("load", () => {
        image.style.opacity = "1";
    });
});


const imageViewer = document.createElement("div");

imageViewer.id = "imageViewer";

imageViewer.innerHTML = `
    <button id="closeViewer">&times;</button>
    <img id="viewerImage" src="" alt="Preview">
`;

document.body.appendChild(imageViewer);


const viewerStyle = document.createElement("style");

viewerStyle.textContent = `
    #imageViewer {
        position: fixed;
        inset: 0;
        z-index: 99999;

        background: rgba(0,0,0,0.9);

        display: flex;
        align-items: center;
        justify-content: center;

        opacity: 0;
        visibility: hidden;

        transition: .4s ease;
        cursor: zoom-out;

        padding: 30px;
    }

    #imageViewer.show {
        opacity: 1;
        visibility: visible;
    }

    #viewerImage {
        max-width: 90%;
        max-height: 85vh;

        object-fit: contain;

        transform: scale(.7);
        transition: .5s cubic-bezier(.2,.8,.2,1);

        border-radius: 12px;
        cursor: default;
    }

    #imageViewer.show #viewerImage {
        transform: scale(1);
    }

    #closeViewer {
        position: absolute;
        top: 20px;
        right: 30px;

        color: white;
        font-size: 40px;

        background: none;
        border: none;

        cursor: pointer;
    }

    @media(max-width: 600px) {
        #viewerImage {
            max-width: 100%;
            max-height: 75vh;
        }
    }
`;

document.head.appendChild(viewerStyle);


const viewerImg = document.getElementById("viewerImage");

document.querySelectorAll("img:not(#viewerImage)").forEach(img => {

    img.addEventListener("click", (event) => {

        event.preventDefault();
        event.stopPropagation();

        viewerImg.src = img.src;

        imageViewer.classList.add("show");

        document.body.style.overflow = "hidden";

    });

});


function closeImageViewer() {

    imageViewer.classList.remove("show");

    document.body.style.overflow = "";

}

document.getElementById("closeViewer")
    .addEventListener("click", closeImageViewer);

imageViewer.addEventListener("click", (event) => {

    if (event.target === imageViewer) {
        closeImageViewer();
    }

});

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        closeImageViewer();
    }

});
