/**
 * Shared SSR & Pre-render HTML helper for KIMI Properties.
 * Used by both server.js (live Express SSR) and scripts/prerender.js (Vercel static SSR).
 */
const {
    escapeHtml,
    slugifyProperty,
    normalizeImageFallback,
    normalizeIndianWhatsapp,
    resolveNagpurLocality,
    formatCleanAddress,
    cleanPropertyTitle,
    formatPrice,
    parseNumericPriceINR,
    stripEmojis,
    formatShortPrice,
    formatSeoTitle,
    formatSeoDescription,
    renderPropertyCardHTML,
    matchesPropertySegment,
    matchesButiboriProperty,
    orderButiboriProperties,
    sortSegmentedEntries,
    renderCommercialCtaCardHTML
} = require('../property-helpers');

const DEFAULT_CORRIDOR_SLUGS = [
    'butibori-midc-properties',
    'hingna-midc-properties',
    'industrial-properties-nagpur',
    'warehouse-godown-nagpur',
    'agricultural-land-nagpur',
    'residential-properties-nagpur',
    'commercial-properties-nagpur'
];

function resolvePropertyHub(prop) {
    const text = `${(prop && prop.name) || ''} ${(prop && prop.location) || ''} ${(prop && prop.address) || ''} ${(prop && prop.category) || ''}`.toLowerCase();
    if (/warehouse|godown|godoun|pre-leased|samruddhi|dhamangaon/i.test(text)) {
        return {
            slug: 'warehouse-godown-nagpur',
            label: 'Warehouses & Godowns',
            secondary: { slug: 'butibori-midc-properties', label: 'Butibori MIDC Properties' },
            guides: [
                { slug: 'butibori-midc-warehouse-rent-vs-buy', title: 'Rent a Shed vs Buy a Plot in Butibori MIDC (2026)' },
                { slug: 'midc-transfer-fee-bcc-power-dues-nagpur', title: 'MIDC Transfer Fees, BCC & Power Dues Audit' }
            ]
        };
    }
    if (/hingna|khadgaon|\bwadi\b/i.test(text)) {
        return {
            slug: 'hingna-midc-properties',
            label: 'Hingna MIDC Properties',
            secondary: { slug: 'industrial-properties-nagpur', label: 'All Nagpur Industrial' },
            guides: [
                { slug: 'butibori-vs-hingna-vs-wadi-industrial-land-2026', title: 'Butibori vs Hingna MIDC vs Khadgaon Wadi (2026)' },
                { slug: 'new-nagpur-ibfc-hingna-property-boom-2026', title: 'New Nagpur IBFC Hingna Corridor Ground Report' }
            ]
        };
    }
    if (matchesButiboriProperty(prop)) {
        return {
            slug: 'butibori-midc-properties',
            label: 'Butibori MIDC Properties',
            secondary: { slug: 'industrial-properties-nagpur', label: 'All Nagpur Industrial' },
            guides: [
                { slug: 'butibori-midc-warehouse-rent-vs-buy', title: 'Rent a Shed vs Buy a Plot in Butibori MIDC (2026)' },
                { slug: 'butibori-vs-hingna-vs-wadi-industrial-land-2026', title: 'Butibori vs Hingna MIDC vs Khadgaon Wadi Comparison' }
            ]
        };
    }
    if (matchesPropertySegment(prop, 'agricultural')) {
        return {
            slug: 'agricultural-land-nagpur',
            label: 'Agricultural Land in Nagpur',
            secondary: { slug: 'properties', label: 'All Nagpur Properties' },
            guides: [
                { slug: 'nagpur-7-12-satbara-scam-red-flags', title: '7 Red Flags on a Nagpur 7/12 Satbara Extract' },
                { slug: 'property-buying-checklist', title: 'Property Buying Checklist: 7/12, 8A & Title Search' }
            ]
        };
    }
    if (matchesPropertySegment(prop, 'residential')) {
        return {
            slug: 'residential-properties-nagpur',
            label: 'Residential Properties',
            secondary: { slug: 'properties', label: 'All Nagpur Properties' },
            guides: [
                { slug: 'best-residential-areas-nagpur', title: 'Best Residential Areas in Nagpur for Families' },
                { slug: 'home-loan-guide-nagpur', title: 'Home Loan & Bank Finance Guide for Nagpur Buyers' }
            ]
        };
    }
    if (matchesPropertySegment(prop, 'commercial')) {
        return {
            slug: 'commercial-properties-nagpur',
            label: 'Commercial Properties',
            secondary: { slug: 'warehouse-godown-nagpur', label: 'Warehouses & Pre-Leased Assets' },
            guides: [
                { slug: 'mihan-wardha-road-vs-hingna-roi', title: 'Wardha Road vs Hingna vs Umred ROI Comparison' },
                { slug: 'nagpur-investment-guide', title: 'Nagpur Property Investment Guide 2026' }
            ]
        };
    }
    if (matchesPropertySegment(prop, 'industrial')) {
        return {
            slug: 'industrial-properties-nagpur',
            label: 'Industrial Properties',
            secondary: { slug: 'butibori-midc-properties', label: 'Butibori MIDC Properties' },
            guides: [
                { slug: 'midc-transfer-fee-bcc-power-dues-nagpur', title: 'MIDC Transfer Fees, BCC & Power Dues Audit' },
                { slug: 'butibori-vs-hingna-vs-wadi-industrial-land-2026', title: 'Butibori vs Hingna MIDC vs Khadgaon Wadi (2026)' }
            ]
        };
    }
    return {
        slug: 'properties',
        label: 'Nagpur Properties',
        secondary: { slug: 'industrial-properties-nagpur', label: 'Industrial Properties in Nagpur' },
        guides: [
            { slug: 'nagpur-investment-guide', title: 'Nagpur Property Investment Guide 2026' },
            { slug: 'property-buying-checklist', title: 'Property Legal & 7/12 Verification Checklist' }
        ]
    };
}

