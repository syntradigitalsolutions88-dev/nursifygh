QUESTIONS = [
    (
        "Under Ghana's Expanded Programme on Immunization (EPI) routine schedule, which two core vaccines are administered AT BIRTH?",
        "At birth (or first contact before 1 year), Ghana's routine EPI administers BCG intradermally into the right upper arm (0.05 mL for infants <1 year) to prevent severe childhood TB and Oral Polio Vaccine zero dose (OPV 0, 2 drops orally).",
        [
            ("Measles-Rubella 1 and Yellow Fever", False),
            ("BCG (intradermal right upper arm) and OPV 0 (2 drops oral)", True),
            ("Pentavalent 1 and Rotavirus 1", False),
            ("Meningococcal A and IPV", False),
        ],
    ),
    (
        "At a Child Welfare Clinic (CWC) in Ghana, which two vaccines are given together at 9 months of age?",
        "At 9 months, infants receive Measles-Rubella 1 (MR 1, 0.5 mL SC left upper arm) and Yellow Fever (0.5 mL SC right upper arm) to protect against severe outbreaks once maternal passive antibodies wane.",
        [
            ("BCG and Hepatitis B", False),
            ("Pentavalent 3 and PCV 3", False),
            ("Measles-Rubella 1 and Yellow Fever", True),
            ("Men A and Td", False),
        ],
    ),
    (
        "Which booster immunization pair is scheduled at 18 months of age in Ghana's routine EPI programme?",
        "At 18 months, Ghana EPI provides Measles-Rubella 2 (MR 2) to close primary vaccine failure gaps plus Meningococcal A conjugate (Men A) vaccine.",
        [
            ("Measles-Rubella 2 and Men A", True),
            ("OPV 0 and BCG", False),
            ("Yellow Fever and Rotavirus 3", False),
            ("PCV 1 and Pentavalent 1", False),
        ],
    ),
    (
        "Which group of routine EPI vaccines is FREEZE-SENSITIVE and irreversibly damaged if exposed to temperatures below 0 C?",
        "Aluminum-adjuvanted vaccines—including Pentavalent (DPT-HepB-Hib), PCV, Td/TT, IPV, and Hepatitis B—are destroyed by freezing and must always be kept strictly between +2 C and +8 C, never directly against frozen ice packs.",
        [
            ("BCG and Oral Polio Vaccine (OPV) only", False),
            ("Reconstituted Measles-Rubella powder only", False),
            ("Yellow Fever lyophilized vials exclusively", False),
            ("Pentavalent, PCV, Td/TT, IPV, and Hepatitis B", True),
        ],
    ),
    (
        "A CHN suspects a batch of Pentavalent vials was accidentally frozen overnight in a district cold room. During the WHO Shake Test, the suspect vial settles FASTER than the intentionally frozen control vial. What must the nurse do?",
        "In the Shake Test, damaged frozen vaccines form heavy floccules that settle rapidly. If the suspect vial sediments at the SAME speed or faster than the frozen control, it has suffered freeze damage and MUST be discarded—never administered.",
        [
            ("Use the suspect vials immediately before they spoil further", False),
            ("Discard the entire suspect batch because it is freeze-damaged", True),
            ("Refreeze the vials overnight to reset the adjuvant", False),
            ("Mix suspect vials with sterile water before injecting", False),
        ],
    ),
    (
        "On a Vaccine Vial Monitor (VVM), the inner square has turned the EXACT SAME colour as the outer circle (Stage 3). What is the correct CHN decision?",
        "Once the inner square matches (Stage 3) or is darker than (Stage 4) the outer circle, cumulative heat exposure has degraded potency. Discard immediately even if the printed expiry date has not passed.",
        [
            ("Discard the vial immediately regardless of expiry date", True),
            ("Administer double the dose to compensate", False),
            ("Return the vial to the freezer to lighten the square", False),
            ("Use first before Stage 1 vials", False),
        ],
    ),
    (
        "At 2:30 PM during an outreach session, a reconstituted BCG vial opened at 8:00 AM still has 6 doses left. What MUST the nurse do?",
        "Lyophilized reconstituted vaccines without preservatives (BCG, Measles-Rubella, Yellow Fever) risk fatal toxic shock syndrome from bacterial contamination and MUST be discarded 6 hours after reconstitution OR at the end of the session, whichever comes first.",
        [
            ("Keep it in the fridge to finish at next week's CWC", False),
            ("Re-refrigerate at +4 C under the 28-day Multi-Dose Vial Policy", False),
            ("Discard immediately because 6 hours have elapsed since reconstitution", True),
            ("Boil the vial needle to re-sterilize remaining doses", False),
        ],
    ),
    (
        "Under Integrated Management of Childhood Illness (IMCI), which set defines the FOUR general danger signs in a sick child aged 2 months to 5 years requiring URGENT referral?",
        "Asking and looking for general danger signs identifies critically ill children instantly: unable to drink/breastfeed, vomits everything, history of convulsions (or convulsing now), and lethargic or unconscious.",
        [
            ("Runny nose, mild cough, teething, and small rash", False),
            ("Unable to drink/breastfeed, vomits everything, convulsions, and lethargic/unconscious", True),
            ("Mild fever of 37.6 C, loose stool once, normal playfulness", False),
            ("Dry skin, hunger crying, cradle cap, and sneezing", False),
        ],
    ),
    (
        "A 9-month-old infant weighing 8 kg has severe dehydration from acute watery diarrhoea (IMCI Plan C). What is the correct IV Ringer's Lactate schedule?",
        "Plan C total = 100 mL/kg (800 mL). For infants UNDER 12 months, give 30 mL/kg (240 mL) over 1 hour, followed by 70 mL/kg (560 mL) over 5 hours (total 6 hours)—slower than older children (>=12 mo: 30 min then 2.5 hrs) to avoid cardiac overload.",
        [
            ("240 mL over 30 minutes, then 560 mL over 2.5 hours", False),
            ("800 mL pushed rapidly in 15 minutes", False),
            ("50 mL/kg oral ORS only with no IV", False),
            ("240 mL over 1 hour, then 560 mL over 5 hours", True),
        ],
    ),
    (
        "Under IMCI Plan A for home management of childhood diarrhoea with NO dehydration, what is the correct daily oral zinc supplementation dose for 10 to 14 days in a 2-year-old child?",
        "Zinc shortens diarrhoea duration and prevents recurrence: infants under 6 months receive 10 mg daily, while children aged 6 months to 5 years receive 20 mg daily for 10 to 14 days alongside extra fluids and continued feeding.",
        [
            ("20 mg orally once daily for 10 to 14 days", True),
            ("2 mg once weekly", False),
            ("100 mg stat only", False),
            ("5 mg for 2 days only", False),
        ],
    ),
    (
        "During community nutrition screening, a 20-month-old child with NO bilateral pitting oedema has a Mid-Upper Arm Circumference (MUAC) of 10.8 cm (red zone). How should this child be classified?",
        "Standard MUAC cut-offs (6–59 months): <11.5 cm (Red) = Severe Acute Malnutrition (SAM); 11.5 to <12.5 cm (Yellow) = Moderate Acute Malnutrition (MAM); >=12.5 cm (Green) = Normal. Screen appetite and refer urgently for SAM management.",
        [
            ("Normal nutritional status", False),
            ("Severe Acute Malnutrition (SAM)", True),
            ("Moderate Acute Malnutrition (MAM)", False),
            ("Childhood obesity", False),
        ],
    ),
    (
        "A child with Kwashiorkor (bilateral pitting oedema +++) develops watery diarrhoea without shock. Which rehydration fluid and route are preferred to prevent fatal heart failure?",
        "Children with SAM have damaged myocardium and high intracellular sodium. Avoid routine IV fluids unless in frank shock; use low-sodium, higher-potassium ReSoMal (Rehydration Solution for Malnutrition) orally or by NG tube carefully instead of standard ORS.",
        [
            ("Rapid IV 0.9% Normal Saline 500 mL bolus", False),
            ("Full-strength adult WHO ORS unrestricted", False),
            ("ReSoMal given orally/via NG tube with close fluid monitoring", True),
            ("Plain sweet carbonated soda", False),
        ],
    ),
    (
        "Under Ghana's Integrated Disease Surveillance and Response (IDSR) guidelines, which disease requires IMMEDIATE notification (within 24 hours) even on a single suspected case?",
        "Epidemic-prone and eradication-target conditions—including Cholera, Acute Flaccid Paralysis (AFP/Polio), Yellow Fever, Meningococcal Meningitis, Measles, VHF, and Maternal Death—trigger immediate 24-hour reporting to the District Health Directorate.",
        [
            ("Uncomplicated adult hypertension", False),
            ("Mild allergic rhinitis", False),
            ("Osteoarthritis of the knee", False),
            ("Suspected Cholera, AFP (Polio), Yellow Fever, or Measles", True),
        ],
    ),
    (
        "Before launching a new CHPS compound health durbar on malaria prevention in a rural Bono community, what is the FIRST essential step in community entry?",
        "Respectful Ghanaian community entry starts with paying homage to traditional leadership—Chief, Queen Mother, Elders, Assembly Member, and opinion leaders—to gain endorsement and mobilize trust before addressing households.",
        [
            ("Pay courtesy call on the Chief, Elders, and opinion leaders to brief them and seek approval", True),
            ("Set up a loudspeaker at the market square without informing anyone", False),
            ("Begin inspecting private kitchens immediately unannounced", False),
            ("Fine villagers who skip the meeting", False),
        ],
    ),
    (
        "During a home visit, the Community Health Nurse opens the home-visiting bag and spreads a clean protective newspaper sheet before removing the thermometer. What key infection-prevention rule governs the bag technique?",
        "The bag technique treats the inside of the bag as clean and outside/patient environment as potentially contaminated. Always perform hand hygiene BEFORE opening the bag and returning equipment, placing items on a clean barrier to prevent cross-infection between homes.",
        [
            ("Place the bag straight onto muddy ground beside livestock", False),
            ("Wash hands before opening the bag, use a clean barrier sheet, and avoid cross-contaminating clean interiors", True),
            ("Use one unwashed thermometer across five households to save time", False),
            ("Never close the bag flap during travel", False),
        ],
    ),
    (
        "A CHN has time for only one urgent home visit today among four households. Which family receives FIRST priority?",
        "Home visit prioritization applies vulnerability and acuity: unstable newborns/preterm infants, postpartum complications, acute contagious index cases, and severely malnourished children outrank routine stable follow-ups.",
        [
            ("A healthy 3-year-old due for routine weighing next month", False),
            ("A retired teacher requesting general exercise pamphlets", False),
            ("A 4-day-old low-birth-weight newborn whose mother missed postnatal review", True),
            ("An adult wishing to discuss family planning options next quarter", False),
        ],
    ),
    (
        "In epidemiology, how does the 'incidence rate' differ from the 'prevalence' of hypertension in a district?",
        "Incidence measures ONLY NEW cases occurring during a specific period among the population at risk (tracking risk/transmission), whereas prevalence counts ALL existing cases (both old and new) at a given point or period (measuring total disease burden).",
        [
            ("Incidence counts all existing old and new cases combined", False),
            ("Prevalence counts only deaths in the previous 24 hours", False),
            ("Both terms mean the exact same statistical ratio", False),
            ("Incidence counts only NEW cases in a defined period; prevalence counts ALL old and new cases", True),
        ],
    ),
    (
        "Organizing a routine child vaccination outreach clinic at a market hub is an example of which level of disease prevention?",
        "Primary prevention prevents disease BEFORE onset (immunization, ITNs, clean water, health education). Secondary covers early screening/treatment (Pap smear, BP check), while tertiary prevents complications/rehabilitation (stroke physio).",
        [
            ("Primary prevention", True),
            ("Secondary prevention", False),
            ("Tertiary prevention", False),
            ("Quaternary palliation", False),
        ],
    ),
    (
        "When 95% of children in a district receive two doses of Measles-Rubella vaccine, unimmunized infants too young for vaccination are indirectly protected because transmission chains break. This phenomenon is called:",
        "Herd immunity reduces pathogen spread when a high enough proportion of the community is immune, shielding vulnerable newborns and immunocompromised people.",
        [
            ("Passive maternal immunity", False),
            ("Herd (community) immunity", True),
            ("Nosocomial transmission", False),
            ("Vertical transmission", False),
        ],
    ),
    (
        "Under the occupational health Hierarchy of Controls for a district hospital laundry exposed to toxic bleach fumes, which control measure is MOST effective?",
        "Controls rank from most to least effective: Elimination -> Substitution -> Engineering controls -> Administrative controls -> PPE. Substituting a safer disinfectant or installing local exhaust ventilation protects workers far better than relying on masks alone.",
        [
            ("Handing out cloth masks as the sole protection", False),
            ("Posting a tiny warning sign while changing nothing", False),
            ("Eliminating or substituting the hazardous chemical (or engineering ventilation) before relying on PPE", True),
            ("Shortening tea breaks", False),
        ],
    ),
    (
        "In Ghana's School Health Education Programme (SHEP), why are annual vision, hearing, and oral screenings conducted in basic schools?",
        "Early detection and referral of uncorrected refractive errors, otitis/hearing loss, anaemia, and dental caries prevent avoidable learning disabilities and school dropout (secondary prevention).",
        [
            ("To punish students with low examination scores", False),
            ("For early detection and prompt referral of sensory, dental, or growth issues affecting learning", True),
            ("To replace routine national childhood immunization completely", False),
            ("To collect private family income data", False),
        ],
    ),
    (
        "A couple requests a family planning method that prevents BOTH unintended pregnancy and HIV/sexually transmitted infections. Which recommendation is accurate?",
        "Barrier condoms (male or female) provide dual protection. Hormonal pills, implants, injectables, and IUDs prevent pregnancy highly effectively but offer ZERO protection against STIs/HIV—counsel dual use.",
        [
            ("Copper IUD alone", False),
            ("Jadelle subdermal implant alone", False),
            ("DMPA injectable every 3 months alone", False),
            ("Consistent male or female condom use (alone or paired with a LARC for dual protection)", True),
        ],
    ),
    (
        "A rapid malaria diagnostic test (RDT) correctly identifies 96 out of 100 patients who truly have malaria. This test property is known as its:",
        "Sensitivity is the proportion of true-positive disease cases correctly detected by a test (few false negatives). Specificity is the proportion of healthy individuals correctly identified as negative (few false positives).",
        [
            ("Sensitivity", True),
            ("Specificity", False),
            ("Attack rate", False),
            ("Odds ratio", False),
        ],
    ),
    (
        "During a suspected Guinea worm or Polio (AFP) elimination drive, health workers go house-to-house actively examining children rather than waiting for clinic visits. This approach is:",
        "Active surveillance intentionally searches out cases in communities and registers, dramatically improving detection sensitivity compared with passive reporting from routine clinic attendances.",
        [
            ("Passive routine surveillance", False),
            ("Active community surveillance", True),
            ("Hospital retrospective auditing", False),
            ("Vital civil registration", False),
        ],
    ),
    (
        "In investigating a suspected food-poisoning outbreak after a funeral in a district town, the FIRST analytical step after verifying the diagnosis and existence of an outbreak is:",
        "Systematic outbreak investigation establishes a clear case definition (person, place, time) and conducts line-listing/descriptive epidemiology so attack rates and probable sources (contaminated food/water) can be pinpointed accurately.",
        [
            ("Closing every restaurant in the region without evidence", False),
            ("Waiting three weeks for national newspapers to report", False),
            ("Defining cases (person, place, time) and systematically line-listing affected individuals", True),
            ("Prescribing antibiotics to unaffected households blindly", False),
        ],
    ),
]

