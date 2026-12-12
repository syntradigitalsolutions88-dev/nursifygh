"""Idempotent Wave 1b expansion seeder for B.Sc. HIM Level 200 S1 (248 neutral MCQs)."""

from __future__ import annotations

import re

from django.core.management.base import BaseCommand
from django.db import transaction

from academics.models import Choice, Course, Question

NURSING_BLOCK_RE = re.compile(
    r"\b(n&mc|nmc|nurse|nurses|nursing|midwife|midwives|midwifery|"
    r"rgn|rpn|chn|nac|nap|nanda|care plan|care plans|bedside|"
    r"ward round|student nurse|registered nurse|patient/family-centred care study)\b",
    re.IGNORECASE,
)

# Format: code -> list of (question_text, [opt_a, opt_b, opt_c, opt_d], correct_idx, rationale)
WAVE1B_BANK: dict[str, list[tuple[str, list[str], int, str]]] = {
    "BHIM 209": [
        (
            "Which statement best distinguishes an Electronic Health Record (EHR) from an Electronic Medical Record (EMR)?",
            [
                "An EMR covers only pharmacy stock, while an EHR tracks hospital payroll",
                "An EHR is longitudinal and shareable across multiple health facilities, whereas an EMR stays mainly within one facility",
                "An EMR uses cloud servers, while an EHR must remain offline on a single PC",
                "There is no difference; both terms strictly refer to scanned paper folders",
            ],
            1,
            "An EMR digitizes clinical charts inside a single clinic or hospital; an EHR supports longitudinal, interoperable sharing across providers and facilities.",
        ),
        (
            "In Ghana's public health system, what is DHIMS2 primarily used for?",
            [
                "Capturing individual patient X-ray DICOM files in real time",
                "Running payroll and HR recruitment for district hospitals",
                "Aggregating, analyzing, and reporting routine district and facility health indicators",
                "Replacing hospital billing software for NHIS card printing",
            ],
            2,
            "DHIMS2 (built on DHIS2) aggregates routine facility statistics such as morbidity, immunization, and maternal health indicators for national reporting.",
        ),
        (
            "What is the primary role of a hospital EMR platform like LHIMS at the Records Unit?",
            [
                "Managing real-time ambulance GPS fuel budgets",
                "Registering patients, requesting services, updating demographics, and retrieving clinical histories electronically",
                "Designing public health billboards for disease campaigns",
                "Compressing video files for teleconferencing only",
            ],
            1,
            "LHIMS handles core electronic patient workflows including registration, service routing, demographic updates, and global record search.",
        ),
        (
            "In a relational database table for patient records, which property defines a Primary Key?",
            [
                "It can contain duplicate values for family members sharing a phone number",
                "It must remain blank for newly registered patients until discharge",
                "It uniquely identifies each row and cannot contain NULL values",
                "It stores only descriptive text longer than 255 characters",
            ],
            2,
            "A primary key guarantees entity integrity by uniquely identifying every record without allowing duplicates or NULLs.",
        ),
        (
            "How does a Foreign Key support relational database design in a health records system?",
            [
                "It encrypts patient passwords automatically during login",
                "It links a record in one table to the primary key of another table to maintain referential integrity",
                "It deletes older visits automatically after 30 days",
                "It converts numeric fields into alphabetical strings",
            ],
            1,
            "Foreign keys establish relationships across normalized tables (e.g., linking Visits.patient_id to Patients.id) and prevent orphan records.",
        ),
        (
            "What is the main goal of database normalization in health information systems?",
            [
                "Increasing duplicate storage so backups look larger",
                "Removing all primary keys to speed up manual typing",
                "Reducing data redundancy and preventing insertion, update, and deletion anomalies",
                "Converting SQL tables into flat paper tally sheets",
            ],
            2,
            "Normalization structures tables cleanly to minimize duplicate data and keep updates consistent across the database.",
        ),
        (
            "Which SQL clause filters rows returned by a SELECT query to show only NHIS-insured visits?",
            ["ORDER BY", "WHERE", "GROUP BY", "ALTER TABLE"],
            1,
            "The WHERE clause filters individual rows based on a condition such as insurance_type = 'NHIS'.",
        ),
        (
            "A records officer wants the total number of outpatient visits per clinic department using SQL. Which clause pairs with COUNT(*)?",
            ["GROUP BY department", "DROP TABLE department", "UPDATE department", "CREATE INDEX department"],
            0,
            "GROUP BY groups rows sharing the same department value so aggregate functions like COUNT(*) return totals per group.",
        ),
        (
            "What does a SQL INNER JOIN return when linking a Patients table and a Visits table on patient_id?",
            [
                "Only patients who have never visited the hospital",
                "Only rows where matching patient_id values exist in both tables",
                "All tables in the database regardless of column names",
                "Duplicate copies of every column with NULL values",
            ],
            1,
            "INNER JOIN returns only records that have a matching join key in both tables.",
        ),
        (
            "A monthly report omits sex and age group for 18 malaria cases. Which dimension of data quality is compromised?",
            ["Timeliness", "Completeness", "Accessibility", "Portability"],
            1,
            "Completeness measures whether all required data elements and records are fully captured without missing entries.",
        ),
        (
            "A facility submits its June DHIMS2 report three weeks past the monthly deadline. Which data quality dimension failed?",
            ["Timeliness", "Precision", "Granularity", "Integrity"],
            0,
            "Timeliness requires health data to be collected, reported, and available within the scheduled decision-making window.",
        ),
        (
            "Entering a patient's age as 240 years instead of 24 years directly violates which data quality dimension?",
            ["Accuracy", "Confidentiality", "Scalability", "Availability"],
            0,
            "Accuracy means recorded values faithfully reflect the true real-world clinical or demographic fact.",
        ),
        (
            "An OPD register records 420 cases while the monthly summary form sent to the district reports 395 cases. Which data quality dimension is violated?",
            ["Consistency", "Interoperability", "Usability", "Redundancy"],
            0,
            "Consistency checks that identical metrics agree across source registers, electronic tools, and summary reports.",
        ),
        (
            "Which network type connects workstations, printers, and servers inside a single hospital building or campus?",
            ["WAN", "LAN", "PAN", "GAN"],
            1,
            "A Local Area Network (LAN) covers a confined geographical site such as a hospital building or campus.",
        ),
        (
            "Linking a regional hospital in Sunyani with district hospitals across multiple cities uses which network classification?",
            ["LAN", "PAN", "WAN", "SAN"],
            2,
            "A Wide Area Network (WAN) spans broad geographical areas across towns, regions, or countries.",
        ),
        (
            "A high-speed network interconnecting clinics and public health offices across one metropolitan city is called a:",
            ["MAN", "PAN", "BAN", "VLAN"],
            0,
            "A Metropolitan Area Network (MAN) bridges multiple buildings across a single city or municipality.",
        ),
        (
            "In a star network topology, what happens if a single workstation's Ethernet cable is cut?",
            [
                "The entire hospital network stops immediately",
                "Only that single workstation loses connectivity while others keep operating",
                "All switches switch permanently into bus mode",
                "Every connected printer deletes its firmware",
            ],
            1,
            "Because each node connects independently to a central switch or hub, a single drop-cable failure isolates only that node.",
        ),
        (
            "Which physical network topology offers the highest fault tolerance by providing multiple redundant paths between nodes?",
            ["Bus", "Ring", "Mesh", "Daisy-chain"],
            2,
            "Mesh topologies interconnect nodes with redundant links so traffic reroutes automatically if a link fails.",
        ),
        (
            "What is the major single-point-of-failure weakness of a traditional linear bus topology?",
            [
                "A break in the main backbone cable disrupts communication for the whole segment",
                "It requires an expensive fiber core router at every desk",
                "It cannot transmit data across more than two meters",
                "Every PC must act as a DNS authority",
            ],
            0,
            "All nodes share one central coaxial backbone cable; severing it brings down the network segment.",
        ),
        (
            "In a logical ring topology, how does data travel between computers?",
            [
                "Randomly broadcasting via satellite dish",
                "Sequentially from one node to the next in a closed loop until reaching its destination",
                "Exclusively over Bluetooth pairing",
                "Through printed barcodes scanned at each desk",
            ],
            1,
            "Each node in a ring connects to two neighbors, passing frames sequentially around the closed loop.",
        ),
        (
            "Why must web-based health portals use HTTPS instead of plain HTTP?",
            [
                "HTTPS automatically diagnoses patient illnesses",
                "HTTPS encrypts data in transit using TLS so credentials and records cannot be read by eavesdroppers",
                "HTTP refuses to run on Windows laptops",
                "HTTPS eliminates the need for usernames and passwords",
            ],
            1,
            "HTTPS wraps HTTP in TLS encryption, protecting confidentiality and integrity during transmission.",
        ),
        (
            "How does TCP differ from UDP in healthcare network communication?",
            [
                "TCP guarantees reliable, ordered packet delivery via handshakes and acknowledgments",
                "TCP sends packets faster by never checking for dropped data",
                "UDP requires physical serial cables only",
                "TCP works only for voice calls, never for EHR records",
            ],
            0,
            "TCP is connection-oriented and verifies delivery and ordering, making it ideal for EHR transactions and file transfers.",
        ),
        (
            "Which network protocol translates human-readable domain names like portal.hospital.gh into IP addresses?",
            ["SMTP", "DHCP", "DNS", "ARP"],
            2,
            "The Domain Name System (DNS) resolves domain names to numeric IP addresses.",
        ),
        (
            "A newly plugged-in records desk laptop receives its IP address automatically without manual entry. Which protocol handled this?",
            ["FTP", "DHCP", "ICMP", "POP3"],
            1,
            "Dynamic Host Configuration Protocol (DHCP) dynamically assigns IP addresses, subnet masks, and gateways.",
        ),
        (
            "Which protocol is used specifically for sending outgoing email messages from a client to a mail server?",
            ["SMTP", "DNS", "SSH", "RDP"],
            0,
            "Simple Mail Transfer Protocol (SMTP) handles outbound email transmission between servers and clients.",
        ),
        (
            "When transferring monthly DHIMS2 export backups securely over a network, why is SFTP preferred over plain FTP?",
            [
                "SFTP encrypts both authentication and transferred files over SSH",
                "FTP cannot transfer files larger than 10 KB",
                "SFTP prints paper receipts automatically",
                "FTP works only on wireless networks",
            ],
            0,
            "Plain FTP sends credentials and data in cleartext, whereas SFTP tunnels them securely over SSH.",
        ),
        (
            "Which modern healthcare interoperability standard uses REST APIs and JSON/XML resources to exchange clinical data between apps?",
            ["MP4", "HL7 FHIR", "TIFF", "FAT32"],
            1,
            "HL7 FHIR (Fast Healthcare Interoperability Resources) enables lightweight, API-based clinical data exchange.",
        ),
        (
            "Which global standard governs the storage and transmission of medical imaging files such as X-rays, CT, and MRI scans?",
            ["DICOM", "CSV", "ASCII", "YAML"],
            0,
            "DICOM (Digital Imaging and Communications in Medicine) bundles image pixels with patient and scan metadata.",
        ),
        (
            "Malware that locks a hospital's EHR server by encrypting files and demanding cryptocurrency for the decryption key is called:",
            ["Adware", "Ransomware", "Cookie tracker", "Patch"],
            1,
            "Ransomware denies access by encrypting files and extorting payment; offline backups are the primary recovery defense.",
        ),
        (
            "A records clerk receives a fake email claiming to be IT support asking them to enter their LHIMS password on a lookalike site. What attack is this?",
            ["DDoS", "Phishing", "Defragmentation", "Overclocking"],
            1,
            "Phishing uses deceptive messages and spoofed links to socially engineer users into disclosing credentials.",
        ),
        (
            "How does a computer worm primarily differ from a classic file-infecting virus?",
            [
                "A worm self-replicates across networks independently without attaching to a host file",
                "A virus can only infect routers, never laptops",
                "A worm improves system speed during backups",
                "A virus cannot spread via USB drives",
            ],
            0,
            "Worms exploit network vulnerabilities to propagate autonomously without requiring users to open an infected host file.",
        ),
        (
            "A free spreadsheet utility secretly installs a backdoor allowing attackers to view patient exports. What malware type is this?",
            ["Trojan horse", "Firewall", "VPN", "UPS"],
            0,
            "A Trojan disguises malicious functionality inside seemingly legitimate software.",
        ),
        (
            "Software that silently monitors keystrokes and browsing activity to steal credentials without the user's knowledge is:",
            ["Spyware", "Hypervisor", "Compiler", "Driver"],
            0,
            "Spyware (including keyloggers) secretly observes user behavior and exfiltrates sensitive data.",
        ),
        (
            "Ensuring that only authorized clinical and records staff can view a patient's HIV status illustrates which CIA triad pillar?",
            ["Availability", "Confidentiality", "Elasticity", "Latency"],
            1,
            "Confidentiality prevents unauthorized disclosure of sensitive health information.",
        ),
        (
            "Hash checksums verifying that a lab result file was not altered during transfer uphold which CIA triad pillar?",
            ["Integrity", "Availability", "Virtualization", "Topology"],
            0,
            "Integrity protects data accuracy and ensures unauthorized or accidental modification is prevented or detected.",
        ),
        (
            "Deploying dual power supplies and backup servers so clinicians can access records during a power outage supports:",
            ["Availability", "Obfuscation", "Normalization", "Anonymization"],
            0,
            "Availability ensures systems and records remain accessible to authorized users whenever needed.",
        ),
        (
            "Under the 3-2-1 backup rule for hospital records, what does the '1' stand for?",
            [
                "One password shared across all staff",
                "At least one backup copy stored offsite (or air-gapped from the main network)",
                "Backing up only one day per month",
                "Using only one hard drive total",
            ],
            1,
            "3-2-1 means 3 copies total, on 2 different storage media types, with 1 copy kept offsite against fire, theft, or ransomware.",
        ),
        (
            "Granting a receptionist access to patient scheduling but blocking access to edit physician diagnoses is an example of:",
            ["Role-Based Access Control (RBAC)", "Brute-force access", "Open wireless bridging", "Data mining"],
            0,
            "RBAC enforces least privilege by assigning system permissions strictly according to each staff member's job role.",
        ),
        (
            "SMS appointment reminders and mother-to-child health tips sent directly to mobile phones are examples of:",
            ["mHealth", "PACS imaging", "LAN switching", "BIOS flashing"],
            0,
            "mHealth (mobile health) leverages mobile devices, apps, and SMS to deliver health information and support care.",
        ),
        (
            "Requiring both a staff password and a time-based code from a phone app to log into an EHR implements:",
            ["Multi-factor authentication (MFA)", "Single sign-out", "Plaintext hashing", "Anonymous browsing"],
            0,
            "MFA combines independent factors (something you know plus something you have or are) to block stolen-password logins.",
        ),
    ],
    "BHIM 213": [
        (
            "A household consisting only of two parents and their biological or adopted children is classified as:",
            ["An extended family", "A nuclear family", "A communal household", "A foster cluster"],
            1,
            "A nuclear family contains one or two parents living with their dependent children without other relatives in the core unit.",
        ),
        (
            "Grandparents, uncles, aunts, and cousins residing together under one compound exemplify which family structure?",
            ["Nuclear", "Extended", "Single-parent", "Empty-nest"],
            1,
            "An extended family unites multiple generations or collateral relatives sharing social, economic, or caregiving roles.",
        ),
        (
            "When two previously married parents marry and bring children from earlier relationships into one household, it forms a:",
            ["Blended (reconstituted) family", "Extended lineage", "Institutional household", "Primary peer group"],
            0,
            "A blended or stepfamily combines partners and children from one or both prior unions.",
        ),
        (
            "Which family structure is headed by one mother or father raising dependent children alone due to bereavement, separation, or choice?",
            ["Cohabiting couple", "Single-parent family", "Extended clan", "Multi-couple compound"],
            1,
            "Single-parent families rely on one primary parent for day-to-day financial and emotional care.",
        ),
        (
            "In Duvall's Family Life Cycle, Stage 1 focuses on which core developmental task?",
            [
                "Adjusting to retirement and bereavement",
                "Establishing a mutually satisfying marriage and adapting to pregnancy readiness",
                "Launching adult children into independent living",
                "Managing adolescent identity conflicts",
            ],
            1,
            "Duvall's Beginning Families stage centers on couple bonding, kin relationships, and planning for potential parenthood.",
        ),
        (
            "In Duvall's framework, the 'launching center' stage occurs when:",
            [
                "The first child begins preschool",
                "Young adult children leave home for work, school, or marriage",
                "A couple first gets engaged",
                "Infants transition to solid foods",
            ],
            1,
            "The launching stage spans from the departure of the oldest child until the youngest leaves home.",
        ),
        (
            "Which prenatal stage spans roughly from fertilization through the end of week 2 (implantation)?",
            ["Fetal stage", "Embryonic stage", "Germinal stage", "Neonatal stage"],
            2,
            "The germinal stage covers rapid cell division (zygote -> blastocyst) and implantation into the uterine wall.",
        ),
        (
            "During which prenatal period does major organogenesis occur, creating the highest vulnerability to teratogens?",
            ["Embryonic stage (weeks 3-8)", "Germinal stage (weeks 0-2)", "Post-term stage (after 42 weeks)", "Late fetal stage (weeks 32-40)"],
            0,
            "Because major organs and body systems differentiate during weeks 3-8, teratogens cause the most severe structural defects then.",
        ),
        (
            "From week 9 of pregnancy until birth, the developing baby is referred to as a fetus because:",
            [
                "Fertilization occurs during week 9",
                "Organs formed earlier now undergo rapid growth, refinement, and functional maturation",
                "The placenta detaches during week 9",
                "Bone growth stops completely",
            ],
            1,
            "The fetal stage is characterized by growth in body size and functional maturation of already-formed organ systems.",
        ),
        (
            "Under the WHO antenatal care (ANC) 8-contact model, when should a pregnant woman ideally make her first contact?",
            ["At 36 weeks", "Within the first 12 weeks of gestation", "Only when labor begins", "At 28 weeks"],
            1,
            "Early first-trimester contact (≤12 weeks) enables baseline screening, dating, supplementation, and timely risk detection.",
        ),
        (
            "Which symptom during pregnancy is a danger sign requiring immediate medical evaluation?",
            [
                "Mild ankle fatigue after standing long hours",
                "Vaginal bleeding, severe headache with blurred vision, or convulsions",
                "Slight increase in appetite in the second trimester",
                "Mild morning hunger before breakfast",
            ],
            1,
            "Bleeding, severe headache/visual changes (possible preeclampsia), and convulsions threaten maternal and fetal survival.",
        ),
        (
            "What does exclusive breastfeeding for the first 6 months mean?",
            [
                "Breast milk plus small sips of plain water during hot afternoons",
                "Breast milk only, with no other liquids or solids except prescribed vitamins, ORS, or medicines",
                "Breast milk mixed with thin porridge from month 3",
                "Infant formula alternating equally with breast milk from birth",
            ],
            1,
            "WHO and Ghana Health Service recommend breast milk alone for 0-6 months—even water increases infection risk.",
        ),
        (
            "Why is colostrum, the thick yellowish milk produced in the first days after birth, especially valuable?",
            [
                "It replaces all future childhood vaccines permanently",
                "It is rich in immunoglobulins (especially IgA) that protect the newborn's gut and immune system",
                "It contains high levels of table salt for hydration",
                "It should be discarded because it is spoiled milk",
            ],
            1,
            "Colostrum acts as the baby's first natural immunization, delivering antibodies, white cells, and concentrated nutrition.",
        ),
        (
            "At what age should safe, nutrient-dense complementary foods be introduced alongside continued breastfeeding?",
            ["2 months", "4 months", "6 months", "18 months"],
            2,
            "At 6 months, breast milk alone no longer meets growing energy, iron, and zinc demands, so complementary foods begin.",
        ),
        (
            "Which clinical sign most classically helps distinguish kwashiorkor from marasmus in under-five malnutrition?",
            [
                "Bilateral pitting edema (swelling) of the feet and legs",
                "Improved appetite and rapid weight gain",
                "High bone density on X-ray",
                "Early eruption of permanent teeth",
            ],
            0,
            "Kwashiorkor presents with bilateral pitting edema, apathy, and skin/hair changes linked to acute severe protein deficiency.",
        ),
        (
            "In children aged 6 to 59 months, a Mid-Upper Arm Circumference (MUAC) reading below 11.5 cm (red zone) indicates:",
            ["Optimal nutrition", "Overweight status", "Severe Acute Malnutrition (SAM) needing urgent referral", "Mild seasonal weight loss only"],
            2,
            "MUAC < 11.5 cm classifies Severe Acute Malnutrition; 11.5-12.4 cm (yellow) indicates Moderate Acute Malnutrition.",
        ),
        (
            "Under Ghana Health Service's official Childhood Immunisation Schedule, which vaccines are given at birth?",
            [
                "Measles-Rubella 1 and Yellow Fever",
                "BCG (intradermal, right upper arm) and OPV0 (oral)",
                "Pentavalent 1 and Rotavirus 1",
                "Men A and HPV",
            ],
            1,
            "GHS schedules BCG (0.05 ml intradermal, right upper arm) and OPV0 at birth for early TB and polio protection.",
        ),
        (
            "According to Ghana's routine EPI schedule, the first doses of DPT-HepB-Hib (Pentavalent), PCV, and Rotavirus vaccines are given at:",
            ["Birth", "6 weeks", "6 months", "9 months"],
            1,
            "The primary infant series (Penta 1, OPV1, PCV1, Rota 1) starts at 6 weeks of age.",
        ),
        (
            "At 14 weeks on Ghana's immunisation schedule, which inactivated vaccine is administered alongside Penta 3, OPV3, and PCV3?",
            ["IPV 1 (intramuscular, right thigh)", "Yellow Fever", "Measles-Rubella 2", "HPV"],
            0,
            "GHS adds IPV 1 (intramuscular, right thigh) at 14 weeks to boost protection against poliovirus.",
        ),
        (
            "Which two live vaccines are administered subcutaneously at 9 months in Ghana's routine EPI schedule?",
            [
                "BCG and OPV0",
                "Measles-Rubella 1 (left upper arm) and Yellow Fever (right upper arm)",
                "Pentavalent 3 and PCV 3",
                "Men A and HPV",
            ],
            1,
            "At 9 months, children receive MR1 (left upper arm) and Yellow Fever (right upper arm), both subcutaneously.",
        ),
        (
            "Under Ghana's routine schedule, what vaccines are due at 18 months of age?",
            [
                "BCG and Rota 1",
                "Measles-Rubella 2 and Men A",
                "Malaria Vaccine 1 and Vitamin A 100,000 IU",
                "OPV0 and Pentavalent 1",
            ],
            1,
            "At 18 months, Ghana schedules the second dose of Measles-Rubella (MR2) and Meningococcal A (Men A).",
        ),
        (
            "In Ghana's Childhood Immunisation Schedule, the first three doses of the malaria vaccine are given at:",
            ["Birth, 6 weeks, and 10 weeks", "6 months, 7 months, and 9 months", "12 months, 18 months, and 24 months", "9 years only"],
            1,
            "GHS schedules Malaria Vaccine doses 1, 2, and 3 at 6, 7, and 9 months (0.5 ml IM, left thigh).",
        ),
        (
            "How does the routine Vitamin A capsule dose change from 6 months to 12 months in Ghana?",
            [
                "200,000 IU at 6 months, dropping to 100,000 IU at 12 months",
                "100,000 IU at 6 months, increasing to 200,000 IU at 12 months",
                "50,000 IU at both ages",
                "Vitamin A is never given before age 5",
            ],
            1,
            "Ghana Health Service administers 100,000 IU at 6 months and 200,000 IU from 12 months onward.",
        ),
        (
            "At what age does Ghana's routine Childhood Immunisation Schedule list the HPV vaccine (0.5 ml IM, right upper arm)?",
            ["9 months", "18 months", "5 years", "9 years"],
            3,
            "GHS lists HPV vaccine at 9 years to protect against human papillomavirus infection before exposure.",
        ),
        (
            "What is the standard cold-chain refrigerator storage temperature range for most routine vaccines at a health facility?",
            ["-20 °C to -15 °C", "+2 °C to +8 °C", "+15 °C to +25 °C", "+30 °C to +37 °C"],
            1,
            "Most EPI vaccines stay potent within +2 °C to +8 °C; both heat and accidental freezing can ruin potency.",
        ),
        (
            "On a Vaccine Vial Monitor (VVM), when MUST a vaccine vial be discarded immediately?",
            [
                "When the inner square is completely white and lighter than the outer circle",
                "When the inner square matches the color of, or is darker than, the outer circle",
                "Whenever the label is slightly damp on the outside",
                "Exactly 5 minutes after opening the refrigerator door",
            ],
            1,
            "When the heat-sensitive inner square reaches or exceeds the outer circle's color, cumulative heat exposure has reached the discard point.",
        ),
        (
            "Which parenting style combines high warmth and emotional support with clear, consistent, age-appropriate rules?",
            ["Authoritarian", "Authoritative", "Permissive", "Uninvolved"],
            1,
            "Authoritative parenting balances responsiveness and structure, consistently linked with strong adolescent competence.",
        ),
        (
            "A parent enforces strict unquestioned obedience with harsh punishment and little emotional warmth. Which style is this?",
            ["Authoritative", "Authoritarian", "Permissive", "Democratic"],
            1,
            "Authoritarian parenting is high-demand, low-warmth, discouraging dialogue or autonomy.",
        ),
        (
            "A caregiver is warmly affectionate but sets almost no rules, limits, or consistent consequences. Which parenting style is this?",
            ["Permissive (indulgent)", "Authoritarian", "Uninvolved", "Structured"],
            0,
            "Permissive parenting provides high responsiveness with very low behavioral control.",
        ),
        (
            "Parents who show minimal emotional warmth and little supervision or involvement exemplify:",
            ["Authoritative parenting", "Permissive parenting", "Uninvolved (neglectful) parenting", "Collaborative parenting"],
            2,
            "Uninvolved parenting lacks both responsiveness and clear expectations, placing children at highest developmental risk.",
        ),
        (
            "In the GATHER approach to family planning counseling, what does the letter 'G' instruct the counselor to do?",
            ["Guess the client's preferred method", "Greet the client respectfully to build rapport and trust", "Give only pills without discussion", "Gather relatives to vote"],
            1,
            "G stands for Greet—establishing a warm, private, respectful opening builds trust.",
        ),
        (
            "In GATHER counseling, what is the purpose of the 'A' (Ask) step?",
            [
                "Ask open-ended questions about the client's needs, goals, concerns, and reproductive history",
                "Assign a method without listening",
                "Ask for the client's social media passwords",
                "Ask the client to memorize anatomy terms first",
            ],
            0,
            "Active listening and open-ended questioning reveal what the client truly wants and any medical/social concerns.",
        ),
        (
            "In GATHER counseling, the 'T' (Tell) step focuses on:",
            [
                "Telling the client they must stop having children",
                "Telling the client clear, unbiased facts about available contraceptive methods tailored to their needs",
                "Threatening penalties for missing visits",
                "Telling the client's partner without consent",
            ],
            1,
            "T supplies relevant, accurate information on suitable options so the client can make an informed choice.",
        ),
        (
            "In GATHER counseling, what does the 'H' (Help) step accomplish?",
            [
                "Helps the client freely choose the method that best fits their lifestyle and health",
                "Hands out random expired samples",
                "Hides possible side effects",
                "Halts the session abruptly",
            ],
            0,
            "H guides informed decision-making without pressuring the client toward one preferred method.",
        ),
        (
            "In GATHER counseling, the 'E' (Explain) step ensures the counselor:",
            [
                "Explains and demonstrates correct use, possible side effects, warning signs, and STI protection",
                "Enters personal opinions about family size",
                "Ends counseling without instructions",
                "Erases the client's file",
            ],
            0,
            "E verifies the client understands how to use the chosen method safely and what to do if side effects occur.",
        ),
        (
            "In GATHER counseling, what does the final letter 'R' stand for?",
            ["Reject", "Return (schedule follow-up and invite the client back anytime)", "Restrict", "Repeat penalties"],
            1,
            "R schedules a return/follow-up visit and reassures clients they can return sooner for questions or method switching.",
        ),
        (
            "What is the standard denominator for the Maternal Mortality Ratio (MMR)?",
            ["Per 1,000 total population", "Per 100,000 live births", "Per 10,000 pregnancies", "Per 100 hospital beds"],
            1,
            "MMR expresses maternal deaths (during pregnancy or within 42 days of termination) per 100,000 live births.",
        ),
        (
            "The Infant Mortality Rate (IMR) measures deaths of children under 1 year of age per:",
            ["1,000 live births", "100,000 total adults", "1,000 stillbirths", "10,000 households"],
            0,
            "IMR = (deaths under age 1 year / live births in the same year) × 1,000.",
        ),
        (
            "Which age group is captured by the Under-5 Mortality Rate (U5MR)?",
            [
                "Live-born children dying before reaching their 5th birthday per 1,000 live births",
                "Children aged 5 to 9 years only",
                "Adolescents aged 10 to 19 years",
                "Newborns dying only within 24 hours",
            ],
            0,
            "U5MR measures the probability of dying between birth and exactly 5 years of age, expressed per 1,000 live births.",
        ),
        (
            "Which ethical principle ensures a couple selects a family planning method voluntarily without pressure or financial incentives?",
            ["Coercion", "Informed choice", "Paternalism", "Deception"],
            1,
            "Informed choice requires complete, understandable facts plus freedom from pressure or coercion.",
        ),
    ],
    "BHIM 211": [
        (
            "In medical terminology, what makes up a 'combining form'?",
            ["Prefix plus suffix", "Word root plus a combining vowel (usually 'o')", "Two suffixes joined together", "An abbreviation plus a number"],
            1,
            "A combining form is written as root/o (e.g., cardi/o) to connect cleanly with suffixes or other roots.",
        ),
        (
            "What does the surgical suffix '-ectomy' mean, as in appendectomy?",
            ["Surgical incision into", "Surgical removal or excision", "Creation of a new opening", "Visual inspection"],
            1,
            "'-ectomy' denotes total or partial surgical removal (appendectomy = excision of the appendix).",
        ),
        (
            "Which meaning matches the suffix '-otomy', as in tracheotomy?",
            ["Cutting into / making a surgical incision", "Permanent surgical removal", "Surgical crushing", "Plastic repair"],
            0,
            "'-otomy' means surgical incision into an organ or structure without removing it.",
        ),
        (
            "What does the suffix '-ostomy' signify, as in colostomy?",
            ["Temporary pain", "Surgical creation of an artificial opening", "Inflammation of a gland", "Hardening of tissue"],
            1,
            "'-ostomy' denotes forming a permanent or semi-permanent opening (stoma).",
        ),
        (
            "A patient undergoes 'rhinoplasty'. What does the suffix '-plasty' indicate?",
            ["Diagnostic puncture", "Surgical repair or reconstruction", "Suturing of a muscle", "Excessive bleeding"],
            1,
            "'-plasty' means surgical reconstruction or repair (rhinoplasty = nose repair).",
        ),
        (
            "Which surgical suffix means suturing or stitching, as in herniorrhaphy?",
            ["-pexy", "-rrhaphy", "-tripsy", "-centesis"],
            1,
            "'-rrhaphy' denotes surgical suturing of a tear or defect.",
        ),
        (
            "The term 'nephropexy' refers to which procedure on a kidney?",
            ["Surgical fixation to anchor it in position", "Removal of the kidney", "Crushing a kidney stone", "Recording kidney blood pressure"],
            0,
            "'-pexy' means surgical fixation or suspension of an organ.",
        ),
        (
            "In 'thoracentesis', what does the suffix '-centesis' describe?",
            ["Surgical puncture to aspirate fluid", "Visualizing the throat with a scope", "Cutting ribs in half", "Measuring lung temperature"],
            0,
            "'-centesis' means surgical puncture into a body cavity to withdraw fluid.",
        ),
        (
            "What does the suffix '-tripsy' mean in the term 'lithotripsy'?",
            ["Surgical crushing or breaking apart", "Rapid heart rate", "Bone softening", "Surgical tying off"],
            0,
            "'-tripsy' denotes crushing (lithotripsy crushes kidney or gallstones).",
        ),
        (
            "What does the diagnostic suffix '-scopy' mean, as in colonoscopy?",
            ["Surgical removal", "Visual examination using a viewing instrument", "Blood transfusion", "X-ray printout"],
            1,
            "'-scopy' refers to direct visual inspection using a scope.",
        ),
        (
            "The medical term 'hepatomegaly' describes:",
            ["Inflammation of the heart", "Abnormal enlargement of the liver", "Pain in the stomach", "Shrinkage of the spleen"],
            1,
            "hepat/o (liver) + -megaly (enlargement) = abnormally enlarged liver.",
        ),
        (
            "Which suffix indicates inflammation, as in gastritis and arthritis?",
            ["-osis", "-itis", "-oma", "-algia"],
            1,
            "'-itis' universally denotes inflammation of the named structure.",
        ),
        (
            "Which suffix generally means an 'abnormal condition', as in cyanosis or necrosis?",
            ["-osis", "-otomy", "-gram", "-meter"],
            0,
            "'-osis' refers to an abnormal condition or state (often non-inflammatory or cellular).",
        ),
        (
            "In 'neuropathy', what does the suffix '-pathy' mean?",
            ["Fear of", "Disease or disorder", "Instrument for cutting", "Flow or discharge"],
            1,
            "'-pathy' designates disease or abnormal functioning (neuropathy = nerve disease).",
        ),
        (
            "A patient reports 'neuralgia'. What does the suffix '-algia' indicate?",
            ["Paralysis", "Pain", "Swelling", "Bleeding"],
            1,
            "'-algia' denotes pain (neuralgia = pain along a nerve path).",
        ),
        (
            "The prefix 'brady-' in 'bradycardia' means:",
            ["Fast", "Slow", "Irregular", "Absent"],
            1,
            "'brady-' means slow; bradycardia is an abnormally slow heart rate.",
        ),
        (
            "Which prefix means 'fast' or 'rapid', as in tachypnea?",
            ["brady-", "tachy-", "hypo-", "eu-"],
            1,
            "'tachy-' denotes rapid/fast rate (tachypnea = rapid breathing).",
        ),
        (
            "What does the prefix 'dys-' mean in terms such as dysphagia and dysuria?",
            ["Above normal", "Painful, difficult, or abnormal", "Before birth", "Around"],
            1,
            "'dys-' indicates bad, painful, difficult, or impaired function.",
        ),
        (
            "How does 'hyperglycemia' differ from 'hypoglycemia'?",
            [
                "Hyper- means deficient/low; hypo- means excessive/high",
                "Hyper- means excessive/above normal; hypo- means below normal/deficient",
                "Both prefixes mean completely normal",
                "Hyper- refers to oxygen while hypo- refers to water",
            ],
            1,
            "'hyper-' denotes above normal/excessive, whereas 'hypo-' denotes below normal/deficient.",
        ),
        (
            "What does the prefix 'peri-' mean in 'pericardium'?",
            ["Inside", "Around or surrounding", "Beneath", "Away from"],
            1,
            "'peri-' means surrounding (pericardium = sac surrounding the heart).",
        ),
        (
            "The prefix 'sub-' in 'subcutaneous' means:",
            ["Above", "Below or beneath", "Across", "Between"],
            1,
            "'sub-' means under/beneath (subcutaneous = beneath the skin).",
        ),
        (
            "Which body organ corresponds to the combining form 'cardi/o'?",
            ["Liver", "Heart", "Kidney", "Brain"],
            1,
            "'cardi/o' refers to the heart (e.g., cardiology, electrocardiogram).",
        ),
        (
            "The combining form 'hepat/o' refers to which organ?",
            ["Stomach", "Pancreas", "Liver", "Lung"],
            2,
            "'hepat/o' means liver (e.g., hepatitis, hepatoma).",
        ),
        (
            "Which combining form means 'kidney'?",
            ["nephr/o", "pneum/o", "derm/o", "my/o"],
            0,
            "'nephr/o' (and 'ren/o') denotes the kidney (e.g., nephritis, nephrolithiasis).",
        ),
        (
            "Both 'pneum/o' and 'pulmon/o' primarily relate to which anatomical system?",
            ["Respiratory (lungs/air)", "Skeletal", "Reproductive", "Endocrine"],
            0,
            "'pneum/o' means lung or air, and 'pulmon/o' specifically means lung.",
        ),
        (
            "The combining form 'gastr/o' refers to the:",
            ["Small intestine", "Stomach", "Esophagus", "Bladder"],
            1,
            "'gastr/o' means stomach (e.g., gastritis, gastroscopy).",
        ),
        (
            "In 'osteoporosis' and 'osteoarthritis', what does 'oste/o' mean?",
            ["Muscle", "Cartilage", "Bone", "Tendon"],
            2,
            "'oste/o' denotes bone tissue.",
        ),
        (
            "Which combining form denotes 'blood', as in hematology?",
            ["hemat/o", "hist/o", "hydr/o", "lip/o"],
            0,
            "'hemat/o' (or 'hem/o') means blood.",
        ),
        (
            "The term 'encephalitis' describes inflammation of the:",
            ["Spinal cord", "Brain", "Eye", "Ear"],
            1,
            "'encephal/o' denotes the brain (inside the head).",
        ),
        (
            "What organ is removed during a 'cholecystectomy'?",
            ["Urinary bladder", "Gallbladder", "Spleen", "Thyroid gland"],
            1,
            "'cholecyst/o' means gallbladder ('chole-' = bile, 'cyst/o' = sac).",
        ),
        (
            "Which linking rule governs the combining vowel 'o' when attaching a suffix?",
            [
                "Always drop 'o' before consonants and keep it before vowels",
                "Keep 'o' when the suffix starts with a consonant; usually drop 'o' when the suffix starts with a vowel",
                "Never use 'o' in any surgical term",
                "Replace 'o' with 'x' in all plural terms",
            ],
            1,
            "Example: gastr/o + -scopy -> gastroscopy (consonant); gastr/o + -itis -> gastritis (vowel).",
        ),
        (
            "Which anatomical directional term means 'toward the front surface of the body'?",
            ["Posterior (dorsal)", "Anterior (ventral)", "Distal", "Medial"],
            1,
            "Anterior (ventral) refers to the front aspect of the body in anatomical position.",
        ),
        (
            "In anatomical terminology, the wrist is ______ to the elbow.",
            ["proximal", "distal", "superior", "medial"],
            1,
            "Distal means farther from the trunk or point of attachment; the wrist lies farther from the shoulder than the elbow.",
        ),
        (
            "Which directional term means 'toward the head' or upper part of the body?",
            ["Inferior (caudal)", "Superior (cranial)", "Lateral", "Superficial"],
            1,
            "Superior (cranial) indicates position higher or closer to the head.",
        ),
        (
            "Which anatomical plane divides the body vertically into left and right portions?",
            ["Transverse plane", "Sagittal plane", "Coronal plane", "Oblique plane"],
            1,
            "A sagittal plane runs front-to-back vertically, separating left and right sides (midsagittal = equal halves).",
        ),
        (
            "Which plane divides the body vertically into anterior (front) and posterior (back) parts?",
            ["Coronal (frontal) plane", "Transverse (axial) plane", "Midsagittal plane", "Horizontal plane"],
            0,
            "The coronal/frontal plane divides the body into front and back sections.",
        ),
        (
            "A urinalysis report notes 'hematuria'. What does this finding mean?",
            ["Sugar in the urine", "Blood in the urine", "Absence of urine", "Painful swallowing"],
            1,
            "hemat- (blood) + -uria (urine condition) = presence of blood in the urine.",
        ),
        (
            "What does the clinical term 'dyspnea' describe?",
            ["Difficult or labored breathing", "Rapid heart contraction", "Loss of appetite", "Normal calm breathing"],
            0,
            "dys- (difficult) + -pnea (breathing) = shortness of breath or labored breathing.",
        ),
    ],
    "BHIM 205": [
        (
            "In critical thinking, what defines an argument?",
            [
                "Two people shouting angrily at each other",
                "A set of statements in which one or more premises are offered to support a conclusion",
                "A single unanswered question on an exam",
                "An emotional slogan without any reasons",
            ],
            1,
            "An argument consists of premise(s) providing reasons or evidence intended to justify a conclusion.",
        ),
        (
            "Which group consists exclusively of premise indicator words?",
            [
                "Therefore, thus, hence, consequently",
                "Because, since, given that, as shown by",
                "Perhaps, maybe, sometimes, rarely",
                "Hello, however, although, instead",
            ],
            1,
            "Premise indicators introduce the reasons/evidence supporting a claim.",
        ),
        (
            "Which list contains standard conclusion indicator words?",
            [
                "Because, for, since, in view of",
                "Therefore, thus, hence, accordingly",
                "Whereas, although, even if, unless",
                "First, meanwhile, similarly, likewise",
            ],
            1,
            "Conclusion indicators signal the claim that follows from the premises.",
        ),
        (
            "What distinguishes a proposition (statement) from a question or command?",
            [
                "A proposition can be evaluated as either true or false",
                "A proposition always ends in an exclamation mark",
                "A proposition can only contain numbers",
                "A command is always true and false simultaneously",
            ],
            0,
            "Only declarative assertions capable of being true or false qualify as propositions.",
        ),
        (
            "In a linked (dependent) premise structure, what happens if one premise is removed?",
            [
                "The remaining premise loses its ability to support the conclusion adequately on its own",
                "The conclusion becomes stronger automatically",
                "Both premises turn into questions",
                "The argument changes into a command",
            ],
            0,
            "Dependent premises work together as a team; removing one breaks the inferential bridge to the conclusion.",
        ),
        (
            "What characterizes independent (convergent) premises?",
            [
                "Each premise provides separate, standalone support for the conclusion even if the other fails",
                "Neither premise relates to the conclusion",
                "Removing one premise destroys all remaining support",
                "They must contradict each other",
            ],
            0,
            "Independent premises reinforce a conclusion along separate logical pathways.",
        ),
        (
            "An unstated belief that must be true for a speaker's premise to support their conclusion is called an:",
            ["Implicit assumption", "Explicit citation", "Typographical error", "Dictionary gloss"],
            0,
            "Implicit (hidden) assumptions fill unstated gaps between stated premises and conclusions.",
        ),
        (
            "When is a deductive argument considered 'valid'?",
            [
                "When everyone in the room agrees emotionally",
                "When it is impossible for the premises to be true and the conclusion false at the same time",
                "When the conclusion happens to be popular online",
                "When it uses at least five statistics",
            ],
            1,
            "Validity is strictly about logical structure: truth of premises guarantees truth of the conclusion.",
        ),
        (
            "What two conditions make a deductive argument 'sound'?",
            [
                "It is persuasive and emotionally moving",
                "It is deductively valid AND all of its premises are actually true",
                "It is long and uses Latin words",
                "Its conclusion is stated first and repeated twice",
            ],
            1,
            "Soundness = Validity + True Premises. A valid argument with a false premise is valid but unsound.",
        ),
        (
            "How is an inductive argument evaluated rather than as 'valid' or 'invalid'?",
            ["As strong or weak (based on probability)", "As loud or quiet", "As legal or illegal", "As formal or poetic"],
            0,
            "Inductive arguments support conclusions probabilistically—making them strong or weak, not deductively airtight.",
        ),
        (
            "An inductive argument that is strong AND has all actually true premises is termed:",
            ["Sound", "Cogent", "Circular", "Equivocal"],
            1,
            "Cogency is the inductive counterpart to deductive soundness (strong + all true premises).",
        ),
        (
            "Identify the valid deductive pattern: 'If a record is locked, unauthorized staff cannot open it. This record is locked. Therefore, unauthorized staff cannot open it.'",
            ["Modus Ponens", "Modus Tollens", "Affirming the consequent", "Straw man"],
            0,
            "Modus Ponens follows: If P then Q; P; therefore Q.",
        ),
        (
            "Identify the valid form: 'If the server is online, users can log in. Users cannot log in. Therefore, the server is not online.'",
            ["Modus Ponens", "Modus Tollens", "Hasty generalization", "Denying the antecedent"],
            1,
            "Modus Tollens follows: If P then Q; not Q; therefore not P.",
        ),
        (
            "Why is 'If it rains, the road is wet. The road is wet. Therefore, it rained.' invalid?",
            [
                "It commits the formal fallacy of affirming the consequent (a water truck could have wet the road)",
                "It is a valid Modus Ponens argument",
                "It uses persuasive definition",
                "It commits ad hominem",
            ],
            0,
            "Affirming the consequent confuses a sufficient condition with the only possible cause.",
        ),
        (
            "In rhetoric, appealing to a speaker's credibility, qualifications, and integrity is called:",
            ["Pathos", "Logos", "Ethos", "Bathos"],
            2,
            "Ethos establishes trustworthiness and authority of the communicator.",
        ),
        (
            "A campaign ad showing a weeping family solely to stir sympathy before presenting data relies mainly on:",
            ["Logos", "Pathos", "Ethos", "Modus Tollens"],
            1,
            "Pathos appeals to audience emotions such as pity, fear, anger, or hope.",
        ),
        (
            "Citing verified incidence rates, cost tables, and consistent reasoning relies primarily on:",
            ["Logos", "Pathos", "Ridicule", "Stereotyping"],
            0,
            "Logos persuades through structured logic, verifiable evidence, and quantitative reasoning.",
        ),
        (
            "What is the 'denotation' of a word?",
            [
                "Its literal, dictionary definition",
                "The slang meaning used only among teenagers",
                "Its emotional positive or negative overtone",
                "An exaggerated metaphor",
            ],
            0,
            "Denotation is the objective, literal reference of a term.",
        ),
        (
            "What does a word's 'connotation' capture?",
            [
                "Its exact syllable count",
                "The emotional, cultural, or evaluative associations attached to the word",
                "Its grammatical tense only",
                "Its spelling in British English",
            ],
            1,
            "Words with similar denotations (e.g., 'frugal' vs 'stingy') carry very different connotations.",
        ),
        (
            "Saying someone 'passed away' instead of 'died' to soften emotional harshness is a:",
            ["Dysphemism", "Euphemism", "Hyperbole", "Red herring"],
            1,
            "Euphemisms substitute mild, polite phrasing for blunt or distressing words.",
        ),
        (
            "Referring to a public clinic's modest waiting room as a 'filthy death trap' uses a:",
            ["Euphemism", "Dysphemism", "Syllogism", "Analogy"],
            1,
            "Dysphemisms deliberately choose harsh, negative terms to provoke disapproval.",
        ),
        (
            "Defining 'taxation' as 'legalized theft by lazy politicians' is an example of a:",
            ["Lexical definition", "Persuasive definition", "Ostensive definition", "Precising definition"],
            1,
            "A persuasive definition inserts emotionally loaded slant to shape attitudes under the guise of defining.",
        ),
        (
            "Saying a major payroll glitch was 'merely a tiny hiccup' uses which slanting device?",
            ["Downplayer", "Equivocation", "Proof surrogate", "Sound deduction"],
            0,
            "Downplayers (e.g., 'merely', 'just', 'so-called') minimize the seriousness or significance of something.",
        ),
        (
            "Assuming that every young student in a hostel is careless simply because two students missed a deadline illustrates:",
            ["Stereotyping", "Valid deduction", "Logos", "Sound reasoning"],
            0,
            "A stereotype applies an oversimplified, rigid assumption to an entire group.",
        ),
        (
            "Dismissing a statistician's clean report by saying 'Don't trust her—she has ugly handwriting and dresses poorly' commits:",
            ["Ad hominem (abusive)", "Straw man", "Post hoc", "Division"],
            0,
            "Ad hominem attacks irrelevant personal traits of the speaker instead of evaluating their argument.",
        ),
        (
            "When told smoking harms health, a doctor replies 'Why should I listen to you when you drink too much?' This commits:",
            ["Tu quoque ('you too' fallacy)", "Composition", "Amphiboly", "Modus Ponens"],
            0,
            "Tu quoque deflects criticism by accusing the critic of hypocrisy instead of addressing whether the claim is true.",
        ),
        (
            "Your opponent says 'We should audit overtime claims.' You reply 'So you want to fire every hardworking worker!' This is:",
            ["Straw man", "Appeal to pity", "Equivocation", "Begging the question"],
            0,
            "Straw man exaggerates or distorts an opponent's real view into an absurd version that is easier to knock down.",
        ),
        (
            "During a debate on hospital data errors, a manager changes the subject to praise the new painted parking lot. Which fallacy is this?",
            ["Red herring", "False dilemma", "Slippery slope", "Appeal to ignorance"],
            0,
            "Red herring diverts attention away from the actual issue using an irrelevant topic.",
        ),
        (
            "Using a famous footballer's endorsement to prove an antibiotic cures malaria commits:",
            ["Appeal to unqualified authority", "Valid deduction", "Causal proof", "Modus Tollens"],
            0,
            "Expertise in sports does not confer authority in pharmacology or infectious disease.",
        ),
        (
            "Interviewing two unhappy customers and declaring 'Every customer in Berekum hates this shop' commits:",
            ["Hasty generalization", "Circular reasoning", "Composition", "False cause"],
            0,
            "Hasty generalization draws a sweeping conclusion from a sample that is far too small or biased.",
        ),
        (
            "Saying 'Either you pass with straight A's or your entire future is ruined' commits:",
            ["False dilemma (false dichotomy)", "Equivocation", "Tu quoque", "Red herring"],
            0,
            "A false dilemma wrongly ignores realistic middle options between two extreme choices.",
        ),
        (
            "'The clinic report is 100% accurate because every number inside it is free from error.' This reasoning commits:",
            ["Begging the question (circular reasoning)", "Straw man", "Appeal to force", "Division"],
            0,
            "The premise simply restates the conclusion using different words instead of offering independent proof.",
        ),
        (
            "'I wore a blue shirt on Monday and then passed my quiz, so the blue shirt caused me to pass.' This commits:",
            ["Post hoc ergo propter hoc", "Ad hominem", "Composition", "False dilemma"],
            0,
            "Post hoc assumes causation purely because one event happened before another.",
        ),
        (
            "'If we let students turn in one assignment late, soon nobody will study, exams will collapse, and society will fail.' This commits:",
            ["Slippery slope", "Appeal to authority", "Equivocation", "Valid induction"],
            0,
            "Slippery slope predicts an unlikely chain of extreme disasters without evidence for each step.",
        ),
        (
            "'Nobody has proven ghosts do not exist, so ghosts must exist.' This commits:",
            ["Appeal to ignorance (ad ignorantiam)", "Bandwagon", "Straw man", "Tu quoque"],
            0,
            "Lack of disproof does not constitute positive proof that a claim is true.",
        ),
        (
            "'Millions of TikTok users swear this herbal mix cures everything, so it must be scientifically valid.' This commits:",
            ["Bandwagon (ad populum)", "Modus Ponens", "Division", "Valid sampling"],
            0,
            "Popularity alone never establishes factual or scientific truth.",
        ),
        (
            "'Only man is rational. No woman is a man. Therefore, no woman is rational.' This exploits the fallacy of:",
            ["Equivocation", "Hasty generalization", "Appeal to pity", "False cause"],
            0,
            "Equivocation shifts the meaning of 'man' mid-argument (humanity vs adult male).",
        ),
        (
            "'Every single brick in this wall weighs less than 2 kg, so the entire wall must weigh less than 2 kg.' This commits:",
            ["Fallacy of composition", "Fallacy of division", "Red herring", "Post hoc"],
            0,
            "Composition mistakenly transfers a property of individual parts to the whole structure.",
        ),
        (
            "If event X is a NECESSARY condition for event Y, what must be true?",
            [
                "Y cannot happen without X",
                "Whenever X occurs, Y always happens automatically",
                "X and Y never occur in the same week",
                "X prevents Y from ever happening",
            ],
            0,
            "A necessary condition is strictly required for an outcome (e.g., oxygen is necessary for ordinary fire, though oxygen alone doesn't start fire).",
        ),
        (
            "If event A is a SUFFICIENT condition for event B, what follows?",
            [
                "The presence of A guarantees that B occurs",
                "B can never occur from any other cause",
                "A prevents B from occurring",
                "A is impossible to observe",
            ],
            0,
            "A sufficient condition guarantees the effect (though other causes might also produce B independently).",
        ),
    ],
    "BCOH 203": [
        (
            "In what month and year did Rev. Dr. Andrew Jack Foster arrive in Ghana to pioneer formal Deaf education?",
            ["March 1945", "June 1957", "October 1968", "January 1975"],
            1,
            "Rev. Dr. Andrew Foster arrived in Ghana in June 1957, launching formal education for Deaf learners in West Africa.",
        ),
        (
            "Where did Andrew Foster open the very first school for the Deaf in West Africa in 1957?",
            ["Tamale", "Osu, Accra", "Takoradi", "Bolgatanga"],
            1,
            "The Ghana Mission School for the Deaf initially operated in a borrowed classroom in Osu, Accra in 1957.",
        ),
        (
            "To which town did the early Ghana Mission School for the Deaf relocate in 1959 to establish boarding facilities?",
            ["Mampong-Akwapim", "Berekum", "Cape Coast", "Ho"],
            0,
            "In 1959, the school moved from Osu to Mampong-Akwapim, making residential boarding feasible for pupils across Ghana.",
        ),
        (
            "Who served as an early Deaf student representative, later taught, and became the first President of GNAD (1968-1977)?",
            ["Dr. Seth Tetteh Ocloo", "Henry D. Cobblah", "Kofi Annan", "Dr. Kwame Nkrumah"],
            0,
            "Dr. Seth Tetteh Ocloo transitioned from student representative to educator and served as GNAD's inaugural president.",
        ),
        (
            "In what year was the Ghana National Association of the Deaf (GNAD) established?",
            ["1957", "1968", "1985", "1996"],
            1,
            "GNAD was founded in 1968 as the national advocacy body representing Deaf Ghanaians.",
        ),
        (
            "Which statement accurately describes the origin of Ghanaian Sign Language (GSL)?",
            [
                "It is a direct word-for-word translation of Twi speech only",
                "It grew from Andrew Foster's total communication model blending American Sign Language with indigenous Ghanaian signs",
                "It was invented exclusively by British colonial engineers in 1901",
                "It uses no facial expressions or hand movements",
            ],
            1,
            "GSL developed heavily from ASL introduced by Andrew Foster while evolving alongside indigenous signs and local Deaf community usage.",
        ),
        (
            "Which five basic phonological parameters form every sign in GSL?",
            [
                "Volume, pitch, accent, spelling, punctuation",
                "Handshape, location, movement, palm orientation, and non-manual markers",
                "Noun, verb, adverb, comma, period",
                "Standing, walking, waving, blinking, smiling only",
            ],
            1,
            "Every sign combines handshape, location, movement, palm orientation, and non-manual markers (NMMs).",
        ),
        (
            "Two signs that share four identical parameters and differ in only ONE parameter (e.g., location or movement) are called:",
            ["Synonyms", "Minimal pairs", "Homophones", "Acronyms"],
            1,
            "Changing a single parameter creates a minimal pair with a completely distinct meaning.",
        ),
        (
            "Which hand should you consistently use for one-handed signs and fingerspelling?",
            [
                "Switch hands randomly on every letter",
                "Your dominant hand consistently",
                "Always your left hand even if right-handed",
                "Both hands simultaneously for single letters",
            ],
            1,
            "Consistency with your dominant hand prevents visual confusion and speeds comprehension.",
        ),
        (
            "What is the best pacing strategy for clear fingerspelling, especially with beginners or names?",
            [
                "Race as fast as possible without pauses",
                "Maintain a steady, clear, moderately slow rhythm with brief pauses between words",
                "Bouncing your arm widely across the room on every letter",
                "Holding your fingers behind your shoulder",
            ],
            1,
            "Smooth, clear, even pacing with word breaks matters far more than raw speed.",
        ),
        (
            "When fingerspelling double letters (such as 'LL' in HELLO), standard practice is to:",
            [
                "Spell the whole word twice",
                "Give a slight sideways slide or small crisp bounce rather than holding motionless",
                "Stop signing and spell orally",
                "Snap your fingers loudly",
            ],
            1,
            "A small bounce or lateral slide clearly signals repeated consecutive letters.",
        ),
        (
            "In standard sign language glossing notation, how are individual sign glosses written?",
            ["all lowercase", "UPPERCASE LETTERS", "italicized superscripts", "inside parentheses only"],
            1,
            "Sign language glosses use UPPERCASE (e.g., YESTERDAY I GO HOSPITAL) to distinguish glossed signs from spoken English.",
        ),
        (
            "In glossing notation, what does writing letters separated by hyphens (such as Y-A-M-F-O) indicate?",
            [
                "The word is yelled angrily",
                "The word is fingerspelled letter by letter",
                "The word should be whispered",
                "The sign is omitted",
            ],
            1,
            "Hyphenated uppercase letters denote fingerspelling.",
        ),
        (
            "Where are non-manual markers (such as `whq`, `ynq`, or `neg`) written in standard sign glossing?",
            ["Hidden in a footnote", "On a horizontal line directly ABOVE the relevant uppercase glosses", "Written backwards inside quotes", "Underlined in red below the page"],
            1,
            "NMM lines sit above the glosses they span to show exact grammatical timing.",
        ),
        (
            "Which non-manual marker accompanies a Yes/No question in GSL?",
            [
                "Furrowed eyebrows and leaning backward",
                "Raised eyebrows with a slight forward head/body tilt",
                "Closing both eyes tightly",
                "Rapidly shaking the head side to side",
            ],
            1,
            "Raised eyebrows mark Yes/No questions as well as topics and conditional clauses.",
        ),
        (
            "Which eyebrow position marks a WH-question (WHO, WHAT, WHERE, WHEN, WHY, HOW) in GSL?",
            ["Raised wide high", "Furrowed/lowered eyebrows with slight forward tilt", "Completely neutral with eyes shut", "Smiling without looking at the listener"],
            1,
            "Furrowed eyebrows distinguish WH-questions from Yes/No questions.",
        ),
        (
            "Which non-manual marker grammatically conveys negation alongside or even without the sign NOT?",
            ["Side-to-side headshake", "Repeated nodding up and down", "Winking one eye", "Shrugging shoulders upward only"],
            0,
            "A steady side-to-side headshake negates the clause it accompanies.",
        ),
        (
            "In topic-comment (topicalized) GSL sentence structure, how is the topic marked?",
            [
                "Signed at the very end with hands behind the back",
                "Placed first in the sentence with raised eyebrows before the comment",
                "Always fingerspelled three times",
                "Whispered orally instead of signed",
            ],
            1,
            "Topicalization fronts the main topic (eyebrows raised) followed by the comment about it.",
        ),
        (
            "Where do time signs (such as YESTERDAY, TOMORROW, NEXT-WEEK) usually appear in a GSL sentence?",
            ["At the very beginning to establish time frame", "Always after the final question mark", "Only inside written captions", "Never signed"],
            0,
            "Establishing tense/time first sets the timeline for every subsequent verb in the utterance.",
        ),
        (
            "On the sign language timeline (time axis) running through the body, where is the PAST signed?",
            ["Over/behind the shoulder", "Directly in front of the waist", "Far forward ahead of the chest", "Near the ankles"],
            0,
            "Past moves backward behind the shoulder; present sits right in front; future extends forward.",
        ),
        (
            "Setting up an absent person at a specific point in signing space and referring back by pointing there is called:",
            ["Spatial indexing (referencing)", "Echoing", "Mirroring error", "Metaphor clipping"],
            0,
            "Maintaining consistent spatial loci keeps pronouns and verb direction clear across discourse.",
        ),
        (
            "Which is the culturally respectful way to get the attention of a Deaf patient who is not facing you?",
            [
                "Shout their name loudly behind them",
                "Gently tap their shoulder or wave softly in their peripheral vision",
                "Grab both wrists firmly",
                "Throw a small pen near their foot",
            ],
            1,
            "Gentle shoulder tapping, waving in view, or flicking a room light switch are respectful Deaf-culture norms.",
        ),
        (
            "During a signed conversation, why is maintaining eye contact essential?",
            [
                "It shows cultural disrespect if you blink",
                "Breaking eye contact breaks the grammatical channel and signals you stopped listening",
                "Sign language requires looking at your own fingertips constantly",
                "It helps you hear background noise better",
            ],
            1,
            "Because GSL is a visual language including facial grammar, looking away literally cuts off communication.",
        ),
        (
            "What is the polite Deaf-culture norm if you MUST walk through the space between two people signing?",
            [
                "Duck low, crawl slowly, and wave hands wildly for 30 seconds",
                "Walk briskly straight through at normal height with a brief polite gesture/nod",
                "Stand frozen directly between them blocking their view",
                "Tap both speakers repeatedly on the head",
            ],
            1,
            "Walking straight through briskly minimizes visual interruption; crouching or hesitating blocks them longer.",
        ),
        (
            "When communicating with a Deaf patient through a sign language interpreter at a clinic, where should you look and speak?",
            [
                "Directly at the interpreter saying 'Tell him...'",
                "Directly at the Deaf patient using first/second person ('How are you feeling?')",
                "Down at your computer monitor only",
                "At the receptionist behind the counter",
            ],
            1,
            "The interpreter is a bridge; eye contact and direct address always belong to the Deaf patient.",
        ),
        (
            "Why should hospital staff NOT rely on lip-reading alone during clinical consultations?",
            [
                "Most speech sounds look identical or hidden on lips, and face masks obscure mouth shapes entirely",
                "Deaf patients automatically read 100% of medical Latin on lips",
                "Lip-reading violates hospital fire codes",
                "Only children can lip-read",
            ],
            0,
            "Roughly 30% of English speech sounds are distinctly visible on lips—far too risky for critical medical facts.",
        ),
        (
            "Which phrasing is respectful and preferred when referring to Deaf individuals in health records and interactions?",
            ["Deaf and dumb", "Deaf-mute", "Deaf or Hard of Hearing", "Hearing invalid"],
            2,
            "'Deaf' or 'Hard of Hearing' respects dignity and autonomy; 'dumb' and 'mute' are outdated and offensive.",
        ),
        (
            "In Deaf studies, what does capital-'D' 'Deaf' emphasize compared to lowercase-'d' 'deaf'?",
            [
                "Upper-case D highlights cultural and linguistic identity within the Deaf community",
                "Upper-case D refers only to elderly patients",
                "Lower-case d means the person uses GSL fluently",
                "There is no recognized distinction in Deaf studies",
            ],
            0,
            "Deaf (capital D) signals shared language, culture, and community; deaf (lowercase) denotes audiological hearing status.",
        ),
        (
            "Which core ethical duty binds a professional sign language interpreter inside a hospital consultation?",
            [
                "Giving personal herbal treatment advice",
                "Confidentiality, accuracy, and neutrality without inserting personal opinions",
                "Sharing unusual diagnoses with friends after work",
                "Summarizing only half of the doctor's instructions",
            ],
            1,
            "Interpreters facilitate faithful, confidential communication without assuming clinical authority or breaching privacy.",
        ),
        (
            "Why is relying on a young relative or untrained friend to interpret sensitive diagnoses discouraged?",
            [
                "It risks confidentiality breaches, emotional bias, omission of embarrassing facts, and medical misinterpretation",
                "Trained interpreters charge lower bus fares",
                "Family members never know sign language",
                "Relatives are legally barred from hospitals",
            ],
            0,
            "Family interpreting undermines patient privacy and clinical accuracy during complex or distressing news.",
        ),
        (
            "In GSL, handshapes used to depict an object's size, shape, position, or path of movement are known as:",
            ["Classifiers", "Apostrophes", "Prefixes", "Tenses"],
            0,
            "Classifiers act as visual pronouns conveying spatial layout, shape, and movement.",
        ),
        (
            "Verbs such as GIVE, HELP, and ASK that change direction in space to show who acts on whom are called:",
            ["Directional (agreement) verbs", "Passive adjectives", "Frozen nouns", "Silent fingerspells"],
            0,
            "Directional verbs move from the subject's spatial locus directly toward the object's locus.",
        ),
        (
            "How do many noun-verb pairs sharing the same handshape and location differ in movement?",
            [
                "Nouns often use short, repeated movements while verbs use larger or single continuous movements",
                "Verbs are signed behind the back",
                "Nouns are always fingerspelled",
                "There is never a movement contrast",
            ],
            0,
            "Example: CHAIR (noun, repeated short tap) vs SIT (verb, single firm motion).",
        ),
        (
            "When is fingerspelling most appropriately used in everyday GSL?",
            [
                "For every word instead of learning signs",
                "For proper names, specific locations, acronyms, and specialized terms lacking an established sign",
                "Only when signing numbers 1 to 5",
                "Only to end a sentence",
            ],
            1,
            "Fingerspelling supplements lexical signs for names, places, brands, and technical terms.",
        ),
        (
            "Besides conveying emotion, what vital grammatical role do non-manual markers play in GSL?",
            [
                "They mark sentence types (questions/negation), topic boundaries, and adverbial intensity",
                "They replace every handshape in a paragraph",
                "They only occur when telling jokes",
                "They indicate microphone battery status",
            ],
            0,
            "NMMs serve essential syntactic and morphological functions, not merely facial mood.",
        ),
        (
            "Where is the comfortable primary 'signing space' located during natural conversation?",
            [
                "Roughly from just above the head down to the waist, within relaxed shoulder width",
                "Strictly inside the pockets",
                "Fully stretched above arm's length overhead",
                "Directly beside the knees",
            ],
            0,
            "Keeping signs in front of the torso and face allows receivers to read hands and facial NMMs simultaneously.",
        ),
        (
            "In which town is the Ashanti School for the Deaf located?",
            ["Obuasi", "Jamasi", "Bekwai", "Mampong-Akwapim"],
            1,
            "Ashanti School for the Deaf is situated at Jamasi in the Sekyere South District of the Ashanti Region.",
        ),
        (
            "Savelugu School for the Deaf serves learners in which part of Ghana?",
            ["Volta Region", "Western Region", "Northern Region", "Central Region"],
            2,
            "Savelugu School for the Deaf is located in Savelugu in Ghana's Northern Region.",
        ),
        (
            "Where is the Tetteh-Ocloo State School for the Deaf situated?",
            ["Adjei Kojo, Accra", "Kibi", "Wa", "Hohoe"],
            0,
            "Tetteh-Ocloo State School for the Deaf operates at Adjei Kojo in the Greater Accra Region.",
        ),
        (
            "Which town hosts the Demonstration School for the Deaf in Ghana's Eastern Region?",
            ["Koforidua", "Mampong-Akwapim", "Inchaban", "Swedru"],
            1,
            "The Demonstration School for the Deaf (and Secondary Technical for the Deaf) sits at Mampong-Akwapim.",
        ),
    ],
    "BHIM 215": [
        (
            "Before clicking 'New Patient' in LHIMS, what MUST a records trainee do first?",
            [
                "Assign a brand-new random folder number immediately",
                "Perform a global search using name, phone number, or ID to prevent creating duplicate records",
                "Ask the patient to wait outside for two hours",
                "Print a blank discharge summary",
            ],
            1,
            "Global search protects the Master Patient Index by confirming whether the patient already has an existing record.",
        ),
        (
            "Why does a hospital assign one permanent Unique Patient Identifier (folder number) under a unit numbering system?",
            [
                "So all visits, diagnoses, and admissions across years stay linked inside one longitudinal record",
                "So patients get a fresh number on every single clinic day",
                "To make filing shelves grow twice as fast",
                "To hide previous allergies from clinicians",
            ],
            0,
            "Unit numbering maintains continuity of care by tying every encounter to one lifelong ID.",
        ),
        (
            "How does unit numbering differ from serial numbering?",
            [
                "Unit numbering keeps one permanent ID; serial numbering assigns a new number on every visit",
                "Serial numbering never uses digits",
                "Unit numbering discards charts after one week",
                "There is zero operational difference",
            ],
            0,
            "Serial numbering creates fragmented charts per encounter, whereas unit numbering consolidates patient history.",
        ),
        (
            "An old patient arrives requesting a spelling correction to their surname and date of birth in LHIMS. What is the safest procedure?",
            [
                "Change it casually without checking anything",
                "Verify identity using supporting documentation (e.g., Ghana Card/NHIS card), update carefully, and keep an audit trail",
                "Delete the old account and create a fresh blank profile",
                "Refuse permanently because electronic fields cannot be corrected",
            ],
            1,
            "Verifying source ID prevents mixing two patients' records while preserving accurate longitudinal data.",
        ),
        (
            "Why must NHIS-insured, uninsured (cash), and private-insurance statuses be tagged accurately at registration?",
            [
                "It governs claims reimbursement, financial reconciliation, and service utilization reporting",
                "It determines the alphabetical order of hospital shelves",
                "It changes the patient's ICD-10 diagnosis code automatically",
                "It disables audit logging",
            ],
            0,
            "Accurate payer classification prevents rejected NHIS claims and distorted revenue/utilization statistics.",
        ),
        (
            "What extra details should be captured when registering a referral patient arriving from another clinic?",
            [
                "Only their favorite sport",
                "The referring facility, reason for referral, and accompanying referral note/letter",
                "Only the driver's phone number",
                "No extra data—ignore the referral letter",
            ],
            1,
            "Recording referral source and reason supports clinical continuity, counter-referral feedback, and referral-rate metrics.",
        ),
        (
            "When registering a newborn or pediatric client, which verification step prevents identity mix-ups?",
            [
                "Skip the date of birth until age 5",
                "Record accurate DOB, sex, and link carefully to the verified mother/guardian's name and contact",
                "Register all twins under one shared record ID",
                "Enter the hospital's phone number as the guardian's",
            ],
            1,
            "Accurate DOB, sex, and guardian linkage distinguish pediatric patients—especially twins or infants sharing surnames.",
        ),
        (
            "Before rescheduling a patient's clinic service in LHIMS, what must the trainee confirm?",
            [
                "Patient identity, requested clinic/service, target date, and accurate note/reason for rescheduling",
                "Only the time on the wall clock",
                "Nothing—move all appointments randomly",
                "Delete the patient's demographics first",
            ],
            0,
            "Double-checking identity and clinic prevents missed follow-ups and booking conflicts.",
        ),
        (
            "Which difference best distinguishes an inpatient record from an outpatient record?",
            [
                "Inpatient records track multi-day admission, bed occupancy, daily ward notes, and a discharge summary",
                "Outpatient records never list diagnoses",
                "Inpatient records are stored only on public websites",
                "Outpatient records always exceed 100 pages",
            ],
            0,
            "Inpatient documentation spans formal admission through discharge, supporting ALOS and BOR metrics.",
        ),
        (
            "What is the primary purpose of the Outpatient Department (OPD) register?",
            [
                "Recording patient demographics, visit status (new/old), insurance, and diagnosis for ambulatory encounters",
                "Listing staff canteen meal orders",
                "Recording hospital electricity meter readings",
                "Storing unused letterhead",
            ],
            0,
            "The OPD register is the core primary source tool for tracking ambulatory attendance and morbidity.",
        ),
        (
            "During daily practicum duties, how is a tally sheet used alongside source registers?",
            [
                "To make stroke-by-stroke counts of cases/services by category for faster, accurate summarization",
                "To replace patient folders completely",
                "To write final discharge prescriptions",
                "To shred old monthly reports",
            ],
            0,
            "Tally sheets break down raw registers into rapid counts (groups of five) before totals move to monthly forms.",
        ),
        (
            "Which information is compiled on a standard monthly morbidity report form?",
            [
                "Counts of diagnoses stratified by age group, sex, and new vs re-attendance status",
                "Staff salaries and leave days",
                "Monthly generator diesel consumption",
                "Vendor painting invoices",
            ],
            0,
            "Monthly morbidity returns reveal disease burden patterns across demographics for district and national planning.",
        ),
        (
            "Why should records staff reconcile consulting room registers against lab and pharmacy logs during monthly reporting?",
            [
                "Different service points capture complementary records; cross-checking catches missing or mismatched counts",
                "To increase paper waste",
                "To keep clerks busy during quiet afternoons",
                "Because consulting rooms do not record dates",
            ],
            0,
            "Cross-unit triangulation detects unlogged diagnoses, dropped referrals, or double-counted encounters.",
        ),
        (
            "What is the key operational advantage of summarizing daily OPD data every afternoon instead of waiting until month-end?",
            [
                "Errors, illegible diagnoses, and missing fields are caught and corrected while charts are fresh",
                "It doubles the number of monthly reports needed",
                "It eliminates the need for monthly submission",
                "It makes tally sheets illegal",
            ],
            0,
            "Daily collation prevents month-end backlog and drastically lowers transcription errors.",
        ),
        (
            "What is the primary goal of a hospital Health Data Validation Meeting before submitting reports to DHIMS2?",
            [
                "Reviewing, reconciling, and verifying accuracy and completeness of source registers against summary forms",
                "Voting on new cafeteria recipes",
                "Deleting all abnormal numbers without investigation",
                "Awarding random bonus days off",
            ],
            0,
            "Validation meetings bring unit heads and records staff together to verify and resolve discrepancies prior to submission.",
        ),
        (
            "During validation, the OPD register shows 185 malaria cases while the summary sheet lists 158. What is the correct action?",
            [
                "Submit 158 to avoid extra work",
                "Trace back to the source entries and tally sheet, identify the transposition error, and correct the report",
                "Average the two numbers blindly to 171",
                "Erase 27 patients from the register",
            ],
            1,
            "Transpositions (185 vs 158) must always be verified directly against primary source records—never guessed.",
        ),
        (
            "Why do large hospitals favor Terminal Digit Filing over straight numeric filing?",
            [
                "Filing by the last two digits spreads folders evenly across shelves and reduces congestion and misfiles",
                "It sorts records solely by patients' favorite colors",
                "It puts all new folders into a single overflowing drawer",
                "It requires no numbered folders",
            ],
            0,
            "Terminal digit filing distributes recent admissions uniformly across 100 primary sections (00-99).",
        ),
        (
            "In Middle Digit Filing for the folder number 14-28-63, which pair of digits determines the PRIMARY shelf section?",
            ["14", "28", "63", "14-63"],
            1,
            "Middle digit filing uses the middle pair (28) as the primary filing section, then left (14), then right (63).",
        ),
        (
            "What is a major weakness of alphabetical filing for a busy Ghanaian teaching hospital?",
            [
                "Frequent duplicate surnames, spelling variations, uneven shelf growth, and higher misfile rates",
                "Alphabetical order changes every Monday",
                "People do not have surnames",
                "Folders cannot fit into cabinets",
            ],
            0,
            "Common shared surnames and inconsistent spellings make alphabetical lookup slow and error-prone at scale.",
        ),
        (
            "What role does an 'out-guide' (tracer card) serve inside a physical medical records library?",
            [
                "It holds the folder's shelf slot and records who borrowed it, destination unit, and date pulled",
                "It permanently replaces a lost medical chart",
                "It stores patient lab blood tubes",
                "It warns visitors about slippery floors",
            ],
            0,
            "Out-guides preserve accountability and eliminate wasted hours hunting for pulled charts.",
        ),
        (
            "Why are color-coded labels applied along folder spines in records rooms?",
            [
                "A broken color band instantly exposes a misfiled folder during visual scanning",
                "To indicate patients' political opinions",
                "To make photocopying slower",
                "They replace folder numbers completely",
            ],
            0,
            "Color blocking creates predictable visual bands so out-of-place charts stand out immediately.",
        ),
        (
            "Which Ghanaian statute established the Data Protection Commission to regulate processing of personal data?",
            ["Public Health Act, 2012 (Act 851)", "Data Protection Act, 2012 (Act 843)", "Education Act, 1961", "Labour Act, 2003 (Act 651)"],
            1,
            "Act 843 (in force since October 2012) created the Data Protection Commission and sets eight core data protection principles.",
        ),
        (
            "Under Act 843's 'specification of purpose' principle, patient data collected during registration must:",
            [
                "Be sold freely to any commercial marketer",
                "Be collected only for explicit, legitimate, clearly communicated purposes",
                "Be posted openly on public noticeboards",
                "Include random unrelated personal questions",
            ],
            1,
            "Data controllers must state the lawful, specific purpose for collecting personal data and process compatibly with it.",
        ),
        (
            "Under Act 843, locking server rooms, encrypting backups, and enforcing staff passwords satisfy which principle?",
            ["Data security safeguards", "Direct marketing", "Unlimited disclosure", "Unstructured filing"],
            0,
            "Act 843 requires appropriate technical and organizational safeguards against loss, tampering, or unauthorized access.",
        ),
        (
            "Why are medical histories classified as 'special personal data' under Ghana's Data Protection Act, 2012 (Act 843)?",
            [
                "Because health information is highly sensitive and faces strict prohibition from processing without valid legal basis or consent",
                "Because they contain only public bus schedules",
                "Because hospitals cannot store them electronically",
                "Because they expire every 24 hours",
            ],
            0,
            "Health status receives heightened statutory protection under Act 843 (Part 6) to safeguard patient dignity and privacy.",
        ),
        (
            "Which Ghanaian law consolidates rules on communicable disease notification, quarantine, vector control, environmental sanitation, and the FDA?",
            ["Data Protection Act, 2012 (Act 843)", "Public Health Act, 2012 (Act 851)", "Companies Act, 2019 (Act 992)", "Copyright Act, 2005 (Act 690)"],
            1,
            "Act 851 governs public health protection, disease control, sanitation, tobacco control, food/drugs, and clinical trials.",
        ),
        (
            "Which behavior by a records trainee is a serious breach of patient confidentiality?",
            [
                "Logging anonymized daily totals in a practicum notebook",
                "Photographing a patient's folder screen and sending it in a WhatsApp group",
                "Locking the workstation before leaving the desk",
                "Confirming patient identity privately at the window",
            ],
            1,
            "Posting identifiable patient data on unencrypted messaging groups violates confidentiality and Act 843.",
        ),
        (
            "Why should LHIMS workstations enforce short automatic screen-lock timeouts at the Records desk?",
            [
                "To stop unauthorized passersby from viewing or editing patient charts when a clerk steps away",
                "To make registration slower on purpose",
                "To delete unsaved databases automatically",
                "To increase electricity usage",
            ],
            0,
            "Automatic locking prevents shoulder surfing and misuse of an already-authenticated session.",
        ),
        (
            "What information does an electronic EMR audit trail log automatically?",
            [
                "Who accessed or edited a record, what action occurred, and the exact timestamp",
                "Only the monitor's brightness setting",
                "The patient's favorite TV show",
                "Nothing once a clerk clicks save",
            ],
            0,
            "Audit trails deter snooping and provide forensic accountability during privacy investigations.",
        ),
        (
            "Which formula calculates Bed Occupancy Rate (BOR) over a given period?",
            [
                "(Total discharges × 100) / Total OPD visits",
                "(Total inpatient days × 100) / (Available beds × Days in period)",
                "(Total deaths × 100) / Total staff",
                "Available beds / Total inpatient days",
            ],
            1,
            "BOR expresses the percentage of available bed-days actually occupied by inpatients.",
        ),
        (
            "Which formula computes Average Length of Stay (ALOS) for a hospital ward?",
            [
                "Total inpatient days / Total discharges (including deaths)",
                "Total OPD visits / Total available beds",
                "Total births × 100 / Total admissions",
                "Total beds / Days in month",
            ],
            0,
            "ALOS indicates average days hospitalized per discharged patient.",
        ),
        (
            "During discharge record auditing (deficiency check), what is a records officer verifying?",
            [
                "That required diagnoses, procedure notes, dates, and clinician signatures are complete and legible",
                "That every patient liked the ward paint color",
                "That charts have no staples anywhere",
                "That charts are stored unlocked in the lobby",
            ],
            0,
            "Quantitative/qualitative chart analysis catches incomplete records promptly for coding and medicolegal protection.",
        ),
        (
            "What does a hospital's medical record retention schedule specify?",
            [
                "How long active and inactive records must be kept before secure archiving or authorized destruction",
                "How many minutes each clerk can take for lunch",
                "The Wi-Fi password rotation cycle",
                "The exact cost of NHIS renewal",
            ],
            0,
            "Retention schedules balance clinical, legal, audit, and storage obligations across record types.",
        ),
        (
            "What is the safest disposal method for authorized expired paper medical records containing personal details?",
            [
                "Tossing them intact into an open street bin",
                "Using them as wrappers at the market",
                "Cross-cut shredding or supervised authorized incineration with a destruction certificate",
                "Leaving them outside behind the pharmacy",
            ],
            2,
            "Irreversible destruction plus signed certification prevents privacy leaks after retention periods expire.",
        ),
        (
            "What is the core purpose of ICD-10 / ICD-11 clinical coding in Health Information Management?",
            [
                "Standardizing disease and mortality terms globally for statistics, research, planning, and billing",
                "Replacing physical exams completely",
                "Encrypting Wi-Fi passwords",
                "Printing birth certificates automatically",
            ],
            0,
            "ICD codes translate narrative diagnoses into universal alphanumeric categories for reliable comparison worldwide.",
        ),
        (
            "In clinical coding, how is the 'primary (principal) diagnosis' defined?",
            [
                "The condition determined after evaluation to be mainly responsible for the patient's visit or admission",
                "Always the patient's very first childhood illness",
                "Whichever word comes first alphabetically",
                "An unrelated condition from five years ago",
            ],
            0,
            "Accurate principal diagnosis selection drives morbidity reporting and valid DRG/claims reimbursement.",
        ),
        (
            "Before merging two suspected duplicate electronic patient folders in LHIMS, what MUST happen?",
            [
                "Merge any two patients sharing a first name immediately",
                "Confirm multiple identifiers match (DOB, sex, phone, ID, history) to verify they are truly one person, then log the merge",
                "Delete both records completely",
                "Ask a random bystander to decide",
            ],
            1,
            "Wrongly merging two different patients creates dangerous clinical commingling of allergies and diagnoses.",
        ),
        (
            "A private insurer asks over the phone for a copy of an employee's psychiatric chart. What should the Records Unit require?",
            [
                "Read it aloud immediately to be polite",
                "Written, signed patient consent (or valid legal/court authorization) verified before any release",
                "Only the caller's first name",
                "A small tip in cash",
            ],
            1,
            "Third-party disclosure requires documented informed consent or statutory legal authority.",
        ),
        (
            "How should a HIM trainee document activities in a practicum logbook?",
            [
                "List full names and folder numbers of every patient seen",
                "Write concise, simple past-tense entries using anonymized counts (e.g., 23 new, 19 old patients) with zero personal identifiers",
                "Copy yesterday's paragraph verbatim with invented dates",
                "Include selfies beside patient shelves",
            ],
            1,
            "Professional logbooks stay accurate, past-tense, and strictly anonymized to protect confidentiality.",
        ),
        (
            "An anxious client at the Records window raises their voice about a delayed folder. What is the best first response?",
            [
                "Shout louder to assert authority",
                "Stay calm, acknowledge their frustration respectfully, verify the record status promptly, and escalate calmly if needed",
                "Lock the window and ignore them",
                "Post about them on social media",
            ],
            1,
            "Calm empathy and swift problem-solving de-escalate tension and protect the hospital's professional image.",
        ),
    ],
    "BCOH 211": [
        (
            "A rural clinic tracks 15 new typhoid cases in June among 10,000 susceptible residents, while 40 total cases exist overall. Which figure represents incidence?",
            ["15 new cases per 10,000", "40 total cases per 10,000", "25 recoveries per 10,000", "55 combined cases"],
            0,
            "Incidence counts strictly NEW cases arising during a specified period; prevalence counts all existing (new + old) cases.",
        ),
        (
            "In a steady-state population where disease duration lengthens due to better life-prolonging treatment (with unchanged incidence), prevalence will:",
            ["Decrease sharply", "Increase", "Drop to zero", "Always equal mortality rate"],
            1,
            "Because Prevalence ≈ Incidence × Duration, longer survival without cure causes existing cases to accumulate.",
        ),
        (
            "During a boarding-school food poisoning outbreak, 40 of 200 students who ate the suspected stew became ill. What is the food-specific attack rate?",
            ["5%", "10%", "20%", "40%"],
            2,
            "Attack rate = (40 / 200) × 100 = 20%.",
        ),
        (
            "An outbreak records 100 confirmed cases of hemorrhagic fever and 15 deaths among those cases. What is the Case Fatality Rate (CFR)?",
            ["1.5%", "15%", "85%", "100%"],
            1,
            "CFR = (deaths among cases / total confirmed cases) × 100 = (15 / 100) × 100 = 15%.",
        ),
        (
            "A disease constantly present at a predictable baseline level inside a particular geographic area is termed:",
            ["Pandemic", "Endemic", "Sporadic", "Eradicated"],
            1,
            "Endemic denotes habitual, expected baseline occurrence inside a defined population (e.g., malaria in much of Ghana).",
        ),
        (
            "In the epidemiological iceberg phenomenon of tuberculosis, what lies 'below the waterline'?",
            [
                "Only cured patients discharged from hospital",
                "Undiagnosed, asymptomatic, subclinical, and latent infections hidden from routine surveillance",
                "Only fatal cases recorded on death certificates",
                "Healthy unexposed populations",
            ],
            1,
            "Clinically diagnosed cases form the visible tip; silent infections below the line sustain ongoing transmission.",
        ),
        (
            "Which investigative method allowed John Snow in 1854 to trace London's cholera outbreak to the Broad Street pump?",
            [
                "PCR genome sequencing",
                "Spot mapping case households and comparing water company sources",
                "Double-blind vaccine trials",
                "CT brain imaging",
            ],
            1,
            "John Snow plotted deaths geographically (spot map) and compared rates by water supplier before germ theory was accepted.",
        ),
        (
            "Organizing routine blood-pressure and fasting-glucose screening clinics for asymptomatic adults illustrates which level of prevention?",
            ["Primordial prevention", "Primary prevention", "Secondary prevention", "Quaternary prevention"],
            2,
            "Secondary prevention detects disease early (screening/case finding) to halt progression and complications.",
        ),
        (
            "Which observational study design begins by selecting people WITH a disease (cases) and comparable people WITHOUT it (controls), then looks back at past exposures?",
            ["Randomized controlled trial", "Case-control study", "Prospective cohort study", "Ecological panel"],
            1,
            "Case-control studies are retrospective from outcome to exposure and estimate association using the Odds Ratio.",
        ),
        (
            "If an infectious disease has a basic reproduction number (R0) of 4, what minimum proportion of the population must be immune to reach herd immunity threshold (1 - 1/R0)?",
            ["25%", "50%", "75%", "90%"],
            2,
            "Herd immunity threshold = 1 - (1 / 4) = 0.75 = 75%.",
        ),
    ],
}


