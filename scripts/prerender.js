const fs = require('fs');
const path = require('path');
const {
    escapeHtml,
    slugifyProperty,
    renderPropertyCardHTML,
    renderPropertyDetailHTML,
    renderSitemapXML,
    normalizeImageFallback,
    injectSegmentedHomepageSSR
} = require('../lib/cardRenderer');

const ROOT = path.join(__dirname, '..');
const { CORRIDOR_LANDING_PAGES, buildCorridorLandingPages } = require('../lib/corridorBuilder');
const API_BASE = process.env.SSR_API_BASE || 'http://localhost:3001';

const GUIDES_DATA = [
    {
        slug: 'butibori-vs-hingna-vs-wadi-industrial-land-2026',
        topic: 'industrial',
        topicLabel: 'Industrial & MIDC',
        readTime: '5 min read',
        tag: 'Industrial Comparison 2026',
        title: 'Butibori MIDC vs Hingna MIDC vs Khadgaon Wadi: Where Factory Buyers Win in 2026',
        seoTitle: 'Butibori vs Hingna vs Wadi Industrial Land 2026 | KIMI',
        metaDesc: '2026 comparison of Butibori MIDC vs Hingna MIDC & Khadgaon Wadi: factory sheds, truck access, power load & plots from ₹82L to ₹9.25 Cr.',
        whatItCovers: 'Side-by-side site selection rules comparing Butibori, Hingna, and Wadi for manufacturing & logistics—with verified live factories and plots inside.',
        lead: 'Picking the wrong industrial pocket in Nagpur locks your trucks in traffic or stalls heavy power expansion. Here is how Hingna MIDC, Khadgaon Wadi, and Butibori MIDC actually split across truck access, power capacity, and rupee-per-square-foot cost.',
        sections: [
            {
                h2: '1. Hingna MIDC & Khadgaon Wadi: Speed Inside City Limits',
                p: 'For engineering workshops, spare-part distributors, city FMCG fleets, and light manufacturing under 25,000 sq.ft., Hingna MIDC and adjoining Khadgaon–Wadi cut daily transport time to Amravati Road and central Nagpur hubs.',
                bullets: [
                    'Skilled technicians and factory staff commute faster without paying Butibori shuttle costs.',
                    'Smaller built units (1,900 to 10,700 sq.ft.) lease out quickly at healthy monthly yields when ready power is active.',
                    'Freehold or industrial-zoned parcels around Khadgaon–Wadi appeal to logistics operators avoiding strict MIDC sub-lease turnaround delays.'
                ]
            },
            {
                h2: '2. Butibori MIDC: Heavy Power, 60 Ft Container Roads & Scale',
                p: 'When operations need 10,000 sq.ft. to multi-acre campuses, 32-ft trailer turning radius, or 40 HP to 100+ HP HT lines, Butibori Block B & C along NH-44 and Samruddhi links beat every inner-city belt.',
                bullets: [
                    'Plot sizes from 6,000 sq.ft. up to 2.5+ acres allow cold storage, agro-processing, chemicals, and automated warehousing under compliant MIDC zoning.',
                    'Ready resale factories save 12 to 18 months of civil construction, boundary walling, and transformer installation delays.',
                    'Always compare built-up shed ratio against open loading yard before comparing raw asking price per sq.ft.'
                ]
            }
        ],
        matchFn: (p) => {
            const cat = (p.category || '').toLowerCase();
            if (cat.includes('agri')) return false;
            const hay = `${p.name || ''} ${p.location || ''} ${cat}`.toLowerCase();
            return cat.includes('indust') || hay.includes('butibori midc') || hay.includes('wadi') || hay.includes('hingna midc');
        },
        ctaHref: '/industrial-properties-nagpur',
        ctaLabel: 'Compare Verified Industrial Listings',
        faqs: [
            {
                q: 'Should an industrial buyer choose Wadi / Hingna or Butibori MIDC?',
                a: 'Pick Hingna MIDC or Khadgaon Wadi for daily city dispatch, smaller units, and quicker staff commute. Pick Butibori MIDC for large trailers, multi-acre land, heavy power load, and NH-44 / Samruddhi cargo volume.'
            },
            {
                q: 'What ticket sizes are active in Nagpur industrial corridors right now?',
                a: 'Verified industrial properties currently range from ~₹82 Lakh smaller Hingna units and ₹1 Cr–₹4.5 Cr Butibori godowns/plots up to ₹7.5 Cr–₹9.25 Cr multi-acre campuses and ₹35 Cr pre-leased Samruddhi warehouses.'
            }
        ]
    },
    {
        slug: 'new-nagpur-ibfc-hingna-property-boom-2026',
        topic: 'residential',
        topicLabel: 'Residential & ROI',
        readTime: '5 min read',
        tag: 'New Nagpur IBFC Alert',
        title: '₹11,300 Cr New Nagpur IBFC in Hingna: Which Belts Benefit vs Which Are Overhyped (2026)',
        seoTitle: 'New Nagpur IBFC Hingna Boom: Real Belt vs Hype (2026)',
        metaDesc: 'Ground report on ₹11,300 Cr New Nagpur IBFC in Hingna: NMRDA Godhani-Ladgaon belt, Metro Phase 2 impact, Wanadongri & Hingna property rates.',
        whatItCovers: 'Where NMRDA’s ₹11,300 Cr New Nagpur project actually sits in Hingna, which surrounding localities benefit first, and live Hingna/Wanadongri listings.',
        lead: 'Everyone in Nagpur is talking about the ₹11,300 crore New Nagpur International Business and Finance Centre (IBFC) in Hingna. Before paying inflated "future hub" rates on random outer layouts, check where the corridor actually sits.',
        sections: [
            {
                h2: '1. What Is Actually Confirmed on Ground in Hingna',
                p: 'NMRDA has mapped roughly 1,710 acres across Godhani (Rithi) and Ladgaon (Rithi) in Hingna taluka for New Nagpur IBFC—targeting IT, data centers, corporate offices, and financial services (with NMRDA showcasing the project at REIIS 2026 and securing strong initial farmer land consent).',
                bullets: [
                    'Government-backed trunk infrastructure plans focus on plug-and-play utilities and Ring Road access across west-south Hingna.',
                    'While NMRDA projects 500,000+ long-term jobs, multi-phase office occupancy rolls out gradually over years—never overpay for unapproved raw layouts betting on instant 2027 rent.',
                    'Focus on existing road-touch Hingna, Wanadongri, and Amravati Road belts that already hold schools, hospitals, industrial jobs, and Metro reach.'
                ]
            },
            {
                h2: '2. Safer Ways to Play the Hingna–Wanadongri Wave Today',
                p: 'Instead of speculative corner posters miles off the tar road, stick to assets with current rental demand or verified commercial frontage:',
                bullets: [
                    'Wanadongri commercial plots & ready budget 2BHK flats (~₹30 Lakh bracket) already have steady student and hospital/industrial tenant demand.',
                    'Hingna MIDC & Khadgaon–Wadi industrial units earn real B2B cashflow today while sitting right in the Hingna appreciation belt.',
                    'Verify NMRDA / RL layout approvals and avoid "proposed feeder road" promises without current 7/12 road access.'
                ]
            }
        ],
        matchFn: (p) => {
            const cat = (p.category || '').toLowerCase();
            if (cat.includes('agri')) return false;
            const hay = `${p.name || ''} ${p.location || ''} ${cat}`.toLowerCase();
            return hay.includes('hingna') || hay.includes('wanadongri') || hay.includes('wadi') || hay.includes('amravati');
        },
        ctaHref: '/hingna-midc-properties',
        ctaLabel: 'Browse Hingna, Wanadongri & Wadi Listings',
        faqs: [
            {
                q: 'Where is the New Nagpur IBFC project located?',
                a: 'NMRDA has earmarked roughly 1,710 acres across Godhani (Rithi) and Ladgaon (Rithi) villages in Hingna taluka on Nagpur’s west-south corridor.'
            },
            {
                q: 'Should buyers pay boom prices for non-sanctioned land near Hingna?',
                a: 'No. Stick strictly to properties with verified RL / NMRDA / MIDC or clear 7/12 title and physical tar-road frontage rather than unverified launch hype.'
            }
        ]
    },
    {
        slug: 'midc-transfer-fee-bcc-power-dues-nagpur',
        topic: 'legal',
        topicLabel: 'Legal & Finance',
        readTime: '5 min read',
        tag: 'MIDC Transfer Audit',
        title: 'Hidden Costs When Buying a Butibori or Hingna MIDC Factory: Transfer Fees, BCC & Power Dues',
        seoTitle: 'Butibori & Hingna MIDC Transfer Fees, BCC & Dues Guide',
        metaDesc: 'Avoid ₹15-₹40L surprises on Butibori & Hingna MIDC factory deals. Check MIDC transfer premiums, Building Completion (BCC) & MSEB dues first.',
        whatItCovers: 'The 5 MIDC paperwork and hidden-cost traps every Butibori & Hingna factory buyer must verify before signing a token—plus clear-title MIDC listings.',
        lead: 'Buying an MIDC plot or factory shed in Butibori or Hingna isn’t like buying a private residential plot. Because MIDC land runs on a 95-year government lease, skipping four file checks can delay handover for months or cost lakhs extra.',
        sections: [
            {
                h2: '1. Four Silent MIDC Transfer Traps to Catch Early',
                p: 'Before fixing a token amount with any factory seller in Butibori or Hingna MIDC, confirm these documents on paper:',
                bullets: [
                    'Building Completion Certificate (BCC) & Extension Penalties: Unbuilt or non-BCC plots face steep MIDC extension levies if utilization deadlines expired.',
                    'Standard vs Differential Transfer Premium: Confirm cleanly in writing whether seller or buyer pays MIDC transfer charges and whether past partnership changes left unrecorded fee gaps.',
                    'MSEDCL / MSEB Power Arrears & Load Sanction: Inspect the latest live electricity bill and sanctioned HP/KVA meter status—old disconnected meters carry restoration fees.',
                    'MIDC Water Bill, Fire NOC & Sub-Lease Consent: Verify zero pending service/water arrears and check whether existing bank mortgages hold an active NOC.'
                ]
            },
            {
                h2: '2. Why Clean-File Resale Sheds Move Faster Than Raw Plots',
                p: 'Properties already holding valid Allotment Letter, Lease Agreement, BCC, and clear tax receipts generally clear formal MIDC transfer consent in 4 to 8 weeks—saving MSMEs up to a year versus greenfield approvals.',
                bullets: [
                    'Keep GST, Udyam Registration, and project report ready in advance to speed MIDC administrative scrutiny.',
                    'Use an escrow-linked payment schedule tied to formal MIDC Transfer Order milestones.'
                ]
            }
        ],
        matchFn: (p) => {
            const cat = (p.category || '').toLowerCase();
            if (cat.includes('agri')) return false;
            const hay = `${p.name || ''} ${p.location || ''} ${cat}`.toLowerCase();
            return hay.includes('butibori midc') || hay.includes('hingna midc');
        },
        ctaHref: '/industrial-properties-nagpur',
        ctaLabel: 'View Verified MIDC Factories & Plots',
        faqs: [
            {
                q: 'Can an MIDC plot without Building Completion Certificate (BCC) be transferred in Nagpur?',
                a: 'Transfers without BCC often attract penalties, mandatory time-extension fees, or hold-ups unless cleared with MIDC rules first. Always inspect BCC status before paying earnest money.'
            },
            {
                q: 'Does KIMI Properties assist with MIDC paper inspection before token payment?',
                a: 'Yes. We arrange direct on-site inspection alongside original Allotment, Lease Deed, and utility clearance checks before closing.'
            }
        ]
    },
    {
        slug: 'butibori-midc-warehouse-rent-vs-buy',
        topic: 'industrial',
        topicLabel: 'Industrial & MIDC',
        readTime: '4 min read',
        tag: 'MIDC Cost Math',
        title: 'Rent a Shed vs Buy a Plot in Butibori MIDC (2026 Cost Breakdown)',
        seoTitle: 'Butibori MIDC: Rent a Shed vs Buy Plot (2026 Cost Math)',
        metaDesc: 'Real 2026 math for Butibori MIDC: ₹18-₹26/Sq.Ft. godown rent vs buying industrial land, MSEB 20-100 HP timelines & live verified sheds.',
        whatItCovers: 'Exact 5-year breakeven calculation for leasing vs owning factory sheds in Butibori MIDC—plus active ready sheds you can inspect this week.',
        lead: 'If your business pays ₹1.5 Lakh to ₹3.5 Lakh monthly warehouse rent in Nagpur, buying a built shed in Butibori MIDC often costs only slightly more per month than pure rent—while locking in industrial appreciation.',
        sections: [
            {
                h2: '1. Monthly Rent vs Ownership Outflow (6,000 to 15,000 Sq.Ft.)',
                p: 'Industrial godowns in Butibori Block B & C typically lease at ₹18 to ₹26 per sq.ft. depending on dock height, 60 ft container road touch, and overhead crane clearance.',
                bullets: [
                    'At ₹22/sq.ft., a 10,000 sq.ft. warehouse costs ₹2.20 Lakh/month (₹26.4 Lakh/year) with 5% annual escalation and zero equity.',
                    'Ready resale MIDC sheds with clear BCC and 20–50 HP sanctioned power let operations start within 30 days versus 12–16 months for fresh greenfield builds.',
                    'MSME Term Loans & CGTMSE financing cover 70%–75% of purchase value on clear-title allotment leases.'
                ]
            },
            {
                h2: '2. Hidden Checks Before Locking a Butibori Shed Deal',
                p: 'Not every shed quoted cheaply carries compliant utility clearances. Inspect these four documents during your first visit:',
                bullets: [
                    'Pending MIDC Sub-Leasing or Transfer Premium: Clarify upfront whether seller or buyer pays MIDC transfer fee.',
                    'MSEB Sanctioned Load & Transformer Sharing: Verify active 20 HP / 65 HP / 100 HP meter bills.',
                    'Turning Radius & 60 ft Approach Road: Crucial for 32-ft container trailers and FMCG hubs.'
                ]
            }
        ],
        matchFn: (p) => {
            const cat = (p.category || '').toLowerCase();
            if (cat.includes('agri')) return false;
            const hay = `${p.name || ''} ${p.location || ''} ${cat}`.toLowerCase();
            return hay.includes('butibori') || hay.includes('hingna') || hay.includes('shed') || hay.includes('godown');
        },
        ctaHref: '/butibori-midc-properties',
        ctaLabel: 'Browse Ready Butibori & Hingna Sheds',
        faqs: [
            {
                q: 'What is the typical rent per sq.ft. for a warehouse in Butibori MIDC?',
                a: 'Standard industrial godowns in Butibori range from ₹18 to ₹26 per sq.ft. per month depending on roof height, dock levelers, and highway touch proximity.'
            },
            {
                q: 'How long does MIDC transfer permission take in Nagpur?',
                a: 'With updated no-dues receipts, BCC, and clean allotment file submission, routine MIDC transfer clearances generally process in 4 to 8 weeks.'
            }
        ]
    },
    {
        slug: 'nagpur-7-12-satbara-scam-red-flags',
        topic: 'agriculture',
        topicLabel: 'Agricultural & 7/12',
        readTime: '5 min read',
        tag: '7/12 Legal Alert',
        title: '7 Red Flags on a Nagpur 7/12 Satbara Extract Before Paying Token',
        seoTitle: 'Nagpur 7/12 Satbara Checklist: 7 Red Flags Before Token',
        metaDesc: 'Spot hidden co-heirs, bank crop loans, fragmentation limits & missing road access on Nagpur 7/12 Satbara extracts before paying token money.',
        whatItCovers: 'A practical token-safety checklist for farm buyers around Umred Road, Parshivni, Hingna, and Amravati Road—paired with verified 7/12 listings.',
        lead: '90% of stalled agricultural land deals around Umred Road, Parshivni, and Amravati Highway could have been avoided by reading three specific blocks of the digital 7/12 extract before handing over a token cheque.',
        sections: [
            {
                h2: '1. Four Silent Traps Inside "Itar Adhikar" (Other Rights)',
                p: 'Many buyers look only at the seller’s name on the top half of a Satbara Utara and skip the bottom-right remarks column:',
                bullets: [
                    'Old Society Crop Loan ("Seva Sahakari Sanstha Bogha"): Even a ₹40,000 unpaid loan freezes registry until Bank Release (Ferfar) is posted.',
                    'Multiple Co-Heirs ("Samayik Khatedar") Missing Consent: Every brother, sister, and widowed heir listed must sign the sale deed or give registered POA.',
                    'Kul / Protected Tenant Remarks: "Ku. Ka." entries require formal Sub-Divisional Officer (SDO) clearance before purchase.',
                    'Reservation / Forest Buffer Overlays: Verify Taluka land-use records around Umred, Pench corridors, and highway acquisition notifications.'
                ]
            },
            {
                h2: '2. Road Access & Tukda Bandi (Fragmentation Act)',
                p: 'A cheap per-acre rate means nothing if tractors cannot legally enter the parcel or if registration is blocked by Maharashtra Prevention of Fragmentation Act rules:',
                bullets: [
                    'Insist on seeing the actual Village Gut Map ("Nakasha") confirming a marked Shiv Rasta / Pandhan road touching your Survey/Gut number.',
                    'Verify recent Government Mojni (demarcation) pillars rather than relying solely on seller rough tape measurements.',
                    'Keep valid Shetkari (Farmer) Dakhla ready before drafting the Isar Chitti (agreement to sell).'
                ]
            }
        ],
        matchFn: (p) => {
            const hay = `${p.name || ''} ${p.location || ''} ${p.category || ''}`.toLowerCase();
            return hay.includes('agri') || hay.includes('acre') || hay.includes('farm') || hay.includes('umred') || hay.includes('parshivni');
        },
        ctaHref: '/agricultural-land-nagpur',
        ctaLabel: 'View Clear-Title 7/12 Land Listings',
        faqs: [
            {
                q: 'How can I verify if a 7/12 extract around Nagpur is current?',
                a: 'Check the digital Mahabhulekh barcode date and cross-verify recent Ferfar (Mutation Register) entries at the respective Talathi office before registry.'
            },
            {
                q: 'Can KIMI Properties verify 7/12 and 8A papers before site visits?',
                a: 'Yes. Every agricultural parcel we market undergoes preliminary 7/12, 8A, and physical road-access checks before site inspection.'
            }
        ]
    },
    {
        slug: 'mihan-wardha-road-vs-hingna-roi',
        topic: 'residential',
        topicLabel: 'Residential & ROI',
        readTime: '4 min read',
        tag: 'Investor Comparison',
        title: '₹50 Lakh Budget in Nagpur (2026): Wardha Road Flat vs Hingna vs Umred Land',
        seoTitle: '₹50L Budget in Nagpur: Wardha Road vs Hingna vs Umred',
        metaDesc: 'Compare 2026 rental yields & 5-year appreciation across Manish Nagar/Wanadongri 2 BHK flats, Hingna commercial plots & Umred Road farmland.',
        whatItCovers: 'Clear comparison for buyers deciding how to deploy ₹30L–₹90L in Nagpur between rental cashflow flats, industrial sheds, and appreciation land.',
        lead: 'Investors holding ₹30 Lakh to ₹90 Lakh in Nagpur face one common dilemma: buy a ready 2BHK apartment for steady monthly rent, pick up an industrial/commercial unit in Hingna, or hold appreciating acreage along Umred–Butibori.',
        sections: [
            {
                h2: '1. Monthly Rental Yield vs Long-Term Appreciation',
                p: 'Each Nagpur asset class behaves very differently across 3 to 7 years:',
                bullets: [
                    'Ready 2BHK Resale Flats (Manish Nagar / Wanadongri, ₹30L–₹55L): Immediate ₹12,000–₹20,000/month rental income (~3.2%–4.2% yield) + easy home loans + high family liquidity.',
                    'Small Industrial Units (Hingna MIDC, ₹75L–₹95L): Stronger 6.5%–8.5% rental yields driven by engineering SMEs and spare-parts dealers.',
                    'Clear-Title Highway Land (Umred / Amravati corridor, ₹40L–₹85L/acre): Zero monthly yield today, but historically highest capital appreciation near outer growth rings.'
                ]
            },
            {
                h2: '2. Match Your Choice to Your Horizon',
                p: 'Choose flats if you want salaried bank leverage (80% loan) or immediate family stay. Choose Hingna / Butibori if you run or lease to B2B businesses. Choose clear-title 7/12 land only when farmer status and holding patience (5+ years) are clear.',
                bullets: [
                    'Avoid booking pre-launch promises far off-road without RL / NMRDA sanction.',
                    'Always inspect 2–3 physical comps side-by-side on the same day before finalizing.'
                ]
            }
        ],
        matchFn: (p) => {
            const hay = `${p.name || ''} ${p.location || ''} ${p.category || ''}`.toLowerCase();
            return hay.includes('manish') || hay.includes('wanadongri') || hay.includes('hingna') || hay.includes('residential');
        },
        ctaHref: '/commercial-properties-nagpur',
        ctaLabel: 'Compare Active Properties Under Your Budget',
        faqs: [
            {
                q: 'Which segment gives higher monthly rent in Nagpur?',
                a: 'Verified industrial sheds and warehouses in Hingna and Butibori MIDC typically yield 6.5%–8.5% annually, compared to 3%–4% on residential flats.'
            },
            {
                q: 'Is ₹30 Lakh to ₹55 Lakh enough for a ready flat in Nagpur?',
                a: 'Yes. Verified 2BHK flats in Wanadongri and resale apartments in Manish Nagar actively trade in that exact bracket.'
            }
        ]
    },
    {
        slug: 'nagpur-investment-guide',
        topic: 'industrial',
        topicLabel: 'Industrial & MIDC',
        readTime: '4 min read',
        tag: 'Investment & MIDC Zones',
        title: 'Nagpur Property Investment Guide 2026: Wardha Road, Butibori & Hingna',
        seoTitle: 'Nagpur Real Estate Investment Guide 2026 | KIMI Properties',
        metaDesc: 'Where industrial buyers & plot investors put capital in Nagpur in 2026: Butibori Block C, Hingna MIDC, MIHAN SEZ & Samruddhi corridor rates.',
        whatItCovers: 'Corridor-by-corridor demand drivers across Butibori MIDC, Hingna Sangam Road, and Wardha Road with live matching industrial & plot listings.',
        lead: 'Industrial sheds, warehouse corridors, and residential townships around Nagpur have shifted toward three main infrastructure links: Butibori MIDC expansion, Samruddhi Mahamarg cargo connectivity, and Metro Phase 2 along Wardha Road.',
        sections: [
            {
                h2: '1. Butibori MIDC and Logistics Warehousing',
                p: 'Butibori remains the primary choice for manufacturing units and 3PL distribution godowns needing larger parcels (6,000 sq.ft. to 1 lakh+ sq.ft.). Buyers typically evaluate sanctioned power capacity (20 HP to 100+ HP), container road width, and existing MIDC transfer charges before negotiating price.',
                bullets: [
                    'Ready industrial sheds around 6,000 to 18,000 sq.ft. appeal to distributors who want immediate operation without 12-month construction delays.',
                    'Plots along internal 60 ft roads command higher resale liquidity than narrow secondary lanes.',
                    'Check whether the plot holds an existing Building Completion Certificate (BCC) and active MIDC water meter.'
                ]
            },
            {
                h2: '2. Hingna MIDC and Sangam Road Corridors',
                p: 'For lighter engineering shops, spare-part warehousing, and city-linked storage, Hingna MIDC and Hingna Sangam Road stay preferred because of proximity to central Nagpur markets and Wadi transport hubs.',
                bullets: [
                    'Smaller industrial units (1,800 to 5,000 sq.ft.) along Hingna Sangam Road offer easier staff commute.',
                    'Road-touch land parcels between Hingna and Wanadongri draw mixed commercial and warehouse interest.'
                ]
            },
            {
                h2: '3. Wardha Road, MIHAN & Amravati Highway',
                p: 'Residential plots and 2BHK to 3BHK apartments around Wardha Road, Manish Nagar, and Besa benefit from proximity to MIHAN SEZ, Dr. Babasaheb Ambedkar International Airport, and operational metro stations.',
                bullets: [
                    'Verify NMRDA or NIT layout sanctions on open residential plots before paying booking tokens.',
                    'Compare carpet area rates against bank-approved project limits in Wanadongri and Hingna belt.'
                ]
            }
        ],
        matchFn: (p) => {
            const hay = `${p.name || ''} ${p.location || ''} ${p.category || ''}`.toLowerCase();
            return hay.includes('industrial') || hay.includes('butibori') || hay.includes('hingna') || hay.includes('amravati');
        },
        ctaHref: '/industrial-properties-nagpur',
        ctaLabel: 'Browse Active Industrial & Plot Listings',
        faqs: [
            {
                q: 'What affects industrial shed prices in Butibori MIDC?',
                a: 'Pricing depends on land area versus built-up shed ratio, road width (40 ft vs 60 ft container access), sanctioned MSEB power load, and whether MIDC transfer premiums have already been cleared.'
            },
            {
                q: 'Is Hingna MIDC better for smaller warehouses?',
                a: 'Yes. Businesses shipping daily inside Nagpur city prefer Hingna MIDC and Wadi because transit times to central markets stay lower than Butibori.'
            }
        ]
    },
    {
        slug: 'best-residential-areas-nagpur',
        topic: 'residential',
        topicLabel: 'Residential Flats',
        readTime: '4 min read',
        tag: 'Residential Corridors',
        title: 'Best Residential Areas in Nagpur for Families & Working Buyers',
        seoTitle: 'Best Residential Areas in Nagpur (2026): Buyer Guide',
        metaDesc: 'Compare Manish Nagar, Dharampeth, Wardha Road, Sadar & Wanadongri for 2BHK/3BHK flats, independent houses, connectivity & budget options.',
        whatItCovers: 'Real ticket sizes, commute times to MIHAN/MIDC, and live verified 2BHK resale & new apartments you can visit right now.',
        lead: 'Choosing a neighborhood in Nagpur comes down to commute time, school and hospital reach, water reliability, and resale liquidity. Here is how the city’s most active residential belts compare today.',
        sections: [
            {
                h2: '1. Manish Nagar and Besa-Pipla',
                p: 'Manish Nagar stays one of South Nagpur’s highest-volume resale and new apartment hubs. Proximity to Wardha Road, Airport South metro station, and retail streets makes 2BHK and 3BHK units easy to rent out if plans change.',
                bullets: [
                    'Strong demand for ready-to-move 2BHK resale flats around ₹48 Lakh to ₹65 Lakh.',
                    'Good connectivity toward MIHAN and Butibori industrial workplaces via Wardha Road.'
                ]
            },
            {
                h2: '2. Wanadongri and Hingna Road',
                p: 'Buyers looking under a tight ₹30 Lakh to ₹42 Lakh apartment budget often consider Wanadongri and Hingna Road, supported by engineering colleges, hospitals, and metro feeder routes.',
                bullets: [
                    'Check sanctioned building map (NMRDA / Gram Panchayat clearance) and lift occupancy status before purchase.',
                    'Confirm clear approach road width and dedicated parking allotment in the sale deed.'
                ]
            },
            {
                h2: '3. Dharampeth, Ramdaspeth & Sadar',
                p: 'Central-West Nagpur zones such as Dharampeth, Ramdaspeth, and Sadar suit buyers prioritizing walkability to established schools, clinics, and commercial offices, though ticket sizes and redevelopment costs sit higher.',
                bullets: [
                    'Preferred for larger 3BHK builder floors and long-term end-user occupation.',
                    'Commercial ground-floor plus residential mix works well along major internal cross roads.'
                ]
            }
        ],
        matchFn: (p) => {
            const hay = `${p.name || ''} ${p.location || ''} ${p.category || ''}`.toLowerCase();
            return hay.includes('residential') || hay.includes('flat') || hay.includes('bhk') || hay.includes('manish') || hay.includes('wanadongri');
        },
        ctaHref: '/residential-properties-nagpur',
        ctaLabel: 'See Verified Flats & Homes in Nagpur',
        faqs: [
            {
                q: 'Which Nagpur area offers ready 2BHK flats under ₹55 Lakh?',
                a: 'Manish Nagar, Wanadongri, and pockets off Besa Road regularly have resale and new 2BHK apartments between ₹30 Lakh and ₹55 Lakh.'
            },
            {
                q: 'Where should MIHAN employees buy homes?',
                a: 'Wardha Road, Chinchbhavan, and Manish Nagar keep daily travel to MIHAN and AIIMS Nagpur within 15 to 25 minutes.'
            }
        ]
    },
    {
        slug: 'property-buying-checklist',
        topic: 'legal',
        topicLabel: 'Legal & Finance',
        readTime: '5 min read',
        tag: 'Legal & 7/12 Verification',
        title: 'Property Buying Checklist in Nagpur: 7/12, 8A, MIDC & Title Search',
        seoTitle: 'Nagpur Property Buying Checklist: 7/12, 8A & MIDC Search',
        metaDesc: 'Complete legal checklist before buying agricultural land, MIDC factory sheds, commercial plots or flats in Nagpur: 7/12, 8A, P-Card & search.',
        whatItCovers: 'Required legal checks for agricultural land (7/12 & 8A), MIDC transfers, and NMC/NMRDA flat registries—plus verified listings.',
        lead: 'Most delays at the Nagpur sub-registrar desk happen when a missing link deed or pending mutation shows up late. Check these records before paying an earnest token.',
        sections: [
            {
                h2: '1. Land & Agricultural Parcel Records (7/12 & 8A)',
                p: 'For farmland around Umred Road, Parseoni, Dunda Khairi, or Amravati Highway, rely only on current revenue extracts.',
                bullets: [
                    'Updated 7/12 Extract (Satbara Utara): Verify current owner names, crop cultivation status, and any bank charge or loan in the "Other Rights" (Itar Adhikar) column.',
                    '8A Extract (Khata): Confirms the total holding consolidated under the seller’s account.',
                    'Shetkari (Farmer) Status: Under Maharashtra tenancy rules, agricultural land purchases require valid farmer status documentation.',
                    'Demarcation (Mojni) & Road Access: Verify on site that physical boundary pillars and right-of-way match village maps.'
                ]
            },
            {
                h2: '2. MIDC Industrial Plots & Factory Sheds',
                p: 'MIDC properties in Hingna, Butibori, and Wadi follow leasehold transfer rules controlled by Maharashtra Industrial Development Corporation rather than private freehold deeds.',
                bullets: [
                    'Confirm original Allotment Letter, Lease Agreement, and current Water/Service charge clearance with zero arrears.',
                    'Verify sanctioned built-up plan and existing MSEB power load capacity (HP / KVA).',
                    'Factor standard MIDC sub-leasing or transfer fee schedules into your total closing budget.'
                ]
            },
            {
                h2: '3. Residential Flats & Urban Plots',
                p: 'Before buying urban plots or resale apartments inside Nagpur Municipal Corporation (NMC) or NMRDA limits:',
                bullets: [
                    'Review a 30-year Search & Title Report covering the full chain of prior registered sale deeds.',
                    'Check RL (Regularization Letter) / Gunthewari or NIT/NMRDA layout sanction for plots.',
                    'Verify No Dues Certificate from the society and municipal property tax receipts for resale flats.'
                ]
            }
        ],
        matchFn: (p) => {
            const hay = `${p.name || ''} ${p.category || ''}`.toLowerCase();
            return hay.includes('agri') || hay.includes('clear') || hay.includes('industrial') || hay.includes('residential');
        },
        ctaHref: '/properties',
        ctaLabel: 'Browse Verified Title Properties',
        faqs: [
            {
                q: 'Can non-farmers buy agricultural land in Maharashtra?',
                a: 'Under Maharashtra land laws, buying agricultural land generally requires existing farmer status (Shetkari dakhla) or converting the parcel to non-agricultural (NA) use where zoning permits.'
            },
            {
                q: 'What is the most important column on a 7/12 extract?',
                a: 'Besides the primary holder name column, always check the Other Rights (Itar Adhikar) section for active bank mortgages, court stays, or co-heir claims.'
            }
        ]
    },
    {
        slug: 'home-loan-guide-nagpur',
        topic: 'legal',
        topicLabel: 'Legal & Finance',
        readTime: '4 min read',
        tag: 'Financing & Bank Approvals',
        title: 'Home Loan & Commercial Property Finance Guide for Nagpur Buyers',
        seoTitle: 'Home & Commercial Property Loan Guide Nagpur | KIMI',
        metaDesc: 'Bank loan papers needed for Nagpur flats, NA plots & Butibori/Hingna MIDC sheds: 7/12 chain, NIT/NMRDA sanction, RL & valuation tips.',
        whatItCovers: 'Exact property and ITR papers banks check in Nagpur so loan sanctions clear in 10 days—plus ready bank-loan-eligible properties.',
        lead: 'Banks in Nagpur run separate legal and technical valuations before releasing a sanction letter. Having the right file ready cuts processing time down from four weeks to ten days.',
        sections: [
            {
                h2: '1. Property Papers Banks Require in Nagpur',
                p: 'Whether applying with SBI, HDFC, ICICI, or local cooperative banks, technical clearance depends on municipal or MIDC status:',
                bullets: [
                    'Registered chain of previous Sale Deeds (last 13 to 30 years) and Nil Encumbrance Certificate.',
                    'For plots: Clear NA order and NIT, NMRDA, or NMC sanctioned layout plan with R.L. (Release Letter).',
                    'For flats: Sanctioned building plan, Commencement/Occupancy Certificate (or completion papers for older resale blocks), and MahaRERA registration number for under-construction projects.',
                    'Updated Property Tax receipt and Society NOC for resale apartments.'
                ]
            },
            {
                h2: '2. Income & Financial File for Salaried and Business Buyers',
                p: 'Industrial unit owners and self-employed professionals buying shops or sheds usually need 2 to 3 years of audited financials:',
                bullets: [
                    'Last 3 years ITR with computation of income and profit/loss statements (for business applicants).',
                    '6 months primary current and savings bank statements plus existing EMI repayment schedule.',
                    'Keep 15% to 25% down payment plus Maharashtra stamp duty and registration fees liquid outside loan proceeds.'
                ]
            }
        ],
        matchFn: (p) => {
            const hay = `${p.name || ''} ${p.category || ''}`.toLowerCase();
            return hay.includes('residential') || hay.includes('flat') || hay.includes('industrial');
        },
        ctaHref: '/residential-properties-nagpur',
        ctaLabel: 'Browse Bank-Loan-Eligible Listings',
        faqs: [
            {
                q: 'Do banks approve loans on resale flats in Manish Nagar and Wanadongri?',
                a: 'Yes, provided the building holds proper sanctioned plans, clear sale deed chain, and updated municipal tax / property card records.'
            },
            {
                q: 'Are industrial plots in Butibori MIDC eligible for business loans?',
                a: 'Yes. Banks and NBFCs finance MIDC plots and running factory sheds through MSME term loans or Lease Rental Discounting against verified lease deeds.'
            }
        ]
    },
    {
        slug: 'maharera-rules-guide',
        topic: 'legal',
        topicLabel: 'Legal & Finance',
        readTime: '4 min read',
        tag: 'Maharashtra Regulations',
        title: 'MahaRERA Rules for Nagpur Plot & Flat Buyers: Practical Guide',
        seoTitle: 'MahaRERA Rules for Nagpur Plot & Flat Buyers | KIMI',
        metaDesc: 'Verify builder track record, carpet area definitions, escrow rules & possession timelines on MahaRERA before booking any Nagpur flat or plot.',
        whatItCovers: 'How to verify P505 Nagpur MahaRERA numbers, RERA carpet area vs loading, and compare live registered & clear resale options.',
        lead: 'Under Maharashtra Real Estate Regulatory Authority (MahaRERA) rules, plotted layouts above 500 sq. meters or projects over 8 units require public disclosure before marketing.',
        sections: [
            {
                h2: '1. What to Check on the MahaRERA Portal Before Booking',
                p: 'Every registered project in Nagpur displays a unique registration number starting with P505 (Nagpur district code). Always look up the live registration record before paying a token:',
                bullets: [
                    'Proposed Completion Date vs Revised Extensions: See whether the builder has repeatedly extended timelines.',
                    'Encumbrances & Litigation Disclosures: Check declared mortgages against the project land.',
                    'Sanctioned Plans & Amenities Committed: Cross-check brochure promises against filed architect certificates.'
                ]
            },
            {
                h2: '2. Carpet Area vs Super Built-up Area',
                p: 'MahaRERA requires agreements to specify RERA Carpet Area (net usable floor area within walls plus internal partition walls), preventing inflated loading percentages from masking usable room size.',
                bullets: [
                    'Always divide quoted flat cost by RERA carpet area when comparing two projects in Nagpur.',
                    'Verify allotment of open or covered parking explicitly in writing inside the registered Agreement for Sale.'
                ]
            }
        ],
        matchFn: (p) => {
            const hay = `${p.name || ''} ${p.category || ''}`.toLowerCase();
            return hay.includes('residential') || hay.includes('plot') || hay.includes('flat');
        },
        ctaHref: '/residential-properties-nagpur',
        ctaLabel: 'Explore Verified Nagpur Properties',
        faqs: [
            {
                q: 'What does P505 on a Nagpur MahaRERA number mean?',
                a: 'Project codes beginning with P505 identify projects registered under Nagpur district jurisdiction on the MahaRERA website.'
            },
            {
                q: 'Does MahaRERA cover agricultural land or individual resale flats?',
                a: 'Pure agricultural land transactions and single-owner secondary resale units are governed primarily by standard Transfer of Property and Maharashtra Land Revenue laws rather than new-project MahaRERA filings.'
            }
        ]
    }
];

