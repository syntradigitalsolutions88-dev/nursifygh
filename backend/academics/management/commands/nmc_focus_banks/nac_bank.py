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

QUESTIONS.extend([
    (
        "Under the WHO Five Moments for Hand Hygiene, which moment applies right after adjusting the bedside monitor screen without touching the patient?",
        "Moment 5 ('After touching patient surroundings') prevents transferring environmental pathogens (bed rails, IV poles, monitor buttons) from one patient zone to the next.",
        [
            ("No hand hygiene is required unless skin is touched", False),
            ("Moment 5: after touching patient surroundings", True),
            ("Moment 2: before clean/aseptic procedure", False),
            ("Only at the end of the 8-hour shift", False),
        ],
    ),
    (
        "When caring for an inpatient with smear-positive Pulmonary Tuberculosis or measles, which respiratory PPE and room setup are required?",
        "Airborne droplet nuclei remain suspended in air across long distances. Airborne precautions require a fit-checked N95/FFP2 respirator (NOT a loose surgical mask alone) and an airborne-infection isolation room (negative pressure or well-ventilated open-window single room with door closed).",
        [
            ("Airborne precautions: fit-checked N95 respirator and closed-door negative-pressure or cross-ventilated single room", True),
            ("Surgical mask only with open door onto a crowded paediatric bay", False),
            ("Cotton cloth handkerchief tied lightly over mouth", False),
            ("Gloves alone with zero facial protection", False),
        ],
    ),
    (
        "What is the key difference between High-Level Disinfection (HLD) and Sterilization of surgical instruments?",
        "Sterilization (autoclaving) eliminates ALL microbial life including resilient bacterial spores; HLD (e.g., boiling 20 min, chemical HLD) kills vegetative bacteria, viruses, fungi, and mycobacteria, though some hardy spores may survive.",
        [
            ("HLD kills all bacterial endospores while sterilization does not", False),
            ("Sterilization destroys ALL microbes including bacterial spores; HLD may leave some spores alive", True),
            ("Soaking in warm soapy water counts as full sterilization", False),
            ("Both terms mean wiping instruments briefly with dry gauze", False),
        ],
    ),
    (
        "Under Ghana IPC guidelines, what chlorine solution concentration is prepared for initial 10-minute decontamination of heavily blood-stained instruments or large body-fluid spills?",
        "Standard GHS IPC uses 0.5% chlorine solution for decontaminating heavily soiled reusable instruments, surfaces, and blood/body-fluid spills (protecting staff during subsequent scrubbing/cleaning), and weaker 0.05% for delicate surfaces/handwashing fallback when soap is absent.",
        [
            ("0.005% lukewarm salt water", False),
            ("50% undiluted industrial acid", False),
            ("0.5% chlorine solution", True),
            ("Pure methylated spirit boiled", False),
        ],
    ),
    (
        "Which check is NOT part of the core safety Rights of Medication Administration before giving any drug?",
        "Always confirm Right Patient (two identifiers), Right Drug, Right Dose, Right Route, Right Time, Right Documentation, Right Reason, Right Response, Right Education, and Right to Refuse—never skip verification because a patient is 'familiar.'",
        [
            ("Right Patient using two identifiers", False),
            ("Right Dose and Right Route", False),
            ("Right Documentation immediately after administration", False),
            ("Giving drugs prescribed for a neighboring bed when stock runs low", True),
        ],
    ),
    (
        "A doctor prescribes 250 mg of oral amoxicillin suspension for a child. The ward bottle reads 125 mg per 5 mL. How many millilitres should the nurse draw up?",
        "Dose formula: (Ordered / On-hand) x Volume = (250 mg / 125 mg) x 5 mL = 2 x 5 mL = 10 mL.",
        [
            ("10 mL", True),
            ("2.5 mL", False),
            ("5 mL", False),
            ("20 mL", False),
        ],
    ),
    (
        "While measuring an adult's resting blood pressure, the nurse notices she grabbed a paediatric cuff that is far too small for the patient's large upper arm. How does an undersized cuff skew the reading?",
        "A cuff that is too small/narrow requires excess pressure to compress the brachial artery, giving a FALSELY HIGH BP reading. Use a properly sized cuff (bladder length ~80% of arm circumference, width ~40%), arm supported at heart level, legs uncrossed.",
        [
            ("It produces a falsely LOW reading", False),
            ("It produces a falsely HIGH reading", True),
            ("It produces zero change in reading", False),
            ("It stops the stethoscope from working", False),
        ],
    ),
    (
        "Which resting vital-sign set represents an ABNORMAL finding requiring prompt escalation to the Nurse In-Charge?",
        "Normal adult resting ranges: Temp 36.5–37.5 C, HR 60–100 bpm, RR 12–20/min, SpO2 >=95%. Tachypnoea (RR 28/min) with SpO2 89% is an early red flag of respiratory distress or sepsis even before BP drops.",
        [
            ("T 36.8 C, HR 76 bpm, RR 16/min, SpO2 98%", False),
            ("T 37.1 C, HR 82 bpm, RR 18/min, SpO2 97%", False),
            ("T 38.6 C, HR 118 bpm, RR 28/min, SpO2 89%", True),
            ("T 36.6 C, HR 64 bpm, RR 14/min, SpO2 99%", False),
        ],
    ),
    (
        "An elderly patient feels dizzy every time she stands out of bed. Which paired BP change confirms orthostatic (postural) hypotension?",
        "Orthostatic hypotension is defined as a drop of >=20 mmHg in systolic BP OR >=10 mmHg in diastolic BP within 1 to 3 minutes of moving from supine to standing.",
        [
            ("Systolic rises by 5 mmHg on standing", False),
            ("Diastolic stays unchanged on standing", False),
            ("Pulse drops slightly from 72 to 68 bpm", False),
            ("Systolic drops >=20 mmHg or diastolic drops >=10 mmHg within 3 minutes of standing", True),
        ],
    ),
    (
        "Why must a nurse rotate subcutaneous insulin injection sites systematically across the abdomen, thighs, or upper arms?",
        "Injecting repeatedly into the exact same spot damages fat tissue causing lipohypertrophy (firm rubbery lumps) or lipoatrophy, which impairs predictable insulin absorption and causes erratic blood-glucose swings.",
        [
            ("To prevent lipohypertrophy and erratic insulin absorption", True),
            ("Because insulin only dissolves in fresh skin once", False),
            ("To reduce the number of insulin units needed by 90%", False),
            ("To avoid using sterile alcohol swabs", False),
        ],
    ),
    (
        "At what angle and bevel orientation should a nurse insert the needle for an intradermal (ID) Mantoux tuberculin test or BCG injection?",
        "Hold the needle nearly flat at a 5 to 15 degree angle with the BEVEL UP just beneath the epidermis so a crisp localized wheal (bleb) appears.",
        [
            ("90 degrees bevel down deep into muscle", False),
            ("5 to 15 degrees, bevel UP, forming a small visible wheal", True),
            ("45 degrees directly into a peripheral vein", False),
            ("60 degrees downward toward bone", False),
        ],
    ),
    (
        "Which bed position best aids comfortable fluid flow during administration of a cleansing soapsuds enema?",
        "Left lateral Sims' position (left side with right knee sharply flexed toward the chest) aligns with the natural downward anatomical curve of the descending and sigmoid colon, improving comfort and retention.",
        [
            ("Right lateral with both knees straight", False),
            ("Sitting upright on a chair", False),
            ("Left lateral Sims' position", True),
            ("Standing upright against a wall", False),
        ],
    ),
    (
        "When helping transfer a heavy dependent patient from bed to wheelchair, which body-mechanics rule protects the nurse's lumbar spine?",
        "Keep a wide base of support, bend your hips and knees (NOT your waist), hold the load close to your center of gravity, tighten abdominal muscles, and pivot your feet cleanly instead of twisting your back.",
        [
            ("Bend sharply from the waist with knees locked straight", False),
            ("Hold the patient far out at arm's length", False),
            ("Twist the upper back rapidly while lifting", False),
            ("Keep a wide stance, bend knees/hips, stay close, and pivot feet instead of twisting", True),
        ],
    ),
    (
        "Which bedside bundle BEST prevents inpatient falls in a confused elderly patient on diuretics?",
        "High-risk fall prevention combines keeping the bed in its LOWEST locked position, keeping the call bell/urinal within reach, non-slip footwear, uncluttered well-lit path, and proactive scheduled toileting rounds.",
        [
            ("Bed locked in the lowest position, call bell within reach, non-slip shoes, and regular toileting rounds", True),
            ("Raising all four side rails tightly on a high unlocked bed", False),
            ("Turning off all night corridor lighting", False),
            ("Leaving slippers stacked across the bathroom doorway", False),
        ],
    ),
    (
        "A known epileptic patient begins having a generalized tonic-clonic seizure inside the outpatient bay. Which action is SAFE during the convulsion?",
        "Ease safely onto a flat surface/floor, clear dangerous sharp furniture away, cushion the head with a folded jacket, loosen tight collar clothing, note the exact start time, and turn onto the side as jerking eases—NEVER restrain limbs or force objects into the mouth.",
        [
            ("Pin both wrists flat to halt shaking", False),
            ("Ease safely down, pad head, loosen collar, clear hazards, time the seizure, and turn side-lying after", True),
            ("Push a metal spoon between the clenched teeth", False),
            ("Pour cold drinking water into the mouth", False),
        ],
    ),
    (
        "A labourer working under midday Sun collapses with core temperature 41.2 C, hot dry skin, confusion, and slurred speech. How should this first-aid emergency be treated?",
        "Heatstroke is a life-threatening emergency (thermoregulation failure with CNS dysfunction). Move immediately into shade/cool room, strip outer clothing, initiate aggressive rapid cooling (cool wet sheets + fanning, ice packs at neck/axillae/groin), and summon emergency medical transport—do NOT force oral drinks into a confused victim.",
        [
            ("Wrap warmly in heavy blankets until sweating starts", False),
            ("Give hot tea orally while leaving in the sun", False),
            ("Move to shade and start rapid cooling (wet cloths, fanning, axillae/groin ice) plus urgent EMS", True),
            ("Tell the worker to walk home alone", False),
        ],
    ),
    (
        "When splinting a suspected closed forearm fracture in the field, what two checks protect circulation and nerve function?",
        "Immobilize the joint ABOVE and the joint BELOW the fracture without trying to force deformed bones straight, and assess distal pulse, capillary refill, colour, warmth, sensation, and movement (CMS) BOTH before and after applying the splint.",
        [
            ("Force the broken bone straight sharply without pain relief", False),
            ("Wrap elastic bandages over the fracture alone ignoring wrist/elbow", False),
            ("Tighten gauze until fingertips turn pale and numb", False),
            ("Splint the joint above and below, and check distal pulse/colour/sensation before and after", True),
        ],
    ),
    (
        "When caring for a deceased patient (Last Offices) whose death is referred to the Coroner (e.g., sudden unexplained road-traffic or assault death), which legal step MUST the nurse observe?",
        "In Coroner's cases, leave ALL IV cannulas, endotracheal tubes, catheters, and surgical drains EXACTLY IN PLACE (simply clamp/cap cleanly), preserve evidence, never wash off forensic marks, and label the body clearly before mortuary transfer.",
        [
            ("Leave all IV lines, drains, and tubes intact (clamped/capped) for the pathologist's exam", True),
            ("Pull out every catheter and suture aggressively to tidy the body", False),
            ("Discard patient clothing immediately in the outside incinerator", False),
            ("Clean off all injury marks thoroughly with bleach", False),
        ],
    ),
    (
        "During an 8-hour shift, a patient received 500 mL IV Normal Saline, 200 mL tea, and 150 mL soup, and passed 180 mL urine total. What is the shift fluid balance and clinical concern?",
        "Total intake = 500 + 200 + 150 = 850 mL. Output = 180 mL -> +670 mL positive balance. Urine output averaged only 22.5 mL/hr (<30 mL/hr oliguria threshold), demanding prompt escalation for shock, dehydration, AKI, or blocked catheter.",
        [
            ("Balanced output needing zero action", False),
            ("+670 mL balance with oliguria (<30 mL/hr average): report immediately and inspect catheter/perfusion", True),
            ("-670 mL negative balance showing polyuria", False),
            ("1,030 mL total intake", False),
        ],
    ),
    (
        "Why might a pulse oximeter incorrectly display SpO2 of 99% on a smoke-inhalation fire victim who is actually severely hypoxic?",
        "Standard two-wavelength pulse oximeters cannot differentiate oxyhaemoglobin from carboxyhaemoglobin (carbon monoxide bound to haemoglobin), yielding a dangerously FALSE high SpO2 reading; always rely on ABG/co-oximetry and give 100% O2.",
        [
            ("Smoke warms the fingernail sensor permanently", False),
            ("Carbon monoxide binds haemoglobin mimicking oxyhaemoglobin on standard sensors", True),
            ("Low temperature raises oxygen readings above 100%", False),
            ("Only blue nail polish causes CO errors", False),
        ],
    ),
    (
        "While stripping soiled bed linen from a gastroenteritis patient's bed, why should the nurse fold sheets inward gently rather than shaking them vigorously?",
        "Shaking soiled linen aerosols contaminated skin flakes, spores, and respiratory/enteric pathogens across the room and into staff airways. Roll sheets gently inward away from your uniform straight into the designated laundry bag.",
        [
            ("To keep sheets neatly ironed for the next shift", False),
            ("Because hospital beds break if shaken", False),
            ("To avoid aerosolizing infectious dust, spores, and droplets across the ward", True),
            ("To hide visible stains from the ward manager", False),
        ],
    ),
    (
        "Using the SBAR tool to escalate a patient whose BP dropped to 84/50 mmHg, stating 'This is Ama on Male Medical—Mr. Kofi in Bed 6 has new BP 84/50 and HR 122' belongs to which component?",
        "S = Situation (concise identity + immediate problem right now); B = Background (diagnosis, relevant history); A = Assessment (vitals/clinical impression); R = Recommendation (what action you need now, e.g., bedside review immediately).",
        [
            ("Recommendation", False),
            ("Background", False),
            ("Evaluation", False),
            ("Situation", True),
        ],
    ),
    (
        "A patient's neighbour visits the ward and privately asks the nurse whether the patient tested positive for HIV or hepatitis. What is the legally and ethically sound reply?",
        "Patient confidentiality binds all healthcare staff strictly. Politely decline to disclose any clinical details to unauthorized friends or neighbours and refer the visitor directly to the patient.",
        [
            ("Politely decline to share medical details without the patient's consent and refer the visitor to the patient", True),
            ("Whisper the result quietly behind the curtain", False),
            ("Confirm verbally so the neighbour can pray better", False),
            ("Hand over the lab slip to read briefly", False),
        ],
    ),
    (
        "A worker suffers severe spurting bright-red arterial bleeding from a deep thigh chain-saw wound that does NOT stop despite firm direct pressure with pads. What is the life-saving next step?",
        "When direct pressure fails to control catastrophic limb haemorrhage, apply a commercial/windlass tourniquet high and tight proximal to the wound (avoiding joints), tighten until bleeding stops, NEVER loosen intermittently in the field, record the exact application time visibly, and rush to surgery.",
        [
            ("Remove the soaked pad repeatedly to peek every minute", False),
            ("Apply a proper tourniquet proximal to the bleeding wound, note the exact time, and transport urgently", True),
            ("Apply dry coffee grounds over the artery", False),
            ("Elevate the leg and wait 2 hours before calling help", False),
        ],
    ),
    (
        "Which basic patient-hygiene practice during bathing or turning helps reduce both skin breakdown and catheter-associated urinary tract infections in bedridden patients?",
        "Prompt gentle cleansing with mild soap/water after incontinence, patting dry (no vigorous rubbing over bony prominences), keeping moisture barrier cream on fragile skin, and wiping perineum front-to-back away from the urinary meatus slash both pressure ulcers and CAUTI.",
        [
            ("Leaving wet diapers on overnight to minimize linen use", False),
            ("Scrubbing redness briskly with undiluted alcohol", False),
            ("Gentle prompt front-to-back hygiene, patting dry, keeping sheets wrinkle-free, and applying barrier cream", True),
            ("Pulling sheets roughly out from under fragile sacral skin", False),
        ],
    ),
])
