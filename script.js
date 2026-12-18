function getApiUrl(path) {
    if (!path.startsWith('/')) path = '/' + path;
    const isLocalDev = window.location.hostname === 'localhost' ||
                       window.location.hostname === '127.0.0.1' ||
                       window.location.hostname === '';
    const isFileProtocol = window.location.protocol === 'file:';
    const isDifferentPort = window.location.port && window.location.port !== '3001';

    if (isFileProtocol || (isLocalDev && isDifferentPort)) {
        return 'http://localhost:3001' + path;
    }
    return path;
}
window.getApiUrl = getApiUrl;

// Auto Expand & Contract UI Calibrator across all Mobile Presets (320px - 768px)
function initMobilePresetAutomation() {
    const root = document.documentElement;
    const vw = window.innerWidth || root.clientWidth || 375;

    if (vw <= 768) {
        const clampedVw = Math.max(300, Math.min(768, vw));
        const scale = Math.min(1.18, Math.max(0.84, clampedVw / 375));
        root.style.setProperty('--mob-vw', clampedVw + 'px');
        root.style.setProperty('--mob-scale', scale.toFixed(4));
        root.dataset.mobilePreset =
            vw < 360 ? 'compact' :
            vw < 400 ? 'standard' :
            vw < 480 ? 'large' : 'phablet';
    } else {
        root.style.removeProperty('--mob-vw');
        root.style.removeProperty('--mob-scale');
        root.dataset.mobilePreset = 'desktop';
    }
}
initMobilePresetAutomation();
window.addEventListener('resize', initMobilePresetAutomation, { passive: true });
window.addEventListener('orientationchange', initMobilePresetAutomation, { passive: true });