function renderRelatedPropertyHubHTML(prop, allProperties = [], hubInfo) {
    const hub = hubInfo || resolvePropertyHub(prop);
    const selfId = String((prop && (prop._id || prop.id)) || '');
    const selfLoc = resolveNagpurLocality(prop).toLowerCase().split(',')[0].trim();
    const selfSeg = matchesPropertySegment(prop, 'agricultural') ? 'agricultural'
        : matchesPropertySegment(prop, 'residential') ? 'residential'
        : matchesPropertySegment(prop, 'commercial') ? 'commercial' : 'industrial';

    const candidates = (Array.isArray(allProperties) ? allProperties : [])
        .filter(item => String((item && (item._id || item.id)) || '') !== selfId)
        .map(item => {
            const loc = resolveNagpurLocality(item).toLowerCase();
            let score = 0;
            if (matchesPropertySegment(item, selfSeg)) score += 3;
            if (selfLoc && loc.includes(selfLoc)) score += 2;
            if (item.isFeatured) score += 1;
            if (item.isSoldOut) score -= 4;
            return { item, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(x => x.item);

    const cardsHtml = candidates.map(item => {
        const title = cleanPropertyTitle(item);
        const loc = resolveNagpurLocality(item);
        const price = formatShortPrice(item);
        const slug = slugifyProperty(item);
        const rawImg = (Array.isArray(item.images) && item.images[0]) || item.image;
        const img = normalizeImageFallback(rawImg);
        return `<a href="/listings/${escapeHtml(slug)}" class="pd-related-card">
            <img src="${escapeHtml(img)}" alt="${escapeHtml(title)} in ${escapeHtml(loc)}" class="pd-related-thumb" width="320" height="190" loading="lazy" decoding="async">
            <div class="pd-related-card-body">
                <span class="pd-related-price">${escapeHtml(price)}</span>
                <h3 class="pd-related-title">${escapeHtml(title)}</h3>
                <span class="pd-related-loc">${escapeHtml(loc)}</span>
            </div>
        </a>`;
    }).join('\n');

    const guideLinksHtml = (hub.guides || []).map(g =>
        `<a href="/guides/${escapeHtml(g.slug)}" class="pd-related-guide-pill">${escapeHtml(g.title)} &rarr;</a>`
    ).join('\n');

    return `<div class="pd-related-head">
        <div>
            <h2 class="pd-sec-heading" style="margin-bottom:4px;">Similar Verified ${escapeHtml(hub.label)}</h2>
            <p class="pd-related-sub">Compare clear-title alternatives &amp; explore <a href="/${escapeHtml(hub.slug)}">all ${escapeHtml(hub.label.toLowerCase())}</a> or <a href="/${escapeHtml(hub.secondary.slug)}">${escapeHtml(hub.secondary.label)}</a>.</p>
        </div>
        <a href="/${escapeHtml(hub.slug)}" class="browse-link">Explore Hub <span class="arrow">&rarr;</span></a>
    </div>
    ${cardsHtml ? `<div class="pd-related-grid">${cardsHtml}</div>` : ''}
    <div class="pd-related-guides-row">
        <span class="pd-related-guides-label">Buyer Due-Diligence Guides:</span>
        ${guideLinksHtml}
    </div>`;
}

function renderPropertyDetailHTML(prop, templateHtml, allProperties = []) {
    const slug = slugifyProperty(prop);
    const canonicalUrl = `https://www.kimiproperties.in/listings/${slug}`;
    const resolvedLoc = resolveNagpurLocality(prop);
    const cleanTitle = cleanPropertyTitle(prop);
    const hubInfo = resolvePropertyHub(prop);
    const hubUrl = `https://www.kimiproperties.in/${hubInfo.slug}`;
    const isRent = prop.purpose === 'Rent' ||
        (prop.category && prop.category.toLowerCase().includes('rental')) ||
        prop.transactionType === 'Rental';

    const pageTitle = formatSeoTitle(prop);
    const metaDesc = formatSeoDescription(prop);
    const images = (Array.isArray(prop.images) && prop.images.length > 0)
        ? prop.images.map(normalizeImageFallback)
        : [normalizeImageFallback(prop.image)];
    const primaryImg = images[0];
    const absPrimaryImg = primaryImg.startsWith('http') ? primaryImg : `https://www.kimiproperties.in${primaryImg}`;
    const priceVal = formatPrice(prop.price, prop) || 'Contact for Price';
    const isDualSsr = /sale\s*&\s*rent/i.test(prop.name || '') || /Rent:.*Sale Price:/i.test(prop.price || '');
    const priceUnitVal = prop.priceUnit || (isRent && !isDualSsr && !/month|\/mo|rent:/i.test(priceVal) ? ' / month' : '');
    const cleanSchemaDesc = stripEmojis(prop.description || '') || metaDesc;
    const numericPrice = parseNumericPriceINR(prop.price);

    const listingSchema = {
        "@context": "https://schema.org",
        "@type": "RealEstateListing",
        "@id": `${canonicalUrl}#listing`,
        "name": cleanTitle,
        "description": cleanSchemaDesc,
        "url": canonicalUrl,
        "image": absPrimaryImg,
        "datePosted": prop.createdAt || "2026-11-27T00:00:00.000Z",
        "offers": {
            "@type": "Offer",
            "price": numericPrice,
            "priceCurrency": "INR",
            "availability": prop.isSoldOut ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
            "seller": {
                "@type": "RealEstateAgent",
                "name": "KIMI Properties",
                "url": "https://www.kimiproperties.in",
                "telephone": "+919696976950"
            }
        },
        "address": {
            "@type": "PostalAddress",
            "addressLocality": resolvedLoc,
            "addressRegion": "Maharashtra",
            "addressCountry": "IN"
        }
    };

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.kimiproperties.in/" },
            { "@type": "ListItem", "position": 2, "name": hubInfo.label, "item": hubUrl },
            { "@type": "ListItem", "position": 3, "name": cleanTitle, "item": canonicalUrl }
        ]
    };

    let out = templateHtml;
    out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(pageTitle)}</title>`);
    out = out.replace(/<meta name="robots" content="[^"]*">/i, '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">');
    out = out.replace(/<meta name="description" content="[^"]*">/i, `<meta name="description" content="${escapeHtml(metaDesc)}">`);
    out = out.replace(/<link rel="canonical" href="[^"]*">/i, `<link rel="canonical" href="${canonicalUrl}">`);
    out = out.replace(/<meta property="og:title" content="[^"]*">/i, `<meta property="og:title" content="${escapeHtml(pageTitle)}">`);
    out = out.replace(/<meta property="og:description" content="[^"]*">/i, `<meta property="og:description" content="${escapeHtml(metaDesc)}">`);
    out = out.replace(/<meta property="og:image" content="[^"]*">/i, `<meta property="og:image" content="${escapeHtml(absPrimaryImg)}">`);
    out = out.replace(/<meta name="twitter:title" content="[^"]*">/i, `<meta name="twitter:title" content="${escapeHtml(pageTitle)}">`);
    out = out.replace(/<meta name="twitter:description" content="[^"]*">/i, `<meta name="twitter:description" content="${escapeHtml(metaDesc)}">`);
    out = out.replace(/<meta name="twitter:image" content="[^"]*">/i, `<meta name="twitter:image" content="${escapeHtml(absPrimaryImg)}">`);

    out = out.replace(
        /<script type="application\/ld\+json">[\s\S]*?"BreadcrumbList"[\s\S]*?<\/script>/i,
        `<script type="application/ld+json">\n${JSON.stringify(breadcrumbSchema, null, 2)}\n</script>\n<script type="application/ld+json" id="ssr-listing-schema">\n${JSON.stringify(listingSchema, null, 2)}\n</script>`
    );

    // Sync visible breadcrumb hub link with BreadcrumbList schema
    out = out.replace(
        /(<nav[^>]*id="pd-breadcrumb"[^>]*>[\s\S]*?<a href="\/properties">)Properties(<\/a>)/i,
        `<nav aria-label="Breadcrumb" class="breadcrumb-nav" id="pd-breadcrumb">\n            <a href="/">Home</a>\n            <span class="breadcrumb-sep">/</span>\n            <a href="/${escapeHtml(hubInfo.slug)}">${escapeHtml(hubInfo.label)}$2`
    );

    // Pre-render property highlight pills on SSR so mobile & desktop have 0 layout shift on hydration
    const purposeTagDetail = isRent ? 'FOR RENT' : 'FOR SALE';
    const defaultPills = [
        purposeTagDetail,
        prop.category,
        prop.status,
        resolvedLoc,
        prop.isCornerPlot ? 'Corner Plot' : '',
        prop.isNegotiable ? 'Negotiable' : ''
    ].filter(Boolean);
    const allPills = (Array.isArray(prop.highlights) && prop.highlights.length > 0)
        ? [purposeTagDetail, ...prop.highlights]
        : defaultPills;
    const pillsHtml = allPills.map(p => `<div class="pd-pill">${escapeHtml(p)}</div>`).join('');
    out = out.replace(
        /(<div class="pd-pills" id="pd-pills">)[\s\S]*?(<\/div>)/,
        `$1${pillsHtml}$2`
    );

    // Replace H1 title, breadcrumb, price, description, gallery in static HTML
    out = out.replace(
        /(<h1 class="pd-title" id="pd-name">)Loading\.\.\.(<\/h1>)/,
        `$1${escapeHtml(cleanTitle)}$2`
    );
    out = out.replace(
        /(<span class="breadcrumb-current" id="pd-crumb-title">)Property Details(<\/span>)/,
        `$1${escapeHtml(cleanTitle)}$2`
    );
    out = out.replace(/(<span class="pd-book-price" id="pd-book-price">)Loading\.\.\.(<\/span>)/, `$1${escapeHtml(priceVal)}$2`);
    out = out.replace(/(<span class="pd-book-unit" id="pd-book-unit">)(<\/span>)/, `$1${escapeHtml(priceUnitVal)}$2`);
    out = out.replace(/(<span class="pd-mobile-price" id="pd-mobile-price">)Loading\.\.\.(<\/span>)/, `$1${escapeHtml(priceVal)}$2`);
    out = out.replace(/(<span class="pd-mobile-unit" id="pd-mobile-unit">)(<\/span>)/, `$1${escapeHtml(priceUnitVal)}$2`);
    out = out.replace(/(<span id="pd-bd-rent"[^>]*>)-(<\/span>)/, `$1${escapeHtml(priceVal)}$2`);
    out = out.replace(/(<span id="pd-bd-total"[^>]*>)-(<\/span>)/, `$1${escapeHtml(priceVal)}$2`);
    out = out.replace(/(<span class="pd-quick-cta-price" id="pd-quick-price">)Loading\.\.\.(<\/span>)/, `$1${escapeHtml(priceVal)}$2`);
    out = out.replace(/(<span class="pd-quick-cta-unit" id="pd-quick-unit">)(<\/span>)/, `$1${escapeHtml(priceUnitVal)}$2`);

    const waNum = typeof normalizeIndianWhatsapp === 'function'
        ? normalizeIndianWhatsapp(prop.ownerWhatsapp || prop.ownerPhone, '919696976950')
        : '919696976950';
    const callHref = `tel:+${waNum}`;
    const waMsg = encodeURIComponent(`Hello KIMI Properties! I am interested in details and site visit for: "${cleanTitle}" in ${resolvedLoc}. Please share price and inspection schedule.`);
    const waHref = `https://wa.me/${waNum}?text=${waMsg}`;
    const siteVisitHref = `https://wa.me/${waNum}?text=${encodeURIComponent(`Hello KIMI Properties! I would like to schedule a site visit for: "${cleanTitle}" in ${resolvedLoc}.`)}`;
    for (const callId of ['pd-quick-call', 'pd-btn-call', 'pd-mobile-btn-call']) {
        out = out.replace(new RegExp(`(href=")[^"]*("\\s+id="${callId}")`), `$1${escapeHtml(callHref)}$2`);
    }
    for (const waId of ['pd-quick-wa', 'pd-btn-wa', 'pd-mobile-btn-wa']) {
        out = out.replace(new RegExp(`(href=")[^"]*("\\s+id="${waId}")`), `$1${escapeHtml(waHref)}$2`);
    }
    out = out.replace(/(id="pd-site-visit-wa"[^>]*href=")[^"]*(")/, `$1${escapeHtml(siteVisitHref)}$2`);

    const descText = prop.description || `${prop.category || 'Property'} in ${resolvedLoc} with verified documentation and road touch access. Contact KIMI Properties to inspect paperwork and visit the site.`;
    out = out.replace(/(<p class="pd-desc-text" id="pd-desc-text">)(<\/p>)/, `$1${escapeHtml(descText)}$2`);

    // Bake SSR primary image into gallery collage immediately for instant LCP without waiting on JS fetch
    let ssrGallery = `<div class="pd-gallery-hero" onclick="openLightbox(0)"><img src="${escapeHtml(primaryImg)}" alt="${escapeHtml(cleanTitle)} in ${escapeHtml(resolvedLoc)}" width="900" height="560" fetchpriority="high" decoding="async"><div class="pd-mobile-gallery-badge"><span>View ${images.length} Photos &gt;</span></div></div>`;
    if (images.length > 1) {
        ssrGallery += `<div class="pd-gallery-grid">`;
        for (let i = 1; i < Math.min(5, images.length); i++) {
            ssrGallery += `<div class="pd-gallery-thumb" onclick="openLightbox(${i})"><img src="${escapeHtml(images[i])}" alt="${escapeHtml(cleanTitle)} photo ${i + 1}" width="400" height="250" loading="lazy" decoding="async"></div>`;
        }
        ssrGallery += `</div>`;
    }
    out = out.replace(/(<div class="pd-gallery-collage" id="pd-gallery">)[\s\S]*?(<\/div>\s*<!-- (?:Instant Call & WhatsApp CTA|Main 2-Column Layout))/, `$1\n${ssrGallery}\n$2`);

    // Inject propertyId fallback marker so property-detail inline script always knows exact ID
    out = out.replace('<main class="pd-page">', `<main class="pd-page" data-ssr-id="${escapeHtml(String(prop._id || prop.id || ''))}">`);

    // Inject SSR Related Corridor Hub, Similar Listings & Guides inside .pd-left-col
    if (Array.isArray(allProperties) && allProperties.length > 0) {
        const relatedHtml = renderRelatedPropertyHubHTML(prop, allProperties, hubInfo);
        out = out.replace(
            /<!-- SSR:RELATED:START -->[\s\S]*?<!-- SSR:RELATED:END -->/,
            `<!-- SSR:RELATED:START -->\n${relatedHtml}\n<!-- SSR:RELATED:END -->`
        );
    }

    return out;
}

function renderSitemapXML(properties = [], today = new Date().toISOString().slice(0, 10), guideSlugs = null, corridorSlugs = null) {
    const slugs = Array.isArray(guideSlugs) && guideSlugs.length > 0 ? guideSlugs : [
        'nagpur-investment-guide',
        'best-residential-areas-nagpur',
        'property-buying-checklist',
        'home-loan-guide-nagpur',
        'maharera-rules-guide'
    ];
    const hubs = Array.isArray(corridorSlugs) && corridorSlugs.length > 0 ? corridorSlugs : DEFAULT_CORRIDOR_SLUGS;
    const staticPages = [
        { loc: 'https://www.kimiproperties.in/', changefreq: 'daily', priority: '1.0', img: 'https://www.kimiproperties.in/assets/hero-dream.webp', title: 'KIMI Properties Nagpur' },
        { loc: 'https://www.kimiproperties.in/properties', changefreq: 'daily', priority: '0.9', img: 'https://www.kimiproperties.in/assets/property-1.webp', title: 'Verified Properties in Nagpur' },
        ...hubs.map(slug => ({
            loc: `https://www.kimiproperties.in/${slug}`,
            changefreq: 'daily',
            priority: '0.9'
        })),
        { loc: 'https://www.kimiproperties.in/guides', changefreq: 'weekly', priority: '0.8' },
        ...slugs.map(slug => ({
            loc: `https://www.kimiproperties.in/guides/${slug}`,
            changefreq: 'weekly',
            priority: '0.8'
        })),
        { loc: 'https://www.kimiproperties.in/about', changefreq: 'monthly', priority: '0.7' },
        { loc: 'https://www.kimiproperties.in/contact', changefreq: 'monthly', priority: '0.7' }
    ];

    const urlBlocks = staticPages.map(p => {
        const imgTag = p.img ? `\n        <image:image>\n            <image:loc>${escapeHtml(p.img)}</image:loc>\n            <image:title>${escapeHtml(p.title)}</image:title>\n        </image:image>` : '';
        return `    <url>\n        <loc>${escapeHtml(p.loc)}</loc>\n        <lastmod>${today}</lastmod>\n        <changefreq>${p.changefreq}</changefreq>\n        <priority>${p.priority}</priority>${imgTag}\n    </url>`;
    });

    for (const prop of properties) {
        const slug = slugifyProperty(prop);
        const rawImg = (Array.isArray(prop.images) && prop.images[0]) || prop.image;
        const imgUrl = rawImg && rawImg.startsWith('http') ? rawImg : (rawImg ? `https://www.kimiproperties.in${normalizeImageFallback(rawImg)}` : '');
        const lastmod = prop.createdAt ? new Date(prop.createdAt).toISOString().slice(0, 10) : today;
        const cleanTitle = cleanPropertyTitle(prop);
        const imgBlock = imgUrl ? `\n        <image:image>\n            <image:loc>${escapeHtml(imgUrl)}</image:loc>\n            <image:title>${escapeHtml(cleanTitle)}</image:title>\n        </image:image>` : '';
        urlBlocks.push(`    <url>\n        <loc>https://www.kimiproperties.in/listings/${slug}</loc>\n        <lastmod>${lastmod}</lastmod>\n        <changefreq>weekly</changefreq>\n        <priority>0.85</priority>${imgBlock}\n    </url>`);
    }

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlBlocks.join('\n')}\n</urlset>\n`;
}

function injectSegmentedHomepageSSR(html, properties = []) {
    const ordered = [...properties.filter(p => p.isFeatured), ...properties.filter(p => !p.isFeatured)];
    const rawSegments = [
        { segment: 'industrial', ssrKey: 'INDUSTRIAL', sectionId: 'section-industrial', countId: 'count-industrial', addCommercialCta: false },
        { segment: 'agricultural', ssrKey: 'AGRICULTURAL', sectionId: 'section-agricultural', countId: 'count-agricultural', addCommercialCta: false },
        { segment: 'residential', ssrKey: 'RESIDENTIAL', sectionId: 'section-residential', countId: 'count-residential', addCommercialCta: false },
        { segment: 'commercial', ssrKey: 'COMMERCIAL', sectionId: 'section-commercial', countId: 'count-commercial', addCommercialCta: true }
    ];

    const prepared = rawSegments.map(cfg => {
        const matching = ordered.filter(p => matchesPropertySegment(p, cfg.segment));
        let cardsHtml = matching.map(renderPropertyCardHTML).join('\n');
        if (cfg.addCommercialCta && matching.length < 3) {
            cardsHtml = cardsHtml ? `${cardsHtml}\n${renderCommercialCtaCardHTML()}` : renderCommercialCtaCardHTML();
        }
        return { ...cfg, count: matching.length, cardsHtml };
    });

    const sortedSegments = sortSegmentedEntries(prepared);
    let out = html;
    const counts = {};
    const sectionBlocks = [];

    // Populate Butibori priority spotlight section right after Our Services
    const butiboriProps = orderButiboriProperties(properties);
    counts.butibori = butiboriProps.length;
    const butiboriCardsHtml = butiboriProps.map(renderPropertyCardHTML).join('\n');
    out = out.replace(
        /<!-- SSR:BUTIBORI:START -->[\s\S]*?<!-- SSR:BUTIBORI:END -->/g,
        `<!-- SSR:BUTIBORI:START -->\n${butiboriCardsHtml}\n<!-- SSR:BUTIBORI:END -->`
    );
    out = out.replace(
        /(<span[^>]*id="count-butibori"[^>]*>)[^<]*(<\/span>)/,
        `$1${butiboriProps.length} Verified$2`
    );

    sortedSegments.forEach((cfg, idx) => {
        counts[cfg.segment] = cfg.count;
        const secRe = new RegExp(`(<section\\b[^>]*id="${cfg.sectionId}"[^>]*>[\\s\\S]*?<\\/section>)`);
        const match = out.match(secRe);
        if (!match) return;

        let secHtml = match[1];
        const blockRe = new RegExp(
            `<!-- SSR:${cfg.ssrKey}:START -->[\\s\\S]*?<!-- SSR:${cfg.ssrKey}:END -->`,
            'g'
        );
        secHtml = secHtml.replace(blockRe, `<!-- SSR:${cfg.ssrKey}:START -->\n${cfg.cardsHtml}\n<!-- SSR:${cfg.ssrKey}:END -->`);
        const countRe = new RegExp(`(<span[^>]*id="${cfg.countId}"[^>]*>)[^<]*(<\\/span>)`);
        secHtml = secHtml.replace(countRe, `$1${cfg.count} Verified$2`);

        // Alternate subtle band background by sorted position (0: white, 1: tint, 2: white, 3: tint)
        secHtml = secHtml.replace(
            /(<section\b[^>]*class=")([^"]*)("[^>]*id="${cfg.sectionId}")/,
            (_, pre, cls, post) => {
                const cleanCls = cls.replace(/\s*featured-section--tint\b/g, '').trim();
                const nextCls = idx % 2 === 1 ? `${cleanCls} featured-section--tint` : cleanCls;
                return `${pre}${nextCls}${post}`;
            }
        );

        sectionBlocks.push({ sectionId: cfg.sectionId, html: secHtml });
    });

    const rootRe = /(<div\s+id="segmented-catalog-root"[^>]*>)[\s\S]*?(<\/div>\s*<!--\s*\/#segmented-catalog-root\s*-->)/;
    if (rootRe.test(out) && sectionBlocks.length === sortedSegments.length) {
        const joined = sectionBlocks.map(s => s.html).join('\r\n\r\n');
        out = out.replace(rootRe, `$1\r\n${joined}\r\n    $2`);
    } else {
        for (const sb of sectionBlocks) {
            const secRe = new RegExp(`(<section\\b[^>]*id="${sb.sectionId}"[^>]*>[\\s\\S]*?<\\/section>)`);
            out = out.replace(secRe, sb.html);
        }
    }

    return { html: out, counts, order: [`butibori:${counts.butibori}`, ...sortedSegments.map(s => `${s.segment}:${s.count}`)] };
}

module.exports = {
    escapeHtml,
    slugifyProperty,
    normalizeImageFallback,
    resolveNagpurLocality,
    formatCleanAddress,
    cleanPropertyTitle,
    formatPrice,
    formatShortPrice,
    formatSeoTitle,
    formatSeoDescription,
    renderPropertyCardHTML,
    matchesPropertySegment,
    orderButiboriProperties,
    sortSegmentedEntries,
    renderCommercialCtaCardHTML,
    injectSegmentedHomepageSSR,
    renderPropertyDetailHTML,
    renderRelatedPropertyHubHTML,
    resolvePropertyHub,
    DEFAULT_CORRIDOR_SLUGS,
    renderSitemapXML
};
