/* =========================================================
   LUMÉA SKINCARE - JAVASCRIPT
   ---------------------------------------------------------
   TABLE OF CONTENTS
   0.  Settings (EDIT HERE)
   1.  Helpers
   2.  Loader
   3.  Header (scroll effect + active link)
   4.  Mobile menu (hamburger)
   5.  Hero slider
   6.  Carousels (products + reviews arrows)
   7.  Wishlist
   8.  Cart
   9.  Search
   10. Before / after slider
   11. Newsletter form
   12. Back to top, footer year, missing images
   ========================================================= */

(function () {
    'use strict';

    /* =====================================================
       0. SETTINGS  -  easy things to edit
       ===================================================== */
    const SETTINGS = {
        currency: '₦',           // currency symbol shown in the cart
        heroAutoplay: true,      // set false to stop the hero from changing by itself
        heroDelay: 6000,         // milliseconds between hero slides
        whatsappNumber: ''       // e.g. '2348012345678' - if filled, Checkout opens WhatsApp
    };


    /* =====================================================
       1. HELPERS
       ===================================================== */
    const $  = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

    const formatPrice = (n) => SETTINGS.currency + Number(n).toLocaleString('en-NG');

    const escapeHTML = (str) =>
        String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // Safe localStorage (some browsers block it)
    const store = {
        get(key, fallback) {
            try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
            catch (e) { return fallback; }
        },
        set(key, value) {
            try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
        }
    };

    // Small popup message
    const toastEl = $('#toast');
    let toastTimer;
    function showToast(message) {
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
    }

    // Shared overlay + scroll lock (used by menu and cart)
    const overlay = $('#overlay');
    function lockScroll(lock) { document.body.classList.toggle('no-scroll', lock); }


    /* =====================================================
       2. LOADER
       ===================================================== */
    const loader = $('#loader');
    function hideLoader() { if (loader) loader.classList.add('hide'); }
    window.addEventListener('load', () => setTimeout(hideLoader, 500));
    setTimeout(hideLoader, 3000);   // safety: never get stuck on slow connections


    /* =====================================================
       3. HEADER  (shadow on scroll + highlight active link)
       ===================================================== */
    const header = $('#header');
    const navLinks = $$('.nav-list > li > a[href^="#"]');
    const sections = navLinks
        .map((link) => $(link.getAttribute('href')))
        .filter(Boolean);

    function onScroll() {
        header.classList.toggle('scrolled', window.scrollY > 10);
        $('#toTop').classList.toggle('show', window.scrollY > 600);

        // active link
        const y = window.scrollY + header.offsetHeight + 80;
        let current = sections[0];
        sections.forEach((sec) => { if (sec.offsetTop <= y) current = sec; });
        navLinks.forEach((link) => {
            link.classList.toggle('active', current && link.getAttribute('href') === '#' + current.id);
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();


    /* =====================================================
       4. MOBILE MENU (HAMBURGER)
       ===================================================== */
    const hamburger = $('#hamburger');
    const nav = $('#nav');
    const navClose = $('#navClose');
    const MOBILE_BREAKPOINT = 900;   // must match the breakpoint in responsive.css

    function openMenu() {
        nav.classList.add('open');
        hamburger.classList.add('active');
        hamburger.setAttribute('aria-expanded', 'true');
        overlay.classList.add('show');
        lockScroll(true);
    }

    function closeMenu() {
        nav.classList.remove('open');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        $$('.has-dropdown.open').forEach((li) => li.classList.remove('open'));
        // keep the overlay if the cart is open
        if (!$('#cartDrawer').classList.contains('open')) {
            overlay.classList.remove('show');
            lockScroll(false);
        }
    }

    hamburger.addEventListener('click', () => {
        nav.classList.contains('open') ? closeMenu() : openMenu();
    });
    navClose.addEventListener('click', closeMenu);

    // Dropdown: on mobile it opens/closes on tap
    $$('.dropdown-toggle').forEach((toggle) => {
        toggle.addEventListener('click', (e) => {
            if (window.innerWidth <= MOBILE_BREAKPOINT) {
                e.preventDefault();
                const item = toggle.parentElement;
                const isOpen = item.classList.toggle('open');
                toggle.setAttribute('aria-expanded', isOpen);
            }
        });
    });

    // Close the menu when a real link is tapped
    $$('.nav a').forEach((link) => {
        if (link.classList.contains('dropdown-toggle')) return;
        link.addEventListener('click', closeMenu);
    });

    // Reset if the screen grows to desktop size
    window.addEventListener('resize', () => {
        if (window.innerWidth > MOBILE_BREAKPOINT && nav.classList.contains('open')) closeMenu();
    });


    /* =====================================================
       5. HERO SLIDER
       ===================================================== */
    const slides = $$('.hero-slide');
    const dotsBox = $('#heroDots');
    let slideIndex = 0;
    let slideTimer;

    // build the dots
    slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        dot.addEventListener('click', () => { goToSlide(i); restartAutoplay(); });
        dotsBox.appendChild(dot);
    });
    const dots = $$('button', dotsBox);

    function goToSlide(i) {
        slideIndex = (i + slides.length) % slides.length;
        slides.forEach((s, n) => s.classList.toggle('active', n === slideIndex));
        dots.forEach((d, n) => d.classList.toggle('active', n === slideIndex));
    }

    function restartAutoplay() {
        clearInterval(slideTimer);
        if (SETTINGS.heroAutoplay) {
            slideTimer = setInterval(() => goToSlide(slideIndex + 1), SETTINGS.heroDelay);
        }
    }

    $('#heroPrev').addEventListener('click', () => { goToSlide(slideIndex - 1); restartAutoplay(); });
    $('#heroNext').addEventListener('click', () => { goToSlide(slideIndex + 1); restartAutoplay(); });

    // Swipe on touch screens
    const heroEl = $('#home');
    let touchStartX = 0;
    heroEl.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    heroEl.addEventListener('touchend', (e) => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 50) { goToSlide(slideIndex + (diff < 0 ? 1 : -1)); restartAutoplay(); }
    }, { passive: true });

    // Pause when the mouse is over the hero
    heroEl.addEventListener('mouseenter', () => clearInterval(slideTimer));
    heroEl.addEventListener('mouseleave', restartAutoplay);

    goToSlide(0);
    restartAutoplay();


    /* =====================================================
       6. CAROUSEL ARROWS (products + reviews)
       ===================================================== */
    $$('.carousel-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const track = document.getElementById(btn.dataset.carousel);
            const dir = Number(btn.dataset.dir);
            const card = track.firstElementChild;
            const step = card ? card.getBoundingClientRect().width + 16 : 240;
            track.scrollBy({ left: dir * step, behavior: 'smooth' });
        });
    });


    /* =====================================================
       7. WISHLIST
       ===================================================== */
    const wishlistCount = $('#wishlistCount');
    let wishlist = store.get('lumea_wishlist', []);

    function updateWishlistUI() {
        wishlistCount.textContent = wishlist.length;
        $$('.product-card').forEach((card) => {
            const btn = $('.wish-btn', card);
            const active = wishlist.includes(card.dataset.id);
            btn.classList.toggle('active', active);
            $('i', btn).className = active ? 'ri-heart-fill' : 'ri-heart-line';
        });
    }

    $$('.wish-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.closest('.product-card').dataset.id;
            const name = btn.closest('.product-card').dataset.name;
            if (wishlist.includes(id)) {
                wishlist = wishlist.filter((x) => x !== id);
                showToast('Removed from wishlist');
            } else {
                wishlist.push(id);
                showToast(name + ' saved to wishlist');
            }
            store.set('lumea_wishlist', wishlist);
            updateWishlistUI();
            bump(wishlistCount);
        });
    });

    $('#wishlistBtn').addEventListener('click', () => {
        showToast(wishlist.length ? 'You have ' + wishlist.length + ' saved item(s)' : 'Your wishlist is empty');
    });

    function bump(el) {
        el.classList.remove('pop');
        void el.offsetWidth;   // restart the animation
        el.classList.add('pop');
    }


    /* =====================================================
       8. CART
       ===================================================== */
    const cartDrawer = $('#cartDrawer');
    const cartItemsBox = $('#cartItems');
    const cartCount = $('#cartCount');
    const cartTotal = $('#cartTotal');

    // cart = [{ id, name, price, image, qty }]
    let cart = store.get('lumea_cart', []);

    function saveCart() { store.set('lumea_cart', cart); }

    function addToCart(product) {
        const existing = cart.find((item) => item.id === product.id);
        if (existing) existing.qty += 1;
        else cart.push({ ...product, qty: 1 });
        saveCart();
        renderCart();
        bump(cartCount);
        showToast(product.name + ' added to cart');
    }

    function renderCart() {
        const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
        const totalPrice = cart.reduce((sum, i) => sum + i.qty * i.price, 0);

        cartCount.textContent = totalQty;
        cartTotal.textContent = formatPrice(totalPrice);

        if (!cart.length) {
            cartItemsBox.innerHTML =
                '<div class="cart-empty"><i class="ri-shopping-bag-line"></i>Your cart is empty.<br>Add a product to get started.</div>';
            return;
        }

        cartItemsBox.innerHTML = cart.map((item) => `
            <div class="cart-item" data-id="${escapeHTML(item.id)}">
                <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">
                <div class="cart-item-info">
                    <h4>${escapeHTML(item.name)}</h4>
                    <p class="price">${formatPrice(item.price)}</p>
                    <div class="qty">
                        <button data-action="minus" aria-label="Decrease quantity">−</button>
                        <span>${item.qty}</span>
                        <button data-action="plus" aria-label="Increase quantity">+</button>
                    </div>
                </div>
                <button class="cart-remove" data-action="remove" aria-label="Remove ${escapeHTML(item.name)}">
                    <i class="ri-delete-bin-line"></i>
                </button>
            </div>
        `).join('');
    }

    // + / - / remove buttons inside the cart
    cartItemsBox.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const id = btn.closest('.cart-item').dataset.id;
        const item = cart.find((i) => i.id === id);
        if (!item) return;

        if (btn.dataset.action === 'plus') item.qty += 1;
        if (btn.dataset.action === 'minus') item.qty -= 1;
        if (btn.dataset.action === 'remove' || item.qty <= 0) cart = cart.filter((i) => i.id !== id);

        saveCart();
        renderCart();
    });

    // "Add to cart" buttons on product cards
    $$('.product-card').forEach((card) => {
        $('.add-cart', card).addEventListener('click', () => {
            addToCart({
                id: card.dataset.id,
                name: card.dataset.name,
                price: Number(card.dataset.price),
                image: card.dataset.image
            });
        });
    });

    function openCart() {
        closeSearch();
        cartDrawer.classList.add('open');
        cartDrawer.setAttribute('aria-hidden', 'false');
        overlay.classList.add('show');
        lockScroll(true);
    }

    function closeCart() {
        cartDrawer.classList.remove('open');
        cartDrawer.setAttribute('aria-hidden', 'true');
        if (!nav.classList.contains('open')) {
            overlay.classList.remove('show');
            lockScroll(false);
        }
    }

    $('#cartOpen').addEventListener('click', openCart);
    $('#cartClose').addEventListener('click', closeCart);

    $('#checkoutBtn').addEventListener('click', () => {
        if (!cart.length) { showToast('Add a product before checking out'); return; }

        if (SETTINGS.whatsappNumber) {
            const lines = cart.map((i) => `• ${i.name} x${i.qty} - ${formatPrice(i.price * i.qty)}`);
            const total = cart.reduce((sum, i) => sum + i.qty * i.price, 0);
            const message = 'Hello Luméa, I would like to order:\n' + lines.join('\n') + '\nTotal: ' + formatPrice(total);
            window.open('https://wa.me/' + SETTINGS.whatsappNumber + '?text=' + encodeURIComponent(message), '_blank');
        } else {
            showToast('Checkout is not connected yet');
        }
    });

    // Overlay click closes whatever is open
    overlay.addEventListener('click', () => { closeMenu(); closeCart(); });

    renderCart();
    updateWishlistUI();


    /* =====================================================
       9. SEARCH
       ===================================================== */
    const searchModal = $('#searchModal');
    const searchInput = $('#searchInput');
    const searchResults = $('#searchResults');

    // Build the product list from the cards already on the page
    const allProducts = $$('.product-card').map((card) => ({
        id: card.dataset.id,
        name: card.dataset.name,
        price: Number(card.dataset.price),
        image: card.dataset.image
    }));

    function renderSearch(query) {
        const q = query.trim().toLowerCase();
        const matches = q ? allProducts.filter((p) => p.name.toLowerCase().includes(q)) : allProducts;

        if (!matches.length) {
            searchResults.innerHTML = '<li class="search-empty">No products found. Try "serum" or "cream".</li>';
            return;
        }

        searchResults.innerHTML = matches.map((p) => `
            <li data-id="${escapeHTML(p.id)}">
                <img src="${escapeHTML(p.image)}" alt="">
                <div class="grow">${escapeHTML(p.name)}<small>${formatPrice(p.price)}</small></div>
                <button class="add-mini">Add</button>
            </li>
        `).join('');
    }

    function openSearch() {
        searchModal.classList.add('open');
        searchModal.setAttribute('aria-hidden', 'false');
        renderSearch('');
        setTimeout(() => searchInput.focus(), 50);
    }

    function closeSearch() {
        searchModal.classList.remove('open');
        searchModal.setAttribute('aria-hidden', 'true');
        searchInput.value = '';
    }

    $('#searchOpen').addEventListener('click', openSearch);
    $('#searchClose').addEventListener('click', closeSearch);
    searchModal.addEventListener('click', (e) => { if (e.target === searchModal) closeSearch(); });
    searchInput.addEventListener('input', () => renderSearch(searchInput.value));

    searchResults.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-mini');
        if (!btn) return;
        const product = allProducts.find((p) => p.id === btn.closest('li').dataset.id);
        if (product) addToCart(product);
    });

    // Escape key closes everything
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { closeMenu(); closeCart(); closeSearch(); }
    });


    /* =====================================================
       10. BEFORE / AFTER SLIDER
       ===================================================== */
    const compare = $('#compare');
    const compareRange = $('#compareRange');

    compareRange.addEventListener('input', () => {
        compare.style.setProperty('--pos', compareRange.value + '%');
    });


    /* =====================================================
       11. NEWSLETTER FORM
       ===================================================== */
    const newsletterForm = $('#newsletterForm');
    const newsletterEmail = $('#newsletterEmail');
    const newsletterMessage = $('#newsletterMessage');

    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = newsletterEmail.value.trim();
        const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!valid) {
            newsletterMessage.textContent = 'Please enter a valid email address.';
            newsletterMessage.className = 'form-message error';
            return;
        }

        // TODO: connect to your email service here (Mailchimp, Formspree, etc.)
        newsletterMessage.textContent = 'Thank you for subscribing!';
        newsletterMessage.className = 'form-message success';
        newsletterForm.reset();
    });


    /* =====================================================
       12. BACK TO TOP, FOOTER YEAR, MISSING IMAGES
       ===================================================== */
    $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    $('#year').textContent = new Date().getFullYear();

    // Hide the broken-image icon until you add the real pictures to /assets
    $$('img').forEach((img) => {
        const markMissing = () => img.classList.add('img-missing');
        img.addEventListener('error', markMissing);
        if (img.complete && img.naturalWidth === 0) markMissing();
    });

})();