document.addEventListener('DOMContentLoaded', () => {
    initMobilePresetAutomation();
    init30sEngagementPrompt();
    // Testimonial Carousel
    const grid = document.querySelector('.testimonials-grid');
    const nextBtn = document.querySelector('.control-btn.next');
    const prevBtn = document.querySelector('.control-btn.prev');

    if (grid && nextBtn && prevBtn) {
        nextBtn.addEventListener('click', () => {
            grid.scrollBy({ left: 830, behavior: 'smooth' });
        });

        prevBtn.addEventListener('click', () => {
            grid.scrollBy({ left: -830, behavior: 'smooth' });
        });
    }

    const sliderSyncCallbacks = [];
    function refreshAllSliderNavs() {
        requestAnimationFrame(() => {
            sliderSyncCallbacks.forEach(fn => { try { fn(); } catch (e) {} });
        });
    }
    window.addEventListener('resize', refreshAllSliderNavs, { passive: true });

    // Modular Property Slider Initialization Function
    function initSlider(containerId, nextBtnId, prevBtnId, autoPlay = true) {
        const container = document.getElementById(containerId);
        const nextBtn = document.getElementById(nextBtnId);
        const prevBtn = document.getElementById(prevBtnId);

        if (!container || !nextBtn || !prevBtn) return;

        const navWrap = nextBtn.closest('.slider-nav');
        const syncNavVisibility = () => {
            if (!navWrap) return;
            const hasOverflow = container.scrollWidth > container.clientWidth + 14;
            navWrap.classList.toggle('is-hidden', !hasOverflow);
        };
        sliderSyncCallbacks.push(syncNavVisibility);
        syncNavVisibility();

        const slideTo = (direction) => {
            if (container.scrollWidth <= container.clientWidth + 14) return;
            const card = container.querySelector('.property-card, .commercial-cta-card');
            const track = container.querySelector('.slider-grid');
            const gapPx = track ? (parseFloat(getComputedStyle(track).gap) || 24) : 24;
            const scrollAmount = card ? card.offsetWidth + gapPx : 460;
            const currentScroll = container.scrollLeft;
            let targetScroll = direction === 'next' ? currentScroll + scrollAmount : currentScroll - scrollAmount;
            
            // Handle loop logic
            const isAtEnd = container.scrollLeft + container.offsetWidth >= container.scrollWidth - 10;
            if (direction === 'next' && isAtEnd) {
                targetScroll = 0;
            } else if (direction === 'prev' && currentScroll <= 10) {
                targetScroll = container.scrollWidth;
            }

            if (typeof gsap !== 'undefined') {
                gsap.to(container, {
                    scrollLeft: targetScroll,
                    duration: 1.2,
                    ease: "power4.out",
                    overwrite: true
                });
            } else {
                container.scrollTo({ left: targetScroll, behavior: 'smooth' });
            }
        };

        nextBtn.addEventListener('click', () => slideTo('next'));
        prevBtn.addEventListener('click', () => slideTo('prev'));

        if (autoPlay) {
            let autoPlayTimer = setInterval(() => slideTo('next'), 5000);
            container.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
            container.addEventListener('mouseleave', () => {
                autoPlayTimer = setInterval(() => slideTo('next'), 5000);
            });
        }
    }

    // Hero Slider Logic (Autonomous)
    function initHeroSlider() {
        const slider = document.getElementById('hero-slider');
        if (!slider) return;
        
        const slides = slider.querySelectorAll('.hero-slide');
        if (slides.length === 0) return;
        
        let currentIndex = 0;
        
        function showSlide(index) {
            slides.forEach(slide => slide.classList.remove('active'));
            currentIndex = (index + slides.length) % slides.length;
            slides[currentIndex].classList.add('active');
        }
        
        // Auto-play every 2 seconds
        setInterval(() => {
            showSlide(currentIndex + 1);
        }, 2000);
    }

    // Initialize all sliders
    initHeroSlider();
    initSlider('butibori-slider-container', 'butibori-next', 'butibori-prev');
    initSlider('residential-slider-container', 'residential-next', 'residential-prev');
    initSlider('commercial-slider-container', 'commercial-next', 'commercial-prev');
    initSlider('industrial-slider-container', 'industrial-next', 'industrial-prev');
    initSlider('agricultural-slider-container', 'agricultural-next', 'agricultural-prev');
    initSlider('featured-slider-container', 'featured-next', 'featured-prev');
    initSlider('more-slider-container', 'more-next', 'more-prev');


    // Initialize Lenis Smooth Scroll & GSAP Safely
    if (typeof Lenis !== 'undefined' && typeof gsap !== 'undefined') {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 1,
            smoothTouch: false,
            touchMultiplier: 2,
            infinite: false,
        });

        if (typeof ScrollTrigger !== 'undefined') {
            lenis.on('scroll', ScrollTrigger.update);
            gsap.registerPlugin(ScrollTrigger);

            gsap.to(".benefit-card", {
                x: 0,
                opacity: 1,
                duration: 1.2,
                stagger: 0.1,
                ease: "back.out(1.2)",
                scrollTrigger: {
                    trigger: ".priority-section",
                    start: "top 85%",
                    toggleActions: "play none none none"
                }
            });

            if (document.querySelector('.category-card') && document.querySelector('.categories-section')) {
                gsap.to(".category-card", {
                    scale: 1,
                    opacity: 1,
                    duration: 1,
                    stagger: 0.1,
                    ease: "back.out(1.5)",
                    scrollTrigger: {
                        trigger: ".categories-section",
                        start: "top 80%",
                        toggleActions: "play none none none"
                    }
                });
            }

            gsap.to(".city-card", {
                y: 0,
                opacity: 1,
                duration: 1.2,
                stagger: 0.1,
                ease: "power4.out",
                scrollTrigger: {
                    trigger: ".cities-grid",
                    start: "top 85%",
                    toggleActions: "play none none none"
                }
            });

            gsap.to(".testimonials-section .section-title", {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: ".testimonials-section",
                    start: "top 90%"
                }
            });

            gsap.to(".cta-box", {
                scaleX: 1,
                opacity: 1,
                duration: 1.4,
                ease: "power2.inOut",
                scrollTrigger: {
                    trigger: ".cta-section",
                    start: "top 80%"
                }
            });

            gsap.to(".priority-bg img", {
                y: -100,
                scrollTrigger: {
                    trigger: ".priority-section",
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                }
            });

            window.addEventListener('load', () => {
                setTimeout(() => {
                    ScrollTrigger.refresh();
                }, 500);
            });
        }

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);
    }

    // 1. DATA INFRASTRUCTURE
    const KH = window.KimiHelpers || {};
    function buildListingSlug(prop) {
        if (typeof KH.slugifyProperty === 'function') return KH.slugifyProperty(prop);
        const id = String(prop._id || prop.id || '').trim();
        const base = String(prop.name || 'property')
            .toLowerCase()
            .replace(/[^\x00-\x7F]/g, ' ')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 60)
            .replace(/-+$/g, '') || 'property';
        return `${base}-${id}`;
    }

    const defaultContent = {
        hero: { title: "Trusted Properties in Nagpur", subtitle: "Verified MIDC sheds, warehouses, flats, and 7/12 agricultural land across Butibori, Hingna, and Wardha Road" },
        contact: { phone: "+91 96969 76950", email: "propkimi@gmail.com", address: "Nagpur, Maharashtra, India", facebook: "https://www.facebook.com/people/KIMI-Properties/61590282696335/", instagram: "https://www.instagram.com/_kimiproperties.in?igsh=MW41ZnJrcGRwdHQycA==" },
        locations: ["Butibori MIDC", "Hingna MIDC", "Wadi MIDC", "Wardha Road", "Manish Nagar", "Wanadongri", "Nagpur"],
        categories: ["Residential (Purchase)", "Residential Rental", "Commercial (Purchase)", "Commercial Rental", "Industrial", "Plots", "Agricultural Land"],
        properties: [
            { id: "prop-1", name: "Verified Industrial Godown & Shed", price: "₹62 Lakh", address: "Butibori MIDC, Nagpur", location: "Butibori MIDC", category: "Industrial", status: "Ready to Move", transactionType: "New", area: "6,000 Sq.Ft", image: "/assets/property-1.webp", isFeatured: true, description: "Ready industrial shed with clear MIDC title and wide container access road." },
            { id: "prop-2", name: "2 BHK Resale Flat Near Wardha Road", price: "₹53 Lakh", address: "Manish Nagar, Nagpur", location: "Manish Nagar", category: "Residential (Purchase)", status: "Ready to Move", transactionType: "Resale", area: "1,050 Sq.Ft", image: "/assets/property-2.webp", isFeatured: true, description: "Well-maintained residential flat in Manish Nagar with lift and parking.", beds: 2, baths: 2 },
            { id: "prop-3", name: "Commercial & Agricultural Plot Opportunity", price: "₹85 Lakh", address: "Butibori Umred Road, Nagpur", location: "Butibori MIDC", category: "Agricultural Land", status: "Ready Possession", transactionType: "New", area: "5 Acre", image: "/assets/property-3.webp", isFeatured: true, description: "Road-touch parcel with clear 7/12 extract and immediate access." }
        ]
    };

    // Universal Content Population Function
    function populatePageContent(content) {
        if (!content) return;
        console.log("populatePageContent: called with properties count =", content.properties ? content.properties.length : 0);

        // Update Social Links Dynamically
        if (content.contact) {
            if (content.contact.facebook) {
                document.querySelectorAll('.social-links a[title="Facebook"]').forEach(a => {
                    a.href = content.contact.facebook;
                });
            }
            if (content.contact.instagram) {
                document.querySelectorAll('.social-links a[title="Instagram"]').forEach(a => {
                    a.href = content.contact.instagram;
                });
            }
        }

        // Populate Location Dropdowns from true resolved Nagpur corridors
        const heroLocation = document.getElementById('hero-location');
        const propLocation = document.getElementById('location-filter');
        
        let dynamicLocations = [];
        if (content.properties && content.properties.length > 0) {
            const propLocs = content.properties
                .map(p => (typeof KH.resolveNagpurLocality === 'function' ? KH.resolveNagpurLocality(p) : p.location))
                .filter(Boolean);
            dynamicLocations = [...new Set(propLocs)].sort();
        } else if (content.locations && content.locations.length > 0) {
            dynamicLocations = content.locations;
        }

        const activeUrlParams = new URLSearchParams(window.location.search);

        if (dynamicLocations.length > 0) {
            const locOptions = `<option value="all">Any Location</option>` + 
                              dynamicLocations.map(loc => `<option value="${loc}">${loc}</option>`).join('');
            if (heroLocation) heroLocation.innerHTML = locOptions;
            if (propLocation) {
                propLocation.innerHTML = locOptions;
                const pLoc = activeUrlParams.get('location');
                if (pLoc) {
                    const pLow = pLoc.toLowerCase();
                    const matchLocOpt = Array.from(propLocation.options).find(opt =>
                        opt.value !== 'all' && (opt.value.toLowerCase() === pLow || opt.value.toLowerCase().includes(pLow) || pLow.includes(opt.value.toLowerCase()))
                    );
                    if (matchLocOpt) propLocation.value = matchLocOpt.value;
                }
            }
        }

        // Populate Category Dropdowns
        const heroType = document.getElementById('hero-type');
        const typeFilter = document.getElementById('type-filter');
        if (content.categories && content.categories.length > 0) {
            const catOptions = `<option value="all">All Types</option>` + 
                              content.categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
            if (heroType) heroType.innerHTML = catOptions;
            if (typeFilter) {
                typeFilter.innerHTML = catOptions;
                const pType = activeUrlParams.get('type');
                if (pType) {
                    const matchOpt = Array.from(typeFilter.options).find(opt =>
                        opt.value === pType || opt.value.toLowerCase().includes(pType.toLowerCase())
                    );
                    if (matchOpt) typeFilter.value = matchOpt.value;
                }
            }
        }

        // Populate Grids (Segmented Homepage vs Filterable Catalog)
        const segmentedConfigs = [
            { id: 'properties-grid-industrial', sectionId: 'section-industrial', segment: 'industrial', countId: 'count-industrial', addCommercialCta: false },
            { id: 'properties-grid-agricultural', sectionId: 'section-agricultural', segment: 'agricultural', countId: 'count-agricultural', addCommercialCta: false },
            { id: 'properties-grid-residential', sectionId: 'section-residential', segment: 'residential', countId: 'count-residential', addCommercialCta: false },
            { id: 'properties-grid-commercial', sectionId: 'section-commercial', segment: 'commercial', countId: 'count-commercial', addCommercialCta: true }
        ];
        const hasSegmentedHome = segmentedConfigs.some(cfg => document.getElementById(cfg.id));

        const renderFallbackCard = (prop) => {
            if (typeof KH.renderPropertyCardHTML === 'function') {
                return KH.renderPropertyCardHTML(prop);
            }
            const detailHref = `/listings/${buildListingSlug(prop)}`;
            const imgSrc = (prop.images && prop.images[0]) || prop.image || '/assets/property-1.webp';
            return `<div class="property-card" onclick="window.location.href='${detailHref}'" data-location="${prop.location || 'all'}" data-type="${prop.category || ''}" data-purpose="${prop.purpose || 'Buy'}" data-transaction="${prop.transactionType || 'New'}" data-status="${prop.status || ''}"><div class="card-image-box"><img src="${imgSrc}" alt="${(prop.name || 'Nagpur Property').replace(/"/g, '&quot;')}" width="400" height="250" loading="lazy" decoding="async"></div><div class="card-body"><h3 class="card-title">${prop.name || ''}</h3></div></div>`;
        };

        if (hasSegmentedHome && content.properties) {
            const orderedProps = [...content.properties.filter(p => p.isFeatured), ...content.properties.filter(p => !p.isFeatured)];
            const butiboriGrid = document.getElementById('properties-grid-butibori');
            if (butiboriGrid) {
                const butiboriList = typeof KH.orderButiboriProperties === 'function'
                    ? KH.orderButiboriProperties(content.properties)
                    : orderedProps.filter(p => (p.name + ' ' + p.location).toLowerCase().includes('butibori'));
                butiboriGrid.innerHTML = butiboriList.map(renderFallbackCard).join('');
                const butiCountEl = document.getElementById('count-butibori');
                if (butiCountEl) butiCountEl.textContent = `${butiboriList.length} Verified`;
            }
            const preparedSegments = segmentedConfigs.map(cfg => {
                const matching = typeof KH.matchesPropertySegment === 'function'
                    ? orderedProps.filter(p => KH.matchesPropertySegment(p, cfg.segment))
                    : orderedProps;
                return { ...cfg, matching, count: matching.length };
            });
            const sortedSegments = typeof KH.sortSegmentedEntries === 'function'
                ? KH.sortSegmentedEntries(preparedSegments)
                : preparedSegments;
            const segmentRoot = document.getElementById('segmented-catalog-root');

            sortedSegments.forEach((cfg, idx) => {
                const grid = document.getElementById(cfg.id);
                const sectionEl = document.getElementById(cfg.sectionId);
                if (sectionEl) {
                    sectionEl.classList.toggle('featured-section--tint', idx % 2 === 1);
                    if (segmentRoot) segmentRoot.appendChild(sectionEl);
                }
                if (!grid) return;
                let html = cfg.matching.map(renderFallbackCard).join('');
                if (cfg.addCommercialCta && cfg.matching.length < 3 && typeof KH.renderCommercialCtaCardHTML === 'function') {
                    html += KH.renderCommercialCtaCardHTML();
                }
                grid.innerHTML = html;
                const countEl = document.getElementById(cfg.countId);
                if (countEl) countEl.textContent = `${cfg.matching.length} Verified`;
            });
            refreshAllSliderNavs();
            initScrollObserver();
        } else {
            const grids = document.querySelectorAll('.dynamic-properties-grid, #properties-grid');
            if (grids.length > 0 && content.properties) {
                const path = window.location.pathname;
                const isHomePage = path.endsWith('index.html') || path.endsWith('/') || path === '' || path.split('/').pop() === '';
                let allProps = isHomePage 
                    ? [...content.properties.filter(p => p.isFeatured), ...content.properties.filter(p => !p.isFeatured)]
                    : content.properties;
                let itemsPerPage = isHomePage ? 12 : 48;
                let currentPage = 1;

                const renderGrid = (page) => {
                    const end = page * itemsPerPage;
                    const propsToShow = allProps.slice(0, end);
                    const gridHTML = propsToShow.map(renderFallbackCard).join('');

                    grids.forEach(grid => {
                        const activeStrip = document.getElementById('catalog-callback-strip');
                        if (activeStrip && activeStrip.parentElement === grid && activeStrip.parentElement.parentElement) {
                            activeStrip.parentElement.parentElement.appendChild(activeStrip);
                        }
                        grid.innerHTML = gridHTML;
                        
                        // Handle duplicate for marquee if it exists
                        if (grid.id === 'properties-grid') {
                            const duplicate = document.getElementById('properties-grid-duplicate');
                            if (duplicate) duplicate.innerHTML = gridHTML;
                        }

                        if (grid.id === 'properties-grid' && !document.querySelector('.detailed-marquee') && allProps.length > end) {
                            const loadMoreBtn = document.createElement('button');
                            loadMoreBtn.innerText = 'Load More Properties';
                            loadMoreBtn.className = 'btn-browse-action';
                            loadMoreBtn.style.gridColumn = '1 / -1';
                            loadMoreBtn.style.margin = '40px auto';
                            loadMoreBtn.onclick = () => { currentPage++; renderGrid(currentPage); };
                            grid.appendChild(loadMoreBtn);
                        }
                    });
                    const rcEl = document.getElementById('result-count');
                    if (rcEl) rcEl.textContent = propsToShow.length;
                    if (typeof updateCategoryCounts === 'function') updateCategoryCounts();
                    if (typeof filterProperties === 'function') filterProperties();
                    refreshAllSliderNavs();
                    initScrollObserver();
                };
                renderGrid(currentPage);
            }
        }

        // Populate Individual Details
        if (window.location.pathname.includes('property-detail')) {
            const urlParams = new URLSearchParams(window.location.search);
            const propId = urlParams.get('id');
            if (propId && content.properties) {
                const prop = content.properties.find(p => (p._id || p.id) === propId);
                if (prop) {
                    const titleEl = document.querySelector('.property-detail-header h1');
                    const priceEl = document.querySelector('.detail-price strong');
                    if (titleEl) titleEl.innerText = prop.name;
                    if (priceEl) priceEl.innerText = prop.price;
                    const mainImg = document.querySelector('.main-image img');
                    if (mainImg && prop.images && prop.images.length > 0) mainImg.src = prop.images[0];
                    const descEl = document.querySelector('.description-box p');
                    if (descEl && prop.description) descEl.innerText = prop.description;
                }
            }
        }
    }

    // 2. DATA FETCHING (HYBRID INSTANT LOAD)
    async function fetchFrontendData() {
        const hasSSR = document.querySelector('#properties-grid .property-card') !== null;
        // Step A: Preserve SSR cards if already baked in, or hydrate from localStorage cache
        const cached = localStorage.getItem('kimi_content');
        if (cached) {
            try {
                populatePageContent(JSON.parse(cached));
            } catch (e) {
                if (!hasSSR) populatePageContent(defaultContent);
            }
        } else if (!hasSSR) {
            populatePageContent(defaultContent);
        } else {
            // Even with SSR, sync filter dropdown options smoothly from defaults until API returns
            const heroLocation = document.getElementById('hero-location');
            const propLocation = document.getElementById('location-filter');
            if ((heroLocation || propLocation) && defaultContent.locations.length > 0) {
                const locOptions = `<option value="all">Any Location</option>` + defaultContent.locations.map(loc => `<option value="${loc}">${loc}</option>`).join('');
                if (heroLocation) heroLocation.innerHTML = locOptions;
                if (propLocation) propLocation.innerHTML = locOptions;
            }
        }

        // Step B: Background Fetch & Update (uses global getApiUrl)
        try {
            console.log("fetchFrontendData: fetching fresh content from API");
            const res = await fetch(getApiUrl('/api/content'));
            if (res.ok) {
                const liveContent = await res.json();
                console.log("fetchFrontendData: fresh content loaded, properties count:", liveContent.properties ? liveContent.properties.length : 0);
                // Render first to ensure user sees the content immediately
                populatePageContent(liveContent);
                // Attempt to cache in localStorage, handle quota errors gracefully
                try {
                    localStorage.setItem('kimi_content', JSON.stringify(liveContent));
                    console.log("fetchFrontendData: cached fresh content in localStorage");
                } catch (storageError) {
                    console.warn("Storage quota exceeded or disabled. Renders live data without caching:", storageError);
                }
            } else {
                console.error("fetchFrontendData: API returned non-OK status:", res.status);
            }
        } catch (e) {
            console.error("Error fetching live content:", e);
        }
    }

    // Start the hybrid loading sequence
    fetchFrontendData();

    // Property Category Sub-Sections & Interactive Explorer Filter Logic
    const applyFiltersBtn = document.getElementById('apply-filters');
    const propertiesGrid = document.getElementById('properties-grid');
    const resultCountSpan = document.getElementById('result-count');
    const categoryTabBtns = document.querySelectorAll('.cat-tab-btn');
    const conditionPillBtns = document.querySelectorAll('.condition-pill-btn');
    const purposePillBtns = document.querySelectorAll('.purpose-pill-btn');
    const locationSelectEl = document.getElementById('location-filter');
    const typeSelectEl = document.getElementById('type-filter');
    const keywordInputEl = document.getElementById('keyword-search');
    const sortSelectEl = document.getElementById('sort-filter');
    const resetFiltersBtn = document.getElementById('reset-filters-btn');
    const emptyStateEl = document.getElementById('no-results-state');
    const emptyResetBtn = document.getElementById('empty-reset-btn');

    let activeCategory = 'all';
    let activeCondition = 'all';
    let activePurpose = 'all';

    function parsePriceInr(card) {
        const txt = (card.querySelector('.price-val')?.textContent || '').toLowerCase().replace(/,/g, '');
        const m = txt.match(/([\d.]+)/);
        if (!m) return 0;
        const num = parseFloat(m[1]);
        if (txt.includes('cr')) return num * 10000000;
        if (txt.includes('lac') || txt.includes('lakh')) return num * 100000;
        if (txt.includes('k')) return num * 1000;
        return num;
    }

    function buildCardSegmentModel(card) {
        return {
            name: card.querySelector('.card-title')?.textContent || '',
            category: card.getAttribute('data-type') || '',
            location: card.getAttribute('data-location') || ''
        };
    }

    function cardMatchesSegment(card, segment) {
        if (typeof KH.matchesPropertySegment === 'function') {
            return KH.matchesPropertySegment(buildCardSegmentModel(card), segment);
        }
        const t = (card.getAttribute('data-type') || '').toLowerCase();
        const titleTxt = (card.querySelector('.card-title')?.textContent || '').toLowerCase();
        const locTxt = (card.getAttribute('data-location') || '').toLowerCase();
        const s = String(segment || '').toLowerCase();
        if (s === 'residential') return (t.includes('residential') || t.includes('flat') || t.includes('bhk')) && !titleTxt.includes('commercial');
        if (s === 'commercial') return t.includes('commercial') || t.includes('shop') || t.includes('office') || titleTxt.includes('commercial') || titleTxt.includes('pre-leased') || t.includes('pre-leased') || t.includes('pre -leased');
        if (s === 'industrial') return t.includes('industrial') || t.includes('shed') || t.includes('godown') || titleTxt.includes('industrial') || locTxt.includes('midc');
        if (s === 'agriculture' || s === 'agricultural') return t.includes('agri') || t.includes('farm');
        return false;
    }

    function updateCategoryCounts() {
        if (!propertiesGrid) return;
        const cards = Array.from(propertiesGrid.querySelectorAll('.property-card'));
        const counts = { all: cards.length, Residential: 0, Commercial: 0, Industrial: 0, Agriculture: 0 };
        cards.forEach(c => {
            if (cardMatchesSegment(c, 'residential')) counts.Residential++;
            if (cardMatchesSegment(c, 'commercial')) counts.Commercial++;
            if (cardMatchesSegment(c, 'industrial')) counts.Industrial++;
            if (cardMatchesSegment(c, 'agriculture')) counts.Agriculture++;
        });
        document.querySelectorAll('[data-cat-count]').forEach(badge => {
            const key = badge.getAttribute('data-cat-count');
            if (key && key in counts) {
                badge.textContent = counts[key];
            }
        });
    }

    function filterProperties() {
        if (!propertiesGrid) return;
        const locationValue = locationSelectEl ? locationSelectEl.value : 'all';
        const typeValue = typeSelectEl ? typeSelectEl.value : 'all';
        const query = keywordInputEl ? keywordInputEl.value.trim().toLowerCase() : '';
        const sortMode = sortSelectEl ? sortSelectEl.value : 'default';

        const cards = Array.from(propertiesGrid.querySelectorAll('.property-card'));

        if (sortMode === 'price-asc' || sortMode === 'price-desc') {
            cards.sort((a, b) => {
                const pa = parsePriceInr(a);
                const pb = parsePriceInr(b);
                return sortMode === 'price-asc' ? pa - pb : pb - pa;
            });
            cards.forEach(c => propertiesGrid.appendChild(c));
        }

        let visibleCount = 0;

        cards.forEach(card => {
            const cardLocation = card.getAttribute('data-location') || '';
            const cardType = card.getAttribute('data-type') || '';
            const cardPurpose = card.getAttribute('data-purpose') || 'Buy';
            const cardTx = card.getAttribute('data-transaction') || 'New';
            const cardStatus = card.getAttribute('data-status') || '';

            const matchPurpose = (!activePurpose || activePurpose === 'all' || cardPurpose.toLowerCase() === activePurpose.toLowerCase());
            const matchLocation = (!locationValue || locationValue === 'all' || cardLocation === 'all' || locationValue === cardLocation || cardLocation.toLowerCase().includes(locationValue.toLowerCase()) || locationValue.toLowerCase().includes(cardLocation.toLowerCase()));
            const matchDropdownType = (!typeValue || typeValue === 'all' || cardType === 'all' || typeValue === cardType || cardType.toLowerCase().includes(typeValue.toLowerCase()) || typeValue.toLowerCase().includes(cardType.toLowerCase()));

            let matchCategoryTab = true;
            if (activeCategory && activeCategory !== 'all') {
                matchCategoryTab = cardMatchesSegment(card, activeCategory);
            }

            let matchConditionTab = true;
            if (activeCondition && activeCondition !== 'all') {
                if (activeCondition === 'New') {
                    matchConditionTab = (cardTx === 'New' || cardStatus === 'Ready to Move' || !cardTx.toLowerCase().includes('resale'));
                } else if (activeCondition === 'Resale') {
                    matchConditionTab = (cardTx === 'Resale' || cardTx === 'Old' || cardStatus === 'Under Construction' || cardTx.toLowerCase().includes('resale'));
                }
            }

            let matchKeyword = true;
            if (query) {
                const hay = (card.innerText || '').toLowerCase();
                matchKeyword = hay.includes(query);
            }

            if (matchPurpose && matchLocation && matchDropdownType && matchCategoryTab && matchConditionTab && matchKeyword) {
                card.style.display = 'flex';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        const catalogCbStrip = document.getElementById('catalog-callback-strip');
        if (catalogCbStrip) {
            const visibleCards = cards.filter(c => c.style.display !== 'none');
            if (visibleCards.length === 0) {
                catalogCbStrip.style.display = 'none';
            } else {
                catalogCbStrip.style.display = '';
                const anchorCard = visibleCards[Math.min(3, visibleCards.length - 1)];
                if (anchorCard && anchorCard.parentElement === propertiesGrid) {
                    anchorCard.after(catalogCbStrip);
                }
            }
        }
        if (resultCountSpan) {
            resultCountSpan.textContent = visibleCount;
        }
        if (emptyStateEl) {
            emptyStateEl.hidden = visibleCount > 0;
        }
        if (resetFiltersBtn) {
            const hasActive = Boolean(
                query ||
                (locationValue && locationValue !== 'all') ||
                (typeValue && typeValue !== 'all') ||
                activeCategory !== 'all' ||
                activeCondition !== 'all' ||
                activePurpose !== 'all'
            );
            resetFiltersBtn.hidden = !hasActive;
        }
    }

    function resetAllFilters() {
        activeCategory = 'all';
        activeCondition = 'all';
        activePurpose = 'all';
        if (keywordInputEl) keywordInputEl.value = '';
        if (locationSelectEl) locationSelectEl.value = 'all';
        if (typeSelectEl) typeSelectEl.value = 'all';
        if (sortSelectEl) sortSelectEl.value = 'default';
        categoryTabBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-category') === 'all'));
        conditionPillBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-condition') === 'all'));
        purposePillBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-purpose') === 'all'));
        filterProperties();
        if (window.history.pushState) {
            window.history.pushState({}, '', window.location.pathname);
        }
    }

    updateCategoryCounts();
    filterProperties();

    // Instant Search, Select, Purpose, Category, Condition & Sort Handlers
    if (keywordInputEl) keywordInputEl.addEventListener('input', filterProperties);
    if (locationSelectEl) locationSelectEl.addEventListener('change', filterProperties);
    if (typeSelectEl) typeSelectEl.addEventListener('change', filterProperties);
    if (sortSelectEl) sortSelectEl.addEventListener('change', filterProperties);
    if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', resetAllFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

    if (purposePillBtns.length > 0) {
        purposePillBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                purposePillBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activePurpose = btn.getAttribute('data-purpose') || 'all';
                filterProperties();
            });
        });
    }

    if (categoryTabBtns.length > 0) {
        categoryTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                categoryTabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activeCategory = btn.getAttribute('data-category') || 'all';
                if (typeSelectEl) typeSelectEl.value = 'all';
                filterProperties();

                if (window.history.pushState) {
                    const newUrl = window.location.pathname + (activeCategory !== 'all' ? '?category=' + encodeURIComponent(activeCategory) : '');
                    window.history.pushState({ path: newUrl }, '', newUrl);
                }
            });
        });
    }

    if (conditionPillBtns.length > 0) {
        conditionPillBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                conditionPillBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activeCondition = btn.getAttribute('data-condition') || 'all';
                filterProperties();
            });
        });
    }

    if (applyFiltersBtn && propertiesGrid) {
        applyFiltersBtn.addEventListener('click', filterProperties);
    }

    // Mobile Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('nav-active');
            hamburger.classList.toggle('toggle');
        });
    }

    // Hero Glass Search Bar Submission -> /properties
    const heroSearchForm = document.getElementById('hero-search-form');
    if (heroSearchForm) {
        heroSearchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const params = new URLSearchParams();
            const purposeVal = document.getElementById('hero-purpose')?.value;
            const locVal = document.getElementById('hero-location')?.value;
            const typeVal = document.getElementById('hero-type')?.value;
            const condVal = document.getElementById('hero-condition')?.value;
            if (purposeVal && purposeVal !== 'all') params.set('purpose', purposeVal);
            if (locVal && locVal !== 'all') params.set('location', locVal);
            if (typeVal && typeVal !== 'all') params.set('type', typeVal);
            if (condVal && condVal !== 'all') params.set('condition', condVal);
            const qs = params.toString();
            window.location.href = qs ? `/properties?${qs}` : '/properties';
        });
    }

    // Handle URL parameters for category & filters
    const urlParams = new URLSearchParams(window.location.search);
    const paramLocation = urlParams.get('location');
    const paramType = urlParams.get('type');
    const paramCategory = urlParams.get('category');
    const paramPurpose = urlParams.get('purpose');
    const paramCondition = urlParams.get('condition');
    const paramQ = urlParams.get('q');

    if (paramLocation || paramType || paramCategory || paramPurpose || paramCondition || paramQ) {
        if (paramQ && keywordInputEl) {
            keywordInputEl.value = paramQ;
        }
        if (paramPurpose) {
            activePurpose = paramPurpose;
            purposePillBtns.forEach(btn => {
                const p = btn.getAttribute('data-purpose');
                btn.classList.toggle('active', p && p.toLowerCase() === paramPurpose.toLowerCase());
            });
        }
        if (paramCondition) {
            activeCondition = paramCondition;
            conditionPillBtns.forEach(btn => {
                const c = btn.getAttribute('data-condition');
                btn.classList.toggle('active', c && c.toLowerCase() === paramCondition.toLowerCase());
            });
        }
        if (paramLocation) {
            const locEl = document.getElementById('location-filter');
            if (locEl) {
                const pLow = paramLocation.toLowerCase();
                const matchOpt = Array.from(locEl.options).find(opt =>
                    opt.value !== 'all' && (opt.value.toLowerCase() === pLow || opt.value.toLowerCase().includes(pLow) || pLow.includes(opt.value.toLowerCase()))
                );
                if (matchOpt) locEl.value = matchOpt.value;
            }
        }
        if (paramType) {
            const typeEl = document.getElementById('type-filter');
            if (typeEl) typeEl.value = paramType;
        }

        const targetCat = paramCategory || paramType;
        if (targetCat) {
            categoryTabBtns.forEach(btn => {
                const catVal = btn.getAttribute('data-category');
                if (catVal && targetCat.toLowerCase().includes(catVal.toLowerCase())) {
                    categoryTabBtns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    activeCategory = catVal;
                }
            });
        }

        filterProperties();
        setTimeout(filterProperties, 150);
    }

    // Capture Google Ads / UTM attribution params once per session & tag Clarity
    (function captureAdAttribution() {
        try {
            const p = new URLSearchParams(window.location.search);
            const keys = ['gclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
            const found = {};
            keys.forEach(k => { const v = p.get(k); if (v) found[k] = v; });
            if (Object.keys(found).length > 0) {
                found.landingUrl = window.location.href;
                found.capturedAt = new Date().toISOString();
                sessionStorage.setItem('kimi_ad_attribution', JSON.stringify(found));
            }
            const activeAttr = Object.keys(found).length > 0
                ? found
                : JSON.parse(sessionStorage.getItem('kimi_ad_attribution') || 'null');
            if (typeof window.clarity === 'function') {
                const isPaid = Boolean(activeAttr && (activeAttr.gclid || /cpc|paid|ppc|adwords|google_ads/i.test(activeAttr.utm_medium || '')));
                window.clarity('set', 'traffic_channel', isPaid ? 'google_ads' : (activeAttr?.utm_source || 'organic_or_direct'));
                window.clarity('set', 'has_gclid', activeAttr && activeAttr.gclid ? 'yes' : 'no');
                if (activeAttr && activeAttr.utm_campaign) window.clarity('set', 'utm_campaign', activeAttr.utm_campaign);
                if (activeAttr && activeAttr.utm_term) window.clarity('set', 'utm_term', activeAttr.utm_term);
            }
        } catch (err) {}
    })();
    function initScrollObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Handle mask-reveal children
                    const masks = entry.target.querySelectorAll('.mask-reveal-content');
                    masks.forEach((mask, i) => {
                        setTimeout(() => mask.classList.add('active'), i * 150);
                    });
                    
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        document.querySelectorAll('.reveal-on-scroll, .mask-reveal').forEach(el => {
            observer.observe(el);
        });
    }

    // Magnetic Buttons Effect
    document.querySelectorAll('.contact-btn, .btn-browse-action, .btn-submit').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const position = btn.getBoundingClientRect();
            const x = e.clientX - position.left - position.width / 2;
            const y = e.clientY - position.top - position.height / 2;
            
            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.5}px)`;
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0px, 0px)';
        });
    });

    initScrollObserver();
});

/* ==========================================================================
   TOUCH & CLICK ANALYTICS ENGINE + VISUAL FEEDBACK TRACKER
   ========================================================================== */
(function() {
    let eventBuffer = [];
    let lastTapTime = 0;
    let lastTapTarget = null;

    function buildSelector(el) {
        if (!el || el === document.body) return 'body';
        if (el.id) return '#' + el.id;
        if (el.className && typeof el.className === 'string' && el.className.trim()) {
            return '.' + el.className.trim().split(/\s+/).join('.');
        }
        return el.tagName.toLowerCase();
    }

    function isInteractive(el) {
        if (!el) return false;
        const tag = el.tagName.toLowerCase();
        if (['a', 'button', 'input', 'select', 'textarea'].includes(tag)) return true;
        if (el.onclick || el.getAttribute('onclick') || el.getAttribute('role') === 'button') return true;
        if (el.closest('a, button, [onclick], .service-feature-card, .pd-date-selector, .pd-spec, .pd-card-spec, .pd-amenity-card, .pd-doc-card, .pe-select-wrap, .property-card, .btn-primary, .btn-outline, .pd-cb-input, .qcb-input')) return true;
        return false;
    }

    function createTouchRipple(x, y) {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            left: ${x - 15}px;
            top: ${y - 15}px;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            background: rgba(124, 58, 237, 0.35);
            border: 2px solid rgba(196, 181, 253, 0.9);
            pointer-events: none;
            z-index: 999999;
            transform: scale(0.5);
            opacity: 1;
            transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease-out;
        `;
        document.body.appendChild(ripple);
        requestAnimationFrame(() => {
            ripple.style.transform = 'scale(2.2)';
            ripple.style.opacity = '0';
        });
        setTimeout(() => ripple.remove(), 450);
    }

    let lastTouchEventMs = 0;
    let touchStartMeta = null;
    function trackInteraction(e) {
        const isTouch = e.type === 'touchend' || e.type === 'touchstart';
        if (isTouch) {
            lastTouchEventMs = Date.now();
        } else if (e.type === 'mousedown' && (Date.now() - lastTouchEventMs < 750)) {
            return; // Ignore compatibility mousedown emitted after touch on mobile
        }
        const point = isTouch ? (e.changedTouches && e.changedTouches[0] || e.touches && e.touches[0]) : e;
        if (!point) return;

        const x = point.clientX;
        const y = point.clientY;
        const pageY = window.scrollY + y;
        const xPercent = Math.round((x / window.innerWidth) * 100);

        const target = e.target;
        const interactive = isInteractive(target);
        
        // Detect dead clicks (rapid double/triple tap on non-interactive element)
        const now = Date.now();
        const isDead = !interactive && (now - lastTapTime < 500) && (lastTapTarget === target);
        lastTapTime = now;
        lastTapTarget = target;

        // Visual feedback ripple
        createTouchRipple(x, pageY);

        const eventData = {
            pageUrl: window.location.pathname || '/',
            elementTag: target.tagName.toLowerCase(),
            elementId: target.id || '',
            elementSelector: buildSelector(target),
            elementText: (target.innerText || target.value || '').trim().substring(0, 40),
            clickXPercent: xPercent,
            clickYPage: Math.round(pageY),
            screenWidth: window.innerWidth,
            screenHeight: window.innerHeight,
            deviceType: isTouch ? 'Mobile Touch' : 'Desktop Mouse',
            isTouchDevice: isTouch || ('ontouchstart' in window),
            isDeadClick: isDead,
            timestamp: new Date().toISOString()
        };

        eventBuffer.push(eventData);

        // Store locally for admin heatmap rendering
        try {
            const localEvents = JSON.parse(localStorage.getItem('kimi_analytics_events') || '[]');
            localEvents.push(eventData);
            if (localEvents.length > 500) localEvents.shift();
            localStorage.setItem('kimi_analytics_events', JSON.stringify(localEvents));
        } catch(err) {}

        // Real-time parent window communication (if running inside admin heatmap iframe)
        try {
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'KIMI_TOUCH_EVENT', eventData }, '*');
            }
        } catch(err) {}

        flushBuffer();
    }

    async function flushBuffer(useBeacon = false) {
        if (eventBuffer.length === 0) return;
        const payload = [...eventBuffer];
        eventBuffer = [];
        const bodyStr = JSON.stringify({ events: payload });
        if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
            try {
                const blob = new Blob([bodyStr], { type: 'application/json' });
                if (navigator.sendBeacon('/api/analytics/events', blob)) return;
            } catch (e) {}
        }
        try {
            await fetch('/api/analytics/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                keepalive: true,
                body: bodyStr
            });
        } catch(e) {}
    }

    // Log 1 lightweight pageview on load so 0-click Google Ads bounces are visible
    try {
        const sp = new URLSearchParams(window.location.search);
        const gclid = sp.get('gclid');
        const utmSrc = sp.get('utm_source');
        const stored = JSON.parse(sessionStorage.getItem('kimi_ad_attribution') || 'null');
        const isPaid = Boolean(gclid || (stored && stored.gclid) || /google|ads|ppc|cpc/i.test(utmSrc || (stored && stored.utm_medium) || ''));
        const touchCapable = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
        eventBuffer.push({
            pageUrl: window.location.pathname || '/',
            elementTag: 'pageview',
            elementId: 'initial_view',
            elementSelector: 'pageview',
            elementText: isPaid ? ('google_ads|' + (gclid || (stored && stored.gclid) || utmSrc || 'paid')) : 'organic_or_direct',
            clickXPercent: 50,
            clickYPage: 0,
            screenWidth: window.innerWidth,
            screenHeight: window.innerHeight,
            deviceType: touchCapable && window.innerWidth <= 900 ? 'Mobile Touch' : 'Desktop Mouse',
            isTouchDevice: touchCapable && window.innerWidth <= 900,
            isDeadClick: false,
            timestamp: new Date().toISOString()
        });
    } catch (e) {}

    window.addEventListener('touchstart', (e) => {
        const pt = e.touches && e.touches[0];
        if (!pt) return;
        touchStartMeta = { x: pt.clientX, y: pt.clientY, t: Date.now() };
    }, { passive: true });
    window.addEventListener('touchend', (e) => {
        if (!touchStartMeta) return;
        const pt = e.changedTouches && e.changedTouches[0];
        if (!pt) { touchStartMeta = null; return; }
        const dx = Math.abs(pt.clientX - touchStartMeta.x);
        const dy = Math.abs(pt.clientY - touchStartMeta.y);
        const dt = Date.now() - touchStartMeta.t;
        touchStartMeta = null;
        if (dx < 12 && dy < 12 && dt < 650) {
            trackInteraction(e);
        }
    }, { passive: true });
    window.addEventListener('mousedown', trackInteraction, { passive: true });
    window.addEventListener('pagehide', () => flushBuffer(true));
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') flushBuffer(true);
    });
    setInterval(() => flushBuffer(false), 3000);
    setTimeout(() => flushBuffer(false), 600);
})();