function renderSharedHead({ title, metaDesc, canonicalUrl, ogImage = 'https://www.kimiproperties.in/assets/hero-dream.webp', ogType = 'article', schemas = [] }) {
    const schemaScripts = schemas.map(s => `    <script type="application/ld+json">\n${JSON.stringify(s, null, 2)}\n    </script>`).join('\n');
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
    <meta name="description" content="${escapeHtml(metaDesc)}">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
    <meta name="author" content="KIMI Properties Advisory Desk">
    <meta name="geo.region" content="IN-MH">
    <meta name="geo.placename" content="Nagpur">
    <link rel="icon" type="image/png" href="/assets/logo.png">
    <link rel="manifest" href="/manifest.json">
    <meta property="og:type" content="${escapeHtml(ogType)}">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(metaDesc)}">
    <meta property="og:image" content="${escapeHtml(ogImage)}">
    <meta property="og:locale" content="en_IN">
    <meta property="og:site_name" content="KIMI Properties">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
    <meta name="twitter:image" content="${escapeHtml(ogImage)}">
${schemaScripts}
    <link rel="stylesheet" href="/style.css?v=4.9">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
    <script defer src="https://unpkg.com/@studio-freight/lenis@1.0.33/dist/lenis.min.js"></script>
    <script defer src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
    <script defer src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-EQCD673C8D"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'G-EQCD673C8D');
        gtag('config', 'AW-18410334361');
    </script>
    <!-- Microsoft Clarity -->
    <script type="text/javascript">
        (function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "zuizdl7vc1");
    </script>
