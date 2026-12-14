QUESTIONS = [
    (
        "A 32-week primigravida arrives seizing with BP 174/114 mmHg and 3+ proteinuria (eclampsia). Under the Pritchard regimen in Ghana STG, what is the standard loading dose of magnesium sulphate (MgSO4)?",
        "The Pritchard loading dose totals 14 g: 4 g of 20% MgSO4 given slowly IV over 5 to 10 minutes, immediately followed by 10 g of 50% MgSO4 IM (5 g deeply in each buttock with lignocaine if available). Maintenance is 5 g IM every 4 hours alternating buttocks.",
        [
            ("2 g IV push over 10 s followed by 4 g IM split between buttocks", False),
            ("4 g IV slowly (20 %) plus 10 g IM (5 g each buttock, 50 %)", True),
            ("10 g IV bolus given rapidly via peripheral line, then observe for toxicity", False),
            ("5 g administered orally mixed with ORS solution, then monitor vitals", False),
        ],
    ),
    (
        "Two hours after receiving a maintenance dose of MgSO4 for severe pre-eclampsia, a patient has absent patellar reflexes, respiratory rate 10 breaths/min, and urine output 15 mL/hr. What is the midwife's IMMEDIATE action?",
        "Loss of deep tendon reflexes is the earliest warning sign of MgSO4 toxicity, followed by respiratory depression (<16/min). Stop MgSO4 immediately, support airway/oxygen, and administer the specific antidote: calcium gluconate 1 g (10 mL of 10%) IV slowly over 3 to 10 minutes.",
        [
            ("Administer an additional 5 g IM MgSO4 to prevent further seizures despite signs of toxicity", False),
            ("Stop MgSO4, give O₂, and IV 10% calcium gluconate 1 g slowly", True),
            ("Begin an IV oxytocin infusion immediately to stimulate uterine contraction", False),
            ("Encourage deep breathing, reassess reflexes and urine output after four hours", False),
        ],
    ),
    (
        "Ten minutes after vaginal delivery, a mother has brisk bright-red gushing blood loss greater than 500 mL and a soft, boggy uterus above the umbilicus (uterine atony). What is the FIRST bedside action?",
        "Uterine atony causes the majority of primary PPH. Immediately massage the fundus firmly to stimulate contraction while shouting for help, securing two large-bore IV lines, emptying the bladder, and administering uterotonics (oxytocin/misoprostol).",
        [
            ("Apply an ice pack only to the mother’s forehead while monitoring vitals", False),
            ("Leave the mother unattended while completing discharge paperwork", False),
            ("Perform firm fundal massage and summon emergency assistance", True),
            ("Pack the vagina loosely with dry cotton, unsterile, and await senior staff", False),
        ],
    ),
    (
        "A 34-week pregnant woman arrives with sudden, PAINLESS bright-red vaginal bleeding; her abdomen is soft and non-tender, and fetal heart rate is 144 bpm. Which action is strictly CONTRAINDICATED?",
        "Painless bright-red third-trimester bleeding with a soft uterus strongly indicates placenta praevia. Digital vaginal examination can tear placental sinuses and trigger catastrophic fatal maternal-fetal haemorrhage; confirm location by ultrasound instead.",
        [
            ("Performing a digital vaginal examination", True),
            ("Monitoring maternal BP, pulse, and pad blood loss", False),
            ("Checking fetal heart rate with a Pinard/Doppler", False),
            ("Inserting two large-bore IV lines", False),
        ],
    ),
    (
        "A multigravida at 36 weeks presents with intense constant abdominal pain, dark vaginal bleeding, a rigid board-like tender uterus, BP 88/54 mmHg, and fetal heart rate 96 bpm. Which diagnosis fits best?",
        "Painful dark bleeding (sometimes concealed) with a wooden/board-like tender uterus, shock out of proportion to visible blood, and fetal distress defines abruptio placentae—requiring urgent IV resuscitation, crossmatch, and expedited delivery.",
        [
            ("Abruptio placentae (placental abruption)", True),
            ("Normal Braxton-Hicks contractions that are non-painful and intermittent", False),
            ("Placenta praevia, where the placenta overlies the cervical os", False),
            ("Mild round-ligament pain, a common benign discomfort in late pregnancy", False),
        ],
    ),
    (
        "Immediately after spontaneous rupture of membranes at 6 cm dilatation, the midwife sees and feels a pulsating umbilical cord protruding into the vagina. What is the PRIORITY intervention?",
        "Compression of a prolapsed cord cuts off fetal oxygenation within minutes. Keep sterile gloved fingers inside the vagina pushing the presenting part UP off the cord, position the mother in knee-chest or exaggerated Sims position, give oxygen, and summon emergency CS—never push the cord back into the uterus.",
        [
            ("Forcefully push the cord back up past the fetal head with both hands", False),
            ("Keep sterile gloved hand on presenting part, push it off cord, and place mother knee-chest", True),
            ("Clamp and cut the cord immediately within the vagina using sterile scissors", False),
            ("Instruct mother to bear down hard with the next contraction to push cord out", False),
        ],
    ),
    (
        "After delivery of the fetal head, the chin retracts tightly against the perineum ('turtle sign') and the anterior shoulder fails to deliver with gentle traction. What is the FIRST maneuver?",
        "The 'turtle sign' indicates shoulder dystocia—an obstetric emergency. Summon help immediately, flex the mother's thighs sharply against her abdomen (McRoberts maneuver), and apply firm suprapubic pressure (NEVER fundal pressure, which worsens impaction and risks uterine rupture).",
        [
            ("Use heavy fundal pressure by two assistants to deliver the shoulder", False),
            ("McRoberts maneuver with suprapubic pressure as the first step", True),
            ("Apply forceful downward traction on the fetal neck despite the turtle sign", False),
            ("Wait quietly for 30 minutes before attempting any intervention", False),
        ],
    ),
    (
        "A term newborn delivered through clear amniotic fluid is limp and not breathing despite drying, wrapping warmly, and gentle back stimulation at 45 seconds of life. Under Helping Babies Breathe (Golden Minute), what MUST happen NEXT?",
        "Within the first 60 seconds (Golden Minute), an apnoeic or gasping newborn who fails to respond to drying and stimulation requires immediate positive-pressure ventilation (PPV) using a bag-and-mask with room air (21% O2) at 40 breaths/min.",
        [
            ("Start bag-mask ventilation with room air before 60 s", True),
            ("Transfer the infant directly to the postnatal ward for observation without further resuscitation", False),
            ("Administer oral glucose solution promptly as the sole intervention for the newborn", False),
            ("Repeatedly slap the newborn’s feet for several minutes despite lack of effect", False),
        ],
    ),
    (
        "On the WHO/GHS partograph of a primigravida in active labour, the cervical dilatation plot crosses to the RIGHT of the Action Line (4 hours right of Alert Line). What is the midwife's mandatory response?",
        "Crossing the Action Line signifies prolonged or obstructed labour with heightened risk of ruptured uterus, PPH, fistula, and fetal death. Immediate obstetrician/doctor review is required for definitive intervention (augmentation vs emergency CS)—never continue passive observation.",
        [
            ("Reassure the mother and schedule a repeat assessment only after six hours", False),
            ("Escalate immediately for medical review of possible obstructed labour", True),
            ("Discharge the woman home for overnight rest despite ongoing labour progress", False),
            ("Begin a new blank partograph to replace the current one, effectively concealing the delay", False),
        ],
    ),
    (
        "A newborn on the postnatal ward develops visible yellow discoloration of the sclera and chest at 10 hours after birth. How should the midwife classify and manage this jaundice?",
        "Physiological jaundice typically appears after 24–48 hours of life. Jaundice within the FIRST 24 hours is ALWAYS pathological (ABO/Rh haemolysis, G6PD deficiency, congenital infection/sepsis) and requires urgent bilirubin testing, blood typing, sepsis screen, and phototherapy.",
        [
            ("Pathological jaundice: escalate urgently for bilirubin, haemolysis/G6PD/sepsis workup and phototherapy", True),
            ("Breastmilk jaundice: stop breastfeeding immediately for 1 month", False),
            ("Normal physiological jaundice: advise direct sunlight and routine discharge", False),
            ("Benign erythema toxicum: apply shea butter", False),
        ],
    ),
    (
        "During Active Management of the Third Stage of Labour (AMTSL), which uterotonic drug, dose, and timing represent the gold standard after ruling out a second twin?",
        "Oxytocin 10 IU IM given within 1 minute of birth (after confirming no undiagnosed second twin) is the preferred first-line AMTSL uterotonic in Ghana STG/WHO guidelines, followed by controlled cord traction and uterine tone checks.",
        [
            ("Ergometrine 5 mg IV bolus in hypertensive mothers", False),
            ("Oxytocin 10 IU IM within 1 minute of delivery", True),
            ("Misoprostol 25 mcg vaginally after 6 hours", False),
            ("Oxytocin 50 IU orally after placenta delivery", False),
        ],
    ),
    (
        "A grand multipara in prolonged obstructed labour develops a sharp visible transverse groove across the lower abdomen (Bandl's ring), then suddenly cries out in agonizing pain, contractions cease, and fetal parts become easily palpable under the skin with maternal BP 70/40 mmHg. What happened?",
        "Sudden cessation of contractions, acute abdominal pain, shock, and easily felt fetal parts after a pathological retraction ring (Bandl's ring) are hallmark signs of uterine rupture—an immediate life-threatening emergency needing aggressive resuscitation and laparotomy.",
        [
            ("Normal transition into pushing stage with increased effort and descent of the fetal head", False),
            ("Spontaneous full delivery of twins occurring without any maternal instability", False),
            ("Uterine rupture needing immediate resuscitation and emergency laparotomy", True),
            ("False labour prodrome presenting with transient pain but no maternal or fetal compromise", False),
        ],
    ),
    (
        "Forty minutes after vaginal birth, despite oxytocin and gentle controlled cord traction, the placenta remains undelivered and moderate vaginal bleeding continues (retained placenta). What is the priority nursing/midwifery action?",
        "A placenta undelivered beyond 30 minutes (or earlier with active bleeding) defines retained placenta. Secure IV access, send blood for crossmatch, empty the bladder, avoid forceful cord traction (causes uterine inversion!), and summon the doctor for manual removal under analgesia/anaesthesia.",
        [
            ("Pull sharply on the umbilical cord until it breaks", False),
            ("Send the mother home to return in 3 days", False),
            ("Instruct the mother to walk up stairs to shake it loose", False),
            ("Avoid forceful traction, maintain IV access/empty bladder, and escalate for manual removal of placenta", True),
        ],
    ),
    (
        "An unsensitized Rhesus (Rh)-negative mother delivers a healthy Rh-positive baby. Within what timeframe MUST she receive Anti-D immunoglobulin (RhoGAM) to prevent isoimmunization in future pregnancies?",
        "Prophylactic Anti-D immunoglobulin clears fetal Rh-positive red cells from maternal circulation before antibody sensitization occurs; it must be given within 72 hours of delivery (and after sensitizing events such as miscarriage or trauma).",
        [
            ("Within 6 weeks postpartum", False),
            ("Only during the next pregnancy at delivery", False),
            ("Only if the baby develops jaundice at age 2 weeks", False),
            ("Within 72 hours of delivery", True),
        ],
    ),
    (
        "A woman at 30 weeks gestation presents in confirmed preterm labour with intact membranes and no infection signs. Which medication is given to accelerate fetal lung maturity?",
        "Antenatal corticosteroids (dexamethasone or betamethasone) given between 24 and 34 weeks stimulate fetal surfactant production, drastically reducing Neonatal Respiratory Distress Syndrome (RDS) and intraventricular haemorrhage.",
        [
            ("Give antenatal corticosteroid, e.g., IM dexamethasone, to mature fetal lungs", True),
            ("Start an IV oxytocin infusion, a uterotonic agent, not a lung-maturing drug", False),
            ("Provide oral misoprostol 600 µg, a prostaglandin for labour induction, not lung maturity", False),
            ("Administer IM ergometrine 0.5 mg, which is used for uterine contraction, not lung maturity", False),
        ],
    ),
    (
        "On postpartum day 4 following prolonged rupture of membranes and emergency CS, a mother develops fever 38.9 C, foul-smelling lochia, chills, and a tender subinvoluted uterus. What is the priority management?",
        "Fever >=38 C after day 1, foul lochia, and uterine tenderness confirm puerperal sepsis / endometritis—a leading cause of maternal death. Obtain swabs/blood cultures if available, start prompt broad-spectrum IV antibiotics (e.g., ampicillin + gentamicin + metronidazole), IV fluids, and close sepsis monitoring.",
        [
            ("Recommend warm sitz baths only and observe", False),
            ("Advise permanent cessation of breastfeeding and fluid restriction", False),
            ("Discharge with oral multivitamins and routine follow-up", False),
            ("Escalate urgently for broad-spectrum IV antibiotics, IV fluids and obtain cultures", True),
        ],
    ),
    (
        "A woman with 7 weeks amenorrhoea presents with acute unilateral lower abdominal pain, scanty dark vaginal spotting, shoulder-tip pain, BP 78/46 mmHg, and cervical motion tenderness. What condition is MOST likely?",
        "Amenorrhoea, unilateral pain, referred shoulder-tip pain (diaphragmatic irritation from haemoperitoneum), cervical motion tenderness, and shock define ruptured ectopic pregnancy—requiring urgent IV resuscitation, blood crossmatch, and emergency surgery.",
        [
            ("Ruptured ectopic pregnancy with hemoperitoneum", True),
            ("Viable early intrauterine pregnancy with normal implantation and mild spotting", False),
            ("Hyperemesis gravidarum causing dehydration and mild nausea without abdominal tenderness", False),
            ("Uncomplicated urinary tract infection presenting with dysuria but no hemodynamic instability", False),
        ],
    ),
    (
        "Under Ghana's PMTCT guidelines, what is the recommended feeding counseling for an HIV-positive mother who is consistently taking lifelong antiretroviral therapy (ART) with viral suppression and lacks safe, affordable replacement feeding?",
        "Exclusive breastfeeding for the first 6 months (combined with maternal ART and infant antiretroviral prophylaxis) gives the highest HIV-free survival in low-resource settings, avoiding deadly diarrhoeal illness from mixed feeding or unsafe formula.",
        [
            ("Exclusive breastfeeding for 6 months alongside maternal ART and infant prophylaxis", True),
            ("Giving plain cow's milk immediately from day 1", False),
            ("Mixed feeding with porridge and breastmilk from week 2", False),
            ("Withholding all fluids until baby turns 3 months", False),
        ],
    ),
    (
        "After a difficult forceps delivery, inspection reveals a perineal laceration extending completely through the external and internal anal sphincter muscles, leaving rectal mucosa intact (third-degree tear). Where should this tear be repaired?",
        "Third- and fourth-degree perineal tears involve the anal sphincter complex/rectal mucosa and require proper lighting, regional/general anaesthesia, aseptic technique, specialist surgical repair, broad-spectrum antibiotics, and stool softeners to prevent faecal incontinence.",
        [
            ("Suture superficially on the ward floor using non-absorbable twine without anaesthesia", False),
            ("Leave the tear unsutured to heal naturally while the mother sits in warm water baths", False),
            ("Repair in theatre by senior clinician under anaesthesia", True),
            ("Discharge the mother immediately without any repair and give no further instructions", False),
        ],
    ),
    (
        "Two hours after birth, a macrosomic 4.6 kg newborn of a gestational diabetic mother is jittery, lethargic, and has a heel-stick blood glucose of 1.8 mmol/L. What is the immediate priority?",
        "Infants of diabetic mothers have persistent fetal hyperinsulinaemia causing dangerous neonatal hypoglycaemia after cord clamping. Immediate skin-to-skin warmth and urgent feeding or IV 10% dextrose bolus (if symptomatic/unable to feed) prevent hypoxic brain injury and seizures.",
        [
            ("Leave the baby uncovered in a cold cot and re-check glucose after six hours", False),
            ("Start urgent feeding or IV 10 % dextrose per protocol and keep the infant warm", True),
            ("Provide only plain boiled tap water without glucose supplementation", False),
            ("Give subcutaneous insulin to the newborn despite normal glucose levels", False),
        ],
    ),
    (
        "Three weeks postpartum, a mother cries daily, feels worthless, sleeps poorly even when her baby sleeps, and tells the midwife 'My baby would be better off without me.' How does this differ from 'baby blues'?",
        "Postpartum 'baby blues' peak days 3 to 5 and resolve spontaneously within 2 weeks. Persistent low mood, guilt, hopelessness, or suicidal ideation beyond 2 weeks indicates postpartum depression—requiring urgent mental health evaluation, safety assessment, and family support.",
        [
            ("Depression lasting >2 weeks with hopelessness → urgent referral", True),
            ("Transient baby blues that resolve within a few days and need no further follow-up", False),
            ("Mild iron-deficiency fatigue that improves with tea and dietary iron supplements", False),
            ("Maternal guilt that should be ignored and the mother scolded for lack of gratitude", False),
        ],
    ),
    (
        "While lying flat on her back during a 35-week antenatal ultrasound, a pregnant woman becomes pale, dizzy, and her BP drops to 82/50 mmHg. What is the FIRST bedside maneuver?",
        "Supine hypotensive syndrome occurs when the heavy gravid uterus compresses the inferior vena cava (IVC), slashing venous return and cardiac output. Simply tilting the mother to her LEFT lateral side immediately restores venous return and BP.",
        [
            ("Administer IV epinephrine 1 mg bolus without delay", False),
            ("Raise both legs straight up while keeping her supine", False),
            ("Arrange immediate preparation for general anaesthesia", False),
            ("Turn her onto her left lateral side", True),
        ],
    ),
    (
        "On day 10 postpartum, a breastfeeding mother presents with a tender, hot, wedge-shaped reddened area on her left breast, fever 38.6 C, and flu-like body aches (acute lactational mastitis). What key breastfeeding advice should accompany antibiotics and analgesics?",
        "Emptying the affected breast frequently through continued breastfeeding or gentle expression clears milk stasis, relieves pressure, and helps prevent progression to a breast abscess. Stopping breastfeeding abruptly worsens engorgement and abscess risk.",
        [
            ("Keep breastfeeding the affected breast frequently while on antibiotics", True),
            ("Stop breastfeeding from both breasts permanently and advise formula feeding today", False),
            ("Bind both breasts tightly with dry bandages for a full week to prevent further infection", False),
            ("Incise the non-fluctuant red area immediately at bedside before starting antibiotics", False),
        ],
    ),
    (
        "Six hours after normal delivery, a mother has heavier-than-expected lochia and her uterine fundus feels firm but is displaced upward above the umbilicus and shifted to the RIGHT. What is the FIRST nursing action?",
        "A firm uterus displaced upward and to the right signals a distended bladder preventing full lower-segment contraction and increasing PPH risk. Assisting her to void (or straight catheterizing if unable) immediately allows the uterus to settle centrally and lowers bleeding.",
        [
            ("Give a high-dose morphine bolus stat and monitor respiration closely", False),
            ("Assist the mother to empty her bladder or catheterise and then reassess fundal height", True),
            ("Call the surgical team for emergency hysterectomy without delay", False),
            ("Perform repeat vaginal packing and reassess bleeding promptly", False),
        ],
    ),
    (
        "A woman at 37 weeks with prolonged pre-labour rupture of membranes (24 hours) develops fever 38.5 C, maternal pulse 116 bpm, fetal tachycardia 172 bpm, and foul-smelling amniotic fluid. What condition requires urgent antibiotics and expedited delivery?",
        "Maternal fever, fetal/maternal tachycardia, uterine tenderness, and foul amniotic fluid define chorioamnionitis (intra-amniotic infection)—a serious maternal-neonatal sepsis risk demanding prompt IV broad-spectrum antibiotics and expedited delivery.",
        [
            ("Schedule elective Caesarean section at 39 weeks gestation without urgency", False),
            ("Administer a single dose of oral paracetamol and advise rest at home", False),
            ("Give IV antibiotics for chorioamnionitis and deliver promptly", True),
            ("Observe the patient and repeat vitals in one hour as a precautionary measure", False),
        ],
    ),
]