// Shared WhatsApp dispatcher (never fails silently on popup-blocked browsers)
function dispatchToWhatsApp(waUrl) {
    let opened = false;
    try {
        const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
        if (win && !win.closed && typeof win.closed !== 'undefined') {
            opened = true;
        }
    } catch (e) {}

    if (!opened) {
        window.location.href = waUrl;
    }
    return opened;
}

function getStoredAttribution() {
    try {
        return JSON.parse(sessionStorage.getItem('kimi_ad_attribution') || 'null');
    } catch (e) {
        return null;
    }
}

function normalizeLeadPhoneDigits(rawPhone) {
    let digits = String(rawPhone || '').replace(/[^0-9]/g, '');
    if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2);
    if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1);
    return digits;
}

async function submitLeadRecord({ name, phone, email = '', requirement = '', propertyTitle = '', location = 'Nagpur', type = 'Callback Lead', label = 'Lead Form', method = 'callback_form', waLines = [] }) {
    const cleanName = String(name || '').trim();
    const rawPhone = String(phone || '').trim();
    const digits = normalizeLeadPhoneDigits(rawPhone);
    if (!cleanName || digits.length < 10) {
        return { ok: false, error: 'Please enter your name and a valid 10-digit mobile number.' };
    }

    const attribution = getStoredAttribution();
    const waMessage = waLines.length > 0
        ? waLines.join('\n')
        : `*New Lead Inquiry — KIMI Properties*\n\n*Name:* ${cleanName}\n*Phone:* ${rawPhone}\n*Requirement:* ${requirement || propertyTitle || 'Nagpur Property'}\n*Page:* ${window.location.href}`;
    const waUrl = `https://wa.me/919696976950?text=${encodeURIComponent(waMessage)}`;

    try {
        const leads = JSON.parse(localStorage.getItem('kimi_contact_leads') || '[]');
        leads.unshift({ name: cleanName, phone: rawPhone, email, requirement: requirement || propertyTitle, propertyTitle, location, type, source: window.location.pathname || '/', attribution, timestamp: new Date().toISOString() });
        if (leads.length > 100) leads.pop();
        localStorage.setItem('kimi_contact_leads', JSON.stringify(leads));
    } catch (e) {}

    let savedRemote = false;
    try {
        const res = await fetch(getApiUrl('/api/contact/submit'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            keepalive: true,
            body: JSON.stringify({
                name: cleanName,
                phone: rawPhone,
                email,
                requirement: requirement || propertyTitle,
                propertyTitle,
                location,
                type,
                source: window.location.pathname || '/',
                attribution
            })
        });
        savedRemote = res.ok;
    } catch (e) {}

    if (typeof gtag === 'function') {
        gtag('event', 'generate_lead', {
            event_category: 'Lead Engagement',
            event_label: label,
            method,
            value: 1,
            currency: 'INR',
            transport_type: 'beacon'
        });
        gtag('event', 'contact', {
            event_category: 'Lead Engagement',
            event_label: label,
            method,
            transport_type: 'beacon'
        });
    }
    fireGoogleAdsLeadConversion(label, method);
    try { localStorage.setItem('kimi_30s_lead_done', '1'); } catch (e) {}

    return { ok: true, savedRemote, waUrl, name: cleanName, phone: rawPhone };
}