</head>`;
}

function renderSharedHeader(activeSlug = 'guides') {
    return `    <div class="container">
        <nav class="navbar">
            <div class="logo">
                <a href="/" class="brand-link" aria-label="KIMI Properties Home">
                    <img src="/assets/logo.webp" alt="KIMI Properties" class="brand-logo-img" width="194" height="118">
                </a>
            </div>
            <div class="nav-links">
                <div class="mobile-nav-header">
                    <a href="/" class="brand-link" aria-label="KIMI Properties Home">
                        <img src="/assets/logo.webp" alt="KIMI Properties" class="brand-logo-img" width="194" height="118" style="filter: brightness(0) invert(1); height: 40px;">
                    </a>
                </div>
                <ul>
                    <li><a href="/">Home</a></li>
                    <li><a href="/properties"${activeSlug === 'properties' ? ' class="active"' : ''}>Properties</a></li>
                    <li><a href="/guides"${activeSlug === 'guides' ? ' class="active"' : ''}>Guides</a></li>
                    <li><a href="/about">About Us</a></li>
                    <li><a href="/contact">Contact Us</a></li>
                </ul>
                <div class="mobile-nav-footer"><a href="/contact">Contact Us</a></div>
            </div>
            <div class="nav-actions">
                <a href="/contact" class="contact-btn">Contact Us</a>
            </div>
            <div class="hamburger"><span></span><span></span><span></span></div>
        </nav>
    </div>`;
}

function renderAuthorBioBox() {
    return `
        <aside class="author-bio-card" aria-label="About the Author">
            <img src="/assets/founder.webp" alt="Founder and Principal Property Advisor at KIMI Properties Nagpur" class="author-bio-avatar" width="720" height="1280" loading="lazy" decoding="async">
            <div>
                <span class="author-bio-eyebrow">Written &amp; Reviewed by Field Advisory Desk</span>
                <h3 class="author-bio-name">Founder &amp; Principal Property Advisor, KIMI Properties</h3>
                <p class="author-bio-text">15+ years advising buyers, logistics tenants, and investors across Hingna MIDC, Butibori MIDC, Wardha Road, and Nagpur rural registries on 7/12 extracts, MIDC transfers, and MahaRERA compliance.</p>
                <div class="author-bio-meta">
                    <a href="/about">About KIMI Properties →</a>
                    <a href="/properties">View Verified Listings →</a>
                    <a href="tel:+919696976950">Call +91 96969 76950</a>
                </div>
            </div>
        </aside>`;
}

function renderSharedFooterAndScripts() {
    return `    <footer class="footer">
        <div class="container">
            <div class="footer-grid">
                <div class="footer-brand-col">
                    <div class="logo">
                        <a href="/" class="brand-link" aria-label="KIMI Properties Home">
                            <img src="/assets/logo.webp" alt="KIMI Properties" class="brand-logo-img" width="194" height="118" style="height: 70px;" loading="lazy" decoding="async">
                        </a>
                    </div>
                    <p class="footer-desc">KIMI Properties is a Nagpur real estate agency handling Industrial, Commercial, Residential, and Agricultural properties across Hingna MIDC, Wadi, Butibori, and Wardha Road.</p>
                    <div class="social-links">
                        <a href="https://www.facebook.com/people/KIMI-Properties/61590282696335/" target="_blank" rel="noopener noreferrer" title="Facebook"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></a>
                        <a href="https://www.instagram.com/_kimiproperties.in?igsh=MW41ZnJrcGRwdHQycA==" target="_blank" rel="noopener noreferrer" title="Instagram"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a>
                    </div>
                </div>
                <div class="footer-col">
                    <h4>Localities</h4>
                    <div class="footer-links">
                        <a href="/butibori-midc-properties">Butibori MIDC Properties</a>
                        <a href="/hingna-midc-properties">Hingna MIDC Properties</a>
                        <a href="/industrial-properties-nagpur">Industrial Sheds &amp; Plots</a>
                        <a href="/warehouse-godown-nagpur">Warehouses &amp; Godowns</a>
                        <a href="/agricultural-land-nagpur">Nagpur Agricultural Land</a>
                        <a href="/residential-properties-nagpur">Residential Flats &amp; Houses</a>
                        <a href="/commercial-properties-nagpur">Commercial Plots Nagpur</a>
                    </div>
                </div>
                <div class="footer-col">
                    <h4>Pages</h4>
                    <div class="footer-links">
                        <a href="/">Home</a>
                        <a href="/properties">Properties in Nagpur</a>
                        <a href="/about">About Us</a>
                        <a href="/guides">Nagpur Property Guides</a>
                        <a href="/#faq">FAQ</a>
                        <a href="/contact">Contact Us</a>
                        <a href="/properties?featured=true">Featured Homes</a>
                        <a href="/#testimonials">Client Reviews</a>
                    </div>
                </div>
                <div class="footer-col">
                    <h4>Real Estate Guides</h4>
                    <div class="footer-links">
                        <a href="/guides/nagpur-investment-guide">Nagpur Investment Guide 2026</a>
                        <a href="/guides/best-residential-areas-nagpur">Best Residential Areas in Nagpur</a>
                        <a href="/guides/property-buying-checklist">Property Buying Checklist India</a>
                        <a href="/guides/home-loan-guide-nagpur">Home Loan Guide for Nagpur</a>
                        <a href="/guides/maharera-rules-guide">RERA Rules in Maharashtra</a>
                    </div>
                </div>
                <div class="footer-col">
                    <h4>Utility</h4>
                    <div class="footer-links">
                        <a href="/admin">Admin Panel</a>
                        <p>Nagpur, India</p>
                        <p>+91 96969 76950</p>
                        <p>propkimi@gmail.com</p>
                    </div>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2026 KIMI Properties. All rights reserved.</p>
            </div>
        </div>
    </footer>
    <a href="tel:+919696976950" class="call-float" aria-label="Call KIMI Properties">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
    </a>
    <a href="https://wa.me/919696976950" class="whatsapp-float" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp KIMI Properties">
        <svg viewBox="0 0 448 512"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l114.1-29.9c32.7 17.8 69.4 27.2 107.4 27.2h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.1 0-65.6-8.9-93.9-25.7l-6.7-4-69.8 18.3 18.7-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-5.5-2.8-23.2-8.5-44.2-27.3-16.3-14.5-27.3-32.5-30.5-37.9-3.2-5.5-.3-8.5 2.5-11.2 2.5-2.5 5.5-6.5 8.3-9.7 2.8-3.2 3.7-5.5 5.6-9.2 1.9-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 13.2 5.8 23.5 9.2 31.5 11.8 13.3 4.2 25.4 3.6 35 2.2 10.7-1.6 32.8-13.4 37.4-26.3 4.6-13 4.6-24.1 3.2-26.3-1.4-2.2-5-3.5-10.5-6.3z"/></svg>
    </a>
    <div class="mobile-sticky-action-bar">
        <a href="tel:+919696976950" class="mobile-bar-btn btn-call-bar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span>Call Directly</span>
        </a>
        <a href="https://wa.me/919696976950?text=Hello%20KIMI%20Properties%21%20I%20am%20interested%20in%20Nagpur%20properties." target="_blank" rel="noopener noreferrer" class="mobile-bar-btn btn-wa-bar">
            <svg width="18" height="18" viewBox="0 0 448 512" fill="currentColor"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l114.1-29.9c32.7 17.8 69.4 27.2 107.4 27.2h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.1 0-65.6-8.9-93.9-25.7l-6.7-4-69.8 18.3 18.7-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-5.5-2.8-23.2-8.5-44.2-27.3-16.3-14.5-27.3-32.5-30.5-37.9-3.2-5.5-.3-8.5 2.5-11.2 2.5-2.5 5.5-6.5 8.3-9.7 2.8-3.2 3.7-5.5 5.6-9.2 1.9-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 13.2 5.8 23.5 9.2 31.5 11.8 13.3 4.2 25.4 3.6 35 2.2 10.7-1.6 32.8-13.4 37.4-26.3 4.6-13 4.6-24.1 3.2-26.3-1.4-2.2-5-3.5-10.5-6.3z"/></svg>
            <span>WhatsApp Agent</span>
        </a>
    </div>
    <script defer src="/property-helpers.js?v=2.1"></script>
    <script defer src="/script.js?v=4.12"></script>
