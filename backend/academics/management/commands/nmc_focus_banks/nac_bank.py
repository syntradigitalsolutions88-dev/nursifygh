QUESTIONS = [
    (
        "After emptying a patient's bloody surgical drain, the Enrolled Nurse notices visible blood splashes on her hands despite wearing gloves. Which hand-hygiene method is REQUIRED?",
        "Alcohol-based hand rub fails to penetrate visible organic matter or kill Clostridioides difficile spores. Whenever hands are visibly soiled with blood or body fluids, wash thoroughly with soap and running water for 40 to 60 seconds.",
        [
            ("Alcohol-based hand rub for 10 seconds", False),
            ("Soap and running water for 40 to 60 seconds", True),
            ("Wiping hands dry with a cotton gauze swab", False),
            ("Changing straight into a fresh pair of gloves without washing", False),
        ],
    ),
    (
        "When putting on (donning) full PPE before caring for a patient on contact-and-droplet isolation, what is the CORRECT sequence?",
        "Donning proceeds cleanly from body to face to hands: Gown first -> Mask/Respirator -> Goggles/Face shield -> Gloves pulled snugly OVER the gown cuffs.",
        [
            ("Gloves -> Gown -> Goggles -> Mask", False),
            ("Mask -> Gloves -> Gown -> Goggles", False),
            ("Gown -> Mask/Respirator -> Goggles/Face shield -> Gloves", True),
            ("Goggles -> Gloves -> Mask -> Gown", False),
        ],
    ),
    (
        "When removing (doffing) contaminated PPE after exiting the patient bedside, which item is removed FIRST (most contaminated)?",
        "Gloves are heavily contaminated and removed FIRST without touching the outer surfaces with bare skin, followed by goggles/face shield, gown, and finally mask/respirator outside the doorway—then immediate hand hygiene.",
        [
            ("Gloves", True),
            ("Mask or N95 respirator", False),
            ("Shoe covers after touching your face", False),
            ("Clean uniform apron", False),
        ],
    ),
    (
        "Under Ghana Health Service National IPC waste-segregation colour coding, where should a used blood-soaked gauze dressing be discarded?",
        "GHS colour coding designates Yellow bins/bags for infectious clinical waste (blood-soaked dressings, used swabs), Black for general non-infectious domestic waste, Brown for pharmaceutical/chemical waste, and rigid Yellow safety boxes for sharps.",
        [
            ("Black domestic waste bin", False),
            ("Yellow infectious waste bin", True),
            ("Brown pharmaceutical container", False),
            ("Open metal ward corridor bucket", False),
        ],
    ),
    (
        "A puncture-proof yellow sharps safety box on the injection trolley is filled to the three-quarters (3/4) line. What is the safe action?",
        "Overfilled sharps boxes cause needle-stick injuries and bloodborne pathogen exposure (HIV/HBV/HCV). Seal, label, replace at the 3/4 mark, and NEVER recap, bend, or break used needles before disposal.",
        [
            ("Compress needles downward with a gloved hand to create space", False),
            ("Recap all needles tightly before tossing them inside", False),
            ("Seal and replace the safety box at the 3/4 mark without recapping needles", True),
            ("Empty the box back into a black polythene bag", False),
        ],
    ),
    (
        "During morning bed bath of a bedridden stroke patient, the nurse notices an intact localized area of non-blanchable redness over the sacrum. Which pressure injury stage and nursing action apply?",
        "Intact skin with localized non-blanchable erythema is Stage 1 pressure injury—the earliest warning before skin breakdown. Offload pressure immediately, institute 2-hourly turning without dragging/shearing, keep skin clean/dry, and optimize nutrition.",
        [
            ("Stage 4: deep necrosis requiring immediate surgical debridement", False),
            ("Stage 3: massage the red area vigorously with methylated spirit", False),
            ("Normal bed crease: leave supine for 8 hours", False),
            ("Stage 1: offload pressure, turn every 2 hours, and prevent shearing/moisture", True),
        ],
    ),
    (
        "When performing a complete bed bath on an adult inpatient, what is the CORRECT bathing sequence?",
        "Always bathe from cleanest to dirtiest to minimize microbial spread: eyes (inner to outer canthus) -> face/neck -> arms/hands -> chest/abdomen -> legs/feet -> back -> perineal/genital area LAST with fresh water/cloth.",
        [
            ("Eyes (inner to outer) -> face -> arms -> trunk -> legs -> back -> perineal area last", True),
            ("Perineal area first -> feet -> chest -> face -> eyes", False),
            ("Back -> axillae -> perineum -> mouth -> eyes", False),
            ("Eyes outer to inner using the same soap cloth used on feet", False),
        ],
    ),
    (
        "Before starting a bolus nasogastric (NG) tube feed on a conscious dysphagic patient, what is the safest bedside confirmation and patient position?",
        "Confirming pH of gastric aspirate (<=5.5; radiographic check for initial placement) verifies tube position—the old 'whoosh' air auscultation test is unreliable and unsafe. Keep the head of bed elevated 30 to 45 degrees during and for 30 to 60 minutes after feeding to prevent aspiration.",
        [
            ("Inject air listening over the stomach while keeping the patient flat supine", False),
            ("Verify gastric aspirate pH (<=5.5) and elevate head of bed 30 to 45 degrees", True),
            ("Never check placement once taped to the nose", False),
            ("Lower the head of bed flat immediately after feeding", False),
        ],
    ),
    (
        "While assisting an ambulatory patient with an indwelling Foley catheter to walk down the corridor, where MUST the urine drainage bag be positioned?",
        "Keeping the closed drainage bag BELOW the level of the urinary bladder at all times prevents contaminated urine reflux into the bladder (CAUTI). Never let the bag drag directly on the floor or disconnect the closed seal unnecessarily.",
        [
            ("Held above the patient's chest height", False),
            ("Tucked snugly inside the pillowcase", False),
            ("Below the level of the bladder without touching the floor", True),
            ("Disconnected from the tubing while walking", False),
        ],
    ),
    (
        "Before giving oral digoxin, the nurse must count the patient's apical pulse for ONE FULL minute. Where should the stethoscope diaphragm be placed?",
        "The apical impulse (point of maximal impulse) is auscultated over the cardiac apex at the 5th intercostal space along the left midclavicular line. Hold digoxin and report if the adult pulse is below 60 beats/min.",
        [
            ("2nd right intercostal space", False),
            ("Over the sternum midpoint", False),
            ("Over the right wrist radial groove", False),
            ("5th intercostal space, left midclavicular line", True),
        ],
    ),
    (
        "A patient with COPD exacerbation arrives dyspnoeic, using accessory neck muscles. Which bed position maximizes lung expansion immediately?",
        "High Fowler's position (60 to 90 degrees upright, often leaning slightly forward over a pillow on the cardiac table) drops abdominal organs away from the diaphragm and facilitates chest expansion.",
        [
            ("High Fowler's position (60 to 90 degrees upright)", True),
            ("Flat supine with zero pillows", False),
            ("Prone face-down", False),
            ("Trendelenburg head-down tilt", False),
        ],
    ),
    (
        "Which safety instruction is ESSENTIAL when caring for a patient receiving continuous nasal cannula oxygen at 3 L/min?",
        "Oxygen strongly supports combustion—keep open flames, smoking, and electrical sparks away. Never apply petroleum jelly (Vaseline) to dry lips/nares because oil-based products risk flammability and lipoid irritation; use water-based lubricant instead.",
        [
            ("Apply petroleum jelly generously inside both nostrils", False),
            ("Keep away from open flames/sparks and use water-based lubricant for dry lips", True),
            ("Let relatives light mosquito coils directly beside the cylinder", False),
            ("Increase flow randomly to 15 L/min without prescriber order", False),
        ],
    ),
    (
        "What is the safest intramuscular (IM) injection site for a 6-month-old infant receiving routine vaccination?",
        "Infants under 2 years have underdeveloped gluteal and deltoid muscles, risking sciatic nerve injury in the buttock. The anterolateral thigh (vastus lateralis) provides ample muscle mass free of major nerves and blood vessels.",
        [
            ("Dorsogluteal buttock", False),
            ("Upper deltoid muscle", False),
            ("Vastus lateralis (anterolateral thigh)", True),
            ("Forearm antecubital muscle", False),
        ],
    ),
    (
        "While assisting with a sterile wound dressing trolley, a colleague brushes the wet sterile gauze corner against the outer edge of the sterile drape. How should the nurse handle it?",
        "A 2.5 cm (1-inch) perimeter around any sterile drape edge is considered unsterile, and moisture strike-through draws microbes upward by capillary action. Discard the contaminated gauze immediately and replace with sterile material.",
        [
            ("Use the wet gauze quickly before bacteria multiply", False),
            ("Tuck the corner under the patient's elbow", False),
            ("Keep only items below waist level on the sterile tray", False),
            ("Treat it as contaminated—discard and replace with fresh sterile gauze", True),
        ],
    ),
    (
        "During adult single-rescuer Basic Life Support (BLS) CPR on an unresponsive patient with no breathing and no pulse, what are the correct compression-to-ventilation ratio, rate, and depth?",
        "High-quality adult CPR delivers 30 chest compressions to 2 rescue breaths at a rate of 100 to 120 compressions/min, compressing 5 to 6 cm deep with complete chest recoil and minimal pauses.",
        [
            ("30:2, 100 to 120 compressions/min, 5 to 6 cm depth with full recoil", True),
            ("15:2, 60 compressions/min, 2 cm depth", False),
            ("5:1, 160 compressions/min, 10 cm depth", False),
            ("10:5, 80 compressions/min, no recoil", False),
        ],
    ),
    (
        "An 8-month-old infant suddenly chokes on a peanut piece, cannot cry or cough, and begins turning cyanotic. What is the CORRECT first-aid maneuver?",
        "Abdominal thrusts (Heimlich) can rupture an infant's fragile liver/spleen. Alternate 5 firm back slaps (between the shoulder blades, head lower than trunk) with 5 two-finger chest thrusts until the object clears or the infant loses consciousness (start CPR).",
        [
            ("Perform vigorous adult abdominal thrusts immediately", False),
            ("Deliver 5 back slaps followed by 5 two-finger chest thrusts", True),
            ("Hold the infant upside down shaking violently by the ankles", False),
            ("Insert fingers blindly down the throat to probe", False),
        ],
    ),
    (
        "A food vendor splashes boiling cooking oil across her forearm causing painful blistered burns. What is the CORRECT immediate first aid?",
        "Cool running clean tap water for 20 minutes stops ongoing thermal tissue damage and reduces burn depth and pain. Never apply ice (causes frostbite), toothpaste, raw eggs, palm oil, or butter (trap heat and cause infection).",
        [
            ("Coat generously with toothpaste and palm oil", False),
            ("Pop all blisters immediately with a sewing needle", False),
            ("Cool under gentle running clean water for 20 minutes and cover loosely with clean non-adherent cloth", True),
            ("Pack tightly with crushed ice cubes", False),
        ],
    ),
    (
        "A farmer arrives 20 minutes after a venomous snakebite to his lower leg. Which first-aid measure is SAFE and evidence-based?",
        "Reassure and calm the victim, remove tight rings/anklets, immobilize the bitten limb in a neutral splinted position below or at heart level, and transport urgently for hospital antivenom. NEVER apply tight tourniquets, cut/suck wounds, or tie black stones.",
        [
            ("Tie a tight wire tourniquet above the knee for 3 hours", False),
            ("Cut open the fang marks and suck venom orally", False),
            ("Rub herbal paste and a black stone forcefully into the wound", False),
            ("Keep calm, remove tight bands, immobilize the limb, and transport urgently to hospital", True),
        ],
    ),
    (
        "A patient develops sudden bright-red nosebleed (epistaxis). What posture and pressure technique stops bleeding safely?",
        "Sitting upright leaning slightly FORWARD keeps blood from trickling down the pharynx (preventing choking and swallowed vomiting) while pinching the soft lower cartilaginous nostrils continuously for 10 to 15 minutes compresses Kiesselbach's plexus.",
        [
            ("Sit upright leaning slightly forward and pinch the soft lower nose for 10 to 15 minutes", True),
            ("Tilt head far backward and lie flat supine", False),
            ("Stuff dry cotton deeply toward the throat", False),
            ("Blow the nose vigorously every 2 minutes", False),
        ],
    ),
    (
        "When cleansing a clean closed midline surgical incision, in which direction should the nurse wipe?",
        "Clean from the cleanest area (directly down the center suture line from top to bottom) outward toward the less clean surrounding skin, using a fresh sterile swab for each stroke to prevent dragging skin flora into the wound.",
        [
            ("From outer dirty skin inward toward the center suture", False),
            ("Down the center incision first, then outward on each side with fresh swabs", True),
            ("Scrubbing vigorously back and forth with a single swab", False),
            ("Leaving dried pus untouched to build immunity", False),
        ],
    ),
    (
        "A patient is sleeping deeply during the 2:00 PM medication round when oral antihypertensives are due. What MUST the nurse do?",
        "Never leave medications sitting unattended on a bedside locker—patients may forget, choke, double-dose, or hoard drugs. Wake the patient safely to swallow under direct observation, or document temporary delay and revisit promptly.",
        [
            ("Leave the tablets beside the water cup so the patient takes them later", False),
            ("Ask the visitor in the next bed to feed them later", False),
            ("Never leave drugs unattended—wake safely to administer or return promptly and chart accurately", True),
            ("Chart 'given' immediately so the drug sheet looks neat", False),
        ],
    ),
    (
        "A nurse realizes she accidentally charted a blood pressure of '180/90' instead of '118/90' in ink inside the patient's nursing progress notes. What is the legally defensible correction method?",
        "Erasers, white-out (Tipp-Ex), scribbling out, or tearing out chart pages destroy legal integrity and imply tampering. Draw ONE neat single line through the error (keeping it legible), write 'Error' with the accurate reading, then date, time, and initial/sign.",
        [
            ("Cover the wrong entry thickly with white-out correction fluid", False),
            ("Tear out the entire page and rewrite it neatly", False),
            ("Scribble over the digits with dark ink until unreadable", False),
            ("Draw a single neat line through it, write the correct value, date, time, and initial", True),
        ],
    ),
    (
        "Which position is SAFEST when performing oral hygiene for an unconscious patient?",
        "Side-lying (lateral) with the head turned gently to the side allows secretions and rinse fluid to drain out into a kidney dish rather than pooling in the pharynx and aspirating into the lungs.",
        [
            ("Side-lying (lateral) position with suction equipment immediately at bedside", True),
            ("Flat supine facing the ceiling", False),
            ("Seated backward leaning over knees with zero suction", False),
            ("Using a large cup of water poured straight down the throat", False),
        ],
    ),
    (
        "When educating a female patient to collect a midstream clean-catch urine specimen for culture and sensitivity, which step prevents bacterial contamination?",
        "Cleaning the perineum front-to-back, voiding the initial stream into the toilet (flushing urethral flora), and catching only the middle portion directly into a sterile wide-mouth container preserves accurate microbiology results.",
        [
            ("Collecting the very first drops immediately without washing", False),
            ("Cleaning front-to-back, discarding the first stream, and collecting the middle stream in a sterile cup", True),
            ("Wiping back-to-front from the anus toward the urethra", False),
            ("Scooping urine out of a bedside bedpan", False),
        ],
    ),
    (
        "What are the standard hospital steam-sterilization (autoclave) temperature and pressure parameters used to destroy resistant bacterial spores on surgical instruments?",
        "Moist heat under pressure achieves complete sterilization (including resilient spores) at 121 C and 15 psi (106 kPa) for 15 to 30 minutes depending on load density.",
        [
            ("60 C at atmospheric pressure for 5 minutes", False),
            ("100 C boiling open pot for 10 minutes", False),
            ("121 C at 15 psi (106 kPa) for 15 to 30 minutes", True),
            ("37 C warm soapy soak overnight", False),
        ],
    ),
]
