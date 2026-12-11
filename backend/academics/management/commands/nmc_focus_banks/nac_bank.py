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

QUESTIONS.extend([
    (
        "A doctor prescribes 1,000 mL of Ringer's Lactate over 10 hours using a standard macro-drip giving set calibrated at 20 drops/mL. What is the rounded drop rate?",
        "Drip rate = (Volume x Drop factor) / Time in minutes = (1,000 x 20) / (10 x 60) = 20,000 / 600 = 33.3, rounded to 33 drops/min.",
        [
            ("17 drops/min", False),
            ("33 drops/min", True),
            ("50 drops/min", False),
            ("100 drops/min", False),
        ],
    ),
    (
        "Which resting vital-sign set falls within the NORMAL expected range for a healthy quiet term newborn?",
        "Healthy newborns breathe faster (30–60/min) and have faster heart rates (110–160 bpm) with axillary temp 36.5–37.5 C; an adult RR of 16 or HR of 65 would signify catastrophic collapse in a neonate.",
        [
            ("RR 14/min, HR 68 bpm, T 35.0 C", False),
            ("RR 82/min, HR 195 bpm, T 39.0 C", False),
            ("RR 44/min, HR 132 bpm, T 36.8 C", True),
            ("RR 20/min, HR 80 bpm, T 34.8 C", False),
        ],
    ),
    (
        "Studies of handwashing technique show healthcare workers most frequently MISS which areas during quick scrubs?",
        "Thumbs, fingertips/nailbeds, finger webs (interdigital spaces), and backs of hands/wrists are commonly skipped unless all 6 WHO scrubbing steps are performed deliberately.",
        [
            ("Thumbs, fingertips, interdigital webs, and wrists", True),
            ("Forearms up to the shoulder only", False),
            ("Elbows exclusively", False),
            ("The center of the palms only", False),
        ],
    ),
    (
        "A patient on the Medical Ward has a draining MRSA wound infection requiring Contact Precautions. Beyond meticulous hand hygiene, which PPE and equipment policy applies?",
        "Contact Precautions block direct/indirect pathogen transfer: wear clean gown and gloves upon room entry, remove before exit, and use dedicated single-patient equipment (stethoscope, BP cuff, thermometer)—or disinfect thoroughly between patients.",
        [
            ("Surgical mask only with shared uncleaned stethoscope", False),
            ("Gown and gloves on entry plus dedicated/disinfected patient-care equipment", True),
            ("No precautions needed since MRSA lives only outdoors", False),
            ("N95 respirator with no gloves", False),
        ],
    ),
    (
        "Under Ghana IPC dilution formula using 3.5% liquid household bleach, how many parts of clean water are mixed with 1 part bleach to prepare a 0.5% chlorine decontamination solution?",
        "Formula: (% concentrate / % desired) - 1 = (3.5 / 0.5) - 1 = 7 - 1 = 6 parts water to 1 part 3.5% bleach (total 7 parts). Mix fresh daily in a plastic bucket and label clearly.",
        [
            ("1 part bleach + 1 part water", False),
            ("1 part bleach + 100 parts water", False),
            ("1 part bleach + 6 parts clean water", True),
            ("Equal parts bleach and methylated spirit", False),
        ],
    ),
    (
        "A footballer presents 2 hours after twisting his ankle with swelling and acute pain (no fracture). Which thermal compress helps FIRST during the initial 24 to 48 hours?",
        "Cold application (wrapped ice pack 15–20 min at a time, never bare ice on skin) causes local vasoconstriction, reducing bleeding, swelling, and acute pain during the first 24–48 hours; reserve warm compresses for subacute stiffness or chronic spasms.",
        [
            ("Boiling hot towel wrapped firmly for 1 hour", False),
            ("Warm mustard paste nightly", False),
            ("Alternating alcohol rubs", False),
            ("Wrapped cold compress for 15–20 minutes intermittently during the first 24–48 hours", True),
        ],
    ),
    (
        "Why must the oxygen flow rate on a SIMPLE face mask NEVER be set below 5 litres per minute?",
        "Below 5 L/min, exhaled carbon dioxide accumulates inside the dead space of the mask rather than flushing out through the side ports—causing dangerous hypercapnia (CO2 rebreathing).",
        [
            ("To prevent exhaled carbon dioxide (CO2) accumulation and rebreathing", True),
            ("Because flow meters stop working chemically below 5 L/min", False),
            ("To dry the patient's lips quickly", False),
            ("Because oxygen liquefies at low speeds", False),
        ],
    ),
    (
        "Checking a running IV dextrose line, the nurse observes cool, pale, taut boggy swelling around the cannula tip with a sluggish drip rate and mild discomfort. What complication has occurred?",
        "IV infiltration occurs when a non-vesicant fluid leaks into surrounding tissue (cool, pale, puffy, slowed infusion). Stop immediately, remove cannula cleanly, elevate the limb, apply cool/warm compress per fluid type, and restart at a fresh proximal/opposite-arm site.",
        [
            ("Acute air embolism", False),
            ("IV infiltration requiring immediate stop, cannula removal, elevation, and resiting", True),
            ("Normal healthy venous flushing", False),
            ("Anaphylactic shock", False),
        ],
    ),
    (
        "A patient with suspected atrial fibrillation has an apical pulse of 108 bpm and a simultaneous radial pulse of 86 bpm. What is the Pulse Deficit?",
        "Pulse Deficit = Apical rate - Radial rate = 108 - 86 = 22 beats/min, reflecting weak ineffective heartbeats that fail to generate a palpable peripheral wrist wave—requiring prompt prescriber reporting.",
        [
            ("194 beats/min", False),
            ("12 beats/min", False),
            ("22 beats/min", True),
            ("0 beats/min (normal finding)", False),
        ],
    ),
    (
        "Which blood-glucose fingerstick practice gives the most accurate and LEAST painful capillary sample?",
        "Puncture the lateral SIDE of the fingertip pad (fewer pain nerve endings than the center!), wipe away the FIRST drop gently (may contain tissue fluid/alcohol residue), and apply the second drop softly without harsh milking.",
        [
            ("Jab deeply into the center pad and squeeze forcefully", False),
            ("Apply wet alcohol directly onto the blood drop", False),
            ("Reuse one lancet across five patients to save stock", False),
            ("Puncture the lateral side of the fingertip, wipe away the first drop, and test the second gently", True),
        ],
    ),
    (
        "After cleansing and inserting an indwelling Foley catheter into an uncircumcised adult male patient, what critical final step prevents painful ischaemic paraphimosis?",
        "Always gently reposition/pull the retracted foreskin (prepuce) back down OVER the glans penis immediately after insertion or hygiene; leaving it bunched behind the glans traps venous blood causing emergency painful swelling (paraphimosis).",
        [
            ("Return the foreskin gently back down over the glans penis immediately", True),
            ("Leave the foreskin tightly retracted behind the glans all week", False),
            ("Clamp the catheter balloon inflation port with scissors", False),
            ("Tape the drainage tube tightly around the thigh", False),
        ],
    ),
    (
        "Which instruction is CORRECT when administering a rectal suppository (such as paracetamol or bisacodyl) to an adult patient?",
        "Lubricate the tapered tip with water-soluble jelly, place patient in left lateral Sims' position, guide gently past the internal anal sphincter (~7.5–10 cm adults, resting against the rectal mucosa rather than inside a stool mass), and ask patient to lie still briefly.",
        [
            ("Insert dry with zero lubrication only 1 cm inside", False),
            ("Lubricate with water-soluble jelly and insert past the internal anal sphincter along the rectal wall", True),
            ("Push directly into hard stool lumps while standing", False),
            ("Coat with hot cooking oil and ask patient to jump immediately", False),
        ],
    ),
    (
        "When should chest physiotherapy and postural drainage be scheduled relative to patient meals?",
        "Percussion and head-down drainage positions trigger coughing and gastro-oesophageal reflux. Schedule BEFORE meals (or at least 1 to 2 hours AFTER eating) to prevent gagging, vomiting, and aspiration pneumonia.",
        [
            ("Immediately after a heavy bowl of fufu and soup", False),
            ("While the patient actively swallows oral fluids", False),
            ("Before meals or at least 1 to 2 hours after eating", True),
            ("Only at midnight during deep sleep", False),
        ],
    ),
    (
        "While remaking an occupied hospital bed for a weak stroke patient, which practice protects both safety and dignity?",
        "Lock all bed wheels, raise the bed to comfortable waist height, lower only the rail on the working side (keeping the opposite rail UP), roll gently onto the opposite side while draped lightly with a top sheet for privacy, and tuck sheets smoothly wrinkle-free.",
        [
            ("Unlock wheels, drop both side rails, and expose the patient completely", False),
            ("Slide rough knots firmly under the sacrum", False),
            ("Leave the bed standing maximally elevated afterward", False),
            ("Lock wheels, keep the opposite rail raised, drape for privacy, and finish sheets wrinkle-free", True),
        ],
    ),
    (
        "When fitting axillary crutches for a patient recovering from a fractured femur, why must there be a 2-to-3-fingerbreadth gap between the crutch top pad and the armpit?",
        "Leaning body weight into the axilla compresses the brachial plexus/radial nerve, causing painful 'crutch palsy' (wrist drop/numbness). Weight must rest strictly on the hands/wrist grips with elbows flexed ~20–30 degrees.",
        [
            ("To prevent axillary nerve/brachial plexus compression ('crutch palsy')", True),
            ("So the crutches drag 20 cm behind the heels", False),
            ("To force all body weight straight into both armpits", False),
            ("Purely for hospital uniform fashion", False),
        ],
    ),
    (
        "Why should two nurses use a flat draw sheet (turning sheet) rather than dragging a heavy patient upward by the shoulders along the mattress?",
        "Dragging a patient across linen creates friction and shear forces that tear delicate sacral capillaries, driving severe deep pressure ulcers—and strains nursing staff backs. A coordinated draw-sheet lift lifts smoothly without shearing.",
        [
            ("Dragging saves mattress laundry wear", False),
            ("It prevents destructive friction/shear skin injury and protects staff backs", True),
            ("Because draw sheets replace wheelchairs completely", False),
            ("Because shoulders have zero bone strength", False),
        ],
    ),
    (
        "A quiet elderly farmer smiles briefly at visitors yet scores his abdominal surgical pain '8 out of 10' on the numeric rating scale. How should the nurse document and act?",
        "Pain is whatever the experiencing person says it is—vital signs and smiling/stoic demeanor are unreliable indicators (especially in culturally stoic patients). Believe the self-report, assess fully, give ordered analgesia, and re-evaluate.",
        [
            ("Record pain as 2/10 because he smiled politely", False),
            ("Withhold pain meds until BP exceeds 180 mmHg", False),
            ("Accept the patient's 8/10 self-report as reliable, assess, intervene, and reassess", True),
            ("Ask the visitor to guess his pain level instead", False),
        ],
    ),
    (
        "Which oral medication form must NEVER be crushed into porridge or dissolved down an NG tube?",
        "Crushing enteric-coated (EC) or sustained/extended-release (SR/ER/XR) tablets destroys their protective release coating—triggering harsh stomach erosion or a sudden dangerous overdose dump all at once.",
        [
            ("Dispersible paediatric zinc tablet", False),
            ("Plain scored paracetamol tablet (when clinically cleared)", False),
            (" Chewable antacid tablet", False),
            ("Enteric-coated (EC) or extended/sustained-release (SR/ER/XR) tablets", True),
        ],
    ),
    (
        "When instilling prescribed antibiotic ear drops, how should the nurse gently straighten the ear canal in a 2-year-old child compared with an adult?",
        "Children under 3 have shorter, upward-sloping canals—pull pinna DOWN and BACK. Adults and children >=3 have downward-sloping canals—pull pinna UP and BACK.",
        [
            ("Child <3 years: pull pinna DOWN and BACK; Adult: pull pinna UP and BACK", True),
            ("Pull straight downward forcefully in both ages", False),
            ("Pull UP and BACK in newborns and DOWN in adults", False),
            ("Push the glass dropper deep inside the eardrum", False),
        ],
    ),
    (
        "During ophthalmic eye-drop instillation, where should the medication drop fall to prevent corneal injury and systemic side effects?",
        "Retract the lower eyelid gently downward to form a conjunctival pocket, drop WITHOUT touching lashes or eyeball with the tip, then press the inner corner (nasolacrimal punctum) lightly for 30–60 seconds to curb systemic absorption.",
        [
            ("Directly onto the sensitive central cornea", False),
            ("Into the lower conjunctival sac without touching the eye, followed by gentle inner-canthus pressure", True),
            ("Poured across closed eyelashes", False),
            ("Rubbed directly onto the upper eyebrow", False),
        ],
    ),
    (
        "A mechanic splashes battery acid into his right eye at the workshop. What is the immediate FIRST-AID action?",
        "Immediate copious irrigation with clean running water or saline for 15 to 20 minutes from INNER to OUTER canthus (keeping the uninjured left eye higher/protected so acid does NOT run into it!) saves sight before urgent hospital review.",
        [
            ("Cover firmly with dry cotton and travel 2 hours without rinsing", False),
            ("Pour baking soda powder straight onto the eyeball", False),
            ("Irrigate continuously with clean running water (inner to outer canthus) for 15–20 minutes, protecting the good eye", True),
            ("Apply antibiotic ointment first and skip washing", False),
        ],
    ),
    (
        "An unconscious motorcyclist thrown off his bike has a suspected cervical spine injury and needs his airway opened immediately. Which airway maneuver is safest?",
        "A jaw-thrust maneuver lifts the mandible forward to clear the tongue while keeping the head and cervical spine in neutral in-line alignment—avoiding hyperextension caused by the head-tilt chin-lift maneuver.",
        [
            ("Forceful head-tilt chin-lift pulling neck far back", False),
            ("Rolling solo roughly onto his stomach", False),
            ("Sitting him straight upright immediately without neck support", False),
            ("Jaw-thrust maneuver maintaining manual in-line cervical spine stabilization", True),
        ],
    ),
    (
        "A young boy falls on the school pitch and knocks out an entire intact permanent upper front tooth (avulsion). How should it be handled before urgent dental re-implantation?",
        "Hold ONLY by the white crown (never touch/scrub the fragile periodontal ligament cells on the root!), rinse briefly if visibly dirty, gently place back into socket if cooperative OR store inside cold milk (or saliva/saline)—NOT dry tissue or prolonged plain tap water.",
        [
            ("Hold by the crown only, avoid scrubbing the root, store in cold milk (or gentle socket), and rush to dentist", True),
            ("Scrub the root thoroughly with soap and bleach", False),
            ("Wrap dry inside dusty toilet tissue overnight", False),
            ("Leave soaking in boiling hot water", False),
        ],
    ),
    (
        "A victim pulled from a cold night-time river is shivering intensely, pale, slurring slightly, yet awake (mild hypothermia). What is the safest field first-aid measure?",
        "Remove wet clothes gently, insulate from cold ground, rewarm gradually around the trunk using dry blankets/body warmth, handle carefully (avoid harsh jolting that triggers arrhythmias in severe cases), and offer warm sweet drinks ONLY if fully alert and swallowing safely.",
        [
            ("Rub frozen limbs vigorously with icy water", False),
            ("Remove wet clothing, insulate, rewarm core gradually with dry blankets, and offer warm sweet drinks if alert", True),
            ("Place directly beside open flames burning the skin", False),
            ("Give alcoholic spirits to warm the blood", False),
        ],
    ),
    (
        "In the five-step Nursing Process (ADPIE), a nurse checks whether a febrile child's temperature actually dropped from 39.2 C to 37.3 C one hour after sponging and paracetamol. Which step is this?",
        "Assessment gathers data; Diagnosis identifies nursing responses; Planning sets measurable goals; Implementation performs interventions; Evaluation compares actual patient response against expected outcome goals.",
        [
            ("Diagnosis", False),
            ("Planning", False),
            ("Evaluation", True),
            ("Implementation", False),
        ],
    ),
])