</body>
</html>`;
}

function getMatchingProps(properties, matchFn) {
    const matched = typeof matchFn === 'function' ? properties.filter(matchFn) : [];
    return matched.length > 0 ? matched : properties;
}

function resolveGuideCover(matchedProps) {
    const first = matchedProps[0];
    if (!first) return '/assets/property-1.webp';
    const raw = (Array.isArray(first.images) && first.images[0]) || first.image || '/assets/property-1.webp';
    return normalizeImageFallback(raw);
}

function renderQuickCallbackStripHTML(contextLabel, ctaHref, ctaLabel) {
    const waText = encodeURIComponent(`Hello KIMI Properties! I was reading about "${contextLabel || 'Nagpur Properties'}" and would like verified listings and details.`);
    return `
<div class="quick-callback-strip">
    <div class="quick-callback-head">
        <div>
            <h3>Need Verified Listings, 7/12 Papers or Site Visit?</h3>
            <p>Call or message our Nagpur desk directly (or <a href="${escapeHtml(ctaHref || '/properties')}" style="color:#93C5FD;font-weight:600;text-decoration:underline;">${escapeHtml(ctaLabel || 'browse matching listings')}</a>).</p>
        </div>
    </div>
    <div class="qcb-direct-actions">
        <a href="tel:+919696976950" class="qcb-call-btn">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span>Call Now: +91 96969 76950</span>
        </a>
        <a href="https://wa.me/919696976950?text=${waText}" target="_blank" rel="noopener noreferrer" class="qcb-wa-direct-btn">
            <svg width="17" height="17" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l114.1-29.9c32.7 17.8 69.4 27.2 107.4 27.2h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.1 0-65.6-8.9-93.9-25.7l-6.7-4-69.8 18.3 18.7-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-5.5-2.8-23.2-8.5-44.2-27.3-16.3-14.5-27.3-32.5-30.5-37.9-3.2-5.5-.3-8.5 2.5-11.2 2.5-2.5 5.5-6.5 8.3-9.7 2.8-3.2 3.7-5.5 5.6-9.2 1.9-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 13.2 5.8 23.5 9.2 31.5 11.8 13.3 4.2 25.4 3.6 35 2.2 10.7-1.6 32.8-13.4 37.4-26.3 4.6-13 4.6-24.1 3.2-26.3-1.4-2.2-5-3.5-10.5-6.3z"/></svg>
            <span>WhatsApp Direct</span>
        </a>
    </div>
    <form class="kimi-inline-book-form qcb-book-inline" data-lead-type="Quick Call Back Booking" data-lead-label="Inline Strip Book Call" data-lead-method="strip_book_call">
        <div class="qcb-book-grid">
            <input type="tel" name="phone" inputmode="numeric" placeholder="Enter 10-digit mobile for a 5-min callback*" required>
            <select name="slot" aria-label="Preferred callback time">
                <option value="Call Me Now (5-15 min)">Call Immediately (5–15 min)</option>
                <option value="Today 11 AM - 2 PM">Today 11 AM – 2 PM</option>
                <option value="Today 3 PM - 7 PM">Today 3 PM – 7 PM</option>
                <option value="Tomorrow Morning">Tomorrow Morning</option>
            </select>
            <button type="submit" class="qcb-book-btn">Book Call Back &rarr;</button>
        </div>
        <div class="kimi-book-feedback" hidden></div>
    </form>
