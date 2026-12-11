from django.core.management.base import BaseCommand
from academics.models import Choice, Course, Question


PROGRAMS = [
    ("GENERAL", "", "RGN (General Nursing)"),
    ("MIDWIFERY", "-M", "RM (Midwifery)"),
    ("COMMUNITY", "-C", "CHN (Community Health)"),
    ("PSYCHIATRIC", "-P", "RPN (Mental Health)"),
    ("NAC", "-NAC", "NAC (Nurse Assistant Clinical)"),
    ("NAP", "-NAP", "NAP (Nurse Assistant Preventive)"),
]

SUBJECTS = [
    {
        "base_code": "SOC-111",
        "title": "Sociology in Health & Nursing",
        "category": "COMMUNITY",
        "description": (
            "Foundations of medical sociology, Ghanaian family and kinship structures, "
            "cultural health beliefs, sick-role behaviour, social determinants of health, "
            "and community health-seeking patterns across Ghana."
        ),
        "questions": [
            (
                "According to Talcott Parsons' concept of the 'sick role', which obligation is expected of an ill patient in a Ghanaian hospital?",
                "Parsons' sick-role theory exempts the patient from normal social duties temporarily, provided they view illness as undesirable and cooperate with qualified health professionals.",
                [
                    ("Seek technically competent medical help and cooperate with prescribed treatment", True),
                    ("Continue full occupational duties without requesting family assistance", False),
                    ("Self-diagnose using herbal remedies before accepting hospital admission", False),
                    ("Refuse all nursing assessments until discharged by family elders", False),
                ],
            ),
            (
                "In many traditional Ghanaian households, delay in consenting to emergency caesarean section or blood transfusion is most commonly linked to which sociological factor?",
                "Extended family and patriarchal/elder decision-making structures often require consultation with family heads or spouses before major medical procedures.",
                [
                    ("Collective family and elder authority in health decision-making", True),
                    ("Complete absence of community health facilities in urban districts", False),
                    ("Lack of national health insurance coverage for emergency care", False),
                    ("Hospital prohibition of family visits during admission", False),
                ],
            ),
            (
                "Which term describes the tendency of a nurse to judge a patient's traditional health practices solely by the standards of the nurse's own culture?",
                "Ethnocentrism is judging another culture's beliefs and health practices using one's own cultural norms as the superior standard.",
                [
                    ("Ethnocentrism", True),
                    ("Cultural relativism", False),
                    ("Social stratification", False),
                    ("Primary socialization", False),
                ],
            ),
            (
                "Which institution serves as the primary agent of socialization where a child first acquires hygiene habits, language, and health attitudes?",
                "The family is the primary agent of socialization responsible for early childhood values, nutrition habits, and health behaviors.",
                [
                    ("The family", True),
                    ("The professional regulatory council", False),
                    ("The tertiary referral hospital", False),
                    ("The workplace trade union", False),
                ],
            ),
            (
                "Social determinants of health in Ghana include all of the following EXCEPT:",
                "Inherited autosomal genetic mutations are biological determinants, whereas income, sanitation, education, and housing are social determinants of health.",
                [
                    ("Inherited sickle cell gene mutation (HbSS)", True),
                    ("Access to safe pipe-borne water and sanitation", False),
                    ("Household income and maternal education level", False),
                    ("Overcrowded urban housing and road infrastructure", False),
                ],
            ),
            (
                "When a patient uses both orthodox hospital antimalarials and licensed herbal preparations concurrently, a culturally competent nurse should:",
                "Non-judgmental assessment of concurrent herbal use prevents herb-drug interactions and builds therapeutic trust without alienating the patient.",
                [
                    ("Explore the exact herbal product non-judgmentally and educate on potential drug interactions", True),
                    ("Reprimand the patient publicly on the ward for patronizing traditional healers", False),
                    ("Discontinue all prescribed hospital medications immediately", False),
                    ("Document the patient as non-compliant and withhold nursing care", False),
                ],
            ),
            (
                "Erving Goffman's sociological concept of 'stigma' most directly explains why patients living with HIV, leprosy, or mental illness in Ghana often:",
                "Social stigma creates a 'spoiled identity', leading patients to conceal symptoms, delay clinic attendance, or default on follow-up care.",
                [
                    ("Delay seeking early hospital care or hide their diagnosis from relatives", True),
                    ("Experience accelerated wound healing during inpatient stay", False),
                    ("Prefer tertiary specialist clinics over community CHPS compounds", False),
                    ("Develop higher immunity against opportunistic infections", False),
                ],
            ),
            (
                "A nuclear family consists of:",
                "A nuclear family comprises two parents (husband and wife) and their biological or adopted children living together.",
                [
                    ("Parents and their dependent children living as a single household unit", True),
                    ("Grandparents, uncles, aunts, cousins, and lineage elders sharing a compound", False),
                    ("Members of a religious or occupational association in an urban community", False),
                    ("Health workers assigned to a sub-district CHPS zone", False),
                ],
            ),
            (
                "Which sociological perspective views illness and health inequalities as arising from unequal distribution of wealth, power, and healthcare resources?",
                "Conflict theory emphasizes how socioeconomic class, power, and unequal resource allocation generate disparities in morbidity and healthcare access.",
                [
                    ("Conflict perspective", True),
                    ("Symbolic interactionism", False),
                    ("Structural functionalism", False),
                    ("Dramaturgical theory", False),
                ],
            ),
            (
                "Medicalization refers to the social process whereby:",
                "Medicalization occurs when human conditions or life events (such as normal childbirth, aging, or behavioral traits) are defined and treated as medical disorders.",
                [
                    ("Non-medical human experiences or conditions become defined and treated as medical problems", True),
                    ("Traditional birth attendants are banned from rural communities", False),
                    ("Nurses prescribe medications without physician oversight", False),
                    ("Hospitals decentralize outpatient clinics into CHPS compounds", False),
                ],
            ),
            (
                "Which factor most strongly improves maternal and child health service utilization among women in rural Ghanaian communities?",
                "Female education and health literacy consistently correlate with higher antenatal attendance, skilled delivery, and childhood immunization uptake.",
                [
                    ("Higher female literacy and maternal health education", True),
                    ("Increasing user fees at district health centres", False),
                    ("Restricting male partner involvement in antenatal clinics", False),
                    ("Locating health facilities far from market centres", False),
                ],
            ),
            (
                "A patient newly diagnosed with tuberculosis refuses to wear a mask in the family compound because neighbors will gossip. The nurse's best sociological intervention is to:",
                "Confidential family counseling and community destigmatization address social fear while protecting household contacts from airborne transmission.",
                [
                    ("Provide private counseling to the patient and key family members on transmission and curable treatment", True),
                    ("Announce the patient's diagnosis to neighbors to enforce isolation", False),
                    ("Discharge the patient without anti-TB starter packs", False),
                    ("Ignore infection prevention measures to avoid upsetting the patient", False),
                ],
            ),
            (
                "In medical sociology, 'illness behavior' refers to:",
                "Illness behavior encompasses how individuals perceive, evaluate, and act upon bodily symptoms, including when and from whom they seek help.",
                [
                    ("The ways people monitor symptoms, interpret them, and take action to seek help", True),
                    ("The microscopic pathology caused by invading bacteria", False),
                    ("Hospital protocols for triaging emergency trauma victims", False),
                    ("Statistical mortality rates compiled by the Ghana Health Service", False),
                ],
            ),
            (
                "Achieved social status in modern Ghanaian society is best illustrated by a person becoming a:",
                "Achieved status is earned through personal effort, education, and merit (such as qualifying as a Registered Nurse), unlike ascribed status at birth.",
                [
                    ("Registered Nurse or Midwife after completing NMTC training and N&MC licensing", True),
                    ("First-born child in a royal lineage", False),
                    ("Member of a specific ethnic clan by birth", False),
                    ("Female or male infant at delivery", False),
                ],
            ),
            (
                "Why is understanding community leadership (Chiefs, Queen Mothers, Assembly Members, and Religious Leaders) essential for nurses in Ghana?",
                "Traditional and civic opinion leaders serve as trusted gatekeepers who mobilize communities for immunization, sanitation, and health education.",
                [
                    ("They act as trusted community gatekeepers who mobilize participation in health programmes", True),
                    ("They are legally authorized to sign hospital surgical consent forms for all adults", False),
                    ("They replace District Directors of Health Services in clinical supervision", False),
                    ("They issue practicing licenses to newly posted nurses", False),
                ],
            ),
        ],
    },
    {
        "base_code": "ETH-111",
        "title": "Nursing Ethics & Professional Conduct",
        "category": "ETHICS",
        "description": (
            "Ethical principles in healthcare (autonomy, beneficence, non-maleficence, justice, "
            "veracity, fidelity), N&MC Ghana Code of Conduct, ICN Code of Ethics for Nurses, "
            "patient confidentiality, advocacy, and ethical dilemma resolution."
        ),
        "questions": [
            (
                "A competent adult patient refuses an elective blood transfusion after receiving full information about the risks and alternatives. Respecting this decision upholds which ethical principle?",
                "Autonomy recognizes the right of a mentally competent adult to make self-determined decisions regarding their own body and medical treatment.",
                [
                    ("Autonomy", True),
                    ("Paternalism", False),
                    ("Fidelity", False),
                    ("Utilitarianism", False),
                ],
            ),
            (
                "The ethical principle of 'non-maleficence' requires the nurse to:",
                "Non-maleficence ('first, do no harm') obligates nurses to avoid inflicting intentional or avoidable injury, such as medication errors or unsafe procedures.",
                [
                    ("Avoid causing preventable harm or injury to the patient", True),
                    ("Distribute ward beds equally regardless of clinical urgency", False),
                    ("Disclose patient records to curious relatives", False),
                    ("Always follow physician orders even when a lethal overdose is written", False),
                ],
            ),
            (
                "A nurse accidentally administers double the prescribed dose of oral antihypertensive medication. Which ethical principle requires the nurse to report the error immediately and honestly?",
                "Veracity (truth-telling) and accountability require immediate, honest reporting of clinical errors so corrective monitoring can protect the patient.",
                [
                    ("Veracity and professional accountability", True),
                    ("Confidentiality", False),
                    ("Cultural relativism", False),
                    ("Vicarious immunity", False),
                ],
            ),
            (
                "Which ethical principle is demonstrated when a nurse returns at the exact promised time to administer breakthrough pain medication to a post-operative patient?",
                "Fidelity means faithfulness to professional promises, commitments, and duties owed to the patient.",
                [
                    ("Fidelity", True),
                    ("Justice", False),
                    ("Non-maleficence", False),
                    ("Altruism", False),
                ],
            ),
            (
                "During an emergency triage at a district hospital, allocating oxygen and resuscitation equipment based on clinical acuity rather than social status reflects which ethical principle?",
                "Distributive justice demands fair, equitable, and impartial allocation of healthcare resources based on clinical need.",
                [
                    ("Justice", True),
                    ("Veracity", False),
                    ("Autonomy", False),
                    ("Beneficence", False),
                ],
            ),
            (
                "Under the N&MC Ghana Code of Conduct, a student nurse who posts a selfie on TikTok with an identifiable ward patient in the background has breached:",
                "Taking or sharing identifiable photographs or videos of patients without explicit consent violates patient privacy and confidentiality.",
                [
                    ("Patient confidentiality and privacy", True),
                    ("The principle of double effect", False),
                    ("Informed surgical consent", False),
                    ("Mandatory disease notification", False),
                ],
            ),
            (
                "In which situation is a nurse ethically and legally justified in breaching patient confidentiality without consent?",
                "Confidentiality may be overridden when disclosure is required by statute (e.g., notifiable infectious diseases, court order) or to prevent serious imminent harm.",
                [
                    ("Reporting a confirmed case of cholera or yellow fever to public health authorities", True),
                    ("Updating a patient's employer about their psychiatric admission", False),
                    ("Discussing a celebrity patient's diagnosis in a commercial trotro", False),
                    ("Sharing HIV test results with a neighbor who asked nicely", False),
                ],
            ),
            (
                "Acting as a 'patient advocate' means the nurse:",
                "Advocacy involves protecting patients' rights, amplifying their voice when vulnerable, and ensuring informed decisions are respected.",
                [
                    ("Protects the patient's rights, safety, and informed choices within the healthcare system", True),
                    ("Makes all medical decisions on behalf of competent patients without asking them", False),
                    ("Defends hospital staff even when negligent care occurred", False),
                    ("Signs consent forms when family members are delayed in traffic", False),
                ],
            ),
            (
                "According to the International Council of Nurses (ICN) Code of Ethics, the nurse's primary professional responsibility is to:",
                "The ICN Code states clearly that the nurse's primary professional responsibility is to people requiring nursing care.",
                [
                    ("People requiring nursing care", True),
                    ("The hospital's financial administrator", False),
                    ("Pharmaceutical company representatives", False),
                    ("Senior medical officers exclusively", False),
                ],
            ),
            (
                "What is the FIRST step in resolving an ethical dilemma on the clinical ward?",
                "Sound ethical decision-making begins with gathering all relevant clinical, legal, and personal facts before identifying options and acting.",
                [
                    ("Gather all relevant clinical, legal, and patient-preference facts", True),
                    ("Immediately escalate the matter to social media", False),
                    ("Impose the nurse's personal religious belief on the patient", False),
                    ("Ignore the dilemma until the next shift arrives", False),
                ],
            ),
            (
                "A nurse notices a colleague diverting injectable pethidine (meperidine) from the ward narcotic cupboard for personal use. The ethical action required is to:",
                "Reporting impaired practice or controlled-drug diversion through proper nursing leadership channels protects patients from unsafe care.",
                [
                    ("Report the observation promptly and factually to the Ward In-Charge / Nurse Manager", True),
                    ("Cover up for the colleague out of friendship", False),
                    ("Falsify the controlled-drug register to balance the count", False),
                    ("Confront the colleague aggressively in front of patients", False),
                ],
            ),
            (
                "Paternalism in healthcare occurs when a clinician:",
                "Paternalism overrides a patient's autonomous wishes 'for their own good', restricting freedom of choice.",
                [
                    ("Overrides a competent patient's wishes claiming it is for the patient's own good", True),
                    ("Explains all treatment benefits and risks clearly before seeking consent", False),
                    ("Supports a patient's request for a second medical opinion", False),
                    ("Maintains strict hand hygiene between patient procedures", False),
                ],
            ),
            (
                "Beneficence is best illustrated by which nursing action?",
                "Beneficence means taking positive, active steps to promote the well-being, comfort, and recovery of the patient.",
                [
                    ("Repositioning an immobile patient every 2 hours to prevent pressure ulcers", True),
                    ("Withholding prognosis information because the nurse feels uncomfortable", False),
                    ("Refusing to care for a patient due to tribal or religious differences", False),
                    ("Leaving side rails down on a confused patient's bed", False),
                ],
            ),
            (
                "Moral distress in nursing most commonly arises when a nurse:",
                "Moral distress occurs when a nurse knows the ethically right action to take but institutional constraints or hierarchy prevent them from doing it.",
                [
                    ("Knows the ethically right action to take but feels prevented by institutional or hierarchical barriers", True),
                    ("Forgets the normal range of adult serum potassium", False),
                    ("Completes a shift handover ten minutes early", False),
                    ("Works in a well-staffed outpatient immunization clinic", False),
                ],
            ),
            (
                "Which behavior demonstrates professional etiquette and integrity by a student nurse during clinical placement?",
                "Wearing proper identification, introducing oneself as a student nurse, and practicing strictly within supervised scope uphold integrity and the Patient's Charter.",
                [
                    ("Wearing valid NMTC ID, introducing oneself as a student nurse, and practicing under supervision", True),
                    ("Introducing oneself as a 'Doctor' to gain faster patient cooperation", False),
                    ("Performing unsupervised invasive procedures beyond training level", False),
                    ("Leaving the ward during shift hours without informing the Ward In-Charge", False),
                ],
            ),
        ],
    },
    {
        "base_code": "LAW-111",
        "title": "Health Law & Nursing Jurisprudence",
        "category": "ETHICS",
        "description": (
            "Ghana Health Professions Regulatory Bodies Act, 2013 (Act 857), Public Health Act 2012 "
            "(Act 851), Mental Health Act 2012 (Act 846), Ghana Health Service Patient's Charter, "
            "informed consent, negligence, malpractice, and legal documentation."
        ),
        "questions": [
            (
                "Which Ghanaian statute establishes and mandates the Nursing and Midwifery Council (N&MC) to regulate nursing and midwifery training, licensing, and discipline?",
                "Part Three of the Health Professions Regulatory Bodies Act, 2013 (Act 857) governs the Nursing and Midwifery Council of Ghana.",
                [
                    ("Health Professions Regulatory Bodies Act, 2013 (Act 857)", True),
                    ("Public Health Act, 2012 (Act 851)", False),
                    ("Mental Health Act, 2012 (Act 846)", False),
                    ("National Health Insurance Act, 2012 (Act 852)", False),
                ],
            ),
            (
                "To succeed in a civil claim of nursing negligence against a practitioner, the plaintiff must establish all four elements: duty of care, breach of duty, causation, and:",
                "Negligence requires proving (1) Duty of care, (2) Breach of standard of care, (3) Causation, and (4) Actual injury or damages suffered.",
                [
                    ("Actual harm or damages suffered by the patient", True),
                    ("Criminal intent to murder the patient", False),
                    ("Approval from the Minister of Health", False),
                    ("Written confession from the Ward In-Charge", False),
                ],
            ),
            (
                "Which intentional tort occurs when a nurse administers an intramuscular injection to a conscious, competent adult who has explicitly refused it?",
                "Battery is intentional, unconsented physical contact with another person, even if intended to help medically.",
                [
                    ("Battery", True),
                    ("Defamation", False),
                    ("Slander", False),
                    ("Malicious prosecution", False),
                ],
            ),
            (
                "Threatening to tie an alert, non-violent patient to the bed rails if they do not swallow their tablets constitutes which tort?",
                "Assault is placing a person in reasonable apprehension or fear of imminent harmful or offensive contact without consent.",
                [
                    ("Assault", True),
                    ("Libel", False),
                    ("Vicarious liability", False),
                    ("Informed consent", False),
                ],
            ),
            (
                "Preventing a medically cleared patient from leaving the hospital ward solely because their relatives have not yet paid the hospital bill constitutes:",
                "Detaining a person unlawfully against their will without legal authority is the tort of false imprisonment.",
                [
                    ("False imprisonment", True),
                    ("Therapeutic quarantine", False),
                    ("Good Samaritan protection", False),
                    ("Contributory negligence", False),
                ],
            ),
            (
                "Under the Ghana Health Service Patient's Charter, who has the primary legal responsibility to explain the nature, risks, and alternatives of a surgical operation before consent is signed?",
                "The clinician/surgeon performing the procedure must explain the procedure, risks, and alternatives; the nurse may witness the patient's voluntary signature.",
                [
                    ("The physician or surgeon performing the procedure", True),
                    ("The ward orderly or security officer", False),
                    ("A first-year student nurse on observation", False),
                    ("The hospital accounts clerk", False),
                ],
            ),
            (
                "An unconscious trauma patient arrives at the Accident & Emergency unit with life-threatening haemorrhage and no relatives present. Surgery proceeds immediately under which legal doctrine?",
                "Implied consent applies in life-threatening emergencies when a patient is incapacitated and immediate intervention is necessary to save life or limb.",
                [
                    ("Implied emergency consent", True),
                    ("Substituted financial consent", False),
                    ("Doctrine of sovereign immunity", False),
                    ("Informed refusal", False),
                ],
            ),
            (
                "Under the legal doctrine of 'respondeat superior' (vicarious liability), an employing hospital may be held civilly liable when:",
                "Vicarious liability holds an employer responsible for negligent acts committed by an employee acting within the course and scope of their employment.",
                [
                    ("A nurse commits negligence while acting within the scope of authorized employment duties", True),
                    ("A nurse commits an off-duty traffic offense in a private car", False),
                    ("A patient refuses discharge advice against medical advice", False),
                    ("A student cheats in an external licensing exam", False),
                ],
            ),
            (
                "Which legal rule governs the correction of a charting error in a patient's nursing notes?",
                "Never erase, white-out, or obliterate medical records. Draw a single line through the error, write 'error', date/time, and sign/initial.",
                [
                    ("Draw a single line through the entry, label it 'error', sign, and record the correct entry with time", True),
                    ("Use correction fluid (Tipp-Ex) so the page looks neat", False),
                    ("Tear out the entire nursing sheet and rewrite the shift notes", False),
                    ("Leave the incorrect medication dose undocumented", False),
                ],
            ),
            (
                "Under Ghana's Health Professions Regulatory Bodies Act, 2013 (Act 857), practicing nursing or midwifery for gain without valid registration and PIN renewal is:",
                "Practicing without registration or a valid Personal Identification Number (PIN) is a statutory offense punishable by fine, imprisonment, or disciplinary sanction.",
                [
                    ("A statutory offense liable to summary conviction, fine, or imprisonment", True),
                    ("Permitted indefinitely after graduating from any NMTC", False),
                    ("Allowed in private clinics without N&MC oversight", False),
                    ("Exempt from disciplinary jurisdiction", False),
                ],
            ),
            (
                "Which Ghanaian law specifically protects the rights of persons with mental disorders and regulates involuntary admission and treatment?",
                "The Mental Health Act, 2012 (Act 846) establishes the Mental Health Authority and safeguards the rights and treatment standards of psychiatric patients.",
                [
                    ("Mental Health Act, 2012 (Act 846)", True),
                    ("Children's Act, 1998 (Act 560)", False),
                    ("Labour Act, 2003 (Act 651)", False),
                    ("Pharmacy Act, 1994 (Act 489)", False),
                ],
            ),
            (
                "Written false statements recorded in a patient's chart or published online that damage a colleague's or patient's reputation constitute:",
                "Defamation in permanent written or published form is libel; spoken defamation is slander.",
                [
                    ("Libel", True),
                    ("Slander", False),
                    ("Battery", False),
                    ("Assault", False),
                ],
            ),
            (
                "A nurse administers a medication despite noticing the prescribed dose is ten times the safe adult maximum, and the patient suffers toxicity. Legally, the nurse is:",
                "Nurses are independently accountable for their own acts and cannot use 'following doctor's orders' as a defense for administering an obviously unsafe dose.",
                [
                    ("Personally liable for negligence because nurses must question unsafe prescriptions", True),
                    ("Completely immune because a medical officer wrote the order", False),
                    ("Protected automatically by the Patient's Charter", False),
                    ("Liable only if the patient's family files a police report within 1 hour", False),
                ],
            ),
            (
                "In nursing jurisprudence, an 'incident report' (occurrence report) should be:",
                "Incident reports are internal quality-and-risk management documents; they must be completed objectively without placing a copy inside the patient's clinical folder.",
                [
                    ("Completed objectively with factual details and filed separately from the patient's clinical chart", True),
                    ("Stapled directly onto the front cover of the patient's clinical folder", False),
                    ("Written with emotional blame against junior staff", False),
                    ("Completed only if a patient dies on the ward", False),
                ],
            ),
            (
                "Under Act 857, within how many days must a registered nurse or midwife notify the N&MC Registrar of a legal change of name or address?",
                "Section 72 of Act 857 requires a registered practitioner to notify the Registrar of a change of name or address within 30 days.",
                [
                    ("Within 30 days of the change", True),
                    ("Within 24 hours of the change", False),
                    ("Only at retirement age", False),
                    ("Within 5 years of the change", False),
                ],
            ),
        ],
    },
    {
        "base_code": "CMS-111",
        "title": "Communicative & Academic Skills",
        "category": "FUNDAMENTALS",
        "description": (
            "Therapeutic nurse-patient communication, active listening, verbal and non-verbal "
            "cues, SBAR clinical handover, barriers to communication, academic essay and care-plan "
            "writing, referencing, and study skills for nursing students."
        ),
        "questions": [
            (
                "Which therapeutic communication technique encourages a newly admitted patient to describe their symptoms in their own words?",
                "Open-ended questions ('Tell me more about what brought you to the hospital today') invite detailed, patient-centered narrative rather than one-word answers.",
                [
                    ("Asking open-ended questions", True),
                    ("Offering false reassurance", False),
                    ("Giving premature personal advice", False),
                    ("Asking rapid closed 'yes/no' questions exclusively", False),
                ],
            ),
            (
                "A preoperative patient says, 'I am terrified I might not wake up from the anaesthesia.' Which response by the nurse is therapeutic?",
                "Acknowledging and exploring the patient's feelings validates their emotion and invites safe discussion without dismissing their fear.",
                [
                    ("'It sounds like you are feeling very anxious about the surgery. Tell me what worries you most.'", True),
                    ("'Don't worry at all, nobody ever has problems with anaesthesia here.'", False),
                    ("'Why are you afraid when the surgeon is very experienced?'", False),
                    ("'Let's talk about your discharge diet instead.'", False),
                ],
            ),
            (
                "In the SOLER framework for active listening during patient interviews, the letter 'O' stands for:",
                "SOLER stands for Sit squarely, Open posture, Lean slightly forward, Eye contact, and Relax.",
                [
                    ("Adopt an Open posture (uncrossed arms and legs)", True),
                    ("Order laboratory investigations immediately", False),
                    ("Observe vital signs from the doorway", False),
                    ("Offer unsolicited advice", False),
                ],
            ),
            (
                "During an urgent phone call to a medical officer about a deteriorating patient, the 'B' in the SBAR clinical handover tool stands for:",
                "SBAR stands for Situation, Background, Assessment, and Recommendation.",
                [
                    ("Background (relevant admission diagnosis, history, and current treatment)", True),
                    ("Bedside medication trolley count", False),
                    ("Billing and NHIS verification", False),
                    ("Blood bank inventory", False),
                ],
            ),
            (
                "Which statement is a non-therapeutic communication block that often makes patients feel defensive?",
                "Asking 'Why' questions ('Why didn't you take your blood pressure tablets?') sounds accusatory and puts the patient on the defensive.",
                [
                    ("'Why did you wait until today before coming to the clinic?'", True),
                    ("'Help me understand what made taking the tablets difficult at home.'", False),
                    ("'You seem upset since the ward round ended.'", False),
                    ("'Let me summarize what you have shared so far to be sure I understood.'", False),
                ],
            ),
            (
                "When communicating with an older patient who has moderate presbycusis (age-related hearing loss), the nurse should:",
                "Facing the patient in good lighting, lowering vocal pitch, and speaking clearly at a moderate pace improve speech comprehension without shouting.",
                [
                    ("Face the patient in good light, speak clearly at a moderate pace, and lower vocal pitch", True),
                    ("Shout loudly directly into the patient's ear from behind", False),
                    ("Cover the mouth while speaking to reduce background echo", False),
                    ("Speak rapidly so the conversation finishes quickly", False),
                ],
            ),
            (
                "Approximately what percentage of interpersonal meaning in face-to-face clinical communication is conveyed through non-verbal cues (body language, tone, facial expression)?",
                "Communication research consistently shows that non-verbal cues (tone, posture, facial expression, touch) account for the majority (roughly 70–93%) of emotional meaning.",
                [
                    ("Over 70% (the majority of emotional and relational meaning)", True),
                    ("Less than 5%", False),
                    ("Exactly 10%", False),
                    ("Zero percent once clinical notes are written", False),
                ],
            ),
            (
                "Which of the following is an example of 'paraphrasing' (restating) during a nursing history interview?",
                "Paraphrasing restates the patient's core message in the nurse's own words to confirm accurate understanding.",
                [
                    ("'So you are saying the chest tightness starts whenever you climb stairs and eases when you rest?'", True),
                    ("'Everything is going to be fine once the doctor sees you.'", False),
                    ("'I also had chest pain last month so I know exactly how you feel.'", False),
                    ("'You must stop worrying about your business right now.'", False),
                ],
            ),
            (
                "In academic writing at Nursing and Midwifery Training Colleges, what is the primary purpose of a thesis statement in an essay introduction?",
                "A thesis statement clearly presents the central argument, focus, and direction of the academic essay.",
                [
                    ("To state the central argument and main focus of the essay clearly", True),
                    ("To list every textbook published in the college library", False),
                    ("To replace the reference list at the end of the paper", False),
                    ("To summarize the marker's grading rubric", False),
                ],
            ),
            (
                "Using another author's exact words or ideas in a nursing seminar paper without proper in-text citation and referencing is known as:",
                "Plagiarism is presenting another person's words, data, or ideas as one's own without proper acknowledgment.",
                [
                    ("Plagiarism", True),
                    ("Paraphrasing", False),
                    ("Peer review", False),
                    ("Executive summarizing", False),
                ],
            ),
            (
                "Which academic reading strategy involves quickly glancing through headings, bold terms, tables, and summaries before deep study?",
                "Skimming (surveying) gives a structural overview of a chapter's main ideas before intensive reading.",
                [
                    ("Skimming (surveying)", True),
                    ("Verbatim memorization", False),
                    ("Passive highlighting", False),
                    ("Proofreading", False),
                ],
            ),
            (
                "Which barrier to effective nurse-patient communication is classified as a 'physiological barrier'?",
                "Severe acute pain, dyspnoea, hearing impairment, or aphasia are physiological barriers originating from the body's physical state.",
                [
                    ("Severe acute pain, dyspnoea, or hearing impairment", True),
                    ("Loud construction noise outside the ward window", False),
                    ("Differences in tribal dialect between nurse and patient", False),
                    ("Lack of privacy curtains around the examination bed", False),
                ],
            ),
            (
                "In clinical documentation, why should subjective patient statements be placed inside quotation marks?",
                "Quoting the patient's exact words preserves accuracy, distinguishes subjective symptoms from nurse interpretation, and protects legal integrity.",
                [
                    ("To distinguish the patient's exact subjective words from the nurse's objective observations", True),
                    ("To make the nursing notes look longer for ward inspection", False),
                    ("To indicate that the statement was unverified gossip", False),
                    ("To exempt the nurse from signing the entry", False),
                ],
            ),
            (
                "When using a lay interpreter (such as a bilingual relative) for a patient who speaks only Ewe or Dagbani, the nurse should:",
                "Addressing the patient directly in short, jargon-free sentences keeps the patient at the center of care and reduces translation distortion.",
                [
                    ("Look at and speak directly to the patient using short, jargon-free sentences", True),
                    ("Speak exclusively to the interpreter and ignore the patient's facial expressions", False),
                    ("Use complex medical abbreviations so the interpreter sounds professional", False),
                    ("Ask a child visitor to interpret sensitive obstetric history", False),
                ],
            ),
            (
                "Which sequence represents the standard structure of a well-organized academic nursing essay?",
                "Academic essays follow a logical progression: Introduction (hook + background + thesis), Body paragraphs (topic sentences + evidence + analysis), Conclusion, and References.",
                [
                    ("Introduction -> Body Paragraphs -> Conclusion -> References", True),
                    ("References -> Conclusion -> Introduction -> Body Paragraphs", False),
                    ("Body Paragraphs -> References -> Title Page -> Introduction", False),
                    ("Abstract -> Bibliography -> Cover Page -> Appendix only", False),
                ],
            ),
        ],
    },
]