QUESTIONS.extend([
    (
        "A woman with regular 28-day menstrual cycles reports her Last Menstrual Period (LMP) started on March 15, 2026. Using Naegele's Rule, what is her Estimated Date of Delivery (EDD)?",
        "Naegele's Rule adds 7 days to the first day of the LMP and subtracts 3 months (or adds 9 months): March 15 + 7 days = March 22; minus 3 months = December 22, 2026.",
        [
            ("December 8, 2026", False),
            ("December 22, 2026", True),
            ("November 22, 2026", False),
            ("January 15, 2027", False),
        ],
    ),
    (
        "During routine antenatal palpation of a healthy singleton pregnancy, the uterine fundus sits cleanly at the level of the mother's UMBILICUS. Approximately what gestational age does this landmark indicate?",
        "Standard abdominal landmarks: ~12 weeks just palpable above symphysis pubis, ~16 weeks midway between symphysis and umbilicus, ~20 weeks at the umbilicus, and ~36 weeks near the xiphisternum.",
        [
            ("12 weeks gestation", False),
            ("20 weeks gestation", True),
            ("30 weeks gestation", False),
            ("36 weeks gestation", False),
        ],
    ),
    (
        "Which Leopold's maneuver specifically locates the smooth, firm curve of the fetal BACK so the midwife knows the exact spot to place a Pinard fetoscope?",
        "The second Leopold's maneuver palpates along both lateral sides of the uterus—one hand stabilizes while the other identifies the smooth convex fetal back versus irregular knobs of small parts (limbs).",
        [
            ("First maneuver (fundal grip) used to locate fetal head", False),
            ("Third maneuver (Pawlik’s grip) finds fetal shoulders", False),
            ("Second maneuver (umbilical/lateral grip)", True),
            ("Fourth maneuver (pelvic grip) assesses fetal breech position", False),
        ],
    ),
    (
        "During active labour monitoring, the midwife detects repeated LATE decelerations on the fetal heart trace (starting after contraction onset and returning to baseline after the contraction ends). What is the FIRST response?",
        "Late decelerations signify uteroplacental insufficiency and fetal hypoxia. Immediately turn the mother to her left lateral side, discontinue any oxytocin infusion, give IV fluid bolus and supplemental oxygen, and summon the obstetrician urgently.",
        [
            ("Increase oxytocin infusion rate to shorten labour duration", False),
            ("Stop oxytocin, position left lateral, give oxygen and IV fluids", True),
            ("Encourage forceful pushing at 5 cm dilation despite decelerations", False),
            ("Leave the mother supine and re-check the trace in one hour", False),
        ],
    ),
    (
        "Sudden abrupt V-shaped drops in fetal heart rate occurring unpredictably during contractions (variable decelerations) typically indicate:",
        "Variable decelerations reflect transient umbilical cord compression. Change maternal position (side-to-side or knee-chest), stop oxytocin, inspect for overt cord prolapse, and notify the medical team if persistent.",
        [
            ("Umbilical cord compression", True),
            ("Normal benign fetal sleep cycle", False),
            ("Maternal iron deficiency anaemia", False),
            ("Healthy fetal breathing movements", False),
        ],
    ),
    (
        "A 33-week pre-eclamptic woman has sustained severe hypertension of 178/118 mmHg on two checks 15 minutes apart. Which antihypertensive class is standard FIRST-line in Ghana STG to prevent maternal stroke?",
        "Urgent BP reduction (target ~140–150/90–100 mmHg, never plummeting precipitously) uses IV hydralazine, IV labetalol, or immediate-release oral nifedipine while monitoring fetal heart rate closely.",
        [
            ("Oral nifedipine capsule", False),
            ("IV hydralazine (first-line)", True),
            ("IV labetalol infusion", False),
            ("IV magnesium sulfate", False),
        ],
    ),
    (
        "A severe pre-eclamptic patient develops persistent right upper quadrant/epigastric pain, dark tea-coloured urine, LDH spike, AST 240 U/L, and platelets 48 x 10^9/L. What syndrome is diagnosed?",
        "HELLP syndrome stands for Haemolysis, Elevated Liver enzymes, and Low Platelets—a life-threatening variant of severe pre-eclampsia carrying high risks of hepatic rupture, DIC, and eclampsia requiring urgent stabilization and expedited delivery.",
        [
            ("Gestational cholestasis only", False),
            ("Normal heartburn of pregnancy", False),
            ("Benign physiologic anaemia", False),
            ("HELLP syndrome", True),
        ],
    ),
    (
        "A 10-week pregnant woman admitted with hyperemesis gravidarum has lost 8% body weight, dry mucous membranes, and 4+ ketonuria. Before starting IV dextrose infusion, which vitamin MUST be given?",
        "Prolonged vomiting depletes thiamine (Vitamin B1) stores rapidly. Giving IV dextrose before thiamine risks precipitating irreversible Wernicke's encephalopathy.",
        [
            ("Administer vitamin K before dextrose to ensure proper clotting function", False),
            ("Administer thiamine (Vitamin B1) before starting dextrose infusion", True),
            ("Provide vitamin E supplementation before the IV dextrose to protect membranes", False),
            ("Give a high dose of vitamin D prior to the glucose solution to prevent deficiency", False),
        ],
    ),
    (
        "A woman at 11 weeks amenorrhoea presents with dark vaginal bleeding passing clear grape-like vesicles, uterus palpated at 18 weeks size, absent FHR, and markedly elevated beta-hCG. What condition is MOST likely?",
        "Hydatidiform mole (molar pregnancy) shows uterus larger than dates, grape-like vesicles, 'snowstorm' ultrasound, and high beta-hCG. Requires uterine suction evacuation and serial beta-hCG surveillance (avoiding pregnancy 6–12 months) to exclude choriocarcinoma.",
        [
            ("Viable twin gestation with normal hCG", False),
            ("Hydatidiform mole (molar pregnancy)", True),
            ("Cervical ectropion with minor bleeding", False),
            ("Late-onset placenta praevia at 30 weeks", False),
        ],
    ),
    (
        "What is the clinical purpose of calculating a Bishop Score before scheduling induction of labour?",
        "The Bishop score evaluates 5 cervical factors (dilatation, effacement, station, consistency, position) to predict whether the cervix is ripe/favourable for successful vaginal induction (score >=8 favours induction).",
        [
            ("Assess cervical readiness before induction", True),
            ("Identify maternal anemia severity for transfusion", False),
            ("Determine fetal position for breech delivery planning", False),
            ("Calculate maternal BMI for gestational weight gain", False),
        ],
    ),
    (
        "Which uterotonic medication is STRICTLY CONTRAINDICATED in a postpartum mother whose blood pressure is 162/104 mmHg?",
        "Ergometrine (methylergometrine) produces potent systemic vasoconstriction that can trigger catastrophic hypertensive crisis, intracerebral haemorrhage, or eclampsia. Use oxytocin or misoprostol instead.",
        [
            ("Oxytocin 10 IU intramuscular injection", False),
            ("Ergometrine (methylergometrine)", True),
            ("Misoprostol 600 µg oral dose", False),
            ("Ringer’s Lactate IV infusion", False),
        ],
    ),
    (
        "During oxytocin augmentation of labour, a mother develops 7 strong contractions within 10 minutes (tachysystole) and fetal heart rate drops to 98 bpm. What is the midwife's IMMEDIATE action?",
        "Uterine hyperstimulation compromises placental blood flow and risks uterine rupture and fetal asphyxia. Immediately TURN OFF the oxytocin infusion, turn mother left lateral, administer oxygen and IV fluid bolus, and notify the doctor.",
        [
            ("Double the oxytocin infusion rate to expedite delivery", False),
            ("Stop oxytocin, place mother left lateral, call doctor", True),
            ("Turn the mother supine flat on her back immediately", False),
            ("Apply firm fundal pressure during the next contraction", False),
        ],
    ),
    (
        "Following vigorous traction on the umbilical cord before placental separation, a beefy-red mass protrudes through the introitus, the uterine fundus disappears from the abdomen, and maternal BP plummets to 66/40 mmHg. What happened?",
        "Acute uterine inversion turns the uterus inside-out causing sudden neurogenic and haemorrhagic shock. Summon emergency theatre help, stop uterotonics, keep placenta attached during urgent manual replacement (Johnson maneuver) under anaesthesia, then restore tone.",
        [
            ("Simple vaginal haematoma causing localized swelling without systemic shock", False),
            ("Acute uterine inversion needing immediate resuscitation", True),
            ("Normal placental delivery accompanied by transient uterine spasm and stable vitals", False),
            ("Cervical polyp prolapse with minor bleeding and no hemodynamic change", False),
        ],
    ),
    (
        "Which clinical finding MOST reliably differentiates TRUE labour from false (Braxton Hicks) contractions?",
        "True labour contractions occur at regular shortening intervals, increase in intensity/duration regardless of ambulation or rest, and produce progressive cervical dilatation and effacement.",
        [
            ("Progressive cervical dilatation and effacement", True),
            ("Irregular discomfort disappearing when walking or resting", False),
            ("Pain strictly confined to the upper abdomen only", False),
            ("Complete absence of cervical change after 4 hours", False),
        ],
    ),
    (
        "A mother on postpartum day 9 reports her discharge changed back from pinkish-brown serosa to heavy bright-red bleeding with clots and mild pelvic cramps. What does this signify?",
        "Normal lochia progresses rubra (days 1–3/4) -> serosa (days 4–10) -> alba (days 10–14+). Returning to heavy bright-red bleeding signals secondary postpartum haemorrhage (often retained placental tissue, endometritis, or subinvolution) needing prompt assessment.",
        [
            ("Secondary postpartum haemorrhage indicating retained tissue or infection", True),
            ("Physiological return of ovulation causing mild pelvic discomfort, not hemorrhage", False),
            ("Normal lochia alba transition to serous discharge, not requiring intervention", False),
            ("Harmless urinary residue mistaken for bleeding, without clinical concern", False),
        ],
    ),
    (
        "At 1 minute of life, a newborn has HR 128 bpm, loud strong cry, active flexed limbs, sneezes vigorously on stimulation, and pink trunk with bluish hands and feet. What is the APGAR score?",
        "HR >100 = 2; strong cry = 2; active motion = 2; vigorous reflex sneeze = 2; acrocyanosis (pink body, blue extremities) = 1. Total = 2 + 2 + 2 + 2 + 1 = 9/10.",
        [
            ("7/10", False),
            ("8/10", False),
            ("9/10", True),
            ("10/10", False),
        ],
    ),
    (
        "When assessing newborn adaptation after birth, which clinical rule governs APGAR scoring and neonatal resuscitation?",
        "Never wait for the 1-minute APGAR score to begin resuscitation! If an infant is apnoeic, gasping, or limp at birth, start Golden Minute drying/stimulation and PPV immediately; APGAR tracks response at 1 and 5 minutes.",
        [
            ("Record APGAR scores only for infants delivered by Caesarean section", False),
            ("Delay bag-mask ventilation until the 5-minute APGAR falls below three", False),
            ("Never delay resuscitation while awaiting the 1-minute APGAR", True),
            ("Assign a perfect APGAR of 10 whenever heart rate exceeds 100 bpm alone", False),
        ],
    ),
    (
        "Which set of benefits makes Kangaroo Mother Care (KMC) lifesaving for stable preterm or low-birth-weight infants (<2.0 kg)?",
        "Continuous upright skin-to-skin contact directly on the caregiver's chest combined with exclusive breastmilk prevents hypothermia and apnoea, reduces infection, stabilizes heart rate, and accelerates weight gain.",
        [
            ("Allows cold open-air exposure to toughen infant immunity despite risk", False),
            ("Eliminates the need for any external maternal warmth or skin-to-skin contact", False),
            ("Replaces newborn Vitamin K and immunisations as the primary therapy", False),
            ("Prevents hypothermia, apnea, promotes breastfeeding, bonding and weight gain", True),
        ],
    ),
    (
        "Within the first hour after birth in Ghana, which ophthalmic prophylaxis prevents blinding gonococcal or chlamydial ophthalmia neonatorum?",
        "Applying 1% tetracycline (or erythromycin) sterile eye ointment once inside the lower conjunctival sac from inner to outer canthus within 1 hour protects newborns exposed during vaginal passage.",
        [
            ("Instill sterile breast-milk drops hourly for seven days", False),
            ("Apply 1% tetracycline eye ointment within 1 hour", True),
            ("Rinse eyes with dilute saline once on the third day", False),
            ("Use povidone-iodine drops on both eyes immediately after birth", False),
        ],
    ),
    (
        "Why is intramuscular Vitamin K1 (phytomenadione) given routinely into the vastus lateralis shortly after birth?",
        "Newborns are born with sterile guts lacking Vitamin K-producing bacteria and low placental Vitamin K transfer, leaving them prone to fatal Vitamin K Deficiency Bleeding (Haemorrhagic Disease of the Newborn).",
        [
            ("Inject vitamin K1 to speed umbilical cord detachment within 24 h", False),
            ("Use vitamin K1 IM as primary therapy for physiological jaundice", False),
            ("Give vitamin K1 IM to prevent newborn bleeding", True),
            ("Administer vitamin K1 to treat neonatal thrush infection directly", False),
        ],
    ),
    (
        "A mother is diagnosed with a postpartum Deep Vein Thrombosis (DVT) on day 3 after Caesarean section. Which nursing statement about breastfeeding during heparin/LMWH therapy is ACCURATE?",
        "Unfractionated heparin and low-molecular-weight heparin (LMWH) are large molecules that do NOT pass significantly into breastmilk and are safe during breastfeeding; encourage continued feeding alongside anticoagulation and zero calf massage.",
        [
            ("Do not massage the calf; instead keep the leg elevated and monitor for swelling", False),
            ("Recommend temporary cessation of breastfeeding until anticoagulation is stopped", False),
            ("LMWH/heparin anticoagulation is safe while breastfeeding; avoid massaging the affected leg", True),
            ("Encourage frequent feeding but advise the mother to stay well-hydrated and avoid tight garments", False),
        ],
    ),
    (
        "A woman at 10 weeks gestation presents with light vaginal spotting, mild cramps, a CLOSED cervical os on speculum exam, and live fetal heartbeat on ultrasound. How is this classified?",
        "Vaginal bleeding before viability with a CLOSED cervical os and live fetus defines threatened miscarriage—managed conservatively with reassurance, warning-sign counseling, and follow-up rather than immediate evacuation.",
        [
            ("Incomplete miscarriage", False),
            ("Threatened miscarriage", True),
            ("Inevitable miscarriage", False),
            ("Complete miscarriage", False),
        ],
    ),
    (
        "Secondary postpartum haemorrhage (PPH) is defined as excessive vaginal bleeding occurring during which window after delivery?",
        "Primary PPH occurs within the first 24 hours post-delivery; secondary PPH occurs anytime between 24 hours and 6 weeks (42 days) postpartum.",
        [
            ("Starts within the first 2 hours after delivery and resolves before 24 hours", False),
            ("Begins 12 hours after birth and ends at 24 hours, marking early postpartum bleeding", False),
            ("Between 24 hours and 6 weeks postpartum", True),
            ("Occurs after 12 weeks postpartum, when uterine involution is complete", False),
        ],
    ),
    (
        "Which fetal/neonatal complications are MOST strongly associated with uncontrolled Gestational Diabetes Mellitus (GDM)?",
        "Maternal hyperglycaemia drives excess glucose across the placenta causing fetal hyperinsulinaemia, leading to macrosomia (>4 kg), shoulder dystocia, neonatal hypoglycaemia after birth, RDS, and hyperbilirubinaemia.",
        [
            ("Lead to severe microcephaly and chronic dehydration in infants", False),
            ("Prevent macrosomia, shoulder dystocia and neonatal hypoglycaemia", True),
            ("Cause post-maturity weight loss of less than 1.5 kg in newborns", False),
            ("Increase risk of placental malaria and maternal vitamin C deficiency", False),
        ],
    ),
    (
        "On postpartum day 3, a new mother's breasts feel bilaterally full, firm, tight, shiny, and slightly warm with NO fever and NO localized red wedge. What is the BEST advice?",
        "Symmetrical bilateral fullness on days 3–4 without fever or focal wedge redness is normal physiological breast engorgement. Frequent feeding/emptying, warm compress briefly before feeding (for let-down), and cool compresses between feeds resolve engorgement safely.",
        [
            ("Start triple-antibiotic IV therapy for presumed breast abscess immediately", False),
            ("Cease breastfeeding for a full week to allow breast tissue recovery", False),
            ("Apply ice directly inside the infant’s mouth to reduce engorgement", False),
            ("Breastfeed often, warm compress before feeds, cool between", True),
        ],
    ),
])