</div>`;
}

function buildGuidesPages(properties = []) {
    const hubSchema = [
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": "Nagpur Real Estate Buying & Investment Guides",
            "url": "https://www.kimiproperties.in/guides",
            "description": "Practical checklists and corridor guides for MIDC industrial sheds, commercial leasing, homes, home loans, and 7/12 agricultural land in Nagpur."
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.kimiproperties.in/" },
                { "@type": "ListItem", "position": 2, "name": "Guides", "item": "https://www.kimiproperties.in/guides" }
            ]
        }
    ];

    const guideCardsHtml = GUIDES_DATA.map(g => {
        const matched = getMatchingProps(properties, g.matchFn);
        const cover = resolveGuideCover(matched);
        return `
        <article class="guide-card" data-topic="${escapeHtml(g.topic || 'legal')}">
            <a href="/guides/${g.slug}" class="guide-card-thumb" aria-label="Read ${escapeHtml(g.title)}">
                <img src="${escapeHtml(cover)}" alt="${escapeHtml(g.title)}" width="400" height="220" loading="eager" decoding="async">
                <span class="guide-card-match-badge">${matched.length} Verified Properties Inside</span>
            </a>
            <div class="guide-card-body">
                <div class="guide-card-meta-row">
                    <span class="guide-tag">${escapeHtml(g.tag)}</span>
                    <span class="guide-read-time">${escapeHtml(g.readTime || '4 min read')}</span>
                </div>
                <h2><a href="/guides/${g.slug}" style="color:inherit;text-decoration:none;">${escapeHtml(g.title)}</a></h2>
                <p>${escapeHtml(g.whatItCovers || g.metaDesc)}</p>
                <div class="guide-card-actions">
                    <a href="/guides/${g.slug}" class="guide-action-primary">Read Guide &amp; Shortlist →</a>
                    <a href="${g.ctaHref}" class="guide-action-props">View ${matched.length} Listings ↗</a>
                </div>
            </div>
        </article>`;
    }).join('\n');

    const featuredPreviewCards = properties.slice(0, 3).map(renderPropertyCardHTML).join('\n');

    const guidesHubHtml = `${renderSharedHead({
        title: 'Nagpur Property & MIDC Buying Guides | KIMI Properties',
        metaDesc: 'Practical Nagpur real estate guides on Butibori & Hingna MIDC plots, sheds, 7/12 farmland checks, home loans & MahaRERA with live listings inside.',
        canonicalUrl: 'https://www.kimiproperties.in/guides',
        ogType: 'website',
        schemas: hubSchema
    })}