class Command(BaseCommand):
    help = "Seed Level 100 Semester 1 courses (Sociology, Ethics, Law, Communicative Skills) across all 6 NMTC programmes."

    def handle(self, *args, **options):
        created_courses = 0
        updated_courses = 0
        created_questions = 0

        for program_code, suffix, program_label in PROGRAMS:
            for subj in SUBJECTS:
                code = f"{subj['base_code']}{suffix}"
                course, c_created = Course.objects.update_or_create(
                    code=code,
                    level=100,
                    defaults={
                        "title": subj["title"],
                        "description": f"[{program_label} • Level 100 Semester 1] {subj['description']}",
                        "category": subj["category"],
                        "program": program_code,
                        "semester": "S1",
                        "is_published": True,
                    },
                )
                if c_created:
                    created_courses += 1
                else:
                    updated_courses += 1

                for q_text, q_rationale, choices in subj["questions"]:
                    question, q_created = Question.objects.get_or_create(
                        course=course,
                        text=q_text,
                        defaults={
                            "rationale": q_rationale,
                            "is_published": True,
                            "review_status": "APPROVED",
                        },
                    )
                    if q_created:
                        created_questions += 1
                        for pos, (c_text, is_corr) in enumerate(choices, start=1):
                            Choice.objects.create(
                                question=question,
                                text=c_text,
                                is_correct=is_corr,
                                rationale=q_rationale if is_corr else "",
                                position=pos,
                            )
                    else:
                        if not question.is_published or question.review_status != "APPROVED":
                            question.is_published = True
                            question.review_status = "APPROVED"
                            question.save(update_fields=["is_published", "review_status"])

        self.stdout.write(
            self.style.SUCCESS(
                f"NMTC Level 100 Sem 1 expansion complete: {created_courses} courses created, "
                f"{updated_courses} updated, {created_questions} new approved MCQs seeded."
            )
        )