QUESTIONS.extend([
    (
        "A term newborn delivered through thick meconium-stained amniotic fluid is limp and NOT breathing at birth (non-vigorous). Under current WHO/NRP guidelines, what is the CORRECT resuscitation approach?",
        "Routine endotracheal intubation and tracheal suctioning are no longer recommended solely for meconium-stained fluid because they delay lifesaving ventilation. Immediately dry/warm, clear visible obstructive secretions gently from mouth/nose if present, and begin bag-and-mask PPV within the first Golden Minute if apnoeic/gasping.",
        [
            ("Delay ventilation for 3 minutes to perform deep blind suctioning", False),
            ("Skip routine suction; warm, clear airway gently, start PPV within 60s", True),
            ("Slap baby upside down aggressively", False),
            ("Give oral dextrose water before drying", False),
        ],
    ),
    (
        "Why does haemoglobin normally dip slightly during the second trimester of a healthy pregnancy ('physiological anaemia of pregnancy')?",
        "Maternal plasma volume expands dramatically (~45–50%) while red blood cell mass increases more modestly (~20–30%), producing natural haemodilution. Per WHO criteria, anaemia is Hb <11.0 g/dL (1st/3rd tri; <10.5 g/dL 2nd tri) and severe anaemia is <7.0 g/dL.",
        [
            ("Pregnant women require no dietary iron because iron stores are unlimited", False),
            ("Bone-marrow erythropoiesis stops completely throughout pregnancy", False),
            ("Physiological changes cause continuous internal liver bleeding during the second trimester", False),
            ("Plasma volume expands faster than red-cell mass, causing haemodilution", True),
        ],
    ),
    (
        "On a normal uncomplicated postpartum course, at roughly what daily rate does the uterine fundus involute back down into the true pelvis?",
        "Immediately after birth the fundus lies near the umbilicus, descending steadily by roughly 1 cm (about 1 fingerbreadth) per day until it is no longer palpable abdominally by days 10 to 14 postpartum.",
        [
            ("5 cm per day, vanishing by day 2", False),
            ("1 cm (1 fingerbreadth) per day", True),
            ("Rises upward by 2 cm each day of recovery", False),
            ("Remains at the umbilicus for 6 weeks", False),
        ],
    ),
    (
        "On the classic modified WHO/GHS partograph, what is the minimum expected rate of cervical dilatation once a woman enters the active phase of first-stage labour?",
        "Classic modified partographs plot active labour starting at 4 cm dilatation along the Alert Line at a minimum slope of 1 cm/hour. Crossing rightward toward the Action Line (4 hours right) flags slow/obstructed progress requiring urgent review.",
        [
            ("1 cm per hour", True),
            ("0.2 cm per hour", False),
            ("3 cm per hour", False),
            ("4 cm every 20 minutes", False),
        ],
    ),
    (
        "During an assisted vaginal breech delivery after the fetal body and shoulders have emerged, which classic maneuver safely flexes and delivers the AFTERCOMING fetal head?",
        "The Mauriceau-Smellie-Veit maneuver maintains head flexion using finger pressure on the maxilla/cheekbones alongside gentle traction over the shoulders (plus suprapubic pressure if needed) to protect the fragile cervical spine and brainstem—whereas Lovset's maneuver delivers extended arms.",
        [
            ("Credé’s aggressive fundal massage applied to expedite placental delivery", False),
            ("McRoberts maneuver alone, with hyperflexion of hips, without head control", False),
            ("Brandt-Andrews cord traction technique used for shoulder delivery", False),
            ("Mauriceau-Smellie-Veit maneuver", True),
        ],
    ),
    (
        "During vaginal pelvimetry, a midwife measures the diagonal conjugate (lower edge of symphysis pubis to sacral promontory) as 12.5 cm. How is the true obstetric conjugate estimated?",
        "Subtract 1.5 to 2.0 cm from the diagonal conjugate to estimate the obstetric conjugate—the narrowest true AP inlet diameter through which the fetal head must descend (12.5 - 1.5/2.0 = ~10.5 to 11.0 cm).",
        [
            ("Add 3 cm to the diagonal conjugate to obtain the true obstetric conjugate", False),
            ("Subtract 1.5–2.0 cm from the diagonal conjugate to estimate the true obstetric conjugate", True),
            ("Multiply the diagonal conjugate by 2 to derive the obstetric conjugate", False),
            ("Assume the diagonal and true obstetric conjugates are identical in length", False),
        ],
    ),
    (
        "Which complication cluster specifically threatens a post-term pregnancy lasting beyond 42 completed weeks?",
        "Ageing placental calcification degrades nutrient and oxygen transfer, producing oligohydramnios (cord compression), meconium-stained liquor/aspiration, macrosomia (if placenta remains vigorous), dysmaturity, and increased stillbirth risk.",
        [
            ("Cord prolapse with fetal bradycardia and hypoxia", False),
            ("Pre-eclampsia with eclampsia and HELLP syndrome", False),
            ("Uterine atony with postpartum hemorrhage", False),
            ("Placental insufficiency and stillbirth", True),
        ],
    ),
    (
        "A woman at 12 weeks presents after an unsafe termination attempt with fever 39.2 C, rigors, foul vaginal bleeding, tender uterus, and open cervical os (septic incomplete miscarriage). What is the FIRST priority?",
        "Sepsis with shock kills rapidly if delayed. Secure IV access, send blood/swab cultures, administer immediate broad-spectrum IV antibiotics and IV crystalloids FIRST to stabilize, then perform prompt uterine evacuation (MVA) to remove the infected retained tissue.",
        [
            ("Discharge home with oral paracetamol only", False),
            ("Pack the vagina tightly and wait 1 week", False),
            ("Withhold antibiotics until fever drops on its own", False),
            ("IV antibiotics and fluids, then MVA", True),
        ],
    ),
    (
        "Under updated WHO/GHS Primary PPH bundle guidelines (supported by the WOMAN trial), what is the correct dose and timing for IV tranexamic acid (TXA) alongside uterotonics?",
        "Administer 1 g (100 mg/mL) IV tranexamic acid slowly over 10 minutes as soon as possible and strictly within 3 hours of delivery; repeat a second 1 g dose if bleeding continues past 30 minutes or restarts within 24 hours.",
        [
            ("Contraindicated in all vaginal deliveries", False),
            ("10 g IV rapid push 48 hours after birth", False),
            ("250 mg orally only after blood transfusion finishes", False),
            ("1 g IV over 10 min within 3 hours", True),
        ],
    ),
    (
        "A postpartum mother bleeding heavily has HR 122 bpm and systolic BP 96 mmHg. Calculate her obstetric Shock Index (SI) and interpret it.",
        "Shock Index = HR / SBP = 122 / 96 = 1.27. Normal obstetric SI is 0.7 to <0.9. Values >=0.9 strongly warn of significant hypovolaemia/occult shock (and >=1.4 flags urgent transfusion/resuscitation threshold) BEFORE SBP plummets below 90 mmHg.",
        [
            ("0.79 — within normal range, not indicative of severe blood loss", False),
            ("0.45 — suggests only mild dehydration without haemorrhagic concern", False),
            ("2.10 — reflects extreme tachycardia but not typical postpartum pattern", False),
            ("1.27 — abnormal (>=0.9), warning of significant obstetric haemorrhage and shock", True),
        ],
    ),
    (
        "A healthy woman who gave birth 3 weeks ago and is exclusively breastfeeding asks for Combined Oral Contraceptive pills (COCs). Why should the midwife recommend an alternative method?",
        "Oestrogen in COCs increases postpartum thromboembolism (VTE) risk sharply and suppresses breastmilk production. Offer progestin-only pills (POPs), implants, DMPA (after 6 wks), IUD, or barrier condoms instead.",
        [
            ("These pills guarantee complete protection against pregnancy without any side effects", False),
            ("Estrogen-containing pills are contraindicated for up to two years postpartum due to hormonal instability", False),
            ("Combined oral contraceptives instantly correct postpartum anaemia and improve lactation", False),
            ("Estrogen raises VTE risk and reduces milk; give progestin-only", True),
        ],
    ),
    (
        "A preterm 32-week neonate exhibits nasal flaring, loud expiratory grunting, marked intercostal retractions, and RR 70/min within 2 hours of birth. What physiological problem causes the grunting sound?",
        "Expiratory grunting is the infant's instinctive attempt to close the glottis partially during exhalation, generating intrinsic Positive End-Expiratory Pressure (PEEP) to stop surfactant-deficient alveoli from collapsing completely (atelectasis).",
        [
            ("The sound is a normal, joyful cooing pattern seen in healthy newborns", False),
            ("The grunting is a reflex from teething that occurs when the infant is hungry", False),
            ("It is caused by occasional hiccups that happen when the newborn is mildly hungry", False),
            ("Glottic closure creates intrinsic PEEP to keep alveoli open", True),
        ],
    ),
    (
        "While caring for a term newborn receiving continuous phototherapy for hyperbilirubinaemia, which nursing intervention is ESSENTIAL?",
        "Always shield both eyes with opaque eye patches (removed briefly during feeds for bonding/checks) to prevent retinal phototoxicity, avoid oily lotions (burn risk), monitor temperature/hydration, turn every 2 hours, and continue frequent breastfeeding to flush bilirubin in stool.",
        [
            ("Eye shields, no lotions, monitor hydration, reposition q2h, continue breastfeeding", True),
            ("Apply thick palm oil over the skin under the phototherapy lamp to enhance bilirubin breakdown", False),
            ("Discontinue breastfeeding and leave the eyes uncovered while phototherapy continues", False),
            ("Wrap the infant heavily in wool blankets, covering eyes, to retain warmth during treatment", False),
        ],
    ),
    (
        "An antenatal booking rapid syphilis test (RPR/treponemal test) comes back reactive in a 22-week pregnant woman. Which FIRST-line antibiotic prevents congenital syphilis and stillbirth?",
        "IM benzathine penicillin G is the gold-standard treatment that crosses the placenta effectively to cure both mother and fetus—always counsel partner testing/treatment and avoid tetracyclines/doxycycline in pregnancy.",
        [
            ("Prescribe oral doxycycline for 14 days as first-line therapy", False),
            ("Delay therapy until the infant is six months old before treating the mother", False),
            ("IM benzathine penicillin G (plus partner treatment)", True),
            ("Use topical hydrocortisone cream on maternal skin as treatment", False),
        ],
    ),
    (
        "Four days postpartum, a mother stops sleeping completely, speaks rapidly with bizarre paranoia, and hears voices commanding her to throw her baby out the window. What diagnosis requires IMMEDIATE psychiatric emergency care?",
        "Postpartum psychosis typically strikes abruptly in the first 1 to 2 weeks postpartum with hallucinations, delusions, mania, and acute infanticide/suicide risk. NEVER leave the mother unsupervised with the baby; initiate urgent psychiatric admission and stabilization.",
        [
            ("Mild transient baby blues that resolve without intervention over a few days", False),
            ("Simple postpartum fatigue that improves with rest and adequate nutrition", False),
            ("Normal lactational mood swings that are common in the early postpartum period", False),
            ("Postpartum psychosis – urgent safety supervision and emergency referral", True),
        ],
    ),
    (
        "A midwife examines a newborn's head 12 hours after a vacuum-assisted delivery and finds a firm fluid swelling on the right parietal bone that DOES NOT cross the sagittal suture line. How is this distinguished from caput succedaneum?",
        "Cephalohematoma is subperiosteal bleeding bounded strictly by suture lines (often appears hours after birth, resolves slowly over weeks, and raises risk of neonatal jaundice as blood breaks down). Caput succedaneum is superficial oedema crossing suture lines.",
        [
            ("Caput succedaneum: edema that crosses suture lines and usually resolves without intervention", False),
            ("Depressed skull fracture: linear bone depression requiring prompt assessment and possible surgical elevation", False),
            ("Cephalohematoma: subperiosteal bleed confined by sutures", True),
            ("Spina bifida cystica: neural tube defect with protruding meningomyelocele, unrelated to birth trauma", False),
        ],
    ),
    (
        "The moment membranes rupture during labour, a woman experiences sudden bright-red painless bleeding accompanied by immediate acute fetal bradycardia (70 bpm) while maternal BP remains normal (118/74 mmHg). What rare emergency is likely?",
        "Ruptured vasa praevia tears unprotected fetal umbilical vessels crossing the cervical os—the blood loss is FETAL (tiny circulating volume!), explaining sudden fetal distress/bradycardia while maternal haemodynamics appear normal. Requires immediate emergency CS and neonatal resuscitation.",
        [
            ("Ruptured vasa praevia – acute fetal bleed, C-section", True),
            ("Normal bloody show: gradual pink-brown discharge indicating labor onset, without sudden fetal bradycardia", False),
            ("Placental abruption exclusively: painful uterine bleeding with abdominal tenderness, not painless bright-red loss", False),
            ("Mild cervical polyp bleeding: small amount of vaginal loss, not associated with fetal distress", False),
        ],
    ),
    (
        "A primigravida with Type III Female Genital Mutilation (infibulation) enters active second-stage labour with tight scarred labial tissue obstructing crowning. What is the safe clinical management?",
        "Skilled defibulation (opening the fused anterior scar carefully under local/regional analgesia with aseptic repair of cut edges) allows safe delivery without massive tearing, fistulae, or fetal hypoxia. Never re-infibulate postpartum.",
        [
            ("Apply heavy fundal pressure to force delivery through the scar tissue", False),
            ("Leave the obstruction untouched for 24 hours, hoping it will resolve spontaneously", False),
            ("Discharge the mother home to deliver unassisted despite the obstructing scar", False),
            ("Defibulate carefully under analgesia and advise never to re-infibulate", True),
        ],
    ),
    (
        "Under WHO/GHS Comprehensive Post-Abortion Care standards, why is Manual Vacuum Aspiration (MVA) preferred over sharp metal curettage (D&C) for first-trimester incomplete miscarriage?",
        "MVA uses gentle handheld suction rather than sharp scraping, dramatically lowering rates of uterine perforation, cervical trauma, blood loss, and infection while requiring less anaesthesia and operating safely at district facilities.",
        [
            ("MVA always requires mandatory general anaesthesia, limiting its use in low-resource settings", False),
            ("MVA carries ten times higher perforation risk compared with sharp curettage, making it unsafe", False),
            ("MVA lowers perforation, bleeding, infection and needs little anaesthesia", True),
            ("MVA is restricted to third-trimester deliveries and cannot be used for first-trimester miscarriage", False),
        ],
    ),
    (
        "When assessing healing of a postpartum episiotomy incision using the REEDA scale, what do the letters stand for?",
        "REEDA systematically documents perineal healing and detects early breakdown/infection: Redness, Edema, Ecchymosis (bruising), Discharge, and Approximation (wound edges cleanly closed).",
        [
            ("Respiration, Energy, Edema, Diet, Apgar", False),
            ("Reflexes, Elasticity, Enzymes, Drugs, Anaemia", False),
            ("Rupture, Erythema, Effacement, Dilatation, Assessment", False),
            ("Redness, Edema, Ecchymosis, Discharge, Approximation", True),
        ],
    ),
    (
        "What daily dose of oral folic acid is recommended preconceptionally and through the first 12 weeks for a low-risk Ghanaian woman to prevent neural tube defects?",
        "Standard primary prophylaxis is 400 mcg (0.4 mg) folic acid daily starting before conception through the end of the first trimester. High-risk women (previous NTD-affected pregnancy or taking certain anticonvulsants) require 4 to 5 mg daily.",
        [
            ("400 µg folic acid daily pre-conception to 12 weeks; high-risk 4–5 mg", True),
            ("10 µg once monthly, which is insufficient for neural-tube protection", False),
            ("50 mg three times daily, a dose far exceeding safety limits", False),
            ("Folic acid supplementation is contraindicated in the first trimester due to teratogenic risk", False),
        ],
    ),
    (
        "A woman at 31 weeks gestation presents with preterm contractions, fever 38.8 C, maternal tachycardia, fetal tachycardia 176 bpm, and foul amniotic fluid (chorioamnionitis). Why are tocolytics strictly CONTRAINDICATED?",
        "Suppressing contractions in active intra-amniotic infection traps bacteria inside the uterus, rapidly causing lethal maternal septic shock and fetal demise. Treat with IV broad-spectrum antibiotics and expedite safe delivery.",
        [
            ("Tocolytics alone can cure maternal fever without delivering the fetus", False),
            ("Because preterm infants prefer infected amniotic fluid, tocolysis is beneficial", False),
            ("Tocolytics are contraindicated; delaying delivery in infection worsens sepsis", True),
            ("Tocolytics are only given after 42 weeks gestation, not earlier", False),
        ],
    ),
    (
        "Why does untreated hypothermia (<36.5 C) in a newborn rapidly trigger hypoglycaemia and metabolic acidosis?",
        "Cold stress drives norepinephrine release to metabolize brown adipose tissue for heat (non-shivering thermogenesis), rapidly consuming glucose and oxygen stores—generating hypoxia, anaerobic lactic acidosis, and depleted surfactant.",
        [
            ("Cold air exposure permanently strengthens lung surfactant and reduces respiratory distress", False),
            ("Shivering episodes steadily increase blood glucose production, preventing hypoglycaemia", False),
            ("Newborns are unable to experience metabolic stress from low ambient temperature conditions", False),
            ("Brown-fat oxidation uses glucose and oxygen, causing hypoglycaemia and acidosis", True),
        ],
    ),
    (
        "A mother with a documented history of severe brittle ASTHMA suffers refractory uterine atony postpartum despite oxytocin. Which uterotonic drug is strictly CONTRAINDICATED in her care?",
        "Carboprost (15-methyl prostaglandin F2-alpha) induces potent smooth-muscle bronchospasm and can trigger lethal status asthmaticus. Use misoprostol, tranexamic acid, bimanual compression, balloon tamponade, or ergometrine (only if normotensive) instead.",
        [
            ("Misoprostol administered orally or sublingually is not contraindicated in severe asthma patients", False),
            ("Tranexamic acid 1 g intravenously is permissible and does not exacerbate bronchospasm", False),
            ("Standard oxytocin 10 IU intramuscularly remains safe despite refractory uterine atony history", False),
            ("Carboprost (prostaglandin F2-alpha)", True),
        ],
    ),
    (
        "For a vigorous term newborn who cries immediately and does NOT require urgent resuscitation, what benefit supports delayed cord clamping (1 to 3 minutes after birth)?",
        "Waiting 1 to 3 minutes before clamping transfers valuable placental blood rich in red cells and iron, raising neonatal haematocrit and iron stores through infancy without elevating maternal PPH rates.",
        [
            ("Increases risk of maternal uterine rupture", False),
            ("Prevents skin-to-skin warmth", False),
            ("Lowers APGAR scores permanently", False),
            ("Boosts newborn iron stores and reduces early infant anaemia without raising PPH risk", True),
        ],
    ),
])