window.focusPropertyCallbackForm = function() {
    const box = document.getElementById('pd-callback-box');
    const input = document.getElementById('pd-cb-name');
    if (box) {
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        box.style.transition = 'box-shadow 0.25s ease, border-color 0.25s ease';
        box.style.borderColor = '#1D4ED8';
        box.style.boxShadow = '0 0 0 4px rgba(37, 99, 235, 0.18)';
        setTimeout(() => {
            box.style.borderColor = '';
            box.style.boxShadow = '';
        }, 1600);
    }
    if (input) setTimeout(() => input.focus(), 250);
};

// Inline Property-Detail Callback Handler (/listings/...)
window.handlePropertyCallbackSubmit = function(event) {
    event.preventDefault();
    const nameEl = document.getElementById('pd-cb-name');
    const phoneEl = document.getElementById('pd-cb-phone');
    const submitBtn = document.getElementById('pd-cb-submit');
    const feedbackEl = document.getElementById('pd-cb-feedback');
    const titleEl = document.getElementById('pd-name');
    const locEl = document.getElementById('pd-crumb-title');
    if (!nameEl || !phoneEl) return false;

    const propTitle = (titleEl && titleEl.textContent || (locEl && locEl.textContent) || document.title || '').trim();
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
    }

    submitLeadRecord({
        name: nameEl.value,
        phone: phoneEl.value,
        propertyTitle: propTitle,
        requirement: `Callback & papers requested for: ${propTitle}`,
        location: 'Nagpur',
        type: 'Listing Callback Request',
        label: 'Listing Callback - ' + propTitle.slice(0, 50),
        method: 'property_callback',
        waLines: [
            '*Property Callback Request — KIMI Properties*',
            '',
            `*Name:* ${nameEl.value.trim()}`,
            `*Phone:* ${phoneEl.value.trim()}`,
            `*Property:* ${propTitle}`,
            `*Link:* ${window.location.href}`
        ]
    }).then(result => {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Get Callback & Papers →';
        }
        if (!feedbackEl) return;
        if (!result.ok) {
            feedbackEl.className = 'pd-cb-feedback is-error';
            feedbackEl.textContent = result.error;
            return;
        }
        feedbackEl.className = 'pd-cb-feedback is-success';
        feedbackEl.innerHTML = `<strong>✓ Callback Scheduled!</strong> Our Nagpur advisor will call <strong>${result.phone}</strong> shortly.<a href="${result.waUrl}" target="_blank" rel="noopener noreferrer" class="pd-cb-wa-followup">Open WhatsApp Chat Too →</a>`;
        const formEl = document.getElementById('pd-callback-form');
        if (formEl) formEl.reset();
    });
    return false;
};