<body>
${renderSharedHeader('guides')}
    <main id="main-content" class="guides-section">
        <div class="container">
            <nav aria-label="Breadcrumb" class="breadcrumb-nav">
                <a href="/">Home</a>
                <span class="breadcrumb-sep">/</span>
                <span class="breadcrumb-current">Nagpur Real Estate Guides</span>
            </nav>
            <div class="guides-hero-panel">
                <div>
                    <h1 style="font-size: clamp(28px, 3.6vw, 40px); font-weight: 800; color: #0F172A; margin: 0 0 8px; letter-spacing: -0.5px;">Nagpur Property &amp; MIDC Buying Guides</h1>
                    <p style="font-size: 16px; color: #475569; max-width: 720px; line-height: 1.55; margin: 0;">Field-verified checklists, local price math, and legal red flags from our Nagpur desk—each guide includes live matching properties for sale or rent.</p>
                </div>
                <a href="/properties" class="btn-connect" style="margin:0;white-space:nowrap;">Browse All ${properties.length} Listings →</a>
            </div>

            <div class="guides-filter-bar" id="guides-filter-bar" role="group" aria-label="Filter guides by topic">
                <button type="button" class="guide-filter-pill active" data-topic="all">All Guides (${GUIDES_DATA.length})</button>
                <button type="button" class="guide-filter-pill" data-topic="industrial">Industrial &amp; MIDC</button>
                <button type="button" class="guide-filter-pill" data-topic="residential">Residential &amp; ROI</button>
                <button type="button" class="guide-filter-pill" data-topic="agriculture">7/12 Land &amp; Red Flags</button>
                <button type="button" class="guide-filter-pill" data-topic="legal">Legal, Loans &amp; RERA</button>
            </div>

            <div class="guides-grid" id="guides-grid">
                ${guideCardsHtml}
            </div>

            <section class="guide-related-properties" aria-label="Featured Properties Referenced Across Guides" style="margin-top: 32px;">
                <div class="guide-related-head">
                    <div>
                        <h2>Active Nagpur Properties Featured in These Guides</h2>
                        <p>Ready for inspection with 7/12, NMRDA/NIT, or MIDC allotment records verified.</p>
                    </div>
                    <a href="/properties" class="guide-jump-props" style="margin-left:0;">Explore All ${properties.length} Properties →</a>
                </div>
                <div class="guide-related-grid">
                    ${featuredPreviewCards}
                </div>
            </section>

            ${renderQuickCallbackStripHTML('Nagpur Property Guides Hub', '/properties', 'Explore All ' + properties.length + ' Listings')}

            ${renderAuthorBioBox()}
        </div>
    </main>
    <script>
    document.addEventListener('DOMContentLoaded', function() {
        var pills = document.querySelectorAll('#guides-filter-bar .guide-filter-pill');
        var cards = document.querySelectorAll('#guides-grid .guide-card');
        pills.forEach(function(pill) {
            pill.addEventListener('click', function() {
                pills.forEach(function(p) { p.classList.remove('active'); });
                pill.classList.add('active');
                var topic = pill.getAttribute('data-topic');
                cards.forEach(function(card) {
                    card.style.display = (topic === 'all' || card.getAttribute('data-topic') === topic) ? 'flex' : 'none';
                });
            });
        });
    });
    </script>