def validate_bank() -> int:
    seen_global: dict[str, set[str]] = {}
    total = 0
    for code, items in WAVE1B_BANK.items():
        seen = seen_global.setdefault(code, set())
        for idx, (text, opts, correct_idx, rationale) in enumerate(items, 1):
            assert text.strip(), f"{code} #{idx} empty text"
            assert rationale.strip(), f"{code} #{idx} empty rationale"
            assert len(opts) == 4, f"{code} #{idx} must have 4 options"
            assert len({o.strip().lower() for o in opts}) == 4, f"{code} #{idx} duplicate options"
            assert correct_idx in (0, 1, 2, 3), f"{code} #{idx} invalid correct_idx"
            blob = " ".join([text, rationale, *opts])
            m = NURSING_BLOCK_RE.search(blob)
            assert not m, f"{code} #{idx} leaked blocked term '{m.group(0)}'"
            key = text.strip().lower()
            assert key not in seen, f"{code} #{idx} duplicate question inside seed file"
            seen.add(key)
            total += 1
    return total


class Command(BaseCommand):
    help = "Idempotent Wave 1b expansion adding 248 neutral MCQs across 7 B.Sc. HIM Level 200 S1 courses."

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true", help="Validate and simulate without DB writes.")

    def handle(self, *args, **options):
        dry_run = options["dry_run"]
        planned = validate_bank()
        self.stdout.write(f"Validated {planned} Wave 1b MCQs (0 nursing leaks, 0 internal duplicates).")
        if dry_run:
            self.stdout.write(self.style.WARNING("DRY RUN — no database writes will occur."))

        q_fields = {f.name for f in Question._meta.get_fields() if hasattr(f, "attname")}
        c_fields = {f.name for f in Choice._meta.get_fields() if hasattr(f, "attname")}
        assert {"course", "text"}.issubset(q_fields), f"Unexpected Question fields: {sorted(q_fields)}"
        assert {"question", "text", "is_correct"}.issubset(c_fields), f"Unexpected Choice fields: {sorted(c_fields)}"

        # Mirror ordering style from existing Choice rows if 'order' field exists
        existing_choice = Choice.objects.first()
        order_base = 1 if (existing_choice and "order" in c_fields and getattr(existing_choice, "order", 0) == 1) else 0
        pos_base = 0 if ("position" not in c_fields or not Choice.objects.exists() or Choice.objects.filter(position=0).exists()) else 1
        labels = ["A", "B", "C", "D"]

        total_added = 0
        with transaction.atomic():
            for code, items in WAVE1B_BANK.items():
                course = Course.objects.get(code=code, level=200)
                existing_texts = {
                    t.strip().lower() for t in course.questions.values_list("text", flat=True)
                }
                added = 0
                skipped = 0

                for text, opts, correct_idx, rationale in items:
                    if text.strip().lower() in existing_texts:
                        skipped += 1
                        continue

                    q_kwargs = {"course": course, "text": text}
                    if "rationale" in q_fields:
                        q_kwargs["rationale"] = rationale
                    if "is_published" in q_fields:
                        q_kwargs["is_published"] = True
                    if "review_status" in q_fields:
                        q_kwargs["review_status"] = "APPROVED"
                    if "difficulty" in q_fields:
                        q_kwargs["difficulty"] = "MEDIUM"
                    if "question_type" in q_fields:
                        q_kwargs["question_type"] = "MCQ"
                    if "source" in q_fields:
                        q_kwargs["source"] = "WAVE1B_CURATED"

                    question = Question.objects.create(**q_kwargs)

                    choices = []
                    for i, opt_text in enumerate(opts):
                        ck = {"question": question, "text": opt_text, "is_correct": (i == correct_idx)}
                        if "label" in c_fields:
                            ck["label"] = labels[i]
                        if "order" in c_fields:
                            ck["order"] = order_base + i
                        if "position" in c_fields:
                            ck["position"] = pos_base + i
                        choices.append(Choice(**ck))
                    Choice.objects.bulk_create(choices)

                    existing_texts.add(text.strip().lower())
                    added += 1

                live_total = course.questions.filter(is_published=True, review_status="APPROVED").count() if {"is_published", "review_status"}.issubset(q_fields) else course.questions.count()
                total_added += added
                self.stdout.write(f"  {code:<9} added=+{added:<2} skipped={skipped:<2} live_approved={live_total:<3} ({course.title})")

            if dry_run:
                transaction.set_rollback(True)

        status = "DRY RUN" if dry_run else "COMMITTED"
        self.stdout.write(self.style.SUCCESS(f"Done ({status}): added=+{total_added}"))
