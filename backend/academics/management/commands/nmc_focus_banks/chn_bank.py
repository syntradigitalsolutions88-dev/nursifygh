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

QUESTIONS.extend([
    (
        "Which five childhood diseases are targeted together by Ghana's single Pentavalent vaccine (given at 6, 10, and 14 weeks)?",
        "Pentavalent combines DPT (Diphtheria, Pertussis, Tetanus) + Hepatitis B + Haemophilus influenzae type b (Hib), streamlining immunization visits and improving coverage across all five life-threatening infections.",
        [
            ("Measles, Mumps, Rubella, Polio, and Yellow Fever", False),
            ("Diphtheria, Pertussis, Tetanus, Hepatitis B, and Haemophilus influenzae type b (Hib)", True),
            ("TB, Cholera, Typhoid, Malaria, and Meningitis A", False),
            ("Rotavirus, PCV, Polio, BCG, and Tetanus", False),
        ],
    ),
    (
        "During caregiver education when administering childhood malaria vaccine at a Ghanaian CWC, what crucial clarification prevents rebound outbreaks?",
        "Malaria vaccines provide substantial added protection against severe malaria and death—they do NOT provide 100% immunity and must ALWAYS be combined with nightly Insecticide-Treated Nets (ITNs), prompt testing/ACT treatment, and clearing breeding sites.",
        [
            ("Parents may safely discard all mosquito nets after dose 1", False),
            ("Fever after vaccination no longer requires malaria RDT testing", False),
            ("Malaria vaccine complements—never replaces—nightly ITNs, prompt testing/ACT care, and environmental control", True),
            ("It cures adult severe malaria rapidly as treatment", False),
        ],
    ),
    (
        "Which cold-chain device is specifically designed for transporting small vaccine batches to a single-day rural outreach clinic (typically holding cold 1–2 days)?",
        "Vaccine carriers are compact insulated boxes lined with 4 conditioned ice packs for daily outreach sessions; Cold Boxes are larger heavy-duty containers built for longer regional/district transport and emergency fridge holdover (up to several days).",
        [
            ("Vaccine carrier (lined with conditioned ice packs)", True),
            ("Open plastic shopping bucket", False),
            ("Walk-in National Freezer Room", False),
            ("Glass display cabinet", False),
        ],
    ),
    (
        "A clinic receives 100 doses of Measles-Rubella vaccine in a month and administers 65 valid doses to children, discarding 35 unused reconstituted/damaged doses. What is the vaccine wastage rate?",
        "Wastage Rate = ((Doses Issued/Used from stock - Doses Administered) / Doses Issued) x 100% = ((100 - 65) / 100) x 100% = 35%. Higher acceptable wastage applies to multi-dose lyophilized vaccines (e.g., BCG/MR) to avoid turning any child away ('no missed opportunities').",
        [
            ("15%", False),
            ("35%", True),
            ("65%", False),
            ("10%", False),
        ],
    ),
    (
        "When the SAME screening test (fixed sensitivity and specificity) is deployed in a high-prevalence district versus a very low-prevalence district, how does its Positive Predictive Value (PPV) change?",
        "PPV (probability that a positive test truly represents disease) rises sharply as underlying disease prevalence increases—and drops sharply in low-prevalence populations, producing more false positives requiring confirmatory testing.",
        [
            ("PPV drops strictly to zero in high-prevalence areas", False),
            ("PPV never changes regardless of population prevalence", False),
            ("PPV increases as disease prevalence increases", True),
            ("Sensitivity itself drops automatically", False),
        ],
    ),
    (
        "An observational study notes heavy coffee drinkers have more lung cancer, until researchers adjust for smoking and the coffee link vanishes completely. What epidemiologic distortion explains the original fake link?",
        "Confounding occurs when a third variable (smoking) is independently linked to BOTH the exposure (coffee) and the outcome (lung cancer), creating a spurious distortion of the true association.",
        [
            ("Recall bias", False),
            ("Healthy worker effect", False),
            ("Reverse causation exclusively", False),
            ("Confounding", True),
        ],
    ),
    (
        "During a cholera investigation, an epidemic curve shows cases surging sharply upward in one tight cluster over 18 hours after a single wedding buffet, then falling rapidly with NO secondary wave. Which outbreak pattern is this?",
        "A sharp single peak tightly clustered within roughly one incubation period points directly to a Point-Source Outbreak (common exposure at one specific event/time), unlike a propagated person-to-person curve showing progressively taller successive waves.",
        [
            ("Point-source common-exposure outbreak", True),
            ("Propagated person-to-person outbreak", False),
            ("Chronic endemic baseline trend", False),
            ("Random seasonal noise", False),
        ],
    ),
    (
        "At a boarding school of 400 students, 80 eat contaminated waakye and 20 of those 80 develop acute gastroenteritis overnight. What is the food-specific Attack Rate among those who ate waakye?",
        "Attack Rate = (Number of new ill cases among exposed / Total number exposed at risk) x 100% = (20 / 80) x 100% = 25%.",
        [
            ("5%", False),
            ("25%", True),
            ("20%", False),
            ("50%", False),
        ],
    ),
    (
        "Out of 200 confirmed meningitis cases in a district outbreak, 16 patients die. What epidemiologic indicator equals 8%, and what does it reflect?",
        "Case Fatality Rate (CFR) = (Deaths from the disease / Total diagnosed cases of the disease) x 100% = (16 / 200) x 100% = 8%, measuring disease severity/virulence and quality/timeliness of clinical management.",
        [
            ("Crude mortality rate", False),
            ("Attack rate", False),
            ("Case Fatality Rate (CFR), measuring severity and clinical response", True),
            ("Infant mortality ratio", False),
        ],
    ),
    (
        "How is the Crude Birth Rate (CBR) calculated for a district during one calendar year?",
        "CBR = (Total live births in a calendar year / Estimated mid-year total population) x 1,000.",
        [
            ("Total pregnancies divided by women aged 15–49 x 100", False),
            ("Stillbirths divided by live births x 100,000", False),
            ("Live births divided by total deaths x 10", False),
            ("Total live births divided by mid-year total population x 1,000", True),
        ],
    ),
    (
        "Which four core operational pillars underpin Primary Health Care (PHC) from the Alma-Ata Declaration?",
        "Equitable distribution, Community participation, Intersectoral collaboration (agriculture, water, education, housing), and Appropriate technology (affordable, effective, culturally acceptable solutions) sustain universal PHC.",
        [
            ("Equitable distribution, community participation, intersectoral collaboration, and appropriate technology", True),
            ("Urban hospital monopoly, cash-and-carry, high-cost tech, and secrecy", False),
            ("Private insurance exclusivity and specialist-only access", False),
            ("Curative surgery only with zero prevention", False),
        ],
    ),
    (
        "In Ghana Health Service's decentralized three-tier delivery hierarchy, which facility level sits at the base directly inside communities delivering doorstep primary care?",
        "CHPS (Community-based Health Planning and Services) forms the foundational community-level tier beneath sub-district Health Centres, District Hospitals, Regional Hospitals, and Teaching/Tertiary Hospitals.",
        [
            ("Teaching Hospital", False),
            ("CHPS zone / compound", True),
            ("Regional Health Directorate", False),
            ("National Ambulance Headquarters", False),
        ],
    ),
    (
        "Under Ghana's Public Health Act, 2012 (Act 851), which public-health measure is legally authorized to stop spread of a dangerous quarantinable epidemic disease?",
        "Act 851 consolidates public-health laws—covering communicable-disease control (mandatory notification, isolation/quarantine, vaccination orders), tobacco control, environmental sanitation, and Food and Drugs Authority regulation.",
        [
            ("Banning all district health workers from wearing masks", False),
            ("Closing rural pharmacies permanently without inspection", False),
            ("Compulsory reporting, isolation/quarantine, and public health sanitary enforcement", True),
            ("Eliminating food safety inspections", False),
        ],
    ),
    (
        "When boiling unclear water as emergency household disinfection against cholera or typhoid, how long should clear water be kept at a rolling boil?",
        "Once water reaches a vigorous rolling boil (100 C at sea level), maintaining 1 full minute (3 minutes at high altitude) reliably destroys enteric bacteria, viruses, and protozoan cysts.",
        [
            ("Lukewarm heating to 40 C for 10 seconds", False),
            ("30 minutes boiling dry until brown residue remains", False),
            ("No heat needed—leaving in moonlight suffices", False),
            ("A vigorous rolling boil for at least 1 minute", True),
        ],
    ),
    (
        "Which solid waste management hierarchy ranks options from MOST environmentally preferred to LEAST preferred?",
        "Waste prevention sits at the top: Reduce (avoid generating waste) -> Reuse -> Recycle/Compost -> Energy/Recovery -> Safe controlled Disposal/Landfill last.",
        [
            ("Reduce -> Reuse -> Recycle -> Treatment/Recovery -> Safe Disposal last", True),
            ("Open burning -> River dumping -> Landfill -> Reduce", False),
            ("Landfill first -> Recycle never -> Increase packaging", False),
            ("Scatter plastics roadside -> Compost batteries", False),
        ],
    ),
    (
        "Small-scale illegal mining ('galamsey') exposes Ghanaian communities simultaneously to which major occupational and environmental hazard pair?",
        "Artisanal gold mining frequently uses elemental mercury (neurotoxic renal/CNS damage, fish contamination) alongside heavy silica dust driving irreversible silicosis and severe turbidity/pollution of drinking water sources.",
        [
            ("Vitamin D excess and frostbite", False),
            ("Mercury toxicity and silicosis (plus polluted drinking water)", True),
            ("Scurvy and altitude sickness", False),
            ("Rickets and hyperkalaemia exclusively", False),
        ],
    ),
    (
        "What strategy defines Integrated Vector Management (IVM) for sustainable malaria control?",
        "IVM combines complementary evidence-based interventions rather than relying on one chemical—LLINs, Indoor Residual Spraying (IRS), larval source management/drainage, housing screening, and community participation—to slow insecticide resistance.",
        [
            ("Spraying expired crop pesticides inside cooking pots", False),
            ("Relying solely on a single insecticide forever", False),
            ("Combining LLINs, IRS, environmental/larval management, and community engagement to maximize impact and curb resistance", True),
            ("Closing every clinic during rainy season", False),
        ],
    ),
    (
        "Which annual preventive Mass Drug Administration (MDA) drug combination is used in Ghana to interrupt community transmission of Lymphatic Filariasis (elephantiasis)?",
        "Annual community-wide MDA with ivermectin plus albendazole (in onchocerciasis co-endemic areas) clears circulating microfilariae from blood, preventing mosquitoes from spreading infection while morbidity care relieves lymphoedema.",
        [
            ("Ivermectin plus albendazole annually", True),
            ("Daily high-dose aspirin", False),
            ("Single-dose oral paracetamol", False),
            ("Topical hydrocortisone ointment", False),
        ],
    ),
    (
        "Which flying insect vector breeds in fast-flowing oxygenated rivers and transmits Onchocerciasis ('River Blindness')?",
        "Female Simulium blackflies transmit Onchocerca volvulus larvae while biting near fast-running rivers; annual community-directed ivermectin (Mectizan) protects vision and halts transmission.",
        [
            ("Night-biting Culex mosquito", False),
            ("Simulium blackfly", True),
            ("Head louse", False),
            ("Sandfly exclusively", False),
        ],
    ),
    (
        "To eliminate human deaths from dog-mediated rabies across a Ghanaian district, approximately what minimum percentage of the domestic dog population should be vaccinated annually?",
        "WHO recommends reaching and maintaining at least 70% annual canine vaccination coverage to break sustained dog-to-dog rabies transmission and protect children from fatal exposure.",
        [
            ("10% coverage", False),
            ("25% coverage", False),
            ("At least 70% annual coverage", True),
            ("100% human quarantine with zero dog vaccines", False),
        ],
    ),
    (
        "Under the Health Belief Model, a young mother who finally sleeps under an ITN right after watching her neighbour's child hospitalized with cerebral malaria is triggered by which construct?",
        "A 'Cue to Action' is an internal or external trigger (news story, relative's illness, radio alert, health worker prompt) that nudges someone already perceiving risk/benefit into taking concrete preventive action.",
        [
            ("Perceived barrier", False),
            ("Unavoidable genetic fate", False),
            ("Learned helplessness", False),
            ("Cue to action", True),
        ],
    ),
    (
        "In evaluating routine district EPI coverage rapidly via the classic WHO 30 x 7 cluster survey, what does '30 x 7' describe?",
        "Researchers select 30 clusters (villages/enumeration areas, probability proportional to size) and assess vaccination status of 7 eligible children per cluster (total ~210 children)—a practical, statistically robust cluster-sampling method.",
        [
            ("30 clinics open 7 days per week", False),
            ("30 randomly selected clusters with 7 eligible children surveyed in each cluster", True),
            ("30 vaccine doses given by age 7 months", False),
            ("30 nurses inspecting 7 fridges", False),
        ],
    ),
    (
        "During an IMCI young-infant (<2 months) assessment, a 12-day-old baby has redness and pus around the umbilicus spreading widely outward onto the abdominal skin (>1 cm). How is this classified?",
        "Local superficial umbilical redness/pus confined solely to the stump treats as Local Bacterial Infection (oral antibiotic + home care). Redness extending far onto abdominal skin or fever/poor feeding signifies Possible Serious Bacterial Infection requiring pre-referral injectable antibiotics and URGENT hospital transfer.",
        [
            ("Normal healing granulation tissue", False),
            ("Local mild infection treated with palm oil", False),
            ("Possible Serious Bacterial Infection: give pre-referral antibiotics and refer urgently", True),
            ("Routine diaper rash needing talcum powder", False),
        ],
    ),
    (
        "After a situational analysis identifies malaria, teen pregnancy, diarrhoeal disease, and hypertension in a district, which standard criteria guide communities to rank health priorities fairly?",
        "Sound public-health prioritization evaluates magnitude (how many affected), severity (mortality/disability), feasibility/cost-effectiveness of available interventions, and community concern/readiness.",
        [
            ("Magnitude, severity, feasibility of control, and community concern", True),
            ("Whichever topic sounds most glamorous on social media", False),
            ("Ignoring severity and picking alphabetically", False),
            ("Selecting solely the disease with zero known cure", False),
        ],
    ),
    (
        "How does Ghana's National Health Insurance Scheme (NHIS) advance Universal Health Coverage (UHC)?",
        "By pooling prepaid contributions across healthy and sick members, NHIS shields households from catastrophic out-of-pocket hospital fees at the point of care and expands equitable access to essential health services.",
        [
            ("By charging uninsured prices double at emergencies", False),
            ("By pooling financial risk via prepayment to curb catastrophic out-of-pocket spending and widen care access", True),
            ("By replacing all primary clinics with private cash pharmacies", False),
            ("By restricting coverage strictly to salaried urban executives", False),
        ],
    ),
])