${renderSharedFooterAndScripts()}`;

    fs.writeFileSync(path.join(ROOT, 'guides.html'), guidesHubHtml, 'utf8');
    const guidesDir = path.join(ROOT, 'guides');
    fs.mkdirSync(guidesDir, { recursive: true });

    for (const g of GUIDES_DATA) {
        const canonical = `https://www.kimiproperties.in/guides/${g.slug}`;
        const matchedAll = getMatchingProps(properties, g.matchFn);
        const relatedThree = matchedAll.slice(0, 3);
        const ogImg = resolveGuideCover(matchedAll);
        const ogFull = ogImg.startsWith('http') ? ogImg : `https://www.kimiproperties.in${ogImg}`;
        const waShareText = encodeURIComponent(`${g.title}\n\n${g.whatItCovers || g.metaDesc}\nRead full Nagpur guide + matching listings:\n${canonical}`);
        const schemas = [
            {
                "@context": "https://schema.org",
                "@type": "Article",
                "headline": g.title,
                "description": g.metaDesc,
                "image": ogFull,
                "mainEntityOfPage": canonical,
                "datePublished": "2026-11-27",
                "dateModified": new Date().toISOString().slice(0, 10),
                "author": {
                    "@type": "Person",
                    "name": "Founder & Principal Property Advisor, KIMI Properties",
                    "url": "https://www.kimiproperties.in/about"
                },
                "publisher": {
                    "@type": "Organization",
                    "name": "KIMI Properties",
                    "logo": { "@type": "ImageObject", "url": "https://www.kimiproperties.in/assets/logo.png" }
                }
            },
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.kimiproperties.in/" },
                    { "@type": "ListItem", "position": 2, "name": "Guides", "item": "https://www.kimiproperties.in/guides" },
                    { "@type": "ListItem", "position": 3, "name": g.title, "item": canonical }
                ]
            },
            {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": g.faqs.map(f => ({
                    "@type": "Question",
                    "name": f.q,
                    "acceptedAnswer": { "@type": "Answer", "text": f.a }
                }))
            }
        ];

        const sectionsHtml = g.sections.map(s => `
            <h2>${escapeHtml(s.h2)}</h2>
            <p>${escapeHtml(s.p)}</p>
            <ul>
                ${s.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('\n                ')}
            </ul>`).join('\n');

        const relatedCardsHtml = relatedThree.map(renderPropertyCardHTML).join('\n');

        const faqsHtml = g.faqs.map((f, idx) => `
            <details class="faq-item"${idx === 0 ? ' open' : ''} style="background: white; border: 1px solid #E5E7EB; border-radius: 14px; padding: 18px 22px; margin-bottom: 12px; cursor: pointer;">
                <summary style="font-size: 17px; font-weight: 600; color: #0F172A; list-style: none; display: flex; justify-content: space-between;">
                    <span>${escapeHtml(f.q)}</span>
                    <span style="color: #2563EB; font-weight: 700;">+</span>
                </summary>
                <p style="margin: 12px 0 0; font-size: 15px; line-height: 1.65; color: #475569;">${escapeHtml(f.a)}</p>
            </details>`).join('\n');

        const pageHtml = `${renderSharedHead({
            title: g.seoTitle || `${g.title} | KIMI Properties`,
            metaDesc: g.metaDesc,
            canonicalUrl: canonical,
            ogImage: ogFull,
            schemas
        })}
<body>
${renderSharedHeader('guides')}
    <main id="main-content" style="background: #FFFFFF;">
        <article class="guide-article-shell">
            <nav aria-label="Breadcrumb" class="breadcrumb-nav">
                <a href="/">Home</a>
                <span class="breadcrumb-sep">/</span>
                <a href="/guides">Guides</a>
                <span class="breadcrumb-sep">/</span>
                <span class="breadcrumb-current">${escapeHtml(g.tag)}</span>
            </nav>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <span class="guide-tag" style="margin-bottom:0;">${escapeHtml(g.tag)}</span>
                <span class="guide-read-time">${escapeHtml(g.readTime || '4 min read')}</span>
            </div>
            <h1 style="margin-top:12px;">${escapeHtml(g.title)}</h1>

            <div class="guide-purpose-banner">
                <div class="guide-purpose-top">
                    <span class="guide-purpose-label">What This Guide Is About</span>
                    <span class="guide-read-time">${matchedAll.length} Live Matching Nagpur Properties</span>
                </div>
                <p class="guide-purpose-text">${escapeHtml(g.whatItCovers || g.metaDesc)}</p>
                <div class="guide-share-strip">
                    <a href="https://wa.me/?text=${waShareText}" target="_blank" rel="noopener noreferrer" class="guide-share-wa">Share on WhatsApp</a>
                    <button type="button" class="guide-share-copy" onclick="navigator.clipboard&&navigator.clipboard.writeText(window.location.href).then(()=>{this.textContent='Link Copied ✓';setTimeout(()=>{this.textContent='Copy Guide Link';},2000);})">Copy Guide Link</button>
                    <a href="#matching-properties" class="guide-jump-props">See ${matchedAll.length} Matching Properties ↓</a>
                </div>
            </div>

            <p class="guide-lead">${escapeHtml(g.lead)}</p>
            <div class="guide-article-body">
                ${sectionsHtml}
            </div>

            <section id="matching-properties" class="guide-related-properties" aria-label="Matching Properties for This Guide">
                <div class="guide-related-head">
                    <div>
                        <h2>Verified Properties Matching This Guide</h2>
                        <p>Live Nagpur listings you can inspect with site papers right now.</p>
                    </div>
                    <a href="${g.ctaHref}" class="guide-jump-props" style="margin-left:0;">View All ${matchedAll.length} Matching Listings →</a>
                </div>
                <div class="guide-related-grid">
                    ${relatedCardsHtml}
                </div>
            </section>

            <section aria-label="Guide FAQ" style="margin-top: 28px;">
                <h2 style="font-size: 24px; font-weight: 700; color: #0F172A; margin-bottom: 14px;">Common Questions</h2>
                ${faqsHtml}
            </section>
            ${renderQuickCallbackStripHTML(g.title, g.ctaHref, g.ctaLabel)}
            ${renderAuthorBioBox()}
        </article>
    </main>
${renderSharedFooterAndScripts()}`;

        fs.writeFileSync(path.join(guidesDir, `${g.slug}.html`), pageHtml, 'utf8');
    }
    console.log(`Built guides.html and ${GUIDES_DATA.length} guide pages in guides/.`);
}

