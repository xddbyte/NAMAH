
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches;

// LOADING SCREEN

let count = 0;

const loaderInterval = setInterval(() => {
    count = Math.min(count + 5, 100);

    $('#counter').textContent =
        String(count).padStart(2, '0') + '%';

    if (count === 100) {
        clearInterval(loaderInterval);

        $('#loader').classList.add('loaded');
        document.body.classList.add('ready');

        setTimeout(() => {
            $('#loader').remove();
        }, 1000);
    }
}, reducedMotion ? 5 : 45);

// SCROLL PROGRESS

window.addEventListener('scroll', () => {
    const totalHeight =
        document.documentElement.scrollHeight -
        window.innerHeight;

    const progress = totalHeight > 0
        ? window.scrollY / totalHeight * 100
        : 0;

    $('#progress').style.width = progress + '%';
}, { passive: true });

// FULLSCREEN MENU

const menu = $('#menu');
const menuToggle = $('#menuToggle');

function openMenu() {
    menu.inert = false;
    menu.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    $('#closeMenu').focus();
}

function closeMenu() {
    menu.classList.remove('active');
    menu.inert = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    menuToggle.focus();
}

menuToggle.addEventListener('click', openMenu);
$('#closeMenu').addEventListener('click', closeMenu);

$$('#menu a').forEach(link => {
    link.addEventListener('click', closeMenu);
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' &&
        menu.classList.contains('active')) {
        closeMenu();
    }
});

// SCROLL REVEAL

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.1
});

function observeElements() {
    $$('.reveal:not(.visible)').forEach(element => {
        observer.observe(element);
    });
}

observeElements();

// CREATE ELEMENTS SAFELY

function createElement(tag, className, content) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (content) {
        element.textContent = content;
    }

    return element;
}

// MEDIA WITH FALLBACK

function createMedia(src, alt) {
    const frame = createElement('div', 'media-frame');

    const placeholder = createElement(
        'span',
        'placeholder',
        alt + ' / MEDIA PLACEHOLDER'
    );

    frame.appendChild(placeholder);

    if (src) {
        const image = document.createElement('img');

        image.alt = alt;
        image.loading = 'lazy';

        image.addEventListener('error', () => {
            image.remove();
        });

        image.src = src;
        frame.appendChild(image);
    }

    return frame;
}

// LOAD WEBSITE DATA

let websiteData = null;

async function loadContent() {
    try {
        const response = await fetch('./data.json');

        if (!response.ok) {
            throw new Error('Unable to load data.json');
        }

        websiteData = await response.json();

        renderPillars(websiteData.pillars);
        renderGallery(websiteData.gallery);
        renderGuest(websiteData.featuredGuest);
        renderEditions(websiteData.editions);
        renderPartners(websiteData.partners);

        observeElements();

    } catch (error) {
        console.error(error);

        $('#pillars').textContent =
            'Content unavailable. Open the website using Live Server and check data.json.';
    }
}

// RENDER PILLARS

function renderPillars(pillars) {
    const container = $('#pillars');

    pillars.forEach(item => {
        const article = createElement(
            'article', 'pillar reveal'
        );

        const heading = createElement(
            'h3', '', item.title
        );

        const body = createElement(
            'div', 'pillar-body'
        );

        const description = createElement(
            'p', '', item.description
        );

        body.append(
            description,
            createMedia(item.image, item.title)
        );

        article.append(heading, body);
        container.appendChild(article);
    });
}

// RENDER GALLERY

function renderGallery(gallery) {
    gallery.forEach(item => {
        const card = createElement(
            'article', 'gallery-card'
        );

        card.append(
            createMedia(item.image, item.title),
            createElement('h3', '', item.title),
            createElement('p', '', item.description)
        );

        $('#gallery').appendChild(card);
    });
}

// GALLERY CONTROLS

$('#galleryNext').addEventListener('click', () => {
    $('#gallery').scrollBy({
        left: $('#gallery').clientWidth * 0.65,
        behavior: reducedMotion ? 'auto' : 'smooth'
    });
});

$('#galleryPrev').addEventListener('click', () => {
    $('#gallery').scrollBy({
        left: -$('#gallery').clientWidth * 0.65,
        behavior: reducedMotion ? 'auto' : 'smooth'
    });
});

// RENDER PODCAST GUEST

function renderGuest(guest) {
    $('#guestName').textContent = guest.name;
    $('#guestRole').textContent = guest.role;
    $('#guestDescription').textContent = guest.description;

    $('#guestImage').appendChild(
        createMedia(guest.image, guest.name)
    );
}

// RENDER EDITIONS

function renderEditions(editions) {
    editions.forEach(item => {
        const details = createElement(
            'details', 'edition reveal'
        );

        const summary = document.createElement('summary');

        summary.appendChild(
            createElement('h3', '', item.title)
        );

        const content = createElement(
            'div', 'edition-content', item.description
        );

        details.append(summary, content);
        $('#editionList').appendChild(details);
    });
}

// RENDER PARTNERS

function renderPartners(partners) {
    partners.forEach(name => {
        const partner = createElement(
            'div', 'partner reveal', name
        );

        $('#partnerGrid').appendChild(partner);
    });
}

// CUSTOM CURSOR

const finePointer = window.matchMedia(
    '(pointer: fine)'
).matches;

if (finePointer && !reducedMotion) {
    const cursor = $('#cursor');

    cursor.style.display = 'block';

    document.addEventListener('mousemove', event => {
        cursor.style.left = event.clientX + 'px';
        cursor.style.top = event.clientY + 'px';
    });

    document.addEventListener('mouseover', event => {
        cursor.classList.toggle(
            'hover',
            Boolean(event.target.closest('a, button, summary'))
        );
    });

    // MAGNETIC BUTTONS

    $$('.magnetic').forEach(button => {
        button.addEventListener('mousemove', event => {
            const rect = button.getBoundingClientRect();

            const x = event.clientX - rect.left -
                rect.width / 2;

            const y = event.clientY - rect.top -
                rect.height / 2;

            button.style.transform =
                `translate(${x * 0.12}px, ${y * 0.18}px)`;
        });

        button.addEventListener('mouseleave', () => {
            button.style.transform = 'translate(0, 0)';
        });
    });
}

// REGISTRATION

const dialog = $('#joinDialog');

$('#joinButton').addEventListener('click', () => {
    const url = websiteData?.brand?.registrationUrl;

    if (url && /^https?:\/\//i.test(url)) {
        window.open(url, '_blank', 'noopener,noreferrer');
    } else {
        dialog.showModal();
    }
});

$('#closeDialog').addEventListener('click', () => {
    dialog.close();
});

$('#dialogDone').addEventListener('click', () => {
    dialog.close();
});

// VIDEO FALLBACK

const heroVideo = $('.hero-video');

heroVideo.addEventListener('error', () => {
    heroVideo.style.display = 'none';
});

if (reducedMotion) {
    heroVideo.pause();
    heroVideo.removeAttribute('autoplay');
}

// INITIALISE

loadContent();