QUESTIONS.extend([
    (
        'Under the WHO Multi-Dose Vial Policy (MDVP), how long may a RECONSTITUTED multi-dose vial of BCG, Measles-Rubella, or Yellow Fever vaccine be kept before mandatory discard?',
        'Live attenuated lyophilized vaccines lack strong preservatives once reconstituted and risk lethal bacterial contamination (toxic shock syndrome). Discard reconstituted BCG, MR, and Yellow Fever vials strictly after 6 hours—or at the end of the immunization session, whichever comes FIRST.',
        [
            ('Strictly 6 hours after reconstitution (or end of session, whichever comes first)', True),
            ('28 full days inside the clinic fridge', False),
            ('Until the manufacturer printed expiry year arrives', False),
            ('7 days if covered with cotton wool', False),
        ],
    ),
    (
        'When a vaccine refrigerator accidentally drops to -3 C overnight, which field test determines whether freeze-sensitive vaccines (Pentavalent, PCV, Td) were damaged by freezing?',
        'The WHO Shake Test compares suspected vials side-by-side against a purposely frozen-and-thawed control vial of the same lot: if the suspect vial settles almost as FAST as the control (granular sediment leaving clear liquid above), it was frozen and MUST be discarded.',
        [
            ('Dipping a litmus paper into the rubber stopper', False),
            ('The Shake Test comparing sedimentation rate against a purposely frozen control vial', True),
            ('Holding the vial in direct sunlight for 1 hour', False),
            ('Warming inside a microwave oven', False),
        ],
    ),
    (
        'During routine Ghanaian Child Welfare Clinic Vitamin A campaigns, which exact capsule strength corresponds to an infant aged 6 to 11 months versus a child aged 12 to 59 months?',
        'Give 100,000 IU (blue capsule) once to infants aged 6–11 months, and 200,000 IU (red capsule) every 6 months to children aged 12–59 months to cut childhood mortality and prevent xerophthalmia/blindness.',
        [
            ('6–11 mo: 500,000 IU; 12–59 mo: 10,000 IU', False),
            ('Both age groups receive 50,000 IU weekly', False),
            ('6–11 mo: 100,000 IU (blue); 12–59 mo: 200,000 IU (red every 6 months)', True),
            ('Vitamin A starts only after age 6 years', False),
        ],
    ),
    (
        'Why does achieving high measles vaccination coverage (>=95%) across a town also protect a 3-month-old infant who is still too young to receive Measles-Rubella vaccine?',
        'Herd (community) immunity interrupts chains of person-to-person transmission once enough residents are immune—indirectly shielding unvaccinated vulnerable groups including young infants, pregnant women, and immunocompromised adults.',
        [
            ('Vaccines spread automatically through breastmilk to the entire town', False),
            ('Mosquitoes stop biting young infants permanently', False),
            ('Antibiotics inside drinking water shield newborns', False),
            ('Herd immunity breaks transmission chains when sufficient population coverage is immune', True),
        ],
    ),
    (
        'A new lifesaving HIV antiretroviral dramatically extends patient survival without curing the disease, while new annual infections stay completely constant. How do incidence and prevalence change over the next 5 years?',
        'Prevalence = existing cases (driven by BOTH new cases AND duration of illness!). Because patients live much longer with the chronic infection while new cases continue unchanged, prevalence RISES while incidence remains stable.',
        [
            ('Prevalence rises while incidence remains unchanged', True),
            ('Both incidence and prevalence plummet rapidly to zero', False),
            ('Incidence triples automatically while prevalence halves', False),
            ('Both remain frozen identically forever', False),
        ],
    ),
    (
        'In a case-control study investigating birth defects, mothers of affected newborns remember taking minor herbal teas 9 months earlier far more vividly than mothers of healthy newborns. Which bias distorts the results?',
        'Recall bias occurs when cases ruminate deeply over past exposures compared with healthy controls, artificially inflating the apparent Odds Ratio between harmless memories and the outcome.',
        [
            ('Lead-time bias', False),
            ('Recall bias', True),
            ('Hawthorne observer effect', False),
            ('Zero systematic bias', False),
        ],
    ),
    (
        'An epidemic curve plotted during a district measles outbreak shows multiple successive waves rising taller and taller, spaced roughly 10 to 14 days apart. What transmission mode does this shape reveal?',
        'Successive peaks separated by approximately one incubation period identify a Propagated Outbreak spread person-to-person (unlike a single tight spike seen in a point-source food-poisoning event).',
        [
            ('Single point-source buffet exposure', False),
            ('Laboratory calibration drift', False),
            ('Propagated person-to-person outbreak', True),
            ('Chronic non-communicable trend', False),
        ],
    ),
    (
        'Why are rapid initial screening tests (such as first-stage Ebola triage or initial HIV rapid screening) engineered to prioritize very high SENSITIVITY?',
        "High sensitivity minimizes false negatives ('SnNout': highly Sensitive test, Negative result rules OUT disease), ensuring virtually no truly infected person slips quietly back into the community undetected; positives then undergo high-specificity confirmation.",
        [
            ('High sensitivity ensures almost zero false positives', False),
            ('It removes the need for confirmatory testing permanently', False),
            ('It lowers clinic vaccine costs automatically', False),
            ('High sensitivity catches nearly all true cases (minimal false negatives), ideal to rule out disease', True),
        ],
    ),
    (
        "What core ethical principle enables honest learning during Ghana's Maternal and Perinatal Death Surveillance and Response (MPDSR) audit meetings?",
        "MPDSR strictly upholds 'No name, no blame, no shame' confidentiality—examining systemic root causes (equipment gaps, transport failures, delayed referrals) rather than punishing individual staff, so deaths translate into safer care.",
        [
            ("'No name, no blame, no shame' — confidential systems improvement rather than punitive blame", True),
            ("Broadcasting guilty nurses' full names on local radio", False),
            ('Fining families for delivering after midnight', False),
            ('Destroying clinical charts immediately after maternal death', False),
        ],
    ),
    (
        'A rural mother in obstructed labour decides to go to hospital promptly, but waits 5 hours on a washed-out feeder road with no ambulance or taxi before reaching the district hospital. Under the Three Delays Model, which delay occurred?',
        "Thaddeus & Maine's Three Delays: Delay 1 = deciding to seek care; Delay 2 = reaching an appropriate health facility (distance, roads, transport cost); Delay 3 = receiving prompt adequate care after arrival.",
        [
            ('Delay 1 (delay in recognizing danger and deciding to go)', False),
            ('Delay 2 (delay in physically reaching the health facility)', True),
            ('Delay 3 (delay in receiving treatment at the facility)', False),
            ('Delay 4 (delay in billing insurance after discharge)', False),
        ],
    ),
    (
        'During an IMCI assessment, an 18-month-old with watery diarrhoea is restless/irritable, has sunken eyes, drinks ORS eagerly, and skin pinch goes back slowly (<2 seconds). What classification and fluid plan apply?',
        'Two or more of those signs define SOME DEHYDRATION—treat at clinic under Plan B with 75 mL/kg ORS given slowly over 4 hours, reassess hydration, give 10–14 days zinc, and continue breastfeeding/feeding.',
        [
            ('No dehydration — Plan A discharge immediately with no ORS', False),
            ('Severe dehydration — Plan C immediate rapid IV fluids', False),
            ('Some dehydration — Plan B (75 mL/kg ORS over 4 hours plus zinc and feeding)', True),
            ('Normal well-hydrated child', False),
        ],
    ),
    (
        'A mother brings her 2-year-old child experiencing loose watery stools every day for 16 consecutive days with NO dehydration. How does IMCI classify this duration?',
        'Diarrhoea lasting 14 days or longer is classified as Persistent Diarrhoea (Severe Persistent if dehydrated or age <6 mo!). Check HIV/nutrition status, give Vitamin A and daily zinc/multivitamins, advise low-lactose/energy-dense feeding, and follow up in 5 days.',
        [
            ('Routine acute viral diarrhoea', False),
            ('Dysentery requiring IV surgery', False),
            ('Normal toddler stool transition', False),
            ('Persistent diarrhoea (>=14 days) needing Vitamin A, zinc, feeding care, and 5-day follow-up', True),
        ],
    ),
    (
        'At a Ghanaian CHPS compound, a febrile 4-year-old child has a NEGATIVE malaria Rapid Diagnostic Test (RDT) and NO danger signs. What is the CORRECT evidence-based action?',
        "Under GHS/WHO 'Test, Treat, Track' (T3) guidelines, NEVER prescribe ACTs blindly for a negative RDT! Re-examine thoroughly for non-malarial causes of fever (pneumonia, ear infection, UTI, tonsillitis, viral illness), counsel return danger signs, and manage appropriately.",
        [
            ('Investigate other fever causes, withhold unnecessary ACTs, and counsel danger signs', True),
            ('Give double-dose ACTs anyway just in case', False),
            ('Refer every RDT-negative fever for immediate blood transfusion', False),
            ('Prescribe broad-spectrum IV vancomycin routinely', False),
        ],
    ),
    (
        'Which symptom group represents IMCI General Danger Signs requiring immediate pre-referral treatment and URGENT hospital transfer in any sick child aged 2 months to 5 years?',
        'IMCI General Danger Signs include: unable to drink or breastfeed, vomits everything, history of convulsions during this illness, lethargic or unconscious, or convulsing right now—any ONE triggers urgent emergency escalation.',
        [
            ('Runny clear nose with playful appetite', False),
            ('Unable to drink/breastfeed, vomits everything, convulsions, or lethargic/unconscious', True),
            ('Mild teething drool with normal activity', False),
            ('Single healed mosquito bite on the calf', False),
        ],
    ),
    (
        'How does Community-Led Total Sanitation (CLTS) differ from older top-down subsidized latrine-building projects?',
        "CLTS uses participatory 'triggering' walks/mapping so communities confront open-defecation contamination firsthand and build affordable household latrines themselves to earn Open Defecation Free (ODF) pride—without relying on external free-toilet handouts.",
        [
            ('It pays cash bonuses daily to skip toilet maintenance', False),
            ('It closes community markets until NGOs ship concrete toilets', False),
            ('It triggers collective local motivation to achieve Open Defecation Free (ODF) communities without free toilet subsidies', True),
            ('It bans health workers from visiting rural sanitation sites', False),
        ],
    ),
    (
        "What is the foundational objective of Ghana's School Health Education Programme (SHEP) jointly run by GHS and Ghana Education Service?",
        'SHEP promotes healthy learning environments through WASH/sanitation, vision/hearing/dental screening, deworming, nutrition/adolescent health education, and early referral of sick pupils.',
        [
            ('Replacing classroom mathematics teachers with nurses', False),
            ('Restricting school clinics strictly to university students', False),
            ('Training primary pupils to dispense IV antibiotics', False),
            ('Integrating hygiene/WASH, screening, deworming, nutrition, and SRH promotion inside basic schools', True),
        ],
    ),
    (
        'Under the occupational health Hierarchy of Controls protecting hospital staff from sharp injuries and toxic gases, which layer sits FIRST (most effective) and which sits LAST (least protective alone)?',
        'Always prioritize higher-level system fixes before relying purely on human gear: Elimination (top/most effective) -> Substitution -> Engineering controls (safety boxes/ventilation) -> Administrative controls -> PPE (last resort).',
        [
            ('Elimination is most effective; Personal Protective Equipment (PPE) is the last line', True),
            ('PPE alone is most effective; Elimination is least effective', False),
            ('Administrative memos eliminate hazards completely', False),
            ('All five layers protect equally without preference', False),
        ],
    ),
    (
        'A CHN schedules five daily home visits: a healthy 5-day-old newborn, an antenatal mother, a hypertensive elder, a child with acute measles, and a child with cholera-like diarrhoea. Which order prevents cross-infection?',
        'ALWAYS visit the most vulnerable, healthy/uninfected households FIRST (starting with the newborn and antenatal mother) and leave actively contagious infectious cases (measles, acute diarrhoea) for the very END of the route!',
        [
            ('Acute measles and diarrhoea FIRST, healthy newborn LAST', False),
            ('Healthy newborn and antenatal mother FIRST; acute contagious cases (measles/diarrhoea) LAST', True),
            ('Strictly alphabetically by street name', False),
            ('No order matters as long as shoes stay clean', False),
        ],
    ),
    (
        'Before a district health team enters a Ghanaian community to administer a survey or launch an outreach programme, what constitutes proper Community Entry protocol?',
        'Paying respectful courtesy calls to traditional authorities (Chief, Queen Mother, Elders), Assembly Member, and opinion leaders first explains objectives transparently, honors local customs, and secures authentic community ownership.',
        [
            ('Starting door-to-door interviews quietly at dawn without informing elders', False),
            ('Putting up posters only in English along the highway', False),
            ('Visiting Chiefs, Queen Mothers, Assembly Members, and opinion leaders first to explain goals and seek permission', True),
            ('Ordering residents strictly via police megaphones', False),
        ],
    ),
    (
        "Why does Ghana's surveillance against anthrax, avian influenza, rabies, and antimicrobial resistance adopt the 'One Health' framework?",
        'Human health, animal health, and shared ecosystems are tightly linked—most emerging pandemics originate in animals (zoonoses). Joint collaboration between GHS, Veterinary Services, and Environmental agencies catches outbreaks early at the source.',
        [
            ('It coordinates human, animal, and environmental health sectors jointly against zoonoses and AMR', True),
            ('It merges all pharmacies into one single national building', False),
            ('It limits surveillance exclusively to human cancer wards', False),
            ('It replaces veterinary medicine with human antibiotics', False),
        ],
    ),
    (
        'When a Ghanaian adult is newly diagnosed with bacteriologically confirmed Pulmonary TB, which critical household prevention step protects an asymptomatic 3-year-old living in the same room?',
        'Trace all close household contacts promptly! Screen for active TB; once active disease is excluded in an under-5 child contact, start TB Preventive Therapy (TPT, e.g., isoniazid/rifapentine regimen per NTP) to slash progression to fatal miliary TB or meningitis.',
        [
            ('Stop feeding the toddler dairy products permanently', False),
            ('Trace contacts, rule out active TB, and start TB Preventive Therapy (TPT) for eligible children under 5', True),
            ('Wait until the toddler coughs blood before evaluating', False),
            ('Give the adult only half-doses of anti-TB drugs', False),
        ],
    ),
    (
        'How does routine Monitoring differ from periodic Evaluation in a district health programme?',
        'Monitoring is continuous, routine tracking of ongoing inputs, activities, and outputs (e.g., monthly Penta-3 counts); Evaluation is periodic assessment checking whether overall objectives, outcomes, and health impacts were actually achieved.',
        [
            ('Monitoring happens once every 10 years; Evaluation happens every Monday morning', False),
            ('Both terms mean counting empty vaccine cartons only', False),
            ('Monitoring continuously tracks ongoing activities/outputs; Evaluation periodically judges outcome and impact achievement', True),
            ('Evaluation forbids reviewing baseline targets', False),
        ],
    ),
    (
        "During strategic planning at a district health directorate, a manager uses a SWOT matrix. Which item belongs under EXTERNAL 'Opportunities' rather than INTERNAL 'Strengths'?",
        'Strengths and Weaknesses lie INSIDE the organization (staff skill, cold-chain uptime); Opportunities and Threats lie OUTSIDE in the broader environment (new partner NGO grant, upcoming national policy, flooding season).',
        [
            ('Skilled resident midwives already employed at the clinic', False),
            ('Reliable solar fridge owned inside the facility', False),
            ('Frequent stockouts caused by poor internal ordering', False),
            ('A newly announced national NGO grant funding rural ambulance fuel', True),
        ],
    ),
    (
        "A household income survey in a town records ten families earning GHS 1,500–2,500/month and one wealthy businessman earning GHS 120,000/month. Which measure of central tendency BEST describes a typical family's income?",
        'Extreme outliers sharply skew the arithmetic mean upward, misrepresenting typical households. The MEDIAN (middle value) resists outliers cleanly, making it preferred for skewed data like income or hospital length of stay.',
        [
            ('Median (resistant to extreme skewed outliers)', True),
            ('Arithmetic mean', False),
            ('Range exclusively', False),
            ('Variance squared', False),
        ],
    ),
    (
        'Which five core pillars make up the WHO Community-Based Rehabilitation (CBR) Matrix supporting persons living with disabilities in Ghanaian communities?',
        "CBR empowers inclusion across the entire lifespan—beyond clinic care alone—through Health, Education, Livelihood, Social, and Empowerment pillars aligned with Ghana's Persons with Disability Act, 2006 (Act 715).",
        [
            ('Surgery, Isolation, Charity, Segregation, Custody', False),
            ('Health, Education, Livelihood, Social, and Empowerment', True),
            ('Housing, Banking, Military, Farming, Policing', False),
            ('Immunization, Screening, Quarantine, Referral, Burial', False),
        ],
    ),
])
