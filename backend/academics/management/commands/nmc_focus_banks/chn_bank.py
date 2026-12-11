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