QUESTIONS.extend([
    (
        'A 32-week pregnant woman presents with a uterus measuring 38 cm symphysis-fundal height, tense shiny abdominal skin, and difficult-to-palpate fetal parts (confirmed polyhydramnios, AFI 27 cm). Which intrapartum risks require advance readiness?',
        'Excess amniotic fluid (often linked to maternal diabetes, twins, or congenital swallowing defects) predisposes to abrupt umbilical cord prolapse upon membrane rupture, malpresentation, placental abruption after rapid decompression, and severe atonic PPH.',
        [
            ("No complications are expected; the situation is safe for an unassisted home birth", False),
            ("Severe intra-uterine oliguria may occur exclusively, without other obstetric hazards", False),
            ("Cord prolapse, malpresentation, abruption and atonic bleed risk", True),
            ("Spontaneous early uterine shrinkage by ten centimetres reduces delivery difficulty", False),
        ],
    ),
    (
        'During antenatal ultrasound at 30 weeks, the Amniotic Fluid Index (AFI) measures 3.2 cm (severe oligohydramnios). Which fetal anomalies and labour risks are MOST closely associated?',
        'Critically low amniotic fluid (<5 cm) can stem from premature rupture of membranes (PROM), uteroplacental insufficiency/IUGR, or fetal renal agenesis/urinary obstruction—increasing variable decelerations from umbilical cord compression and pulmonary hypoplasia if prolonged.',
        [
            ("Excess breast-milk production before birth is a recognized consequence of low amniotic fluid", False),
            ("Macrosomia exceeding five kilograms occurs in every instance of severe oligohydramnios", False),
            ("Cord compression with variable decelerations, IUGR, renal anomalies and pulmonary hypoplasia are typical", True),
            ("Complete immunity against placental abruption is observed in severe oligohydramnios cases", False),
        ],
    ),
    (
        'A nulliparous mother in active labour complains of severe, relentless cramping low back pain between painful contractions with slow progress; abdominal palpation reveals a slight saucer-shaped hollow below the umbilicus. Which fetal position is suspected?',
        "Occiput Posterior (OP / 'back-to-back') position presses the hard fetal occiput directly against the maternal sacrum, causing intense backache and slower labour progress. Hands-and-knees posture, forward leaning, hip squeezes, and pelvic rocking aid rotation toward OA.",
        [
            ("Left Occiput Anterior (LOA)", False),
            ("Transverse shoulder lie", False),
            ("Complete breech with flexed head", False),
            ("Occiput Posterior (OP)", True),
        ],
    ),
    (
        'During vaginal examination in active labour, the midwife feels the fetal nose, orbital ridges, mouth, and chin (FACE presentation) with the chin resting posteriorly against the maternal sacrum (persistent mento-posterior). What is the safe mode of delivery?',
        'A mento-anterior face presentation can flex under the symphysis pubis for vaginal delivery, whereas a persistent mento-posterior chin cannot extend further backward across the sacrum—vaginal delivery is mechanically IMPOSSIBLE and requires Caesarean section.',
        [
            ("Encourage forceful maternal pushing until delivery completes despite the facial orientation", False),
            ("Cesarean section is required for persistent mento-posterior FACE presentation", True),
            ("Attempt rotation using a wooden spatula despite the high risk of fetal injury", False),
            ("Apply strong fundal pressure immediately to overcome the persistent mento-posterior obstruction", False),
        ],
    ),
    (
        'Why does a persistent BROW presentation at term require Caesarean delivery in a normal-sized maternal pelvis?',
        'Brow presentation engages the widest anteroposterior skull diameter—the mentovertical diameter (~13.5–14 cm)—which exceeds normal maternal pelvic capacity, causing obstructed labour and uterine rupture if unaddressed.',
        [
            ("Oxytocin cannot safely dissolve brow bones; it increases uterine hyperstimulation risk", False),
            ("Suboccipitobregmatic diameter would have to shrink below 6 cm to permit vaginal passage", False),
            ("A persistent brow presentation always leads to fetal air breathing before delivery, necessitating C-section", False),
            ("Mentovertical diameter (~13.5–14 cm) exceeds normal pelvic size", True),
        ],
    ),
    (
        'Which fetal skull anteroposterior diameter engages during a normal, WELL-FLEXED vertex (occiput anterior) delivery at term?',
        'Full head flexion brings the chin onto the chest so the smallest engaging AP diameter—the suboccipitobregmatic (9.5 cm)—glides smoothly through the pelvic canal.',
        [
            ("Mentovertical (13.5–14 cm)", False),
            ("Occipitofrontal (11.5 cm)", False),
            ("Suboccipitobregmatic (9.5 cm)", True),
            ("Submentovertical (11.5 cm)", False),
        ],
    ),
    (
        'On postpartum day 4 after prolonged ruptured membranes, a mother has fever 38.9 C, chills, HR 116 bpm, foul-smelling lochia, and a boggy tender subinvoluted uterus. What is the priority management for puerperal sepsis (endometritis)?',
        'Puerperal sepsis is a leading cause of maternal death in Ghana. Obtain blood/cervical cultures if available without delaying treatment, establish IV access/fluids, give prompt broad-spectrum IV antibiotics (e.g., ampicillin + gentamicin + metronidazole per GHS STG), and assess for retained placental tissue.',
        [
            ("Recommend immediate douching with undiluted antiseptic bleach to eradicate infection", False),
            ("Administer oral paracetamol and discharge the mother with a 5-day follow-up plan", False),
            ("Start IV fluids and broad-spectrum IV antibiotics while assessing for retained products", True),
            ("Instruct the mother to cease breastfeeding permanently regardless of clinical need", False),
        ],
    ),
    (
        'A term newborn develops visible yellow jaundice across the face and upper chest just 14 HOURS after delivery. How MUST the midwife classify this jaundice?',
        'Any jaundice appearing WITHIN THE FIRST 24 HOURS of life is ALWAYS pathological—never harmless physiological jaundice! Suspect haemolytic disease (ABO/Rh incompatibility), G6PD deficiency, or early neonatal sepsis, and investigate urgently with bilirubin level and prompt phototherapy.',
        [
            ("Harmless physiological jaundice that only requires sunlight exposure and routine feeding", False),
            ("A routine breastfeeding hunger cue, unrelated to bilirubin levels", False),
            ("Pathological jaundice needing urgent bilirubin testing", True),
            ("Normal vernix staining on the newborn’s cheeks, not a sign of jaundice", False),
        ],
    ),
    (
        'A 4.4 kg macrosomic infant born to a mother with gestational diabetes becomes jittery, limp, and lets out a weak high-pitched cry 2 hours after birth. What is the FIRST bedside action?',
        'Large-for-gestational-age infants of diabetic mothers suffer rebound hyperinsulinaemic hypoglycaemia once maternal glucose cuts off. Check capillary blood glucose IMMEDIATELY (treat <2.6 mmol/L per protocol with early feeding or IV 10% dextrose bolus if symptomatic/severe) and keep warm.',
        [
            ("Check capillary glucose now and give feed or IV dextrose as needed", True),
            ("Immerse the infant in cool water for ten minutes to stimulate respiration", False),
            ("Leave the newborn undisturbed for six hours before any assessment", False),
            ("Administer oral salt water with a spoon, despite lack of evidence", False),
        ],
    ),
    (
        'During vaginal examination on the partograph, fetal skull parietal bones overlap severely and CANNOT be pushed apart with gentle fingertip pressure (moulding graded +++). What does this signify?',
        'Normal moulding is 0 or + (bones touching) or ++ (overlapping but easily reducible). Irreducible severe overlapping (+++) warns strongly of Cephalopelvic Disproportion (CPD) and impending obstructed labour—escalate immediately for obstetric/CS review!',
        [
            ("A wide pelvis guarantees an easy rapid birth despite the moulding", False),
            ("Mild first-stage cervical ripening is expected and requires no intervention", False),
            ("Irreducible moulding (+++) indicates CPD, urgent escalation", True),
            ("Doubling the oxytocin drip rate is a safe response to this finding", False),
        ],
    ),
    (
        "A mother in prolonged neglected labour develops a visible firm transverse groove across her lower abdomen (Bandl's ring), rising maternal pulse 128 bpm, extreme restlessness, and severe pain between contractions. What catastrophic event is imminent?",
        "A pathological retraction ring (Bandl's ring) forms where the thickened upper segment forcefully retracts upward against a dangerously stretched paper-thin lower uterine segment—classic sign of IMPENDING uterine rupture! STOP any oxytocin immediately, resuscitate, and rush for emergency CS.",
        [
            ("Full engagement suggests routine forceps delivery at home", False),
            ("Normal Braxton-Hicks contractions cause only mild discomfort", False),
            ("Uterine rupture imminent – stop oxytocin, resuscitate, and expedite emergency CS", True),
            ("Benign gastric gas distension unlikely to cause maternal collapse", False),
        ],
    ),
    (
        'Despite active management of the third stage (oxytocin 10 IU IM and controlled cord traction), the placenta has NOT delivered after 35 minutes without heavy bleeding. What is the safe management for retained placenta?',
        'Avoid aggressive yanking on the cord (causes cord snap or fatal uterine inversion). Verify the bladder is empty, establish large-bore IV access, send crossmatch blood, and arrange urgent manual removal of the placenta in theatre under analgesia/anaesthesia with prophylactic antibiotics.',
        [
            ("Manual removal under anaesthesia", True),
            ("Discharge the mother home with oral iron tablets", False),
            ("Pull sharply on the cord until the placenta tears free", False),
            ("Press violently downward on the upper abdomen with both elbows", False),
        ],
    ),
    (
        'While awaiting theatre during torrential refractory uterine atony bleeding postpartum, how does the midwife correctly execute internal bimanual uterine compression?',
        'Insert one sterile-gloved hand shaped as a closed fist into the anterior vaginal fornix pressing gently upward against the anterior uterine wall, while the outer abdominal hand folds and compresses the posterior uterine fundus downward—sandwiching the uterus firmly to clamp bleeding spiral arteries.',
        [
            ("Insert a clenched fist into the posterior rectum to achieve uterine compression", False),
            ("Massage the upper chest wall firmly to stimulate systemic circulation", False),
            ("Insert a fist into the anterior fornix and press the fundus down", True),
            ("Tie tight tourniquet bands around both thighs to reduce pelvic blood flow", False),
        ],
    ),
    (
        'A midwife stabilizing a bleeding postpartum shock patient for referral applies a Non-Pneumatic Anti-Shock Garment (NASG). Which application and removal rule prevents fatal cardiovascular collapse?',
        'Apply segments from bottom UPWARD (ankles 1 -> calves 2 -> thighs 3 -> pelvis 4 -> abdomen 5–6). NEVER remove suddenly or top-down—remove strictly after bleeding stops AND vitals stay stable for >=2 hrs, starting from segment 1 (ankles) upward pausing 15 minutes between segments while checking BP/HR!',
        [
            ('Apply from ankles upward; remove slowly from ankles upward only once stable (15 min per segment check)', True),
            ('Apply starting at the chest downward; rip all straps off together in 5 seconds', False),
            ('Apply strictly around the neck for airway control', False),
            ('Keep only one thigh strapped loosely', False),
        ],
    ),
    (
        "During monochorionic twin pregnancy surveillance, ultrasound reveals one tiny pale donor twin with almost NO amniotic fluid ('stuck twin') beside a much larger plethoric recipient twin surrounded by polyhydramnios. Which complication is present?",
        'Abnormal vascular anastomoses inside a shared monochorionic placenta shunt blood unevenly from donor to recipient—causing Twin-to-Twin Transfusion Syndrome (TTTS). Requires urgent tertiary fetal-medicine referral due to high perinatal mortality for both twins.',
        [
            ("Normal dizygotic size disparity between twins", False),
            ("Benign post-term maternal weight gain with no fetal impact", False),
            ("Simple maternal calcium deficiency unrelated to twins", False),
            ("Twin-to-Twin Transfusion Syndrome requiring urgent specialist referral", True),
        ],
    ),
    (
        'When inspecting the freshly cut umbilical cord stump immediately after birth, what vessel count is NORMAL, and what does a single umbilical artery alert the midwife to check?',
        'A normal cord contains 3 vessels: 2 thick-walled umbilical arteries (carrying deoxygenated blood from fetus to placenta) and 1 wider umbilical vein (oxygenated blood back to fetus). A 2-vessel cord (single umbilical artery) warrants screening for occult renal, cardiac, or chromosomal anomalies.',
        [
            ("Two arteries one vein; single artery prompts renal-cardiac check", True),
            ("One artery and one vein only is considered normal term anatomy in the newborn", False),
            ("Two veins and one artery; a single vein finding would necessitate immediate blood transfusion", False),
            ("Four equal vessels are present in every singleton birth, which is a common misconception", False),
        ],
    ),
    (
        "Which pelvic bony landmark inside the mother corresponds to Fetal Station '0' (confirming engagement of the presenting head)?",
        'Station 0 marks alignment of the lowest bony point of the fetal skull directly at the level of the maternal ischial spines—above spines is negative (-1 to -5) and below spines approaching outlet is positive (+1 to +5).',
        [
            ("Xiphisternum tip (superior anterior thoracic landmark)", False),
            ("Umbilicus (midline abdominal reference point)", False),
            ("Coccyx tip (inferior posterior pelvic landmark)", False),
            ("Maternal ischial spines (level of fetal head)", True),
        ],
    ),
    (
        'A 26-week pregnant Ghanaian woman feels fatigued and her antenatal Hb is 8.4 g/dL (moderate anaemia, stable, no shock). Alongside daily oral ferrous sulfate and folic acid, what Ghana-specific causes must be checked and treated?',
        'In Ghana, malaria parasitaemia and hookworm infestation strongly drive maternal anaemia. Screen with malaria RDT/microscopy, ensure IPTp-SP & ITN use, provide single-dose albendazole/mebendazole (safe after 1st trimester), advise taking iron with Vitamin C (avoid tea), and recheck Hb in 4 weeks.',
        [
            ("Administer an emergency 4-unit whole-blood transfusion immediately, even without shock", False),
            ("Withhold iron supplementation until after delivery to avoid dark stools", False),
            ("Give iron/folate, screen/treat malaria and worms, re-check Hb", True),
            ("Advise taking iron tablets with hot tea to double absorption, despite no evidence", False),
        ],
    ),
    (
        'An unimmunized primigravida books her first antenatal visit at 16 weeks gestation. When should she receive Td1 and Td2 to guarantee protection against neonatal tetanus for THIS baby?',
        'Give Td1 immediately at first contact, and Td2 at least 4 weeks later (and ideally >=2 weeks prior to delivery so maternal IgG crosses the placenta cleanly). Complete Td3–Td5 on schedule afterward for lifelong childbearing protection.',
        [
            ("Wait for labour contractions to begin before giving Td1, then Td2 later", False),
            ("Skip tetanus-diphtheria vaccination entirely during pregnancy", False),
            ("Td1 at first ANC visit, Td2 at least 4 weeks later and ≥2 weeks before delivery", True),
            ("Give Td1 and Td2 on the same morning of the first visit, regardless of timing", False),
        ],
    ),
    (
        "Under Ghana's Malaria in Pregnancy programme, how is IPTp-SP (Sulfadoxine-Pyrimethamine) administered at antenatal clinics?",
        'Give 3 tablets (500 mg S / 25 mg P each) orally as Directly Observed Therapy (DOT) starting in the second trimester (from 16 weeks/quickening), spaced at least 4 weeks apart up to delivery—avoiding the first trimester and mothers on daily cotrimoxazole prophylaxis.',
        [
            ("Give 3 tablets DOT each ≥4 weeks from 2nd trimester", True),
            ("Prescribe half-tablet weekly starting at 4 weeks gestation", False),
            ("Provide tablets to take at home only when fever occurs, without observation", False),
            ("Administer sulfadoxine-pyrimethamine intravenously only during active labour", False),
        ],
    ),
    (
        'Why MUST a woman successfully evacuated for a complete hydatidiform mole (molar pregnancy) use reliable contraception for 6 to 12 months afterward?',
        'Serial serum beta-hCG monitoring tracks whether residual trophoblastic tissue turns malignant (gestational trophoblastic neoplasia / choriocarcinoma). A new pregnancy naturally spikes beta-hCG, masking early detection of dangerous persistent malignancy.',
        [
            ("Molar pregnancies permanently sterilize the fallopian tubes, eliminating future fertility", False),
            ("Using contraception guarantees identical twins in the next pregnancy", False),
            ("Follow beta-hCG to rule out choriocarcinoma before a new pregnancy masks it", True),
            ("Oral contraceptives instantly cure anaemia caused by molar pregnancy", False),
        ],
    ),
    (
        'Following an operative vaginal delivery, a midwife identifies a deep perineal laceration extending cleanly through the external AND internal anal sphincter muscles WITHOUT breaching the rectal mucosa. How is this classified?',
        '1st degree = skin/vaginal mucosa; 2nd degree = perineal muscles; 3rd degree = anal sphincter complex (3a/3b/3c); 4th degree = breaches anal/rectal mucosa. Requires specialist layered repair in theatre, broad-spectrum antibiotics, laxatives/stool softeners, and pelvic-floor follow-up.',
        [
            ("3rd-degree tear requiring specialist theatre repair, antibiotics, and stool softeners", True),
            ("2nd-degree tear left completely open", False),
            ("4th-degree tear involving bladder neck", False),
            ("1st-degree tear repaired with adhesive tape", False),
        ],
    ),
    (
        'A newborn whose mother consumed heavy alcohol regularly throughout pregnancy exhibits growth restriction, microcephaly, short palpebral fissures, a smooth flat philtrum, and a thin upper lip. Which counseling point about alcohol in pregnancy is accurate?',
        'These facial and growth anomalies define Fetal Alcohol Spectrum Disorder (FASD), causing irreversible neurodevelopmental disability. NO amount or timing of alcohol is safe during pregnancy—counsel complete abstinence and non-judgmental cessation support.',
        [
            ("There is no safe amount or trimester for alcohol; counsel complete abstinence", True),
            ("One glass of spirits nightly improves fetal brain myelination", False),
            ("Only beer harms fetuses while wine is harmless", False),
            ("FASD resolves fully with Vitamin C drops by age 2", False),
        ],
    ),
    (
        "Which four critical 'Pause Points' structure the WHO Safe Childbirth Checklist used to slash preventable maternal and newborn deaths?",
        'Built around the highest-risk transitions: (1) On admission, (2) Just before pushing or Caesarean section, (3) Soon after birth (within 1 hour), and (4) Before discharge—verifying partograph, uterotonics, infection prevention, MgSO4 readiness, and newborn resuscitation/danger signs.',
        [
            ("Admission before pushing within 1 hr post-birth before discharge", True),
            ("Booking appointment, week-20 ultrasound scan, week-30 check-up, and the child’s 1-year birthday", False),
            ("The checklist is used only during night-shift emergency situations", False),
            ("Admission billing, ward transfer, laundry count, and pharmacy closing procedures", False),
        ],
    ),
    (
        'A pregnant mother with gestational diabetes managed on diet walks in asking why her midwife insists on assessing fetal kick counts daily during the third trimester. What is the clinical value of reduced fetal movement?',
        'Decreased fetal movements can precede intrauterine fetal death by hours to days as a fetus conserves oxygen under placental insufficiency. Teach prompt same-day hospital review whenever movement decreases noticeably—never wait 24 to 48 hours hoping it resumes.',
        [
            ("A normal fetus may stop moving completely by week 36 without concern", False),
            ("Reduced fetal movement warns of compromise, needing same-day eval", True),
            ("Counting kicks rapidly cures gestational diabetes and prevents complications", False),
            ("Mothers should wait three quiet days before seeking any clinical review", False),
        ],
    ),
])