// Reusable Inline Quick-Callback Bar Handler (/, /properties, /guides/...)
window.handleQuickCallbackSubmit = function(event) {
    event.preventDefault();
    const form = event.target;
    const nameEl = form.querySelector('input[name="name"]');
    const phoneEl = form.querySelector('input[name="phone"]');
    const submitBtn = form.querySelector('button[type="submit"]');
    const wrap = form.closest('.quick-callback-strip');
    const feedbackEl = wrap ? wrap.querySelector('.qcb-feedback') : null;
    if (!nameEl || !phoneEl) return false;

    const ctxBase = form.getAttribute('data-cb-context') || document.title || 'Nagpur Property';
    const activeCat = document.querySelector('#category-subsections-bar .cat-tab-btn.active')?.getAttribute('data-category');
    const activeLoc = document.getElementById('location-filter')?.value;
    const filterNotes = [];
    if (activeCat && activeCat !== 'all') filterNotes.push(`Category: ${activeCat}`);
    if (activeLoc && activeLoc !== 'all') filterNotes.push(`Location: ${activeLoc}`);
    const requirementText = filterNotes.length > 0 ? `${ctxBase} (${filterNotes.join(', ')})` : ctxBase;

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
    }

    submitLeadRecord({
        name: nameEl.value,
        phone: phoneEl.value,
        requirement: requirementText,
        location: (activeLoc && activeLoc !== 'all') ? activeLoc : 'Nagpur',
        type: 'Quick Callback Strip',
        label: 'Quick Callback - ' + ctxBase.slice(0, 45),
        method: 'quick_callback',
        waLines: [
            '*Quick Callback Request — KIMI Properties*',
            '',
            `*Name:* ${nameEl.value.trim()}`,
            `*Phone:* ${phoneEl.value.trim()}`,
            `*Interest:* ${requirementText}`,
            `*Page:* ${window.location.href}`
        ]
    }).then(result => {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Request Callback →';
        }
        if (!feedbackEl) return;
        if (!result.ok) {
            feedbackEl.className = 'qcb-feedback is-error';
            feedbackEl.textContent = result.error;
            return;
        }
        feedbackEl.className = 'qcb-feedback is-success';
        feedbackEl.innerHTML = `<span><strong>✓ Request received!</strong> Our Nagpur advisor will call <strong>${result.phone}</strong> shortly.</span><a href="${result.waUrl}" target="_blank" rel="noopener noreferrer" class="qcb-wa-btn">Chat on WhatsApp →</a>`;
        form.reset();
    });
    return false;
};

