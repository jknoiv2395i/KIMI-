const fs = require('fs');
const path = require('path');
const {
    matchesPropertySegment,
    matchesButiboriProperty,
    orderButiboriProperties,
    cleanPropertyTitle
} = require('../property-helpers');
const {
    escapeHtml,
    slugifyProperty,
    renderPropertyCardHTML,
    normalizeImageFallback
} = require('./cardRenderer');

const CORRIDOR_LANDING_PAGES = [
    {
        slug: 'butibori-midc-properties',
        shortLabel: 'Butibori MIDC',
        kicker: 'Maharashtra Industrial Belt • Butibori MIDC',
        title: 'Butibori MIDC Plots, Sheds & Godowns | KIMI Properties',
        metaDesc: 'Explore verified Butibori MIDC industrial plots, manufacturing sheds, and warehouse godowns for sale & rent in Nagpur with direct owner papers.',
        h1: 'Butibori MIDC Plots, Industrial Sheds & Godowns in Nagpur',
        subtitle: 'Compare verified Block B, Zone B, and Block C Butibori MIDC factory sheds, ready industrial plots, and road-touch warehouses—complete with MSEB power specs, MIDC allotment details, and direct owner inspection.',
        highlightStat: 'NH-44 & Samruddhi Access',
        guideTitle: 'Why Buyers Choose Butibori MIDC for Factories & Logistics',
        guideParagraphs: [
            'Butibori MIDC is Central India’s premier heavy industrial and warehousing zone along NH-44, roughly 28 km south of Zero Mile Nagpur. With wide concrete internal sector roads, high-tension feeder lines, and direct trailer movement toward Hingna, MIHAN, and Wardha Road, it serves engineering units, FMCG depots, packaging plants, and multi-acre factory setups.',
            'Before finalizing any industrial plot or readymade factory in Butibori MIDC, confirm three items early: (1) MIDC Sub-Lease & Building Completion Certificate (BCC) status, (2) sanctioned vs connected MSEB transformer capacity (20 HP to 100+ HP), and (3) water/CETP charges and transfer premium applicability.'
        ],
        relatedGuides: ['butibori-midc-warehouse-rent-vs-buy', 'butibori-vs-hingna-vs-wadi-industrial-land-2026', 'midc-transfer-fee-bcc-power-dues-nagpur'],
        matchFn: p => matchesButiboriProperty(p),
        sortFn: list => orderButiboriProperties(list),
        faqs: [
            { q: 'Are Butibori MIDC sheds available for both sale and monthly rent?', a: 'Yes. Verified Butibori Block C & Zone B listings on KIMI Properties include mid-sized godowns, factory sheds from 6,000 Sq.Ft. to 25,000 Sq.Ft., and multi-acre industrial plants available for purchase, lease, or flexible dual options.' },
            { q: 'What documents are checked in a Butibori MIDC property transfer?', a: 'We assist buyers in checking the MIDC allotment letter, registered lease deed, Building Completion Certificate (BCC), MSEB no-dues certificate, and MIDC transfer premium estimate before any token agreement.' },
            { q: 'Can out-of-Nagpur industrial buyers schedule same-day site visits in Butibori?', a: 'Yes. Buyers traveling from Mumbai, Pune, Raipur, Indore, or Hyderabad can call +91 96969 76950 to shortlist 3-4 matching Butibori MIDC sites for a single coordinated half-day inspection.' }
        ]
    },
    {
        slug: 'hingna-midc-properties',
        shortLabel: 'Hingna MIDC & Wadi',
        kicker: 'Prime City-Border Industrial & Commercial Hub',
        title: 'Hingna MIDC Sheds, Plots & Units | KIMI Properties Nagpur',
        metaDesc: 'Browse verified Hingna MIDC sheds, industrial units for rent, Khadgaon Wadi plots & Wanadongri commercial sites near Nagpur Metro Phase 2.',
        h1: 'Hingna MIDC Industrial Sheds, Plots & Wadi Commercial Sites',
        subtitle: 'Verified manufacturing units for rent, ready engineering sheds, Khadgaon Wadi industrial parcels, and high-visibility Wanadongri commercial properties minutes from city labour catchment and Nagpur Metro Aqua Line.',
        highlightStat: 'Metro & Inner Ring Access',
        guideTitle: 'Buying or Renting in Hingna MIDC, Khadgaon & Wanadongri',
        guideParagraphs: [
            'Hingna MIDC and adjoining Wadi-Khadgaon-Wanadongri belts sit right inside Nagpur’s established urban workforce ring, making them ideal for MSME engineering workshops, spares distributors, precision manufacturing, and metro-proximate commercial hubs.',
            'Because Hingna MIDC supply is older and tightly held, smaller units (1,900 Sq.Ft. to 10,700 Sq.Ft.) move fast when clear titles and active MSEB meters are verified upfront. KIMI Properties coordinates direct owner meetings and transparent paper checks.'
        ],
        relatedGuides: ['butibori-vs-hingna-vs-wadi-industrial-land-2026', 'new-nagpur-ibfc-hingna-property-boom-2026', 'midc-transfer-fee-bcc-power-dues-nagpur'],
        matchFn: p => /hingna|khadgaon|\bwadi\b|wanadongri|sawardhota|sangam/i.test(`${p.name || ''} ${p.location || ''} ${p.address || ''}`),
        faqs: [
            { q: 'Why do engineering companies prefer Hingna MIDC over outer estates?', a: 'Hingna MIDC sits within 20-25 minutes of Sitabuldi and central Nagpur residential colonies, cutting daily skilled-worker commute time and reducing last-mile city distribution costs.' },
            { q: 'Are ready industrial sheds available for rent in Hingna MIDC?', a: 'Yes, active Hingna MIDC listings include ~10,700 Sq.Ft. industrial properties for rent alongside clear-title purchase options in Hingna, Khadgaon, and Wanadongri.' },
            { q: 'What is the proximity advantage of Wanadongri & Khadgaon?', a: 'Wanadongri benefits directly from Aqua Line Metro feeder demand and Hingna road growth, while Khadgaon Wadi gives heavy transport access toward Amravati Road.' }
        ]
    },
    {
        slug: 'industrial-properties-nagpur',
        shortLabel: 'All Industrial',
        kicker: 'Nagpur MIDC & Private Industrial Stock',
        title: 'Industrial Sheds & MIDC Plots in Nagpur | KIMI Properties',
        metaDesc: 'Find verified MIDC industrial plots, ready factory sheds, and manufacturing units in Butibori, Hingna & Wadi Nagpur. Direct owner site visits.',
        h1: 'Industrial Plots, Factory Sheds & Units for Sale & Rent in Nagpur',
        subtitle: 'Complete Nagpur industrial catalog spanning Butibori MIDC, Hingna MIDC, Khadgaon Wadi, and Hingna Sangam Road—built for plant heads, logistics operators, and industrial investors.',
        highlightStat: 'Butibori + Hingna + Wadi',
        guideTitle: 'Comparing Nagpur Industrial Belts Before Shortlisting Sites',
        guideParagraphs: [
            'Nagpur sits at India’s geographic logistics center—at the junction of Samruddhi Mahamarg, NH-44 North-South Corridor, and NH-53 East-West Highway. Choosing between Butibori MIDC, Hingna MIDC, and Khadgaon Wadi comes down to truck trailer turning requirements, sanctioned power load, and plot expansion headroom.',
            'Every industrial listing shown below includes owner-verified area specs, indicative pricing, and direct site visit scheduling through our Nagpur industrial desk.'
        ],
        relatedGuides: ['butibori-vs-hingna-vs-wadi-industrial-land-2026', 'midc-transfer-fee-bcc-power-dues-nagpur', 'butibori-midc-warehouse-rent-vs-buy'],
        matchFn: p => matchesPropertySegment(p, 'industrial'),
        faqs: [
            { q: 'What size range of industrial properties does KIMI Properties handle in Nagpur?', a: 'Current live inventory spans 1,900 Sq.Ft. MSME sheds, 6,000-25,000 Sq.Ft. factory godowns, 4,500 Sq. Meter MIDC plots, 2.5 to 3 Acre factories, up to 11.5 Acre pre-leased warehouses.' },
            { q: 'Can we inspect industrial properties with direct owner representatives?', a: 'Yes. We arrange direct site walkthroughs with plot dimensions, road width checks, and preliminary allotment paper verification on site.' },
            { q: 'Do any Nagpur industrial sheds qualify for MSME bank finance?', a: 'Yes, clear-title NIT/NMRDA sanctioned and MIDC-allotted units with updated Building Completion and tax receipts typically qualify for institutional MSME term loans.' }
        ]
    },
    {
        slug: 'warehouse-godown-nagpur',
        shortLabel: 'Warehouses & Godowns',
        kicker: 'Logistics, Storage & Pre-Leased Yield',
        title: 'Warehouses & Godowns in Nagpur | Sale, Rent & Pre-Leased',
        metaDesc: 'Rent or buy industrial warehouses, godowns, and pre-leased logistics hubs in Butibori MIDC, Hingna & Samruddhi Expressway corridor, Nagpur.',
        h1: 'Warehouses, Godowns & Pre-Leased Logistics Assets in Nagpur',
        subtitle: 'Verified warehousing sheds for rent or purchase across Butibori MIDC, Hingna MIDC, and multi-acre institutional pre-leased facilities on the Samruddhi Expressway corridor.',
        highlightStat: 'Rent, Buy & Pre-Leased',
        guideTitle: 'Leasing vs Buying Warehouse & Godown Capacity in Nagpur',
        guideParagraphs: [
            'Central distribution hubs in Nagpur leverage Zero Mile highway connectivity across Maharashtra, Chhattisgarh, Madhya Pradesh, and Telangana. Companies seeking 6,000 to 25,000 Sq.Ft. godowns prioritize RCC floor load capacity, wide truck aprons, and clean dock heights.',
            'Institutional investors seeking predictable rental cashflow can also evaluate pre-leased mega warehousing acreage along the Samruddhi Expressway belt.'
        ],
        relatedGuides: ['butibori-midc-warehouse-rent-vs-buy', 'midc-transfer-fee-bcc-power-dues-nagpur', 'nagpur-investment-guide'],
        matchFn: p => /warehouse|godown|godoun|pre-leased|shed|samruddhi|dhamangaon/i.test(`${p.name || ''} ${p.category || ''} ${p.propertyType || ''} ${p.location || ''}`),
        faqs: [
            { q: 'Where are warehouse & godown options concentrated around Nagpur?', a: 'Primary active clusters include Butibori MIDC (Block C & Zone B), Hingna MIDC, Wadi-Amravati Road belt, and high-acreage Samruddhi Expressway hubs.' },
            { q: 'What is typical godown size availability for distribution businesses?', a: 'Live options start around 6,000 Sq.Ft. godowns and 10,700 Sq.Ft. Hingna industrial units for rent, scaling to 13,000-25,000 Sq.Ft. sheds and 1.5 Lakh+ Sq.Ft. institutional parks.' },
            { q: 'Do you help check lease agreements for pre-leased warehouses?', a: 'Yes, prospective buyers can inspect tenant lease tenure, lock-in period, escalation clauses, and clear land title documentation with our desk.' }
        ]
    },
    {
        slug: 'agricultural-land-nagpur',
        shortLabel: 'Agricultural Land',
        kicker: '7/12 Verified Farmland & Highway Acreage',
        title: 'Agricultural Land in Nagpur | 7/12 Farm & Acreage Plots',
        metaDesc: 'Buy clear 7/12 agricultural land and highway-touch acreage across Ramtek, Umred Road, Butibori-Umred & Amravati Road, Nagpur. Verified visits.',
        h1: 'Agricultural Land & Clear 7/12 Farm Acreage in Nagpur District',
        subtitle: 'Clear-title agricultural parcels from 2.5 Acres to 108 Acres along Ramtek, Pendhari-Umred Road, Butibori-Umred Road, and Amravati-Nagpur Highway corridors.',
        highlightStat: '2.5 to 108 Acre Parcels',
        guideTitle: 'Mandatory 7/12 Satbara Checks Before Buying Nagpur Agricultural Land',
        guideParagraphs: [
            'High-value farmland investments around Nagpur require strict verification of the current computerised 7/12 Satbara extract, 8A Khata account, Ferfar (mutation) history, road approach (Rasta / 60-ft road touch), and zone status (Yellow Zone vs Green Zone / Agricultural).',
            'KIMI Properties filters out disputed joint-heir titles early so investors see road-connected acreage with verifiable owner chain and clear boundary access.'
        ],
        relatedGuides: ['nagpur-7-12-satbara-scam-red-flags', 'property-buying-checklist', 'nagpur-investment-guide'],
        matchFn: p => matchesPropertySegment(p, 'agricultural'),
        faqs: [
            { q: 'Can non-Maharashtra residents or companies buy agricultural land in Nagpur?', a: 'Under the Maharashtra Tenancy & Agricultural Lands Act (Vidarbha Region), eligibility rules apply for agricultural zoning—consult with revenue counsel or inspect Yellow Belt / NA-convertible or agricultural-qualified buyer norms before booking.' },
            { q: 'Which belts around Nagpur have road-touch farmland inventory?', a: 'Live options cover Butibori-Umred Road, Pendhari & Jambhla Pani (Umred Road), Amravati Road highway-touch belts, and large contiguous blocks in Ramtek.' },
            { q: 'Do you provide current 7/12 and Google Maps pin verification?', a: 'Yes, prospective buyers can inspect recent 7/12 copies, road-touch verification, and on-site boundary walkthroughs before token discussions.' }
        ]
    },
    {
        slug: 'residential-properties-nagpur',
        shortLabel: 'Residential',
        kicker: 'Homebuyer Verified Flats & Houses',
        title: 'Residential Flats & Houses in Nagpur | KIMI Properties',
        metaDesc: 'Verified 2 BHK flats, independent houses & residential plots in Manish Nagar, Wanadongri & Nagpur prime neighbourhoods with loan guidance.',
        h1: 'Residential Flats, Independent Houses & Plots in Nagpur',
        subtitle: 'Clear-title ready-to-move 2 BHK apartments, resale family flats, and independent bungalows in Manish Nagar, Wanadongri, and Nagpur growth hubs.',
        highlightStat: 'Ready Possession & Bank Loan',
        guideTitle: 'Homebuyer Checklist Across Manish Nagar, Wanadongri & Wardha Road',
        guideParagraphs: [
            'Whether you are buying a compact ₹30-₹53 Lakh 2 BHK family apartment in Wanadongri or Manish Nagar, or stepping up to a prime independent house near Airport & Metro corridors, priority checks include RERA/NMRDA sanction status, society maintenance NOC, and ready nationalized bank loan eligibility.',
            'Browse verified residential homes below and schedule direct family walkthroughs with owner-side pricing.'
        ],
        relatedGuides: ['best-residential-areas-nagpur', 'home-loan-guide-nagpur', 'maharera-rules-guide'],
        matchFn: p => matchesPropertySegment(p, 'residential'),
        faqs: [
            { q: 'Are bank home loans available for Manish Nagar & Wanadongri flats?', a: 'Yes, clear-title sanctioned apartments and independent houses with RL/Sanction plan & tax receipts qualify for SBI, HDFC, ICICI, and Axis home loans.' },
            { q: 'Why do families choose Manish Nagar and Wanadongri in Nagpur?', a: 'Manish Nagar offers Airport/MIHAN/Wardha Road proximity with established civic amenities, while Wanadongri offers affordable pricing near Hingna Road and Aqua Line metro access.' },
            { q: 'Is there any hidden brokerage escalation before site visit?', a: 'No. Call +91 96969 76950 or WhatsApp directly to confirm exact pricing, floor details, and direct site inspection timings.' }
        ]
    },
    {
        slug: 'commercial-properties-nagpur',
        shortLabel: 'Commercial',
        kicker: 'Retail, Highway Plots & Pre-Leased Yield',
        title: 'Commercial Plots & Investments in Nagpur | KIMI Properties',
        metaDesc: 'Verified commercial plots in Wanadongri, Hingna corridor parcels & institutional pre-leased assets near Samruddhi Expressway, Nagpur.',
        h1: 'Commercial Plots & Institutional Yield Assets in Nagpur',
        subtitle: 'High-frontage commercial plots in Wanadongri, Hingna Road corridor sites, and institutional pre-leased warehouse investments delivering steady corporate yield.',
        highlightStat: 'Frontage Plots & Leased ROI',
        guideTitle: 'Evaluating Commercial Real Estate & Pre-Leased ROI in Nagpur',
        guideParagraphs: [
            'Nagpur commercial demand spans neighborhood showroom plots along Metro and Hingna corridors alongside institutional warehousing yields near Samruddhi Mahamarg.',
            'Commercial buyers should verify NA conversion, NIT/NMRDA layout release (RL) letter, road widening setback lines, and tenant lock-in covenant quality on leased assets.'
        ],
        relatedGuides: ['mihan-wardha-road-vs-hingna-roi', 'nagpur-investment-guide', 'home-loan-guide-nagpur'],
        matchFn: p => matchesPropertySegment(p, 'commercial'),
        faqs: [
            { q: 'What types of commercial options are currently live?', a: 'Live options include prime commercial plots in Wanadongri priced on a per-Sq.Ft. basis plus institutional pre-leased 11.5-acre warehousing opportunities on the Samruddhi corridor.' },
            { q: 'Do commercial plots include NIT/NMRDA RL verification guidance?', a: 'Yes. We share layout plan copies and sanction status during site visits so buyers can proceed with bank valuation confidently.' },
            { q: 'Can we request off-market showroom or highway commercial plots?', a: 'Yes—message our Nagpur commercial desk via WhatsApp or +91 96969 76950 with your target Sq.Ft. frontage and budget.' }
        ]
    }
];