QUESTIONS.extend([
    (
        'Under Ghana IPC healthcare waste-segregation guidelines, which bin color receives blood-soaked gauze and soiled dressings, versus non-infectious paper wrappers?',
        'Infectious clinical waste (bloody swabs, dressings, contaminated gloves) belongs in YELLOW-lined waste bins; general domestic non-infectious waste (clean paper, food wrappers) goes in BLACK bins; sharps always enter puncture-proof yellow safety boxes.',
        [
            ('Infectious waste -> Yellow bin; General non-infectious waste -> Black bin', True),
            ('All hospital rubbish mixed inside one uncovered Black sack', False),
            ('Bloody swabs into Black bins; paper wrappers into Yellow safety boxes', False),
            ('Used needles loose inside thin transparent grocery bags', False),
        ],
    ),
    (
        'At what fill level MUST a puncture-proof yellow sharps safety box be closed, sealed, and replaced?',
        'Close and lock safety boxes once they reach the 3/4 (75%) fill line. Overfilling exposes needles protruding from the slot, driving lethal needle-stick injuries (HIV, Hep B, Hep C); never recap used needles using two hands.',
        [
            ('When overflowing 2 inches out the top opening', False),
            ('When 3/4 (75%) full — seal securely without forcing extra sharps inside', True),
            ('Only after 5 needles sit inside', False),
            ('Empty it out into a larger bucket and reuse weekly', False),
        ],
    ),
    (
        'A patient admitted with seasonal influenza or mumps requires DROPLET precautions. Which PPE protects the nurse working within 1 to 2 metres of the patient?',
        'Large respiratory droplets travel roughly 1–2 metres before falling rapidly onto surfaces (unlike airborne nuclei suspended long-term). Wear a standard surgical mask (plus eye protection during close coughing/care) within 1–2 m and perform diligent hand hygiene.',
        [
            ('Zero facial protection needed since only touch spreads droplets', False),
            ('Full waterproof scuba respirator outside the building', False),
            ('A surgical mask (plus eye protection if splashing/close care) within 1–2 metres of the patient', True),
            ('Double shoe covers alone without any mask', False),
        ],
    ),
    (
        'While setting up a sterile dressing tray on the surgical ward, which event instantly contaminates the entire sterile field?',
        'Standard sterile-field principles hold that the outer 2.5 cm (1 inch) border is non-sterile, hands stay above waist level, sterile surfaces stay dry (wet strike-through pulls bacteria upward!), and turning your back leaves contamination unmonitored.',
        [
            ('Holding sterile forceps comfortably above waist level', False),
            ('Keeping unused sterile drapes strictly inside dry packaging', False),
            ('Keeping the sterile trolley clearly in direct sight', False),
            ('Sterile saline soaking straight through the cloth drape onto the unsterile metal tabletop below (strike-through)', True),
        ],
    ),
    (
        'Which autoclave monitoring indicator actually PROVES that steam sterilization killed resilient bacterial endospores inside wrapped surgical packs?',
        'Autoclave indicator tape (chemical indicator) only shows that heat/steam hit the outside wrapper—it cannot confirm internal spore destruction. A biological indicator containing live Geobacillus stearothermophilus spores verifies true sterilization.',
        [
            ('Biological spore indicator (testing destruction of hardy bacterial spores)', True),
            ('Black stripes appearing alone on sticky indicator tape', False),
            ('The metal tray feeling warm to a bare palm', False),
            ('Counting 10 minutes on a wall clock only', False),
        ],
    ),
    (
        'During morning bath care of a bedridden stroke patient, the nurse notices an intact pinkish-red patch over the sacrum that does NOT turn pale white when pressed gently with a fingertip. Which pressure injury stage is this?',
        'Non-blanchable erythema of intact skin defines a Stage 1 pressure injury—an urgent warning before open ulceration occurs! Offload pressure immediately, reposition q2h, keep dry/nourished, and NEVER massage reddened skin (shears fragile capillaries).',
        [
            ('Stage 4 exposed bone ulcer', False),
            ('Stage 1 pressure injury (non-blanchable erythema) — offload immediately and do NOT massage', True),
            ('Harmless transient sheet crease needing rough rubbing', False),
            ('Acute fungal ringworm', False),
        ],
    ),
    (
        'To prevent pressure ulcers on the sacrum, trochanters, and heels of an immobile adult inpatient, what minimum turning interval and heel-care practice apply?',
        "Reposition immobile bedbound patients at least every 2 hours (using a 30-degree lateral tilt rather than 90 degrees straight onto the hip bone!) and 'float' heels cleanly off the mattress using pillows beneath the calves.",
        [
            ('Turn once every 12 hours onto a firm plastic sheet', False),
            ('Sit flat upright resting heels heavily onto the wooden frame', False),
            ('Reposition at least every 2 hours using 30-degree tilts and float heels off the mattress with pillows', True),
            ('Rub red bony spots briskly with dry towel twice daily', False),
        ],
    ),
    (
        'A patient with acute left-sided heart failure and pulmonary oedema arrives severely breathless, unable to lie flat without gasping. Which bed position maximizes lung expansion?',
        "High-Fowler's position (60–90 degrees upright, often leaning forward over a pillow on a cardiac table) lets gravity pull abdominal organs downward so the diaphragm descends smoothly while pooling excess blood transiently in legs away from congested lungs.",
        [
            ('Flat supine with zero pillows', False),
            ('Head-down Trendelenburg position', False),
            ('Prone face-down', False),
            ("High-Fowler's (or orthopneic leaning forward) position", True),
        ],
    ),
    (
        'Before pouring liquid feed down a newly checked adult Nasogastric (NG) tube, which bedside test reliably confirms gastric tip placement (after initial X-ray verification)?',
        "Testing aspirated fluid with pH indicator paper showing acidic pH <=5.5 supports gastric placement (X-ray remains the gold standard for initial placement check). The old 'whoosh' air-injection listening test is dangerously unreliable because air blown into a lung sounds similar.",
        [
            ("Testing aspirated fluid pH (<=5.5 confirms acidic gastric contents); never rely on air 'whoosh' alone", True),
            ('Blowing air briskly and listening only with a stethoscope', False),
            ('Dipping the outer tube end into a glass of tap water looking for bubbles', False),
            ('Asking the unconscious patient to swallow hard', False),
        ],
    ),
    (
        'Which feeding routine helps prevent aspiration pneumonia AND tube blockage in a patient receiving intermittent bolus NG feeds?',
        'Elevate head of bed 30–45 degrees during feeding AND for 30–60 minutes afterward (gravity stops reflux!), confirm gastric placement before each feed, and flush cleanly with ~30 mL safe water before and after feeds and medications.',
        [
            ('Lay completely flat during feeding and skip flushing', False),
            ('Keep head elevated 30–45 deg during/after feeding and flush with clean water before and after feeds', True),
            ('Pour thick lumpy food quickly in 10 seconds', False),
            ('Mix whole uncrushed tablets straight down narrow tubes', False),
        ],
    ),
    (
        'When performing oral/oropharyngeal suctioning on a weak patient congested with secretions, which rule prevents severe hypoxia and mucosal bleeding?',
        'Apply intermittent suction ONLY while gently WITHDRAWING the catheter (never on insertion!), limit each pass strictly to 10–15 seconds maximum, and let the patient rest/re-oxygenate between passes.',
        [
            ('Suction forcefully continuously for 60 seconds while pushing deep', False),
            ('Turn suction power to maximum permanently on insertion', False),
            ('Apply suction strictly while withdrawing, keeping each pass <=10–15 seconds', True),
            ('Reuse the suction catheter on the next patient after wiping dry', False),
        ],
    ),
    (
        'A patient receiving 3 L/min oxygen via nasal cannula complains of dry cracked nostrils and requests thick Vaseline (petroleum jelly) rubbed inside both nostrils. Why must you offer water-based lubricant instead?',
        'Petroleum jelly and oil-based creams are combustible and pose a severe ignition/fire hazard in oxygen-enriched air (plus risk lipoid aspiration). Always use water-based lubricating jelly and pad cannula loops behind ears to prevent skin breakdown.',
        [
            ('Vaseline freezes solid inside plastic tubing', False),
            ('Petroleum jelly stops nose breathing immediately', False),
            ('Water-based jelly tastes sweeter', False),
            ('Petroleum/oil products create a dangerous fire hazard around oxygen; use water-based lubricant', True),
        ],
    ),
    (
        'Why must portable compressed oxygen cylinders ALWAYS be stored upright, chained or secured inside trolleys, and kept away from oil/open flames?',
        'A falling cylinder whose valve snaps off becomes a lethal pressurized rocket capable of piercing brick walls; oxygen intensely fuels fire and can ignite oil/grease violently inside valves.',
        [
            ('Secured upright to prevent lethal valve-break missile hazards and fire ignition with oil/flames', True),
            ('Lying flat underneath staff chairs saves electricity', False),
            ('Oil lubricates oxygen regulators safely for faster pressure', False),
            ('Oxygen gas puts out smoking fires rapidly', False),
        ],
    ),
    (
        'How should a nurse safely provide routine oral hygiene for an unconscious patient lacking a gag reflex?',
        'Turn the patient onto their side (head facing down slightly with a towel/emesis basin and working suction right beside you!), clean teeth/mucosa gently with damp squeezed foam swabs—NEVER pour loose water into the mouth to prevent fatal aspiration.',
        [
            ('Tilt head straight back flat supine and pour a cup of mouthwash inside', False),
            ('Position side-lying with suction ready and gently wipe using moistened squeezed oral swabs', True),
            ('Skip oral care completely until consciousness returns in weeks', False),
            ('Insert dry metal tongs deeply to scrape the throat', False),
        ],
    ),
    (
        'A postoperative haemorrhoidectomy patient asks how hot and how long a therapeutic warm Sitz bath should last for best soothing relief.',
        'Fill a clean sitz basin with comfortably warm water (~38–40 C, test safely with elbow/wrist to prevent scalding burns!) and soak for 15 to 20 minutes—boosting local circulation, relaxing painful sphincter spasm, and gently cleansing the perineum.',
        [
            ('Boiling 80 C water for 5 seconds', False),
            ('Icy water with cubes for 2 hours', False),
            ('Comfortably warm water (~38–40 C) for 15–20 minutes after testing temperature', True),
            ('Strong undiluted bleach soak for 30 minutes', False),
        ],
    ),
    (
        'Which instruction gives the cleanest, least contaminated midstream urine (MSU) specimen for microscopy, culture, and sensitivity?',
        'Clean around the urethral meatus first, pass the INITIAL short stream straight into the toilet (flushing away external skin/urethral bacteria), then catch the middle stream into the sterile container without touching inside the rim or lid.',
        [
            ('Collect the very first 2 drops directly off unwashed skin', False),
            ('Scoop urine straight out of a shared ward bedpan', False),
            ('Touch inside the sterile cup rim firmly with bare fingers', False),
            ('Clean meatus, discard the initial stream into the toilet, and catch midstream without touching inside the sterile cup', True),
        ],
    ),
    (
        "During ward rounds, a nurse notices a patient's indwelling Foley catheter drainage bag resting directly on the wet floor and hanging with a sagging kinked loop of tubing above the bedrail. What is the correct fix?",
        'Always hang the drainage bag BELOW the level of the bladder (preventing backflow of contaminated urine!) and OFF the floor (preventing external bacterial splash contamination), keeping tubing straight without dependent loops for continuous gravity flow.',
        [
            ('Hang the bag below bladder level off the floor with kink-free straight tubing', True),
            ("Set the bag neatly on top of the patient's chest pillow", False),
            ('Leave resting flat inside a puddle beneath the bed', False),
            ('Disconnect tubing daily for 2 hours to air dry', False),
        ],
    ),
    (
        'A conscious pregnant woman in her third trimester suddenly clutches her throat unable to speak, cough, or breathe after swallowing a piece of meat. Which choking relief maneuver is safe?',
        'Standard abdominal thrusts risk injuring the gravid uterus and fetus. Perform firm chest thrusts (center of the sternum, straight inward) alternated with 5 back blows in late pregnancy (or markedly obese victims) until expelled or unconscious (then start CPR).',
        [
            ('Forceful downward abdominal thrusts directly above her belly button', False),
            ('5 back blows and firm chest thrusts over the sternum (avoid abdominal thrusts in late pregnancy)', True),
            ('Give her a tall cup of cold water to swallow meat down', False),
            ('Shake her upside down by both ankles', False),
        ],
    ),
    (
        'Under current standard adult Basic Life Support (BLS/CPR) guidelines, what compression rate, depth, and compression-to-ventilation ratio apply for a single rescuer?',
        'High-quality CPR pushes hard and fast: 100 to 120 compressions/min, depth 5 to 6 cm (allowing full elastic chest recoil between pushes!), minimal pauses (<10 s), and 30 compressions : 2 rescue breaths.',
        [
            ('60 compressions/min, 2 cm shallow depth, ratio 15:5', False),
            ('160 compressions/min, partial lean on chest, ratio 10:1', False),
            ('100–120 compressions/min, 5–6 cm depth with full recoil, ratio 30:2', True),
            ('80 compressions/min with 30-second pauses after each breath', False),
        ],
    ),
    (
        'A young woman accidentally spills boiling soup across her bare forearm causing painful reddened blistered skin (no electrical/chemical burn). What is the BEST immediate first aid?',
        'Cool the burn immediately under COOL (not icy!) gentle running tap water for 20 full minutes, remove tight rings/watches before swelling traps fingers, cover loosely with clean non-adherent dressing or cling film—NEVER apply toothpaste, raw egg, butter, or pop intact blisters!',
        [
            ('Smear thick toothpaste and butter firmly over the blisters', False),
            ('Pop all blisters sharply with a safety pin', False),
            ('Pack tightly with frozen ice blocks for 1 hour', False),
            ('Cool under gentle cool running water for 20 minutes, remove rings/watches, and cover loosely cleanly', True),
        ],
    ),
    (
        'A doctor orders 0.25 mg of oral digoxin. The ward bottle supplies 125 microgram (mcg) tablets. How many tablets should the nurse administer?',
        'Convert mg to mcg first: 0.25 mg x 1,000 = 250 mcg. Tablets = 250 mcg / 125 mcg = 2 tablets.',
        [
            ('2 tablets', True),
            ('1/2 tablet', False),
            ('1 tablet', False),
            ('4 tablets', False),
        ],
    ),
    (
        'A paediatric ward doctor orders 120 mL of 0.45% Saline + Dextrose over 4 hours using a micro-drip (burette) giving set calibrated at 60 drops/mL. What is the drop rate?',
        'With a 60 drops/mL micro-drip set, drops/min equals mL/hr directly! (120 x 60) / (4 x 60) = 120 / 4 = 30 drops/min.',
        [
            ('10 drops/min', False),
            ('30 drops/min', True),
            ('60 drops/min', False),
            ('15 drops/min', False),
        ],
    ),
    (
        "While documenting morning vital signs inside a paper inpatient chart, the nurse accidentally writes a temperature in the wrong patient's row. What is the legally acceptable correction method?",
        "Medical records are legal documents. NEVER erase, scribble out black blocks, tear out pages, or apply correction fluid (Tipp-Ex). Draw ONE clean straight line through the mistake so it stays readable, label 'error', initial, date/time, and enter the correct note.",
        [
            ('Paint over thickly with white correction fluid (Tipp-Ex)', False),
            ('Rip the entire page out neatly and rewrite from memory', False),
            ("Draw a single line through the error (keeping it legible), write 'error', initial, date/time, and record the true entry", True),
            ('Scribble darkly over it until unreadable', False),
        ],
    ),
    (
        "A frightened patient awaiting major breast biopsy says, 'I am terrified it might be cancer!' Which response blocks therapeutic communication through FALSE reassurance?",
        "Brushing aside genuine fear with clichés ('Don't worry, everything will definitely be fine!') dismisses feelings and shuts down honest dialogue. Validate emotions warmly and invite open sharing instead.",
        [
            ("'It sounds really scary waiting for these results—tell me what worries you most right now.'", False),
            ("'Would you like me to sit with you for a few minutes while you share your concerns?'", False),
            ("'Biopsy waiting feels overwhelming; let us walk through what to expect step by step.'", False),
            ("'Oh, stop worrying! You are young so everything will definitely be completely fine.'", True),
        ],
    ),
    (
        'An accident victim bleeding heavily from a thigh laceration is pale, cold, clammy, and anxious (early hypovolaemic shock) with NO head, spine, chest, or pelvic trauma. After applying firm pressure to stop bleeding, how should the bystander position him awaiting ambulance?',
        'Lay flat comfortably on his back, elevate legs slightly (~20–30 cm if uninjured) to boost venous return to vital organs, insulate cleanly against heat loss with a light blanket, give NOTHING by mouth (risk of vomiting/anaesthesia), and reassure calmly.',
        [
            ('Lay flat with legs gently elevated (no spine/head injury), keep warm, keep NPO, and monitor breathing', True),
            ('Stand him upright pacing briskly to wake up circulation', False),
            ('Give two full bowls of hot soup immediately', False),
            ('Strip all clothes naked onto wet cold concrete', False),
        ],
    ),
])