// Free Property Valuation Lead Handler
window.handleValuationSubmit = function(event) {
    event.preventDefault();
    const nameEl = document.getElementById('val-name');
    const phoneEl = document.getElementById('val-phone');
    const locEl = document.getElementById('val-location');
    const form = document.getElementById('valuation-form');
    const successMsg = document.getElementById('valuation-success-msg');
    if (!nameEl || !phoneEl || !locEl) return;

    const locVal = locEl.value.trim() || 'Nagpur';
    submitLeadRecord({
        name: nameEl.value,
        phone: phoneEl.value,
        requirement: 'Free Property Valuation in ' + locVal,
        location: locVal,
        type: 'Valuation Lead',
        label: 'Valuation Form - ' + locVal,
        method: 'valuation_form',
        waLines: [
            '*New Property Valuation Lead — KIMI Properties*',
            '',
            `*Name:* ${nameEl.value.trim()}`,
            `*Phone:* ${phoneEl.value.trim()}`,
            `*Location:* ${locVal}`,
            `*Source:* ${window.location.href}`
        ]
    }).then(result => {
        if (!result.ok) {
            alert(result.error);
            return;
        }
        if (form) form.style.display = 'none';
        if (successMsg) {
            successMsg.style.display = 'block';
            let waFallbackBtn = successMsg.querySelector('.val-wa-continue');
            if (!waFallbackBtn) {
                waFallbackBtn = document.createElement('a');
                waFallbackBtn.className = 'val-wa-continue';
                waFallbackBtn.style.cssText = 'display:inline-flex;align-items:center;gap:8px;margin-top:14px;padding:10px 18px;border-radius:10px;background:#25D366;color:#fff;font-weight:700;font-size:14px;text-decoration:none;';
                waFallbackBtn.target = '_blank';
                waFallbackBtn.rel = 'noopener noreferrer';
                waFallbackBtn.textContent = 'Send Lead on WhatsApp →';
                successMsg.appendChild(waFallbackBtn);
            }
            waFallbackBtn.href = result.waUrl;
        }
        dispatchToWhatsApp(result.waUrl);
    });
};