QUESTIONS.extend([
    (
        "Under Ghana's routine EPI infant schedule, at which visit is Inactivated Polio Vaccine (IPV) introduced alongside Pentavalent 3, OPV 3, and PCV 3 to boost protection against poliovirus?",
        "The standard 14-week infant visit consolidates Pentavalent 3, OPV 3, PCV 3, and injectable IPV (0.5 mL IM) to establish robust systemic humoral immunity alongside mucosal immunity from oral polio.",
        [
            ("At birth", False),
            ("At 14 weeks of age", True),
            ("At 9 months of age", False),
            ("At 18 months of age", False),
        ],
    ),
    (
        "Shortly after administering 0.05 mL of BCG intradermally into a newborn's right upper arm, what immediate local sign confirms proper intradermal placement?",
        "A correctly placed intradermal BCG injection raises a small pale flat dimpled bleb (wheal, ~5 mm) immediately; placing it too deeply subcutaneously risks cold abscess and BCG lymphadenitis.",
        [
            ("A raised pale wheal (bleb) appearing immediately at the injection site", True),
            ("Immediate brisk dark bleeding filling a syringe", False),
            ("Complete absence of any skin change or elevation", False),
            ("Instant severe generalized rash within 10 seconds", False),
        ],
    ),
    (
        "During an IMCI assessment, an 8-month-old infant with cough has NO danger signs and NO chest indrawing, but her respiratory rate is 54 breaths/min (counted twice for 60 seconds). How is she classified?",
        "IMCI fast-breathing cut-offs: <2 months >=60/min; 2 to 11 months >=50/min; 12 months to 5 years >=40/min. Fast breathing without chest indrawing or danger signs classifies as Pneumonia—treat with oral amoxicillin, soothe throat, counsel return signs, and follow up in 3 days.",
        [
            ("No pneumonia: cough or cold only", False),
            ("Very severe disease requiring immediate intubation", False),
            ("Pneumonia (fast breathing for 2–11 months): treat with oral amoxicillin and follow up", True),
            ("Normal quiet infant respiration", False),
        ],
    ),
    (
        "A 3-year-old boy brought to a CHPS compound has cough, stridor while completely calm, and lower chest wall indrawing. Under IMCI guidelines, what is the PRIORITY action?",
        "Stridor in a calm child or severe chest indrawing with danger signs signifies Severe Pneumonia or Very Severe Disease—give the first pre-referral dose of appropriate antibiotic (e.g., injectable ampicillin + gentamicin or per GHS protocol) and refer URGENTLY to hospital.",
        [
            ("Send home with warm honey tea alone", False),
            ("Wait 5 days to observe whether fever clears", False),
            ("Prescribe cough suppressant syrup and discharge", False),
            ("Give first pre-referral antibiotic dose and refer urgently to hospital", True),
        ],
    ),
    (
        "A 2-year-old child diagnosed with acute measles presents with runny nose, red eyes, and generalized rash. Why does IMCI mandate Vitamin A supplementation on days 1 and 2?",
        "Acute measles rapidly depletes liver Vitamin A stores, causing corneal ulceration/blindness and soaring mortality from pneumonia and diarrhoea. Age-appropriate high-dose Vitamin A (200,000 IU for >=12 mo) given immediately and repeated the next day cuts deaths markedly.",
        [
            ("To cure measles virus directly within 2 hours", False),
            ("To replenish Vitamin A stores and prevent measles-related blindness and severe mortality", True),
            ("To lighten skin rash pigmentation cosmetically", False),
            ("To replace routine MMR vaccination permanently", False),
        ],
    ),
    (
        "While examining a febrile 4-year-old complaining of ear pain, the CHN observes a painful tender red swelling immediately behind the child's right ear. What condition must be referred urgently?",
        "Tender swelling behind the pinna indicates acute mastoiditis—a deep bacterial bone infection risking meningitis or brain abscess. Give first-dose pre-referral antibiotic and paracetamol for pain, then refer urgently to hospital.",
        [
            ("Benign external earwax blockage", False),
            ("Mild swimmer's ear needing olive oil drops only", False),
            ("Acute mastoiditis requiring pre-referral antibiotic and urgent hospital referral", True),
            ("Normal skull landmark variation", False),
        ],
    ),
    (
        "A mother brings her 16-month-old child passing frequent mucoid stools streaked with visible red blood for 2 days without dehydration. Under IMCI, how is this treated?",
        "Diarrhoea with visible blood in stool is classified as Dysentery (commonly Shigella in Ghana). Treat empirically with a recommended oral antibiotic (such as ciprofloxacin per Ghana STG/IMCI), zinc for 10–14 days, ORS/fluids, continued feeding, and follow up in 2 days.",
        [
            ("Oral ciprofloxacin per protocol, zinc supplementation, fluids, and 2-day follow-up", True),
            ("Stop breastfeeding immediately and withhold food", False),
            ("Give oral loperamide to halt all bowel movements", False),
            ("Send home with plain sugar water only", False),
        ],
    ),
    (
        "A 14-month-old child with MUAC 10.9 cm has NO bilateral pitting oedema, NO fever, NO medical complications, and passes the Ready-to-Use Therapeutic Food (RUTF/Plumpy'Nut) appetite test eagerly. Where is this child managed?",
        "Uncomplicated SAM with a good appetite is safely managed in the community through the Outpatient Therapeutic Programme (OTP) using weekly RUTF rations, routine antibiotics/folic acid/deworming as scheduled, and weekly growth checks—reserving inpatient stabilization (SC) for complications or poor appetite.",
        [
            ("Permanent inpatient ICU admission", False),
            ("Outpatient Therapeutic Programme (OTP) with weekly RUTF and monitoring", True),
            ("No treatment required until MUAC drops under 8 cm", False),
            ("Immediate blood transfusion at clinic", False),
        ],
    ),
    (
        "During weekly IDSR surveillance in Ghana's Northern meningitis belt (district population >=30,000), what distinguishes an 'alert threshold' from an 'epidemic threshold' for meningococcal meningitis?",
        "An alert threshold (e.g., 3 suspected cases/100,000/week) triggers heightened vigilance, lab verification, and stock prepositioning; crossing the epidemic threshold (10 cases/100,000/week) mandates immediate reactive mass vaccination, active case finding, and outbreak control response.",
        [
            ("Alert triggers intensified surveillance and readiness; epidemic triggers mass reactive vaccination and emergency response", True),
            ("Both thresholds instruct districts to ignore cases until 100 deaths occur", False),
            ("Epidemic threshold applies only to non-communicable cancers", False),
            ("Alert threshold closes all border posts permanently", False),
        ],
    ),
    (
        "If a community clinic screened 500 patients last month, how is the Penta 1–to–Penta 3 EPI dropout rate calculated, and what level signals a retention problem?",
        "EPI Dropout Rate = ((Penta 1 - Penta 3) / Penta 1) x 100%. A dropout rate above 10% signals significant access barriers, missed appointments, vaccine stockouts, or poor caregiver communication requiring defaulter tracing.",
        [
            ("(Penta 3 / Total population) x 100%; >1% is critical", False),
            ("((Penta 1 + Penta 3) / 2) x 100%; >50% is acceptable", False),
            ("((Penta 1 - Penta 3) / Penta 1) x 100%; >10% signals an immunization retention problem", True),
            ("(BCG - Yellow Fever) / Total deaths; no cut-off exists", False),
        ],
    ),
    (
        "An epidemiologist compares 100 adults diagnosed with kidney disease to 100 matched healthy controls to examine past exposure to banned herbal concoctions. Which study design and measure of association fit best?",
        "A case-control study starts with outcome status (cases vs controls) and looks backward at past exposures—ideal for rare diseases and outbreaks—estimating association via the Odds Ratio (OR), whereas cohort studies follow exposed vs unexposed forward to compute Relative Risk (RR).",
        [
            ("Randomized controlled trial; incidence density", False),
            ("Cross-sectional survey; mortality ratio", False),
            ("Prospective cohort study; attributable fraction only", False),
            ("Case-control study; Odds Ratio (OR)", True),
        ],
    ),
    (
        "In a prospective cohort study following 1,000 smokers and 1,000 non-smokers over 10 years for COPD onset, which measure directly compares risk between the two groups?",
        "Cohort studies track disease-free populations forward in time, allowing direct calculation of incidence rates and Relative Risk (Risk Ratio = Incidence in exposed / Incidence in unexposed).",
        [
            ("Relative Risk (Risk Ratio)", True),
            ("Point prevalence ratio alone", False),
            ("Neonatal mortality rate", False),
            ("Crude birth rate", False),
        ],
    ),
    (
        "Applying the classic Epidemiologic Triad to cholera in a flood-affected district, contaminated drinking water and poor pit-latrine drainage represent which component?",
        "Vibrio cholerae is the Agent; malnourished or unimmunized people are the Host; and poor sanitation, flooding, and contaminated water form the Environment enabling transmission.",
        [
            ("Agent", False),
            ("Environment", True),
            ("Host", False),
            ("Vector genome", False),
        ],
    ),
    (
        "Conducting VIA (Visual Inspection with Acetic Acid) cervical screening for asymptomatic women aged 25 to 49 at a district polyclinic represents which level of prevention?",
        "Screening detects precancerous lesions early before invasive cancer develops, allowing prompt simple treatment (cryotherapy/thermal ablation)—hallmark secondary prevention.",
        [
            ("Primary prevention", False),
            ("Tertiary rehabilitation", False),
            ("Secondary prevention", True),
            ("Quaternary palliation", False),
        ],
    ),
    (
        "What is the correct formula and standard multiplier for Ghana's Maternal Mortality Ratio (MMR)?",
        "MMR = (Number of maternal deaths during a given time period / Number of live births in that same period) x 100,000 live births. (Infant Mortality Rate uses 1,000 live births.)",
        [
            ("Maternal deaths divided by total population x 100", False),
            ("Stillbirths divided by live births x 1,000", False),
            ("Neonatal deaths divided by total pregnancies x 10", False),
            ("Maternal deaths divided by live births x 100,000", True),
        ],
    ),
    (
        "Who serves as the salaried frontline health worker posted directly to live and work inside a rural CHPS zone alongside Community Health Volunteers?",
        "The Community Health Officer (CHO)—usually a trained CHN (sometimes enrolled/midwife)—delivers doorstep primary care, ANC/PNC, EPI, family planning, and referral supported by Community Health Volunteers (CHVs) and the Community Health Management Committee (CHMC).",
        [
            ("Community Health Officer (CHO)", True),
            ("Consultant Neurosurgeon", False),
            ("Hospital Biomedical Engineer", False),
            ("Regional Health Accountant", False),
        ],
    ),
    (
        "A district's Under-Five Mortality Rate (U5MR) measures deaths occurring before age 5 per:",
        "Standard demographic convention expresses IMR, NMR, and U5MR per 1,000 live births during the same calendar year.",
        [
            ("100 school-age children", False),
            ("1,000 live births", True),
            ("100,000 adults", False),
            ("10,000 clinic visits", False),
        ],
    ),
    (
        "In Ghana's cold chain, where should freeze-sensitive vaccines (Pentavalent, PCV, Td, IPV) be stored inside a front-loading domestic-style backup refrigerator?",
        "Store freeze-sensitive vaccines in the middle/lower central shelves safely away from the evaporator plate/freezer compartment, and never place ANY vaccine in the refrigerator door shelves where temperatures fluctuate sharply every time the door opens.",
        [
            ("Directly touching the freezer evaporator plate", False),
            ("Inside the door shelves beside staff drinks", False),
            ("In the central main compartment away from the freezer wall—never on door shelves", True),
            ("Inside the deep-freeze compartment at -18 C", False),
        ],
    ),
    (
        "While conducting community active case finding in rural Ghana, a CHN notices a child with a painless growing rubbery nodule on the shin that broke down into an undermined-edge chronic ulcer. Which neglected tropical disease (NTD) must be suspected and referred early?",
        "Buruli ulcer (Mycobacterium ulcerans) typically begins as a painless nodule/plaque before ulcerating with characteristic undermined edges. Early referral for 8-week rifampicin + clarithromycin antibiotic therapy prevents disfiguring contractures.",
        [
            ("Simple acute impetigo", False),
            ("Acute measles rash", False),
            ("Guinea worm disease", False),
            ("Buruli ulcer", True),
        ],
    ),
    (
        "Which targeted seasonal strategy protects children aged 3 to 59 months in Ghana's Northern regions from peak rainy-season malaria morbidity and mortality?",
        "Seasonal Malaria Chemoprevention (SMC) provides monthly full therapeutic courses of sulfadoxine-pyrimethamine + amodiaquine (SPAQ) during the high-transmission rainy months alongside LLIN use.",
        [
            ("Seasonal Malaria Chemoprevention (SMC) with monthly SPAQ courses", True),
            ("Single-dose yearly aspirin", False),
            ("Withholding rapid diagnostic testing during rains", False),
            ("Prophylactic antibiotic injections weekly", False),
        ],
    ),
    (
        "During a major seasonal flood displacing 2,000 residents into school classrooms, which phase of the Disaster Management Cycle includes pre-positioning ORS, safe water tablets, emergency contact trees, and evacuation maps BEFORE rains begin?",
        "The four phases are Mitigation (long-term structural risk reduction), Preparedness (planning, training, pre-positioning supplies before impact), Response (acute rescue/triage during impact), and Recovery (rebuilding afterward).",
        [
            ("Recovery", False),
            ("Preparedness", True),
            ("Acute Response", False),
            ("Post-disaster auditing", False),
        ],
    ),
    (
        "Which Participatory Rural Appraisal (PRA) tool involves the CHN walking systematically across a village with local elders to map water points, latrines, crop zones, and health hazards firsthand?",
        "A transect walk gathers rich spatial and environmental observations directly alongside community members, surfacing seasonal hazards and local strengths missed by clinic desk reports.",
        [
            ("Double-blind randomized trial", False),
            ("Retrospective hospital chart review", False),
            ("Transect walk", True),
            ("Laboratory antibiotic sensitivity test", False),
        ],
    ),
    (
        "In Prochaska and DiClemente's Stages of Change (Transtheoretical Model), a smoker who admits 'Smoking is hurting my lungs, so I plan to quit next month after buying nicotine patches' is in which stage?",
        "Precontemplation = not thinking of quitting; Contemplation = weighing change (>6 mo); Preparation = actively planning within 30 days/taking small steps; Action = actively changed (<6 mo); Maintenance = sustained (>=6 mo).",
        [
            ("Precontemplation", False),
            ("Relapse", False),
            ("Maintenance", False),
            ("Preparation", True),
        ],
    ),
    (
        "A diagnostic test yields 98% specificity for HIV screening. What does high specificity tell the community health team?",
        "High specificity means the test correctly returns negative in 98% of truly UNINFECTED people—producing very few false positives.",
        [
            ("Almost all truly uninfected people correctly test negative (very few false positives)", True),
            ("It detects 98% of deaths before birth", False),
            ("It predicts vaccine storage temperature", False),
            ("It guarantees zero false negatives in every case", False),
        ],
    ),
    (
        "When assessing why teenage pregnancy rates rose in a district, the CHN organizes separate small-group discussions with 8 schoolgirls, 8 mothers, and 8 elders using open prompts to uncover shared norms and barriers. Which qualitative method is this?",
        "Focus Group Discussions (FGDs) typically assemble 6 to 12 homogenous participants to explore beliefs, cultural norms, and service barriers dynamically through guided open dialogue.",
        [
            ("Census door-to-door enumeration", False),
            ("Focus Group Discussion (FGD)", True),
            ("Crossmatch serology", False),
            ("Random sampling audit", False),
        ],
    ),
])