function buildCorridorLandingPages({
    properties = [],
    rootDir,
    guidesData = [],
    renderSharedHead,
    renderSharedHeader,
    renderSharedFooterAndScripts,
    renderQuickCallbackStripHTML
}) {
    for (const hub of CORRIDOR_LANDING_PAGES) {
        const canonical = `https://www.kimiproperties.in/${hub.slug}`;
        let matched = properties.filter(hub.matchFn);
        if (typeof hub.sortFn === 'function') matched = hub.sortFn(matched);
        if (matched.length === 0) matched = properties.slice(0, 6);

        const cardsHtml = matched.map(renderPropertyCardHTML).join('\n');
        const firstImgRaw = (matched[0] && ((Array.isArray(matched[0].images) && matched[0].images[0]) || matched[0].image)) || '/assets/hero-dream.webp';
        const ogImg = firstImgRaw.startsWith('http') ? firstImgRaw : `https://www.kimiproperties.in${normalizeImageFallback(firstImgRaw)}`;

        const chipsHtml = `<a href="/properties" class="corridor-chip-link">All Properties (${properties.length})</a>\n` +
            CORRIDOR_LANDING_PAGES.map(c =>
                `<a href="/${escapeHtml(c.slug)}" class="corridor-chip-link${c.slug === hub.slug ? ' is-active' : ''}">${escapeHtml(c.shortLabel)}</a>`
            ).join('\n');

        const relatedGuidesHtml = (hub.relatedGuides || []).map(gSlug => {
            const gObj = guidesData.find(g => g.slug === gSlug);
            if (!gObj) return '';
            return `<a href="/guides/${escapeHtml(gObj.slug)}" class="pd-related-guide-pill">${escapeHtml(gObj.seoTitle || gObj.title)} &rarr;</a>`;
        }).filter(Boolean).join('\n');

        const schemas = [
            {
                "@context": "https://schema.org",
                "@type": "CollectionPage",
                "name": hub.h1,
                "url": canonical,
                "description": hub.metaDesc,
                "mainEntity": {
                    "@type": "ItemList",
                    "numberOfItems": matched.length,
                    "itemListElement": matched.map((p, idx) => ({
                        "@type": "ListItem",
                        "position": idx + 1,
                        "url": `https://www.kimiproperties.in/listings/${slugifyProperty(p)}`,
                        "name": cleanPropertyTitle(p)
                    }))
                }
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.kimiproperties.in/" },
                    { "@type": "ListItem", "position": 2, "name": "Properties", "item": "https://www.kimiproperties.in/properties" },
                    { "@type": "ListItem", "position": 3, "name": hub.shortLabel, "item": canonical }
                ]
            },
            {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": hub.faqs.map(f => ({
                    "@type": "Question",
                    "name": f.q,
                    "acceptedAnswer": { "@type": "Answer", "text": f.a }
                }))
            }
        ];

        const faqsHtml = hub.faqs.map(f => `
            <div class="corridor-faq-item">
                <h3>${escapeHtml(f.q)}</h3>
                <p>${escapeHtml(f.a)}</p>
            </div>`).join('\n');

        const pageHtml = `${renderSharedHead({
            title: hub.title,
            metaDesc: hub.metaDesc,
            canonicalUrl: canonical,
            ogImage: ogImg,
            ogType: 'website',
            schemas
        })}
<body>
${renderSharedHeader('properties')}
    <main id="main-content">
        <section class="corridor-hero">
            <div class="container">
                <nav aria-label="Breadcrumb" class="breadcrumb-nav" style="margin-bottom:14px;">
                    <a href="/" style="color:#CBD5E1;">Home</a>
                    <span class="breadcrumb-sep" style="color:#64748B;">/</span>
                    <a href="/properties" style="color:#CBD5E1;">Properties</a>
                    <span class="breadcrumb-sep" style="color:#64748B;">/</span>
                    <span class="breadcrumb-current" style="color:#FFFFFF;">${escapeHtml(hub.shortLabel)}</span>
                </nav>
                <div class="corridor-hero-inner">
                    <span class="corridor-kicker">${escapeHtml(hub.kicker)}</span>
                    <h1>${escapeHtml(hub.h1)}</h1>
                    <p class="corridor-hero-sub">${escapeHtml(hub.subtitle)}</p>
                    <div class="corridor-metrics-bar">
                        <div class="corridor-metric-pill">
                            <strong>${matched.length} Verified Listings</strong>
                            <span>Active Direct-Owner Stock</span>
                        </div>
                        <div class="corridor-metric-pill">
                            <strong>${escapeHtml(hub.highlightStat)}</strong>
                            <span>Corridor Connectivity</span>
                        </div>
                        <div class="corridor-metric-pill">
                            <strong>Direct +91 96969 76950</strong>
                            <span>Zero-Hassle Site Visits</span>
                        </div>
                    </div>
                    <div class="corridor-hero-cta">
                        <a href="tel:+919696976950" class="qcb-call-btn">Call Now: +91 96969 76950</a>
                        <a href="https://wa.me/919696976950?text=${encodeURIComponent(`Hello KIMI Properties! I am looking for verified ${hub.shortLabel} options in Nagpur. Please share shortlist and site visit slots.`)}" target="_blank" rel="noopener noreferrer" class="qcb-wa-direct-btn">WhatsApp Shortlist</a>
                    </div>
                </div>
            </div>
        </section>

        <nav class="corridor-chips-nav" aria-label="Explore Nagpur Corridors and Segments">
            <div class="container" style="display:flex;flex-wrap:wrap;gap:8px;">
                ${chipsHtml}
            </div>
        </nav>

        <section class="catalog-section" style="padding: 32px 0 40px; background: #F8FAFC;">
            <div class="container">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
                    <h2 style="margin:0;font-size:22px;color:#0F172A;">Available ${escapeHtml(hub.shortLabel)} Listings (${matched.length})</h2>
                    <a href="/properties" class="browse-link">Open Interactive Filters <span class="arrow">&rarr;</span></a>
                </div>
                <div class="listings-grid">
                    ${cardsHtml}
                </div>

                <div class="corridor-seo-guide">
                    <h2>${escapeHtml(hub.guideTitle)}</h2>
                    ${hub.guideParagraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('\n')}
                    <div class="pd-related-guides-row" style="margin-top:16px;">
                        <span class="pd-related-guides-label">Helpful Nagpur Buyer Guides:</span>
                        ${relatedGuidesHtml}
                    </div>
                    <div class="corridor-faq-list">
                        ${faqsHtml}
                    </div>
                </div>

                ${renderQuickCallbackStripHTML(hub.shortLabel + ' in Nagpur', '/properties', 'Browse All ' + properties.length + ' Nagpur Properties')}
            </div>
        </section>
    </main>
${renderSharedFooterAndScripts()}`;

        fs.writeFileSync(path.join(rootDir, `${hub.slug}.html`), pageHtml, 'utf8');
    }
    console.log(`Built ${CORRIDOR_LANDING_PAGES.length} dedicated SEO corridor landing pages in root.`);
}

module.exports = { CORRIDOR_LANDING_PAGES, buildCorridorLandingPages };