// Track Property Card Click in GA4
window.trackPropertyClick = function(id, name) {
    if (typeof gtag === 'function') {
        gtag('event', 'select_item', {
            item_list_name: 'Property Listings',
            items: [{
                item_id: id,
                item_name: name
            }],
            transport_type: 'beacon'
        });
    }
};

// WhatsApp Contact Form Lead Handler
window.handleContactSubmit = function(event) {
    event.preventDefault();
    const form = event.target;
    const fnameEl = document.getElementById('contact-fname');
    const lnameEl = document.getElementById('contact-lname');
    const phoneEl = document.getElementById('contact-phone');
    const emailEl = document.getElementById('contact-email');
    const msgEl = document.getElementById('contact-message');
    if (!fnameEl || !phoneEl || !msgEl) return;

    const fullName = `${fnameEl.value.trim()} ${lnameEl ? lnameEl.value.trim() : ''}`.trim();
    const email = emailEl ? emailEl.value.trim() : '';
    const message = msgEl.value.trim();
    if (!fullName || !phoneEl.value.trim()) return;

    submitLeadRecord({
        name: fullName,
        phone: phoneEl.value,
        email,
        requirement: message,
        type: 'Contact Form Inquiry',
        label: 'Contact Form Inquiry',
        method: 'contact_form',
        waLines: [
            '*New Lead Inquiry — KIMI Properties*',
            '',
            `*Name:* ${fullName}`,
            `*Phone:* ${phoneEl.value.trim()}`,
            `*Email:* ${email || 'Not provided'}`,
            `*Requirement:* ${message}`,
            `*Page:* ${window.location.href}`
        ]
    }).then(result => {
        if (!result.ok) {
            alert(result.error);
            return;
        }
        let statusBox = document.getElementById('contact-wa-feedback');
        if (!statusBox && form && form.parentElement) {
            statusBox = document.createElement('div');
            statusBox.id = 'contact-wa-feedback';
            statusBox.style.cssText = 'margin-top:14px;padding:14px 16px;border-radius:12px;background:#ECFDF5;border:1px solid #A7F3D0;color:#065F46;font-size:14px;display:flex;flex-direction:column;gap:8px;';
            form.parentElement.appendChild(statusBox);
        }
        if (statusBox) {
            statusBox.innerHTML = `<strong>✓ Inquiry saved! Our advisor will call you shortly.</strong><a href="${result.waUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;justify-content:center;padding:9px 14px;border-radius:8px;background:#25D366;color:#FFFFFF;font-weight:700;text-decoration:none;width:fit-content;">Open WhatsApp Chat →</a>`;
        }
        form.reset();
        dispatchToWhatsApp(result.waUrl);
    });
};

function fireGoogleAdsLeadConversion(label, method) {
    if (typeof window.clarity === 'function') {
        try {
            window.clarity('set', 'lead_method', String(method || 'unknown'));
            window.clarity('event', 'lead_' + String(method || 'action'));
        } catch (e) {}
    }
    if (typeof gtag !== 'function') return;
    gtag('event', 'ads_conversion_Contact_Us_1', {
        event_category: 'Google Ads Lead',
        event_label: label,
        method: method,
        transport_type: 'beacon'
    });
}

// Delayed-navigation helper matching Google Ads Click conversion snippet
window.gtagSendEvent = function(url) {
    var callback = function () {
        if (typeof url === 'string') {
            window.location = url;
        }
    };
    if (typeof gtag === 'function') {
        gtag('event', 'ads_conversion_Contact_Us_1', {
            event_callback: callback,
            event_timeout: 2000
        });
    } else {
        callback();
    }
    return false;
};

// Auto-track WhatsApp & Phone Call conversions in GA4 + Google Ads
document.addEventListener('click', function(e) {
    const target = e.target.closest('a');
    if (!target) return;
    const href = target.getAttribute('href') || '';
    if (typeof gtag === 'function') {
        if (href.startsWith('tel:')) {
            gtag('event', 'contact', {
                event_category: 'Lead Engagement',
                event_label: 'Phone Call: ' + href.replace('tel:', ''),
                method: 'phone',
                transport_type: 'beacon'
            });
            gtag('event', 'generate_lead', {
                event_category: 'Lead Engagement',
                event_label: 'Phone Call Click',
                method: 'phone',
                value: 1,
                currency: 'INR',
                transport_type: 'beacon'
            });
            fireGoogleAdsLeadConversion('Phone Call Click', 'phone');
        } else if ((href.includes('wa.me') || href.includes('whatsapp.com')) && !target.classList.contains('guide-share-wa') && !href.includes('wa.me/?text=')) {
            gtag('event', 'generate_lead', {
                event_category: 'Lead Engagement',
                event_label: 'WhatsApp Chat Click',
                method: 'whatsapp',
                value: 1,
                currency: 'INR',
                transport_type: 'beacon'
            });
            gtag('event', 'contact', {
                event_category: 'Lead Engagement',
                event_label: 'WhatsApp Chat Initiated',
                method: 'whatsapp',
                transport_type: 'beacon'
            });
            fireGoogleAdsLeadConversion('WhatsApp Lead Click', 'whatsapp');
        }
    }
}, { passive: true });