async function loadLiveCatalog() {
    const contentJsonPath = path.join(ROOT, 'data', 'content.json');
    let content = JSON.parse(fs.readFileSync(contentJsonPath, 'utf8'));

    // Normalize local content.json asset extensions to WebP
    if (Array.isArray(content.properties)) {
        content.properties = content.properties.map(p => ({
            ...p,
            image: normalizeImageFallback(p.image),
            images: Array.isArray(p.images) ? p.images.map(normalizeImageFallback) : p.images
        }));
        fs.writeFileSync(contentJsonPath, JSON.stringify(content, null, 4), 'utf8');
    }

    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const res = await fetch(`${API_BASE}/api/content`);
            if (res.ok) {
                const live = await res.json();
                const props = Array.isArray(live.properties) ? live.properties : [];
                const looksLikeFallback = props.length < 5 || props.some(p => /^prop-\d+$/.test(String(p._id || p.id || '')));
                if (!looksLikeFallback) {
                    console.log(`Fetched ${props.length} live properties from ${API_BASE}/api/content (attempt ${attempt})`);
                    for (const prop of props) {
                        const id = prop._id || prop.id;
                        try {
                            const mRes = await fetch(`${API_BASE}/api/properties/${id}/media`);
                            if (mRes.ok) {
                                const mData = await mRes.json();
                                if (Array.isArray(mData.images) && mData.images.length > 0) {
                                    prop.images = mData.images;
                                }
                                if (Array.isArray(mData.videos) && mData.videos.length > 0) {
                                    prop.videos = mData.videos;
                                }
                            }
                        } catch (e) {}
                    }
                    return props;
                }
                console.warn(`Attempt ${attempt}: API returned ${props.length} fallback items; retrying...`);
            }
        } catch (e) {
            console.warn(`Attempt ${attempt} API error:`, e.message);
        }
        await new Promise(r => setTimeout(r, 1500));
    }
    throw new Error('Aborting prerender: Live API returned fallback sample data instead of full MongoDB catalog.');
}

function injectSSRBlock(html, containerRegex, cardsHtml) {
    return html.replace(containerRegex, `$1\n<!-- SSR:START -->\n${cardsHtml}\n<!-- SSR:END -->\n$3`);
}

async function main() {
    const properties = await loadLiveCatalog();

    // 1. Build Real Estate Guides Hub & Articles with Matching Properties
    buildGuidesPages(properties);

    // 1b. Build Dedicated Corridor & Category SEO Landing Pages
    buildCorridorLandingPages({
        properties,
        rootDir: ROOT,
        guidesData: GUIDES_DATA,
        renderSharedHead,
        renderSharedHeader,
        renderSharedFooterAndScripts,
        renderQuickCallbackStripHTML
    });

    // 2. Build static SSR property pages under listings/<slug>.html
    const listingsDir = path.join(ROOT, 'listings');
    fs.mkdirSync(listingsDir, { recursive: true });
    const pdTemplate = fs.readFileSync(path.join(ROOT, 'property-detail.html'), 'utf8');
    const activeFiles = new Set();

    for (const prop of properties) {
        const slug = slugifyProperty(prop);
        const filename = `${slug}.html`;
        activeFiles.add(filename);
        const detailHtml = renderPropertyDetailHTML(prop, pdTemplate, properties);
        fs.writeFileSync(path.join(listingsDir, filename), detailHtml, 'utf8');
    }

    // Remove obsolete listing files no longer in DB
    for (const existing of fs.readdirSync(listingsDir)) {
        if (existing.endsWith('.html') && !activeFiles.has(existing)) {
            fs.unlinkSync(path.join(listingsDir, existing));
        }
    }
    console.log(`Pre-rendered ${properties.length} property detail pages in listings/.`);

    // 3. Inject SSR cards into segmented homepage sections of index.html
    let indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const ssrHome = injectSegmentedHomepageSSR(indexHtml, properties);
    indexHtml = ssrHome.html;
    fs.writeFileSync(path.join(ROOT, 'index.html'), indexHtml, 'utf8');
    console.log(
        `Injected segmented SSR cards into index.html (${(ssrHome.order || []).join(', ')}).`
    );

    // 4. Inject SSR cards & result count into properties.html without clobbering siblings inside .container
    let propsHtml = fs.readFileSync(path.join(ROOT, 'properties.html'), 'utf8');
    const allCardsHtml = properties.map(renderPropertyCardHTML).join('\n');
    const propsMarkerRe = /(<div\s+class="listings-grid"\s+id="properties-grid"[^>]*>[\r\n\s]*)<!-- SSR:START -->[\s\S]*?<!-- SSR:END -->/;
    if (propsMarkerRe.test(propsHtml)) {
        propsHtml = propsHtml.replace(propsMarkerRe, `$1<!-- SSR:START -->\n${allCardsHtml}\n<!-- SSR:END -->`);
    } else {
        propsHtml = injectSSRBlock(
            propsHtml,
            /(<div\s+class="listings-grid"\s+id="properties-grid">)([\s\S]*?)(<\/div>\s*(?:<div\s+class="quick-callback-strip|<\/div>\s*<\/section>))/,
            allCardsHtml
        );
    }
    propsHtml = propsHtml.replace(
        /<span id="result-count">\d*<\/span>/,
        `<span id="result-count">${properties.length}</span>`
    );
    fs.writeFileSync(path.join(ROOT, 'properties.html'), propsHtml, 'utf8');
    console.log(`Injected ${properties.length} SSR cards and count into properties.html.`);

    // 5. Generate rich sitemap.xml
    const corridorSlugs = CORRIDOR_LANDING_PAGES.map(c => c.slug);
    const sitemap = renderSitemapXML(properties, undefined, GUIDES_DATA.map(g => g.slug), corridorSlugs);
    fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');
    console.log(`Generated sitemap.xml with ${5 + corridorSlugs.length + GUIDES_DATA.length + properties.length} total indexed URLs.`);
}

main().catch(err => {
    console.error('Prerender error:', err);
    process.exit(1);
});
