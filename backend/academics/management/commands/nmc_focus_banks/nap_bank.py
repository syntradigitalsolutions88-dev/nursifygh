QUESTIONS = [
    (
        "How often MUST a Nurse Assistant Preventive check and record the internal temperature of the CHPS compound vaccine refrigerator (Ice-Lined Refrigerator)?",
        "Check and plot vaccine fridge temperature TWICE daily—every morning and every afternoon, including weekends and public holidays—confirming the safe +2 C to +8 C zone so temperature excursions are caught early.",
        [
            ("Once a month during report submission", False),
            ("Twice daily (morning and afternoon), including weekends and holidays", True),
            ("Only during rainy season", False),
            ("Only when electricity goes out", False),
        ],
    ),
    (
        "Before packing frozen ice packs from the deep freezer directly into a vaccine carrier for an outreach clinic, what essential step prevents Pentavalent and PCV vials from freezing?",
        "Frozen ice packs emerge near -20 C. Leave them at room temperature ('conditioning') until droplets form on the surface and ice rattles slightly inside (~0 C) before placing them inside the carrier with vaccines.",
        [
            ("Pack rock-solid -20 C packs directly touching Pentavalent vials", False),
            ("Wrap vials in wet soaked cloth touching bare ice", False),
            ("Condition ice packs at room temperature until ice moves slightly inside before packing", True),
            ("Boil the ice packs in hot water first", False),
        ],
    ),
    (
        "Which Vaccine Vial Monitor (VVM) appearance confirms a vaccine vial is SAFE to administer (assuming expiry date and cold chain are intact)?",
        "A VVM inner square that is LIGHTER than the outer reference circle indicates acceptable cumulative heat exposure (Stage 1 or Stage 2). Equal colour (Stage 3) or darker (Stage 4) means discard immediately.",
        [
            ("Inner square lighter than the outer circle", True),
            ("Inner square identical colour to the outer circle", False),
            ("Inner square darker than the outer circle", False),
            ("Outer sticker completely peeled off and missing", False),
        ],
    ),
    (
        "Under the WHO/GHS Multi-Dose Vial Policy (MDVP), opened liquid multi-dose vials (such as OPV, Pentavalent, Td, and PCV) may be reused on subsequent days for up to:",
        "Opened preservative-containing liquid vials remain usable up to 28 days ONLY if un-expired, kept continuously at +2 C to +8 C, septum uncontaminated/dry, and VVM remains valid. Reconstituted BCG/MR/YF must be discarded within 6 hours.",
        [
            ("6 hours maximum for every vaccine", False),
            ("Up to 28 days if stored at +2 C to +8 C, uncontaminated, unexpired, with valid VVM", True),
            ("Up to 12 months at room temperature", False),
            ("Indefinitely until the bottle looks empty", False),
        ],
    ),
    (
        "On a child's Growth Monitoring & Promotion (GMP) chart in the Maternal and Child Health Record Book, a toddler's weight line stays completely FLAT for 2 consecutive monthly weighings. What does this signify?",
        "A flat or downward weight-for-age curve indicates growth faltering (early malnutrition or underlying illness like TB/worms/chronic diarrhoea). Assess feeding, screen for illness, counsel caregiver intensely, and schedule early follow-up or referral.",
        [
            ("Excellent healthy steady weight maintenance", False),
            ("Normal adult stabilization", False),
            ("Growth faltering requiring feeding assessment, illness screening, counseling, and follow-up", True),
            ("Automatic indication to stop breastfeeding immediately", False),
        ],
    ),
    (
        "A mother asks whether to give her healthy 3-month-old baby sips of plain drinking water during hot Harmattan afternoons in Berekum. What is the CORRECT guidance?",
        "Breastmilk is roughly 88% water and satisfies all hydration and nutritional needs for the first 6 months. Giving water introduces diarrhoea pathogens, reduces milk intake, and breaks exclusive breastfeeding.",
        [
            ("Give boiled warm water twice daily after breastfeeding", False),
            ("Give diluted sugar water when the baby cries", False),
            ("Substitute half-strength cow's milk at midday", False),
            ("Give breastmilk ONLY—no water or other fluids until 6 full months of age", True),
        ],
    ),
    (
        "At what age should a healthy infant begin receiving soft, nutrient-dense complementary foods alongside continued breastfeeding, and what Vitamin A capsule dose is given from 6 to 11 months?",
        "Exclusive breastfeeding ends at 6 completed months, when iron- and nutrient-rich complementary foods start while breastfeeding continues to 2 years and beyond. Vitamin A dose: 100,000 IU (blue capsule) at 6–11 months, then 200,000 IU (red capsule) every 6 months from 12–59 months.",
        [
            ("Complementary foods at 6 months; Vitamin A 100,000 IU (6–11 mo) then 200,000 IU every 6 mo (12–59 mo)", True),
            ("Solid kenkey at 2 months; Vitamin A 500,000 IU weekly", False),
            ("Complementary foods at 18 months; no Vitamin A needed", False),
            ("Water only from birth; Vitamin A given intravenously", False),
        ],
    ),
    (
        "Under Ghana's Malaria in Pregnancy guidelines, which client should NOT receive IPTp-SP (Sulfadoxine-Pyrimethamine) during antenatal outreach?",
        "SP is contraindicated in the FIRST trimester (folate antagonism/teratogenic risk) and in HIV-positive women taking daily cotrimoxazole prophylaxis (overlapping sulfonamide toxicity). Give SP starting in the second trimester (from 16 weeks/quickening) at least 4 weeks apart.",
        [
            ("A 24-week healthy primigravida with negative malaria RDT", False),
            ("A woman in her first trimester (<13 weeks) or on daily cotrimoxazole prophylaxis", True),
            ("A 28-week multigravida who received her previous SP 5 weeks ago", False),
            ("A 32-week mother sleeping under an ITN", False),
        ],
    ),
    (
        "For a healthy normal-weight newborn delivered at a rural facility, how long should the first routine bath be delayed to prevent life-threatening hypothermia?",
        "Wet newborns lose heat rapidly through evaporation and conduction, triggering hypoglycaemia and sepsis. Dry and place skin-to-skin immediately after birth, keep wrapped/hatted, and delay the first full bath for at least 24 hours.",
        [
            ("Bathe in cold water 5 minutes after delivery", False),
            ("Delay bathing for 1 full week always", False),
            ("Delay the first full bath for at least 24 hours after birth", True),
            ("Wash vigorously under a ceiling fan", False),
        ],
    ),
    (
        "During a postnatal home visit, the NAP sees a grandmother preparing ash and palm oil to dab onto a 3-day-old newborn's umbilical cord stump. What is the BEST education to give?",
        "Traditional substances (cow dung, ash, toothpaste, herbs) introduce Clostridium tetani spores causing fatal neonatal tetanus and omphalitis. Teach respectful clean, dry cord care (or GHS-recommended chlorhexidine 7.1% where supplied) and keeping the stump uncovered above the diaper.",
        [
            ("Encourage using clean wood ash to dry it faster", False),
            ("Explain politely that ash/oil risks deadly tetanus and demonstrate clean, dry cord care (or chlorhexidine)", True),
            ("Cover the stump tightly with dirty moist gauze", False),
            ("Apply crushed antibiotic powder from the market", False),
        ],
    ),
    (
        "A 5-week-old infant brought to a CHPS compound has a respiratory rate of 64 breaths/min (counted twice for a full minute), poor suckling, and axillary temperature of 35.1 C. What do these signs indicate?",
        "In young infants (<2 months), respiratory rate >=60 breaths/min, hypothermia (<35.5 C) or fever (>=37.5 C), poor feeding, and chest indrawing are CRITICAL newborn danger signs of Possible Serious Bacterial Infection (neonatal sepsis)—refer urgently after first-dose pre-referral antibiotics.",
        [
            ("Normal quiet infant breathing pattern", False),
            ("Simple teething discomfort", False),
            ("Mild nasal congestion treated with honey", False),
            ("Possible serious neonatal infection/sepsis requiring urgent hospital referral", True),
        ],
    ),
    (
        "How should a caregiver prepare a standard packet of WHO low-osmolarity Oral Rehydration Salts (ORS), and how long may the mixed solution be kept?",
        "Dissolve 1 complete sachet in exactly 1 LITRE (two standard 500 mL sachets/bottles) of clean safe drinking water—never dilute too much or too little. Keep covered and discard any unused solution after 24 hours.",
        [
            ("1 sachet in 1 litre of clean drinking water; discard unused solution after 24 hours", True),
            ("1 sachet in 200 mL tea; store for 5 days", False),
            ("1 sachet boiled strongly for 30 minutes in salt water", False),
            ("Half a sachet in dirty stream water for 3 days", False),
        ],
    ),
    (
        "If commercial ORS sachets are temporarily out of stock at a remote village, what are the safe proportions for homemade Salt-Sugar Solution (SSS)?",
        "Safe homemade SSS: 1 litre of clean safe drinking water + 6 level teaspoons of sugar + half (1/2) level teaspoon of salt. Always taste before giving—it should taste no saltier than tears to avoid hypernatraemic dehydration.",
        [
            ("1 litre water + 6 level tsp sugar + 3 heaped tbsp salt", False),
            ("1 litre clean water + 6 level tsp sugar + 1/2 level tsp salt (no saltier than tears)", True),
            ("500 mL water + 1 cup salt only", False),
            ("1 litre water + 10 tsp palm oil + 1 tsp pepper", False),
        ],
    ),
    (
        "When advising a rural household building a new Kumasi Ventilated Improved Pit (KVIP) or pit latrine, what is the minimum safe horizontal distance from a shallow drinking-water well or borehole?",
        "To prevent faecal groundwater contamination driving cholera and typhoid outbreaks, site pit latrines at least 30 metres (about 100 feet) away from and DOWNHILL/downstream of wells, boreholes, or springs.",
        [
            ("2 metres uphill beside the well", False),
            ("5 metres right inside the kitchen courtyard", False),
            ("At least 30 metres away and downhill from any well or borehole", True),
            ("Distance does not matter if covered with wood", False),
        ],
    ),
    (
        "Which option correctly captures the WHO Five Keys to Safer Food taught during market food-vendor hygiene checks?",
        "WHO Five Keys prevent foodborne illness: (1) Keep clean, (2) Separate raw and cooked food, (3) Cook thoroughly, (4) Keep food at safe temperatures (<5 C cold / >60 C hot), and (5) Use safe water and raw materials.",
        [
            ("Wash hands only at night and mix raw chicken with cooked salad", False),
            ("Leave cooked stew lukewarm at 30 C for 12 hours", False),
            ("Reheat food briefly just until slightly warm", False),
            ("Keep clean, separate raw/cooked, cook thoroughly, safe temperatures, and safe water/ingredients", True),
        ],
    ),
    (
        "What is the core strategy of Community-Led Total Sanitation (CLTS) aimed at achieving Open Defecation Free (ODF) villages?",
        "Instead of handing out free latrines or lecturing, CLTS uses participatory 'triggering' exercises (mapping defecation sites, feces-to-food demonstration) so villagers collectively recognize shame/disgust and construct and use their own latrines.",
        [
            ("Participatory triggering that empowers the community to analyze sanitation risks and build their own latrines", True),
            ("Waiting passively for central government contractors to build every house a toilet", False),
            ("Distributing antibiotics weekly to every household", False),
            ("Handing out printed English posters only", False),
        ],
    ),
    (
        "During rainy-season malaria prevention outreach, a family says 'We hung the ITN over the doorway as a curtain to keep mosquitoes outside.' What correction should the NAP give?",
        "Insecticide-Treated Nets (LLINs/ITNs) protect most effectively when tucked completely under the sleeping mattress EVERY night so sleepers breathe safely inside the insecticidal barrier—pair with clearing stagnant water in discarded tins/tires.",
        [
            ("Doorway curtains block 100% of malaria transmission", False),
            ("Sleep inside the tucked-in ITN every single night and eliminate stagnant mosquito breeding sites", True),
            ("Wash the ITN daily in hot boiling bleach to keep it bright", False),
            ("Use the net exclusively for fishing in local streams", False),
        ],
    ),
    (
        "A child runs into a CHPS compound 15 minutes after being bitten on the calf by an unvaccinated stray dog. What is the MOST critical immediate preventive first aid?",
        "Immediate thorough mechanical washing with soap and running clean water for a FULL 15 minutes flushes saliva and slashes rabies viral load dramatically. Avoid tight primary suturing (pushes virus deeper) and refer immediately for rabies vaccine/RIG and tetanus prophylaxis.",
        [
            ("Suture the bite tightly shut immediately and discharge home", False),
            ("Apply dry soil and pepper to stop bleeding", False),
            ("Flush and scrub gently with soap and running water for 15 minutes, avoid immediate closure, and refer for rabies PEP", True),
            ("Wait 2 weeks to see if the dog falls ill before washing", False),
        ],
    ),
    (
        "In the GATHER approach to client-centered family planning counseling, what do the letters stand for?",
        "GATHER structures empathetic, non-coercive counseling: Greet warmly, Ask about client needs/reproductive goals, Tell accurately about options, Help client choose freely, Explain how to use/side effects, and Return/schedule follow-up.",
        [
            ("Guess, Advise, Threaten, Hurry, End, Reject", False),
            ("Give, Assess, Test, Hospitalize, Educate, Record", False),
            ("Group, Audit, Train, Handle, Evaluate, Report", False),
            ("Greet, Ask, Tell, Help, Explain, Return", True),
        ],
    ),
    (
        "Which symptom reported by a 32-week pregnant woman during an outreach home visit warrants IMMEDIATE same-day referral to a hospital?",
        "Severe persistent headache, blurred vision, epigastric pain, sudden facial/hand swelling, vaginal bleeding, fever, convulsions, leaking liquor, or reduced fetal movement are critical danger signs (e.g., severe pre-eclampsia/eclampsia/abruption) requiring urgent obstetric care.",
        [
            ("Severe headache with blurred vision and sudden swelling of face and hands", True),
            ("Mild ankle swelling after standing all day that resolves overnight", False),
            ("Occasional mild heartburn after spicy food", False),
            ("Slight painless uterine tightening twice in the evening", False),
        ],
    ),
    (
        "When tracing a patient who defaulted from TB DOT treatment or an infant who missed Pentavalent 3 during home visiting, what ethical rule protects the client's dignity?",
        "Maintain strict confidentiality and a respectful, non-judgmental tone. Never announce a client's TB/HIV status to neighbours or landlords—explore practical barriers (transport, side effects, clinic hours) to restore care.",
        [
            ("Announce the missed HIV/TB clinic visit loudly to neighbours so they pressure the patient", False),
            ("Approach discreetly and non-judgmentally, protect confidentiality, and help overcome practical barriers", True),
            ("Threaten immediate police arrest on the first missed day", False),
            ("Erase the client's name from the clinic register so completion rates look high", False),
        ],
    ),
    (
        "What simple, high-impact environmental measure drastically reduces airborne TB transmission inside a crowded rural clinic waiting bay?",
        "Natural cross-ventilation (opening opposite windows and doors), sunlight/UV air exchange, fast triage of coughing patients, and teaching cough etiquette (elbow/tissue + mask) rapidly dilute infectious droplet nuclei.",
        [
            ("Sealing all windows tightly shut with curtains drawn", False),
            ("Spraying sweet room freshener every 30 minutes", False),
            ("Maximizing natural cross-ventilation with open windows/doors, sunlight, and cough etiquette", True),
            ("Packing coughing patients closely beside newborns", False),
        ],
    ),
    (
        "During a suspected district cholera outbreak, which community-level action MOST rapidly prevents secondary deaths while waiting for hospital transport?",
        "Acute watery 'rice-water' diarrhoea kills via rapid shock within hours. Starting immediate aggressive ORS rehydration (oral rehydration corners), chlorinating drinking water, disinfecting vomit/stools, and reporting immediately save lives.",
        [
            ("Starting immediate ORS rehydration, safe water chlorination, strict hygiene, and urgent outbreak reporting", True),
            ("Restricting fluids to stop diarrhoea volume", False),
            ("Hiding suspected cases to avoid alarming tourists", False),
            ("Sharing leftover adult antibiotics blindly across healthy households", False),
        ],
    ),
    (
        "Why must CHPS outreach tally sheets (immunization, CWC, antenatal, outpatient) be completed accurately in real time before leaving the community?",
        "Timely, honest tallying eliminates recall errors, drives accurate vaccine stock forecasting and DHIMS2 national planning, and prevents dangerous under- or over-reporting of disease trends.",
        [
            ("Estimating numbers roughly from memory at the end of the month saves ink", False),
            ("Real-time tallying ensures accurate stock planning, DHIMS2 reporting, and reliable surveillance data", True),
            ("Inventing extra attendances raises facility funding legally", False),
            ("Registers only need updating once per year", False),
        ],
    ),
    (
        "At the end of a hands-on community nutrition demonstration showing mothers how to enrich infant porridge with groundnut paste and palm oil, how does the NAP verify learning actually occurred?",
        "Return demonstration (having 1 or 2 caregivers prepare or explain back the key steps in their own words) directly confirms comprehension and practical confidence far better than passive nodding.",
        [
            ("Asking 'Do you understand?' and ending immediately when everyone nods", False),
            ("Handing out written English textbooks to non-literate participants", False),
            ("Speaking louder during the final minute", False),
            ("Requesting return demonstration and teach-back questions in the local language", True),
        ],
    ),
]