function init30sEngagementPrompt() {
    if (window.location.pathname.includes('admin')) return;
    try {
        if (sessionStorage.getItem('kimi_30s_dismissed') === '1') return;
        if (localStorage.getItem('kimi_30s_lead_done') === '1') return;
    } catch (e) {}

    const now = Date.now();
    let visitStart = now;
    try {
        const storedStart = parseInt(sessionStorage.getItem('kimi_visit_start_ts') || '', 10);
        if (Number.isFinite(storedStart) && storedStart > 0 && now - storedStart < 3600000) {
            visitStart = storedStart;
        } else {
            sessionStorage.setItem('kimi_visit_start_ts', String(now));
        }
    } catch (e) {}

    const elapsed = Math.max(0, now - visitStart);
    const waitMs = Math.max(4000, 30000 - elapsed);
    let shown = false;

    const isVisitorBusy = () => {
        const active = document.activeElement;
        if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return true;
        const lightbox = document.getElementById('pd-lightbox');
        if (lightbox && lightbox.style.display === 'flex') return true;
        const navDrawer = document.getElementById('nav-links') || document.querySelector('.nav-links');
        if (navDrawer && navDrawer.classList.contains('active')) return true;
        return false;
    };

    const showPrompt = () => {
        if (shown) return;
        try {
            if (sessionStorage.getItem('kimi_30s_dismissed') === '1') return;
            if (localStorage.getItem('kimi_30s_lead_done') === '1') return;
        } catch (e) {}

        if (isVisitorBusy()) {
            setTimeout(showPrompt, 5000);
            return;
        }
        shown = true;

        const pageTitle = (document.title || 'Nagpur Property').split('|')[0].trim();
        const waText = encodeURIComponent(`Hello KIMI Properties! I was browsing "${pageTitle}" and would like help finding the best property for my requirement.`);

        const overlay = document.createElement('div');
        overlay.id = 'kimi-30s-overlay';
        overlay.className = 'kimi-30s-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'kimi-30s-heading');

        const modal = document.createElement('div');
        modal.className = 'kimi-30s-modal';

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'kimi-30s-close';
        closeBtn.setAttribute('aria-label', 'Close call prompt');
        closeBtn.textContent = '\u00d7';

        const badge = document.createElement('div');
        badge.className = 'kimi-30s-badge';
        badge.textContent = 'Nagpur & Butibori MIDC Experts';

        const heading = document.createElement('h2');
        heading.id = 'kimi-30s-heading';
        heading.className = 'kimi-30s-title';
        heading.textContent = 'Call us to get the best property of your need.';

        const sub = document.createElement('p');
        sub.className = 'kimi-30s-sub';
        sub.textContent = 'Tell us your plot size, budget, or shed requirement — speak directly with KIMI Properties for verified & off-market deals.';

        const ctaRow = document.createElement('div');
        ctaRow.className = 'kimi-30s-cta-row';

        const callLink = document.createElement('a');
        callLink.id = 'kimi-30s-call-btn';
        callLink.className = 'kimi-30s-call-btn';
        callLink.href = 'tel:+919696976950';
        callLink.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg><span>Call Now: +91 96969 76950</span>';

        const waLink = document.createElement('a');
        waLink.id = 'kimi-30s-wa-btn';
        waLink.className = 'kimi-30s-wa-btn';
        waLink.href = `https://wa.me/919696976950?text=${waText}`;
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        waLink.textContent = 'WhatsApp Us \u2192';

        ctaRow.appendChild(callLink);
        ctaRow.appendChild(waLink);

        const divider = document.createElement('div');
        divider.className = 'kimi-30s-divider';
        divider.textContent = 'or request a 5-min callback';

        const form = document.createElement('form');
        form.id = 'kimi-30s-form';
        form.innerHTML = '<div class="kimi-30s-form-row"><input id="kimi-30s-name" type="text" class="kimi-30s-input" placeholder="Your Name *" required><input id="kimi-30s-phone" type="tel" class="kimi-30s-input" placeholder="Mobile Number *" required><button id="kimi-30s-submit" type="submit" class="kimi-30s-submit">Callback</button></div><div id="kimi-30s-feedback" class="kimi-30s-feedback" role="status" aria-live="polite"></div>';

        modal.appendChild(closeBtn);
        modal.appendChild(badge);
        modal.appendChild(heading);
        modal.appendChild(sub);
        modal.appendChild(ctaRow);
        modal.appendChild(divider);
        modal.appendChild(form);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        const previousFocus = document.activeElement;
        requestAnimationFrame(() => {
            overlay.classList.add('is-open');
            try { callLink.focus({ preventScroll: true }); } catch (e) {}
        });

        if (typeof window.clarity === 'function') {
            try { window.clarity('event', 'prompt_30s_shown'); } catch (e) {}
        }

        const dismissModal = (reason) => {
            try { sessionStorage.setItem('kimi_30s_dismissed', '1'); } catch (e) {}
            if (reason && typeof window.clarity === 'function') {
                try { window.clarity('event', reason); } catch (e) {}
            }
            overlay.classList.remove('is-open');
            document.removeEventListener('keydown', onKeyDown);
            setTimeout(() => {
                if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
                if (previousFocus && typeof previousFocus.focus === 'function') {
                    try { previousFocus.focus({ preventScroll: true }); } catch (e) {}
                }
            }, 250);
        };

        const onKeyDown = (e) => {
            if (e.key === 'Escape') dismissModal('prompt_30s_dismissed');
        };
        document.addEventListener('keydown', onKeyDown);

        closeBtn.addEventListener('click', () => dismissModal('prompt_30s_dismissed'));
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) dismissModal('prompt_30s_dismissed');
        });
        callLink.addEventListener('click', () => {
            try { sessionStorage.setItem('kimi_30s_dismissed', '1'); } catch (e) {}
            if (typeof window.clarity === 'function') {
                try { window.clarity('event', 'prompt_30s_call_click'); } catch (e) {}
            }
        });
        waLink.addEventListener('click', () => {
            try { sessionStorage.setItem('kimi_30s_dismissed', '1'); } catch (e) {}
            if (typeof window.clarity === 'function') {
                try { window.clarity('event', 'prompt_30s_wa_click'); } catch (e) {}
            }
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nameEl = document.getElementById('kimi-30s-name');
            const phoneEl = document.getElementById('kimi-30s-phone');
            const submitEl = document.getElementById('kimi-30s-submit');
            const feedbackEl = document.getElementById('kimi-30s-feedback');
            if (!nameEl || !phoneEl) return;

            if (submitEl) {
                submitEl.disabled = true;
                submitEl.textContent = 'Saving...';
            }

            const result = await submitLeadRecord({
                name: nameEl.value,
                phone: phoneEl.value,
                requirement: `30s Call Prompt (${pageTitle})`,
                propertyTitle: pageTitle,
                type: '30s Call Prompt Callback',
                label: '30s Modal Callback',
                method: 'modal_30s_callback',
                waLines: [
                    '*New Callback Request — KIMI Properties (30s Prompt)*',
                    '',
                    `*Name:* ${nameEl.value.trim()}`,
                    `*Mobile:* ${phoneEl.value.trim()}`,
                    `*Page:* ${window.location.href}`
                ]
            });

            if (submitEl) {
                submitEl.disabled = false;
                submitEl.textContent = 'Callback';
            }

            if (!result.ok) {
                if (feedbackEl) {
                    feedbackEl.className = 'kimi-30s-feedback is-error';
                    feedbackEl.textContent = result.error;
                }
                return;
            }

            try { sessionStorage.setItem('kimi_30s_dismissed', '1'); } catch (err) {}
            form.reset();
            if (feedbackEl) {
                feedbackEl.className = 'kimi-30s-feedback is-success';
                feedbackEl.innerHTML = '';
                const msg = document.createElement('span');
                msg.textContent = `Request saved! We will call ${result.phone} shortly.`;
                const sendWa = document.createElement('a');
                sendWa.className = 'qcb-wa-btn';
                sendWa.href = result.waUrl;
                sendWa.target = '_blank';
                sendWa.rel = 'noopener noreferrer';
                sendWa.textContent = 'Open WhatsApp \u2192';
                feedbackEl.appendChild(msg);
                feedbackEl.appendChild(sendWa);
            }
        });
    };

    setTimeout(showPrompt, waitMs);
}


