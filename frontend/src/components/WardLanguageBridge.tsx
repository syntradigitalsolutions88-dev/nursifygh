import { useEffect, useMemo, useRef, useState } from "react"
import api from "../api/client"

export type WardLang = "twi" | "ga" | "ewe" | "hausa"

type PhraseCategory =
    | "Emergency & Triage"
    | "Admission & Clerkship"
    | "Pain & History"
    | "Vitals & Procedures"
    | "Maternal & Labour"
    | "Paediatrics & EPI"
    | "Mental Health"
    | "Medications & Discharge"
    | "Patient Complaints"

interface LangEntry {
    native: string
    phonetic: string
    ttsClean: string
}

interface WardPhrase {
    id: string
    speaker: "Nurse -> Patient" | "Patient -> Nurse"
    category: PhraseCategory
    english: string
    clinicalNote: string
    translations: Record<WardLang, LangEntry>
}

interface VocabItem {
    en: string
    twi: string
    ga: string
    ewe: string
    hausa: string
}

const LANG_META: Record<WardLang, { label: string; dialect: string; region: string }> = {
    twi: { label: "Twi", dialect: "Asante / Akuapem Akan", region: "Ashanti, Bono, Ahafo, Eastern, Central" },
    ga: { label: "Ga", dialect: "Ga-Dangme", region: "Greater Accra (Korle-Bu, Ridge, Tema)" },
    ewe: { label: "Ewe", dialect: "Eʋegbe", region: "Volta & Oti Regions (Ho, Hohoe, Keta)" },
    hausa: { label: "Hausa", dialect: "Ghanaian Hausa", region: "Northern, Savanna, Upper East/West & Zongo Wards" },
}

const WARD_VOCAB: Array<{ group: string; items: VocabItem[] }> = [
    {
        group: "Body & Ward Terms",
        items: [
            { en: "Head", twi: "Ti", ga: "Yitso", ewe: "Ta", hausa: "Kai" },
            { en: "Chest", twi: "Koko", ga: "Tsitsi", ewe: "Akɔta", hausa: "Ƙirji" },
            { en: "Stomach", twi: "Yafunu", ga: "Musu", ewe: "Dɔme", hausa: "Ciki" },
            { en: "Back", twi: "Akyi", ga: "Sɛɛ", ewe: "Dzime", hausa: "Baya" },
            { en: "Blood", twi: "Mogya", ga: "La", ewe: "Ʋu", hausa: "Jini" },
            { en: "Urine", twi: "Dwonsɔ", ga: "Shia", ewe: "Aɖuɖɔ", hausa: "Fitsari" },
            { en: "Stool", twi: "Agyaanan", ga: "Fei", ewe: "Mĩ", hausa: "Bayan gida" },
            { en: "Water", twi: "Nsuo", ga: "Nu", ewe: "Tsi", hausa: "Ruwa" },
            { en: "Medicine", twi: "Aduro", ga: "Tsofa", ewe: "Atike", hausa: "Magani" },
            { en: "Injection", twi: "Paane", ga: "Abui", ewe: "Abui", hausa: "Allura" },
        ],
    },
    {
        group: "Numbers & Dosing",
        items: [
            { en: "1 (One)", twi: "Baako", ga: "Ekome", ewe: "Ɖeka", hausa: "Ɗaya" },
            { en: "2 (Two)", twi: "Mmienu", ga: "Enyɔ", ewe: "Eve", hausa: "Biyu" },
            { en: "3 (Three)", twi: "Mmiɛnsa", ga: "Etɛ", ewe: "Etɔ̃", hausa: "Uku" },
            { en: "Morning", twi: "Anɔpa", ga: "Leebi", ewe: "Ŋdi", hausa: "Safe" },
            { en: "Afternoon", twi: "Awia", ga: "Shwane", ewe: "Ŋdɔ", hausa: "Rana" },
            { en: "Evening / Night", twi: "Anwummere", ga: "Gbɛkɛ", ewe: "Fiɛ / Zã", hausa: "Yamma / Dare" },
        ],
    },
]

const PHRASES: WardPhrase[] = [
    {
        id: "emg-1",
        speaker: "Nurse -> Patient",
        category: "Emergency & Triage",
        english: "Stay calm, help is here. Can you hear me and open your eyes?",
        clinicalNote: "AVPU / GCS rapid neurological responsiveness check at Emergency / OPD triage.",
        translations: {
            twi: { native: "Ma wo bo ntɔ wo yam, yɛreba abɛboa wo. Wote me nka? Bue w'ani.", phonetic: "Mah woh boh n-tor woh yahm, yeh-reh-bah ah-beh-boh-ah woh. Woh-teh meh n-kah? Boo-eh wah-nee.", ttsClean: "Mah woh boh en tor woh yahm, yeh reh bah ah beh boh ah woh. Woh teh meh en kah? Boo eh wah nee." },
            ga: { native: "Ha otsui ajɔ, wɔmiiba wɔbaye wɔbua bo. Omiinu migbee? Gbelemɔ ohiŋmɛii.", phonetic: "Hah oh-tsoo-ee ah-jor, wor-mee-bah wor-bah-yeh wor-boo-ah boh. Oh-mee-noo mee-gbeh? Gbeh-leh-mor oh-hing-meh-ee.", ttsClean: "Hah oh tsoo ee ah jor, wor mee bah wor bah yeh wor boo ah boh. Oh mee noo mee gbeh? Beh leh mor oh hing meh ee." },
            ewe: { native: "Ɖe dzi ɖi, míele kpekpem ɖe ŋuwò. Èle nye gbe semea? Ʋu wò ŋkuwo.", phonetic: "Deh dzee dee, mee-eh-leh kpeh-kpehm deh ngoo-woh. Eh-leh nyeh gbeh seh-meh-ah? Voo woh ngoo-woh.", ttsClean: "Deh dzee dee, mee eh leh kpeh kpehm deh goo woh. Eh leh nyeh beh seh meh ah? Voo woh goo woh." },
            hausa: { native: "Kwantar da hankalinka, za mu taimake ka. Kana jina? Buɗe idanunka.", phonetic: "Kwahn-tahr dah hahn-kah-lin-kah, zah moo tai-mah-keh kah. Kah-nah jee-nah? Boo-deh ee-dah-noon-kah.", ttsClean: "Kwahn tahr dah hahn kah lin kah, zah moo tai mah keh kah. Kah nah jee nah? Boo deh ee dah noon kah." },
        },
    },
    {
        id: "emg-2",
        speaker: "Nurse -> Patient",
        category: "Emergency & Triage",
        english: "Lie on your left side and do not try to stand up.",
        clinicalNote: "Left-lateral recovery / uterine displacement position for seizures, vomiting, or late pregnancy.",
        translations: {
            twi: { native: "Da wo benkum so, na mmɔ mmɔden sɛ wobɛsɔre agyina hɔ.", phonetic: "Dah woh behn-koom soh, nah m-mor m-mor-dehn seh woh-beh-soh-reh ah-jee-nah hor.", ttsClean: "Dah woh behn koom soh, nah em mor em mor dehn seh woh beh soh reh ah jee nah hor." },
            ga: { native: "Kã obɛku nɔ, ni kaaka akɛ obaate shi odamɔ shi.", phonetic: "Kah oh-beh-koo nor, nee kah-kah ah-keh oh-bah-teh shee oh-dah-mor shee.", ttsClean: "Kah oh beh koo nor, nee kah kah ah keh oh bah teh shee oh dah mor shee." },
            ewe: { native: "Mlɔ wò miaxa dzi, eye mègadze agbagba be yeatso atsi tre o.", phonetic: "Mlor woh mee-ah-khah dzee, eh-yeh meh-gah-dzeh ah-gbah-gbah beh yeh-ah-tsoh ah-tsee treh oh.", ttsClean: "Em lor woh mee ah khah dzee, eh yeh meh gah dzeh ah bah bah beh yeh ah tsoh ah tsee treh oh." },
            hausa: { native: "Kwanta a gefen hagu, kada ka yi ƙoƙarin tashi tsaye.", phonetic: "Kwahn-tah ah geh-fen hah-goo, kah-dah kah yee koh-kah-rin tah-shee tsah-yeh.", ttsClean: "Kwahn tah ah geh fen hah goo, kah dah kah yee koh kah rin tah shee tsah yeh." },
        },
    },
    {
        id: "adm-1",
        speaker: "Nurse -> Patient",
        category: "Admission & Clerkship",
        english: "Good morning. Welcome to the ward. I am the nurse taking care of you today.",
        clinicalNote: "Warm bedside greeting builds patient trust during admission and morning handover.",
        translations: {
            twi: { native: "Maakye. Akwaaba ba ayaresabea ha. Meyɛ nɛɛs a merebɛhwɛ wo nnɛ.", phonetic: "Mah-cheh. Ah-kwah-bah bah ah-yah-reh-sah-bee-ah hah. Meh-yeh nurse ah meh-reh-beh-hweh woh n-neh.", ttsClean: "Mah cheh. Ah kwah bah bah ah yah reh sah bee ah hah. Meh yeh nurse ah meh reh beh hweh woh neh." },
            ga: { native: "Ojekoo. Obaahelɔ. Miji nɛɛs ni baakwɛ bo ŋmɛnɛ.", phonetic: "Oh-jeh-koh. Oh-bah-heh-lor. Mee-jee nurse nee bah-kweh boh ng-meh-neh.", ttsClean: "Oh jeh koh. Oh bah heh lor. Mee jee nurse nee bah kweh boh meh neh." },
            ewe: { native: "Ŋdi na wò. Wòezɔ va dɔnɔdzikpɔƒe sia. Nyee nye nɔs si akpɔ dziwò egbe.", phonetic: "Ng-dee nah woh. Woh-eh-zor vah dor-nor-dzee-kpoh-feh see-ah. Nyeh-eh nyeh nurse see ah-kpoh dzee-woh eh-gbeh.", ttsClean: "En dee nah woh. Woh eh zor vah dor nor dzee kpoh feh see ah. Nyeh eh nyeh nurse see ah kpoh dzee woh eh gbeh." },
            hausa: { native: "Ina kwana. Barka da zuwa asibiti. Ni ne ma'aikacin jinya da zai kula da kai yau.", phonetic: "Ee-nah kwah-nah. Bar-kah dah zoo-wah ah-see-bee-tee. Nee neh mah-eye-kah-chin jin-yah dah zai koo-lah dah kai yau.", ttsClean: "Ee nah kwah nah. Bar kah dah zoo wah ah see bee tee. Nee neh mah eye kah chin jin yah dah zai koo lah dah kai yau." },
        },
    },
    {
        id: "adm-2",
        speaker: "Nurse -> Patient",
        category: "Admission & Clerkship",
        english: "What is your full name and how old are you?",
        clinicalNote: "Two-identifier patient safety verification (N&MC & LHIMS registration).",
        translations: {
            twi: { native: "Wo din de sɛn, na woadi mfeɛ sɛn?", phonetic: "Woh deen deh sehn, nah woh-ah-dee m-feh sehn?", ttsClean: "Woh deen deh sehn, nah woh ah dee em feh sehn?" },
            ga: { native: "Te atsɛɔ bo tɛŋŋ, ni oye afii enyiɛ?", phonetic: "Teh ah-tseh-or boh tehng, nee oh-yeh ah-fee eh-nyee-eh?", ttsClean: "Teh ah tseh or boh tehng, nee oh yeh ah fee eh nyee eh?" },
            ewe: { native: "Ŋkɔwò ɖe, eye ƒe neni nèxɔ?", phonetic: "Ng-kor-woh deh, eh-yeh feh neh-nee neh-khor?", ttsClean: "En kor woh deh, eh yeh feh neh nee neh khor?" },
            hausa: { native: "Menene cikakken sunanka, kuma shekarunka nawa?", phonetic: "Meh-neh-neh chee-kahk-ken soo-nahn-kah, koo-mah sheh-kah-roon-kah nah-wah?", ttsClean: "Meh neh neh chee kahk ken soo nahn kah, koo mah sheh kah roon kah nah wah?" },
        },
    },
    {
        id: "adm-3",
        speaker: "Nurse -> Patient",
        category: "Admission & Clerkship",
        english: "Do you have an active NHIS card, and who is your emergency contact?",
        clinicalNote: "Admission documentation and next-of-kin notification.",
        translations: {
            twi: { native: "Wowɔ NHIS kaad a ɛyɛ adwuma, na hwan na yɛbɛfrɛ no sɛ biribi si a?", phonetic: "Woh-wor N-H-I-S card ah eh-yeh ah-joo-mah, nah hwahn nah yeh-beh-freh noh seh bee-ree-bee see ah?", ttsClean: "Woh wor N H I S card ah eh yeh ah joo mah, nah hwahn nah yeh beh freh noh seh bee ree bee see ah?" },
            ga: { native: "Oyɛ NHIS kaadi ni miitsu nii, ni namɔ wɔbaatsɛ kɛji nɔ ko ba?", phonetic: "Oh-yeh N-H-I-S card nee mee-tsoo nee, nee nah-mor wor-bah-tseh keh-jee nor koh bah?", ttsClean: "Oh yeh N H I S card nee mee tsoo nee, nee nah mor wor bah tseh keh jee nor koh bah?" },
            ewe: { native: "NHIS kaɖi le asiwò si le dɔ wɔma, eye amekae míayɔ ne nane dzɔ?", phonetic: "N-H-I-S card leh ah-see-woh see leh dor wor-mah, eh-yeh ah-meh-kah-eh mee-ah-yor neh nah-neh dzor?", ttsClean: "N H I S card leh ah see woh see leh dor wor mah, eh yeh ah meh kah eh mee ah yor neh nah neh dzor?" },
            hausa: { native: "Kana da katin inshorar lafiya na NHIS, kuma wa za mu kira idan wani abu ya faru?", phonetic: "Kah-nah dah kah-tin in-shoh-rahr lah-fee-yah nah N-H-I-S, koo-mah wah zah moo kee-rah ee-dahn wah-nee ah-boo yah fah-roo?", ttsClean: "Kah nah dah kah tin in shoh rahr lah fee yah nah N H I S, koo mah wah zah moo kee rah ee dahn wah nee ah boo yah fah roo?" },
        },
    },
    {
        id: "pain-1",
        speaker: "Nurse -> Patient",
        category: "Pain & History",
        english: "Show me where it hurts, and tell me when the pain started.",
        clinicalNote: "OLDCARTS / SOCRATES pain site and onset assessment.",
        translations: {
            twi: { native: "Kyerɛ me baabi pɔtee a ɛyɛ wo ya no, na ɛhyɛɛ aseɛ da bɛn?", phonetic: "Cheh-reh meh bah-bee poh-teh ah eh-yeh woh yah noh, nah eh-sheh ah-see-eh dah behn?", ttsClean: "Cheh reh meh bah bee poh teh ah eh yeh woh yah noh, nah eh sheh ah see eh dah behn?" },
            ga: { native: "Tsɔɔ mi he pɔtɛɛ ni ewaa bo lɛ, ni eje shishi mɛɛ be?", phonetic: "Tsor mee heh poh-teh nee eh-wah boh leh, nee eh-jeh shee-shee meh beh?", ttsClean: "Tsor mee heh poh teh nee eh wah boh leh, nee eh jeh shee shee meh beh?" },
            ewe: { native: "Fia afika tututu le vevem wò la nam, eye ɣekaɣie wòdze egɔme?", phonetic: "Fee-ah ah-fee-kah too-too-too leh veh-vehm woh lah nahm, eh-yeh gheh-kah-ghee-eh woh-dzeh eh-gor-meh?", ttsClean: "Fee ah ah fee kah too too too leh veh vehm woh lah nahm, eh yeh geh kah gee eh woh dzeh eh gor meh?" },
            hausa: { native: "Nuna mini inda yake maka ciwo daidai, kuma yaushe ciwon ya fara?", phonetic: "Noo-nah mee-nee in-dah yah-keh mah-kah chee-woh dai-dai, koo-mah yau-sheh chee-wohn yah fah-rah?", ttsClean: "Noo nah mee nee in dah yah keh mah kah chee woh dai dai, koo mah yau sheh chee wohn yah fah rah?" },
        },
    },
    {
        id: "pain-2",
        speaker: "Nurse -> Patient",
        category: "Pain & History",
        english: "Are you allergic to any medicine or food?",
        clinicalNote: "Mandatory drug allergy check before IV antibiotics, NSAIDs, or contrast.",
        translations: {
            twi: { native: "Aduro anaa aduane biara wɔ hɔ a ɛne wo honam nkɔ anaa ɛma wo ho yɛ wo hyirehyire?", phonetic: "Ah-doo-roh ah-nah ah-doo-ah-neh bee-ah-rah woh hor ah eh-neh woh hoh-nahm n-kor?", ttsClean: "Ah doo roh ah nah ah doo ah neh bee ah rah woh hor ah eh neh woh hoh nahm en kor?" },
            ga: { native: "Tsofa loo niyenii ko yɛ ni kɛ ogbɔmɔtso eyaaa?", phonetic: "Tsoh-fah loh nee-yeh-nee koh yeh nee keh oh-gbor-mor-tsoh eh-yah?", ttsClean: "Tsoh fah loh nee yeh nee koh yeh nee keh oh gbor mor tsoh eh yah?" },
            ewe: { native: "Atike alo nuɖuɖu aɖe li si medzea ŋuwò oa?", phonetic: "Ah-tee-keh ah-loh noo-doo-doo ah-deh lee see meh-dzeh-ah ngoo-woh oh-ah?", ttsClean: "Ah tee keh ah loh noo doo doo ah deh lee see meh dzeh ah goo woh oh ah?" },
            hausa: { native: "Akwai wani magani ko abinci da ke sa maka rashin lafiya ko ƙaiƙayi?", phonetic: "Ah-kwai wah-nee mah-gah-nee koh ah-bin-chee dah keh sah mah-kah rah-shin lah-fee-yah?", ttsClean: "Ah kwai wah nee mah gah nee koh ah bin chee dah keh sah mah kah rah shin lah fee yah?" },
        },
    },
    {
        id: "pain-3",
        speaker: "Nurse -> Patient",
        category: "Pain & History",
        english: "Have you had fever, vomiting, or watery stools since yesterday?",
        clinicalNote: "Screens for malaria, gastroenteritis, and dehydration severity.",
        translations: {
            twi: { native: "Ɛfiri nnɛra no, wo ho ayɛ hyew, woafe, anaa wo yafunu atu wo?", phonetic: "Eh-fee-ree n-neh-rah noh, woh hoh ah-yeh shyehw, woh-ah-feh, ah-nah woh yah-foo-noo ah-too woh?", ttsClean: "Eh fee ree en neh rah noh, woh hoh ah yeh shyehw, woh ah feh, ah nah woh yah foo noo ah too woh?" },
            ga: { native: "Kɛjɛ nyɛ lɛ, ohe edɔ, oshwe, aloo omusu miitsɔ bo?", phonetic: "Keh-jeh nyeh leh, oh-heh eh-dor, oh-shweh, ah-loh oh-moo-soo mee-tsor boh?", ttsClean: "Keh jeh nyeh leh, oh heh eh dor, oh shweh, ah loh oh moo soo mee tsor boh?" },
            ewe: { native: "Tso etso me la, ŋutilã xɔ dzo na wò, èɖe xe, alo dɔme le tsitsim na wòa?", phonetic: "Tsoh eh-tsoh meh lah, ngoo-tee-lah khor dzoh nah woh, eh-deh kheh, ah-loh dor-meh leh tsee-tseem nah woh-ah?", ttsClean: "Tsoh eh tsoh meh lah, goo tee lah khor dzoh nah woh, eh deh kheh, ah loh dor meh leh tsee tseem nah woh ah?" },
            hausa: { native: "Tun jiya, jikinka ya yi zafi, ka yi amai, ko gudawa?", phonetic: "Toon jee-yah, jee-kin-kah yah yee zah-fee, kah yee ah-mai, koh goo-dah-wah?", ttsClean: "Toon jee yah, jee kin kah yah yee zah fee, kah yee ah mai, koh goo dah wah?" },
        },
    },
    {
        id: "vit-1",
        speaker: "Nurse -> Patient",
        category: "Vitals & Procedures",
        english: "Please relax your arm; I am going to check your blood pressure.",
        clinicalNote: "Prevents false systolic elevation from arm muscle tension.",
        translations: {
            twi: { native: "Gyae wo nsa mu bɔkɔɔ; merebɛhwɛ wo mogya mu ahoɔden.", phonetic: "Jai woh n-sah moo bor-kor; meh-reh-beh-hweh woh moh-jah moo ah-hoh-dehn.", ttsClean: "Jai woh en sah moo bor kor; meh reh beh hweh woh moh jah moo ah hoh dehn." },
            ga: { native: "Ha onine ahe ajɔ; mibaakwɛ ola lɛ hewalɛ.", phonetic: "Hah oh-nee-neh ah-heh ah-jor; mee-bah-kweh oh-lah leh heh-wah-leh.", ttsClean: "Hah oh nee neh ah heh ah jor; mee bah kweh oh lah leh heh wah leh." },
            ewe: { native: "Ɖe dzi ɖi le wò abɔ ŋu; mele wò ʋu ƒe ŋusẽ dzidze ge.", phonetic: "Deh dzee dee leh woh ah-bor ngoo; meh-leh woh voo feh ngoo-seh dzee-dzeh geh.", ttsClean: "Deh dzee dee leh woh ah bor goo; meh leh woh voo feh goo seh dzee dzeh geh." },
            hausa: { native: "Saki hannunka a hankali; zan auna hawan jininka yanzu.", phonetic: "Sah-kee hahn-noon-kah ah hahn-kah-lee; zahn au-nah hah-wahn jee-nin-kah yahn-zoo.", ttsClean: "Sah kee hahn noon kah ah hahn kah lee; zahn au nah hah wahn jee nin kah yahn zoo." },
        },
    },
    {
        id: "vit-2",
        speaker: "Nurse -> Patient",
        category: "Vitals & Procedures",
        english: "Take a deep breath in through your nose and breathe out slowly.",
        clinicalNote: "Used during chest auscultation and cannulation.",
        translations: {
            twi: { native: "Home kɔ mu dennen fa wo hwene mu na yi gu bɔkɔɔ.", phonetic: "Hoh-meh kor moo dehn-dehn fah woh hweh-neh moo nah yee goo bor-kor.", ttsClean: "Hoh meh kor moo dehn dehn fah woh hweh neh moo nah yee goo bor kor." },
            ga: { native: "Muɔ mli waa kɛtsɔ ogugɔ mli ni ojie kpo blɛoo.", phonetic: "Moo-or mlee wah keh-tsor oh-goo-gor mlee nee oh-jee-eh kpoh bleh-oh.", ttsClean: "Moo or em lee wah keh tsor oh goo gor em lee nee oh jee eh kpoh bleh oh." },
            ewe: { native: "Gbɔ ɖe eme sesĩe to wò ŋɔti me eye nàɖe asi le eŋu blewu.", phonetic: "Gbor deh eh-meh seh-see-eh toh woh ngor-tee meh eh-yeh nah-deh ah-see leh eh-ngoo bleh-woo.", ttsClean: "Bor deh eh meh seh see eh toh woh gor tee meh eh yeh nah deh ah see leh eh goo bleh woo." },
            hausa: { native: "Ja numfashi sosai ta hanci sannan ka fitar a hankali.", phonetic: "Jah noom-fah-shee soh-sai tah hahn-chee sahn-nahn kah fee-tahr ah hahn-kah-lee.", ttsClean: "Jah noom fah shee soh sai tah hahn chee sahn nahn kah fee tahr ah hahn kah lee." },
        },
    },
    {
        id: "vit-3",
        speaker: "Nurse -> Patient",
        category: "Vitals & Procedures",
        english: "We need a urine sample in this clean container for laboratory testing.",
        clinicalNote: "Midstream urine collection for urinalysis, dipstick protein/glucose, or pregnancy test.",
        translations: {
            twi: { native: "Yɛhia wo dwonsɔ kakra wɔ toa fitaa yi mu na yɛde akɔhwɛ wɔ lab.", phonetic: "Yeh-hee-ah woh jwohn-sor kah-krah woh toh-ah fee-tah yee moo nah yeh-deh ah-kor-hweh woh lab.", ttsClean: "Yeh hee ah woh jwohn sor kah krah woh toh ah fee tah yee moo nah yeh deh ah kor hweh woh lab." },
            ga: { native: "Wɔmiitao oshia fioo yɛ tɔ fɛfɛo nɛɛ mli koni wɔkɛya lab.", phonetic: "Wor-mee-tah-oh oh-shee-ah fee-oh yeh tor feh-feh-oh neh mlee koh-nee wor-keh-yah lab.", ttsClean: "Wor mee tah oh oh shee ah fee oh yeh tor feh feh oh neh em lee koh nee wor keh yah lab." },
            ewe: { native: "Míehiã wò aɖuɖɔ sue aɖe ɖe go dzadzɛ sia me ne míatsɔ ayi lab.", phonetic: "Mee-eh-hee-ah woh ah-doo-dor soo-eh ah-deh deh goh dzah-dzeh see-ah meh neh mee-ah-tsoh ah-yee lab.", ttsClean: "Mee eh hee ah woh ah doo dor soo eh ah deh deh goh dzah dzeh see ah meh neh mee ah tsoh ah yee lab." },
            hausa: { native: "Muna buƙatar ɗan fitsarinka a cikin wannan kwalba mai tsafta domin gwaji a lab.", phonetic: "Moo-nah boo-kah-tahr dahn fee-tsah-rin-kah ah chee-kin wahn-nahn kwahl-bah mai tsahf-tah doh-min gwah-jee ah lab.", ttsClean: "Moo nah boo kah tahr dahn fee tsah rin kah ah chee kin wahn nahn kwahl bah mai tsahf tah doh min gwah jee ah lab." },
        },
    },
    {
        id: "mat-1",
        speaker: "Nurse -> Patient",
        category: "Maternal & Labour",
        english: "When a contraction comes, take a deep breath and push down gently.",
        clinicalNote: "Second-stage labour coaching on the maternity ward.",
        translations: {
            twi: { native: "Sɛ awoɔ yaw no ba a, home kɔ mu na mia wo mu.", phonetic: "Seh ah-woh yau noh bah ah, hoh-meh kor moo nah mee-ah woh moo.", ttsClean: "Seh ah woh yau noh bah ah, hoh meh kor moo nah mee ah woh moo." },
            ga: { native: "Kɛji kɔɔ lɛ ba lɛ, muɔ mli waa ni omia ohe.", phonetic: "Keh-jee kor leh bah leh, moo-or mlee wah nee oh-mee-ah oh-heh.", ttsClean: "Keh jee kor leh bah leh, moo or em lee wah nee oh mee ah oh heh." },
            ewe: { native: "Ne viheve la va la, gbɔ ɖe eme sesĩe eye nàtsi ŋusẽ.", phonetic: "Neh vee-heh-veh lah vah lah, gbor deh eh-meh seh-see-eh eh-yeh nah-tsee ngoo-seh.", ttsClean: "Neh vee heh veh lah vah lah, bor deh eh meh seh see eh eh yeh nah tsee goo seh." },
            hausa: { native: "Idan naƙuda ta zo, ja numfashi sosai ki yi nishi a hankali.", phonetic: "Ee-dahn nah-koo-dah tah zoh, jah noom-fah-shee soh-sai kee yee nee-shee ah hahn-kah-lee.", ttsClean: "Ee dahn nah koo dah tah zoh, jah noom fah shee soh sai kee yee nee shee ah hahn kah lee." },
        },
    },
    {
        id: "mat-2",
        speaker: "Nurse -> Patient",
        category: "Maternal & Labour",
        english: "Is the baby kicking normally, and has your water broken?",
        clinicalNote: "Fetal movement & membrane rupture assessment in antenatal / labour triage.",
        translations: {
            twi: { native: "Abɔfra no rebɔ ne ho sɛnea ɛsɛ, na wo nsuo atete?", phonetic: "Ah-bor-frah noh reh-bor neh hoh seh-nee-ah eh-seh, nah woh n-soo-oh ah-teh-teh?", ttsClean: "Ah bor frah noh reh bor neh hoh seh nee ah eh seh, nah woh en soo oh ah teh teh?" },
            ga: { native: "Abifao lɛ miitsi ehe jogbaŋŋ, ni onu lɛ efɛ?", phonetic: "Ah-bee-fah-oh leh mee-tsee eh-heh joh-gbahng, nee oh-noo leh eh-feh?", ttsClean: "Ah bee fah oh leh mee tsee eh heh joh bahng, nee oh noo leh eh feh?" },
            ewe: { native: "Ðevia le ʋaʋãm nyuie, eye wò tsi la dzɔa?", phonetic: "Deh-vee-ah leh vah-vahm nyoo-ee-eh, eh-yeh woh tsee lah dzor-ah?", ttsClean: "Deh vee ah leh vah vahm nyoo ee eh, eh yeh woh tsee lah dzor ah?" },
            hausa: { native: "Jaririn yana motsi yadda ya kamata, kuma ruwanki ya fashe?", phonetic: "Jah-ree-rin yah-nah moh-tsee yahd-dah yah kah-mah-tah, koo-mah roo-wahn-kee yah fah-sheh?", ttsClean: "Jah ree rin yah nah moh tsee yahd dah yah kah mah tah, koo mah roo wahn kee yah fah sheh?" },
        },
    },
    {
        id: "paed-1",
        speaker: "Nurse -> Patient",
        category: "Paediatrics & EPI",
        english: "Breastfeed the baby exclusively for the first 6 months without giving water.",
        clinicalNote: "Ghana Health Service / WHO Exclusive Breastfeeding counseling at Child Welfare Clinic (CWC).",
        translations: {
            twi: { native: "Ma abɔfra no nufo nko ara abosome nsia a ɛdi kan no; mma no nsuo biara nka ho.", phonetic: "Mah ah-bor-frah noh noo-foh n-koh ah-rah ah-boh-soh-meh n-see-ah ah eh-dee kahn noh; m-mah noh n-soo-oh bee-ah-rah n-kah hoh.", ttsClean: "Mah ah bor frah noh noo foh en koh ah rah ah boh soh meh en see ah ah eh dee kahn noh; em mah noh en soo oh bee ah rah en kah hoh." },
            ga: { native: "Ha abifao lɛ fufɔ pɛ nyɔji ekpaa ni klɛŋklɛŋ lɛ; kaaha lɛ nu ko kwraa.", phonetic: "Hah ah-bee-fah-oh leh foo-for peh nyor-jee eh-kpah nee klehng-klehng leh; kah-hah leh noo koh kwrah.", ttsClean: "Hah ah bee fah oh leh foo for peh nyor jee eh kpah nee klehng klehng leh; kah hah leh noo koh kwrah." },
            ewe: { native: "Na no ɖevia ko ɣleti ade gbãtɔawo; mègana tsi aɖekee o.", phonetic: "Nah noh deh-vee-ah koh gheh-leh-tee ah-deh gbah-tor-ah-woh; meh-gah-nah tsee ah-deh-keh-eh oh.", ttsClean: "Nah noh deh vee ah koh geh leh tee ah deh bah tor ah woh; meh gah nah tsee ah deh keh eh oh." },
            hausa: { native: "Ki ba jaririn nono zalla na tsawon watanni shida na farko ba tare da ruwa ba.", phonetic: "Kee bah jah-ree-rin noh-noh zahl-lah nah tsah-wohn wah-tahn-nee shee-dah nah far-koh bah tah-reh dah roo-wah bah.", ttsClean: "Kee bah jah ree rin noh noh zahl lah nah tsah wohn wah tahn nee shee dah nah far koh bah tah reh dah roo wah bah." },
        },
    },
    {
        id: "paed-2",
        speaker: "Nurse -> Patient",
        category: "Paediatrics & EPI",
        english: "Bring the child back immediately if fever worsens, breathing is fast, or the child cannot drink.",
        clinicalNote: "IMNCI caregiver danger-sign counseling on OPD discharge.",
        translations: {
            twi: { native: "Sɛ ne ho hyew no yɛ den, ɔhome ntɛmntɛm, anaa ɔntumi nnom nsuo a, sane fa no bra ntɛm.", phonetic: "Seh neh hoh shyehw noh yeh dehn, or-hoh-meh n-tehm-n-tehm, ah-nah or-n-too-mee n-nohm n-soo-oh ah, sah-neh fah noh brah n-tehm.", ttsClean: "Seh neh hoh shyehw noh yeh dehn, or hoh meh en tehm en tehm, ah nah or en too mee en nohm en soo oh ah, sah neh fah noh brah en tehm." },
            ga: { native: "Kɛji ehe dɔ waa, emuɔ oyaya, aloo enyɛɛ nu enu lɛ, okɛ lɛ aku sɛɛ kɛba amrɔ.", phonetic: "Keh-jee eh-heh dor wah, eh-moo-or oh-yah-yah, ah-loh eh-nyeh-eh noo eh-noo leh, oh-keh leh ah-koo seh keh-bah ahm-ror.", ttsClean: "Keh jee eh heh dor wah, eh moo or oh yah yah, ah loh eh nyeh eh noo eh noo leh, oh keh leh ah koo seh keh bah ahm ror." },
            ewe: { native: "Ne eƒe ŋutilã xɔ dzo wu, ele gbɔgbɔm kaba, alo mete ŋu le tsi nom o la, gakplɔe va kaba.", phonetic: "Neh eh-feh ngoo-tee-lah khor dzoh woo, eh-leh gbor-gborm kah-bah, ah-loh meh-teh ngoo leh tsee nohm oh lah, gah-kploh-eh vah kah-bah.", ttsClean: "Neh eh feh goo tee lah khor dzoh woo, eh leh bor borm kah bah, ah loh meh teh goo leh tsee nohm oh lah, gah kploh eh vah kah bah." },
            hausa: { native: "Idan zazzabi ya ƙaru, numfashi ya yi sauri, ko yaron ya kasa sha ruwa, ku dawo da shi nan take.", phonetic: "Ee-dahn zahz-zah-bee yah kah-roo, noom-fah-shee yah yee sau-ree, koh yah-rohn yah kah-sah shah roo-wah, koo dah-woh dah shee nahn tah-keh.", ttsClean: "Ee dahn zahz zah bee yah kah roo, noom fah shee yah yee sau ree, koh yah rohn yah kah sah shah roo wah, koo dah woh dah shee nahn tah keh." },
        },
    },
    {
        id: "mh-1",
        speaker: "Nurse -> Patient",
        category: "Mental Health",
        english: "You are in a safe place. Tell me how you have been sleeping and feeling lately.",
        clinicalNote: "Therapeutic rapport & Mental State Examination (MSE) opening on psychiatric rotation.",
        translations: {
            twi: { native: "Wowɔ baabi a asomdwoe wɔ. Ka sɛnea woda ne sɛnea wote nka nna yi kyerɛ me.", phonetic: "Woh-wor bah-bee ah ah-sohm-jwoh woh. Kah seh-nee-ah woh-dah neh seh-nee-ah woh-teh n-kah n-nah yee cheh-reh meh.", ttsClean: "Woh wor bah bee ah ah sohm jwoh woh. Kah seh nee ah woh dah neh seh nee ah woh teh en kah en nah yee cheh reh meh." },
            ga: { native: "Oyɛ he ni toiŋjɔlɛ yɛ. Kɛɛ mi bɔ ni owɔɔ ni bɔ ni onuɔ he gbii nɛɛ.", phonetic: "Oh-yeh heh nee toing-jor-leh yeh. Keh mee bor nee oh-wor nee bor nee oh-noo-or heh gbee neh.", ttsClean: "Oh yeh heh nee toing jor leh yeh. Keh mee bor nee oh wor nee bor nee oh noo or heh bee neh." },
            ewe: { native: "Èle teƒe si ŋutifafa le. Gblɔ ale si nèle dɔlɔ̃m kple ale si nèle sesem le ŋkeke siawo me nam.", phonetic: "Eh-leh teh-feh see ngoo-tee-fah-fah leh. Gblor ah-leh see neh-leh dor-lorm kpleh ah-leh see neh-leh seh-sehm nahm.", ttsClean: "Eh leh teh feh see goo tee fah fah leh. Blor ah leh see neh leh dor lorm kpleh ah leh see neh leh seh sehm nahm." },
            hausa: { native: "Kana wuri mai aminci. Gaya mini yadda kake barci da yadda kake ji a kwanakin nan.", phonetic: "Kah-nah woo-ree mai ah-min-chee. Gah-yah mee-nee yahd-dah kah-keh bar-chee dah yahd-dah kah-keh jee.", ttsClean: "Kah nah woo ree mai ah min chee. Gah yah mee nee yahd dah kah keh bar chee dah yahd dah kah keh jee." },
        },
    },
    {
        id: "med-1",
        speaker: "Nurse -> Patient",
        category: "Medications & Discharge",
        english: "Take one tablet in the morning and one in the evening after eating.",
        clinicalNote: "OPD & discharge counseling to prevent GI irritation.",
        translations: {
            twi: { native: "Didi wie a, nom baako anɔpa na nom baako anwummere.", phonetic: "Dee-dee wee-eh ah, nohm bah-koh ah-nor-pah nah nohm bah-koh ahn-woom-meh-reh.", ttsClean: "Dee dee wee eh ah, nohm bah koh ah nor pah nah nohm bah koh ahn woom meh reh." },
            ga: { native: "Kɛji oye nii ogbe naa lɛ, nu ekome leebi ni onu ekome gbɛkɛ.", phonetic: "Keh-jee oh-yeh nee oh-gbeh nah leh, noo eh-koh-meh leh-bee nee oh-noo eh-koh-meh gbeh-keh.", ttsClean: "Keh jee oh yeh nee oh gbeh nah leh, noo eh koh meh leh bee nee oh noo eh koh meh gbeh keh." },
            ewe: { native: "Ne èɖu nu vɔ la, no ɖeka ŋdi eye nàno ɖeka fiɛ.", phonetic: "Neh eh-doo noo vor lah, noh deh-kah ng-dee eh-yeh nah-noh deh-kah fee-eh.", ttsClean: "Neh eh doo noo vor lah, noh deh kah en dee eh yeh nah noh deh kah fee eh." },
            hausa: { native: "Bayan ka ci abinci, sha ƙwaya ɗaya da safe da ƙwaya ɗaya da yamma.", phonetic: "Bah-yahn kah chee ah-bin-chee, shah kwah-yah dah-yah dah sah-feh dah kwah-yah dah-yah dah yahm-mah.", ttsClean: "Bah yahn kah chee ah bin chee, shah kwah yah dah yah dah sah feh dah kwah yah dah yah dah yahm mah." },
        },
    },
    {
        id: "med-2",
        speaker: "Nurse -> Patient",
        category: "Medications & Discharge",
        english: "Finish all the antibiotics even if you start feeling well.",
        clinicalNote: "Prevents antimicrobial resistance (AMR) on outpatient discharge.",
        translations: {
            twi: { native: "Nom aduro yi nyinaa wie koraa, sɛ wo ho tɔ wo mpo a.", phonetic: "Nohm ah-doo-roh yee nyee-nah wee-eh koh-rah, seh woh hoh tor woh m-poh ah.", ttsClean: "Nohm ah doo roh yee nyee nah wee eh koh rah, seh woh hoh tor woh em poh ah." },
            ga: { native: "Nu tsofa nɛɛ fɛɛ ogbe naa, kɛji ohe wa bo po lɛ.", phonetic: "Noo tsoh-fah neh feh oh-gbeh nah, keh-jee oh-heh wah boh poh leh.", ttsClean: "Noo tsoh fah neh feh oh gbeh nah, keh jee oh heh wah boh poh leh." },
            ewe: { native: "No atike sia katã vɔ, ne èkpɔ dzidzɔ le lãme xoxo hã.", phonetic: "Noh ah-tee-keh see-ah kah-tah vor, neh eh-kpoh dzee-dzor leh lah-meh hoh-hoh hah.", ttsClean: "Noh ah tee keh see ah kah tah vor, neh eh kpoh dzee dzor leh lah meh hoh hoh hah." },
            hausa: { native: "Ka shanye dukan wannan maganin ko da ka fara jin sauƙi.", phonetic: "Kah shahn-yeh doo-kahn wahn-nahn mah-gah-nin koh dah kah fah-rah jin sau-kee.", ttsClean: "Kah shahn yeh doo kahn wahn nahn mah gah nin koh dah kah fah rah jin sau kee." },
        },
    },
    {
        id: "pat-1",
        speaker: "Patient -> Nurse",
        category: "Patient Complaints",
        english: "My stomach / abdomen is hurting me.",
        clinicalNote: "Common OPD triage complaint — assess quadrant, rebound tenderness, and stool history.",
        translations: {
            twi: { native: "Me yafunu yɛ me ya.", phonetic: "Meh yah-foo-noo yeh meh yah.", ttsClean: "Meh yah foo noo yeh meh yah." },
            ga: { native: "Mimusu miiwaa mi.", phonetic: "Mee-moo-soo mee-wah mee.", ttsClean: "Mee moo soo mee wah mee." },
            ewe: { native: "Dɔme le vevem.", phonetic: "Dor-meh leh veh-vehm.", ttsClean: "Dor meh leh veh vehm." },
            hausa: { native: "Cikina yana mini ciwo.", phonetic: "Chee-kee-nah yah-nah mee-nee chee-woh.", ttsClean: "Chee kee nah yah nah mee nee chee woh." },
        },
    },
    {
        id: "pat-2",
        speaker: "Patient -> Nurse",
        category: "Patient Complaints",
        english: "I have a severe headache and dizziness.",
        clinicalNote: "Red flag in pregnancy (pre-eclampsia) and hypertensive crisis — check BP & urine protein immediately.",
        translations: {
            twi: { native: "Me tirim bɔ me den, na m'ani so biri me.", phonetic: "Meh tee-reem bor meh dehn, nah mah-nee soh bee-ree meh.", ttsClean: "Meh tee reem bor meh dehn, nah mah nee soh bee ree meh." },
            ga: { native: "Miyitso miiwaa mi waa, ni mihiɛ miidɔ mi.", phonetic: "Mee-yee-tsoh mee-wah mee wah, nee mee-hee-eh mee-dor mee.", ttsClean: "Mee yee tsoh mee wah mee wah, nee mee hee eh mee dor mee." },
            ewe: { native: "Ta le ɖum sesĩe, eye ŋku dzi le tsyɔmyem.", phonetic: "Tah leh doom seh-see-eh, eh-yeh ngoo dzee leh tshor-myehm.", ttsClean: "Tah leh doom seh see eh, eh yeh goo dzee leh tshor myehm." },
            hausa: { native: "Kaina yana mini ciwo sosai, kuma ina jin jiri.", phonetic: "Kai-nah yah-nah mee-nee chee-woh soh-sai, koo-mah ee-nah jin jee-ree.", ttsClean: "Kai nah yah nah mee nee chee woh soh sai, koo mah ee nah jin jee ree." },
        },
    },
    {
        id: "pat-3",
        speaker: "Patient -> Nurse",
        category: "Patient Complaints",
        english: "I am bleeding / passing blood.",
        clinicalNote: "Urgent triage alert — assess haemodynamic stability, site of bleeding, and pregnancy status.",
        translations: {
            twi: { native: "Mogya reba me ho.", phonetic: "Moh-jah reh-bah meh hoh.", ttsClean: "Moh jah reh bah meh hoh." },
            ga: { native: "La miiho mi.", phonetic: "Lah mee-hoh mee.", ttsClean: "Lah mee hoh mee." },
            ewe: { native: "Ʋu le dodom le ŋunye.", phonetic: "Voo leh doh-dohm leh ngoo-nyeh.", ttsClean: "Voo leh doh dohm leh goo nyeh." },
            hausa: { native: "Jini yana zuba daga jikina.", phonetic: "Jee-nee yah-nah zoo-bah dah-gah jee-kee-nah.", ttsClean: "Jee nee yah nah zoo bah dah gah jee kee nah." },
        },
    },
    {
        id: "pat-4",
        speaker: "Patient -> Nurse",
        category: "Patient Complaints",
        english: "I cannot breathe well / my chest feels tight.",
        clinicalNote: "Airway/breathing emergency — check SpO2, respiratory rate, lung sounds, and sit patient upright.",
        translations: {
            twi: { native: "Mentumi nhome yiye, na me koko mu yɛ me den.", phonetic: "Mehn-too-mee n-hoh-meh yee-yeh, nah meh koh-koh moo yeh meh dehn.", ttsClean: "Mehn too mee en hoh meh yee yeh, nah meh koh koh moo yeh meh dehn." },
            ga: { native: "Minyɛɛ mimuɔ jogbaŋŋ, ni mitsitsi mli miiwa mi.", phonetic: "Mee-nyeh-eh mee-moo-or joh-gbahng, nee mee-tsee-tsee mlee mee-wah mee.", ttsClean: "Mee nyeh eh mee moo or joh bahng, nee mee tsee tsee em lee mee wah mee." },
            ewe: { native: "Nyemete ŋu le gbɔgbɔm nyuie o, eye nye akɔta le xaxam.", phonetic: "Nyeh-meh-teh ngoo leh gbor-gborm nyoo-ee-eh oh, eh-yeh nyeh ah-kor-tah leh khah-khahm.", ttsClean: "Nyeh meh teh goo leh bor borm nyoo ee eh oh, eh yeh nyeh ah kor tah leh khah khahm." },
            hausa: { native: "Ba na iya numfashi sosai, kuma ƙirjina yana matsewa.", phonetic: "Bah nah ee-yah noom-fah-shee soh-sai, koo-mah keer-jee-nah yah-nah mah-tseh-wah.", ttsClean: "Bah nah ee yah noom fah shee soh sai, koo mah keer jee nah yah nah mah tseh wah." },
        },
    },
]

export default function WardLanguageBridge() {
    useEffect(() => {
        const k = "nursify_feat_ping_WARD_LANGUAGE_BRIDGE"
        try {
            const last = Number(sessionStorage.getItem(k) || "0")
            if (Date.now() - last < 15 * 60 * 1000) return
            sessionStorage.setItem(k, String(Date.now()))
        } catch {}
        api.post("/accounts/telemetry/event/", {
            event_type: "PAGE_VISIT",
            feature_key: "WARD_LANGUAGE_BRIDGE",
            feature_label: "Ward Language Bridge (Twi/Ga/Ewe/Hausa)",
            route_path: "/dashboard#ward-language",
        }).catch(() => {})
    }, [])

    const [lang, setLang] = useState<WardLang>("twi")
    const [category, setCategory] = useState<string>("All")
    const [search, setSearch] = useState<string>("")
    const [slowMode, setSlowMode] = useState<boolean>(true)
    const [showVocab, setShowVocab] = useState<boolean>(false)
    const [playingId, setPlayingId] = useState<string>("")
    const [copiedId, setCopiedId] = useState<string>("")

    // Live AI Ward Interpreter state
    const [customEnglish, setCustomEnglish] = useState<string>("")
    const [aiResult, setAiResult] = useState<{ native: string; phonetic: string; tip: string } | null>(null)
    const [aiLoading, setAiLoading] = useState<boolean>(false)
    const [aiError, setAiError] = useState<string>("")

    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

    useEffect(() => {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
            window.speechSynthesis.getVoices()
            window.speechSynthesis.onvoiceschanged = () => {
                window.speechSynthesis.getVoices()
            }
        }
        return () => {
            try {
                window.speechSynthesis?.cancel()
            } catch {}
        }
    }, [])

    const categories: Array<"All" | PhraseCategory> = [
        "All",
        "Emergency & Triage",
        "Admission & Clerkship",
        "Pain & History",
        "Vitals & Procedures",
        "Maternal & Labour",
        "Paediatrics & EPI",
        "Mental Health",
        "Medications & Discharge",
        "Patient Complaints",
    ]

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        return PHRASES.filter((p) => {
            if (category !== "All" && p.category !== category) return false
            if (!q) return true
            const tr = p.translations[lang]
            return (
                p.english.toLowerCase().includes(q) ||
                tr.native.toLowerCase().includes(q) ||
                tr.phonetic.toLowerCase().includes(q) ||
                p.clinicalNote.toLowerCase().includes(q)
            )
        })
    }, [lang, category, search])

    const speakString = (id: string, textToSpeak: string) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) return
        try {
            window.speechSynthesis.cancel()
        } catch {}
        const u = new SpeechSynthesisUtterance(textToSpeak)
        const voices = window.speechSynthesis.getVoices()
        const preferred =
            voices.find((v) => /en-GH|en-NG|en-GB/i.test(v.lang) && /natural|google|female|libby|daniel/i.test(v.name)) ||
            voices.find((v) => /en-GB|en-US|en/i.test(v.lang))
        if (preferred) u.voice = preferred
        u.rate = slowMode ? 0.72 : 0.94
        u.pitch = 1.0
        u.onstart = () => setPlayingId(id)
        u.onend = () => {
            setPlayingId("")
            utteranceRef.current = null
        }
        u.onerror = () => {
            setPlayingId("")
            utteranceRef.current = null
        }
        utteranceRef.current = u
        window.speechSynthesis.speak(u)
    }

    const copyPhrase = (phrase: WardPhrase) => {
        const tr = phrase.translations[lang]
        const out = `${LANG_META[lang].label} (${phrase.speaker}): "${tr.native}" [Say: ${tr.phonetic}] — ${phrase.english}`
        navigator.clipboard?.writeText(out).catch(() => {})
        setCopiedId(phrase.id)
        setTimeout(() => setCopiedId(""), 1800)
    }

    const translateCustomSentence = async () => {
        const sentence = customEnglish.trim()
        if (!sentence || aiLoading) return
        setAiLoading(true)
        setAiError("")
        setAiResult(null)
        try {
            const prompt = [
                `ACT AS A GHANAIAN HOSPITAL BEDSIDE MEDICAL INTERPRETER (${LANG_META[lang].label} - ${LANG_META[lang].dialect}).`,
                `Translate this clinical nurse/patient sentence into natural, polite, hospital-accurate ${LANG_META[lang].label}: "${sentence}"`,
                `Reply in EXACTLY 3 lines with these prefixes:`,
                `NATIVE: <accurate ${LANG_META[lang].label} translation>`,
                `PHONETIC: <easy English syllable-by-syllable pronunciation for a student nurse>`,
                `TIP: <one short bedside cultural/clinical tip>`,
            ].join("\\n")
            const res = await api.post("/academics/tutor/", {
                prompt,
                message: prompt,
                mode: "ward_interpreter",
            })
            const raw = String(res.data?.reply || res.data?.answer || res.data?.response || res.data?.content || "")
            const mNative = raw.match(/NATIVE\s*:\s*(.+)/i)
            const mPhon = raw.match(/PHONETIC\s*:\s*(.+)/i)
            const mTip = raw.match(/TIP\s*:\s*(.+)/i)
            const nativeOut = (mNative?.[1] || raw.split("\\n")[0] || "").trim()
            const phonOut = (mPhon?.[1] || nativeOut).trim()
            const tipOut = (mTip?.[1] || "Speak calmly and verify patient understanding.").trim()
            setAiResult({ native: nativeOut, phonetic: phonOut, tip: tipOut })
            speakString("ai-custom", phonOut.replace(/-/g, " "))
        } catch {
            setAiError("Could not reach AI Ward Interpreter right now. Check your connection or daily AI quota.")
        } finally {
            setAiLoading(false)
        }
    }

    return (
        <div className="space-y-4">
            <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p className="text-xs font-extrabold text-teal-950">
                        Ghanaian Ward Language Bridge • {LANG_META[lang].dialect} ({PHRASES.length} Clinical Phrases)
                    </p>
                    <p className="text-[11px] text-teal-800 mt-0.5">
                        Real hospital-ward phrases, vocabulary &amp; live AI interpreter ({LANG_META[lang].region}).
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => setShowVocab((v) => !v)}
                        className="rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-[11px] font-extrabold text-teal-900 cursor-pointer"
                    >
                        {showVocab ? "Hide Ward Words" : "📖 Ward Words & Numbers"}
                    </button>
                    <button
                        type="button"
                        onClick={() => setSlowMode((s) => !s)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                            slowMode
                                ? "border-indigo-300 bg-indigo-50 text-indigo-900"
                                : "border-slate-300 bg-white text-slate-700"
                        }`}
                    >
                        {slowMode ? "🐢 Slow Audio (0.72x)" : "⚡ Normal Audio (0.94x)"}
                    </button>
                </div>
            </div>

            {/* Language Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(Object.keys(LANG_META) as WardLang[]).map((k) => (
                    <button
                        key={k}
                        type="button"
                        onClick={() => setLang(k)}
                        className={`rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                            lang === k
                                ? "border-teal-700 bg-teal-700 text-white shadow-2xs"
                                : "border-slate-200 bg-white text-slate-700 hover:border-teal-300"
                        }`}
                    >
                        {LANG_META[k].label}
                    </button>
                ))}
            </div>

            {/* Live AI Bedside Interpreter */}
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-3.5 space-y-2.5">
                <p className="text-xs font-extrabold text-indigo-950">
                    🎙️ Live AI Ward Interpreter — Translate Any Custom Clinical Sentence to {LANG_META[lang].label}
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                    <input
                        type="text"
                        value={customEnglish}
                        onChange={(e) => setCustomEnglish(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && translateCustomSentence()}
                        placeholder={`Type anything to say in ${LANG_META[lang].label} (e.g. "Have you eaten before taking this medicine?")...`}
                        className="flex-1 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                    />
                    <button
                        type="button"
                        onClick={translateCustomSentence}
                        disabled={aiLoading || !customEnglish.trim()}
                        className="rounded-xl bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer"
                    >
                        {aiLoading ? "Translating..." : `Translate to ${LANG_META[lang].label}`}
                    </button>
                </div>
                {aiError && <p className="text-[11px] font-semibold text-rose-700">{aiError}</p>}
                {aiResult && (
                    <div className="rounded-xl border border-indigo-200 bg-white p-3 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-800">
                                {LANG_META[lang].label} Bedside Translation
                            </span>
                            <button
                                type="button"
                                onClick={() => speakString("ai-custom", aiResult.phonetic.replace(/-/g, " "))}
                                className="rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-extrabold text-teal-900 cursor-pointer"
                            >
                                {playingId === "ai-custom" ? "🔊 Speaking..." : "🔊 Pronounce"}
                            </button>
                        </div>
                        <p className="text-sm font-extrabold text-teal-950">“{aiResult.native}”</p>
                        <p className="text-[11px] font-mono text-indigo-800 bg-indigo-50 rounded-lg px-2.5 py-1">
                            Say: {aiResult.phonetic}
                        </p>
                        <p className="text-[11px] text-slate-600">{aiResult.tip}</p>
                    </div>
                )}
            </div>

            {/* Expandable Essential Ward Vocabulary & Numbers */}
            {showVocab && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
                    {WARD_VOCAB.map((grp) => (
                        <div key={grp.group} className="space-y-1.5">
                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                                {grp.group} ({LANG_META[lang].label}) — Tap any word to hear it
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {grp.items.map((w) => (
                                    <button
                                        key={w.en}
                                        type="button"
                                        onClick={() => speakString(`v-${w.en}`, w[lang])}
                                        className="rounded-lg border border-slate-200 bg-white hover:border-teal-400 px-2.5 py-1.5 text-left text-[11px] cursor-pointer"
                                    >
                                        <span className="text-slate-500">{w.en}: </span>
                                        <span className="font-extrabold text-teal-950">{w[lang]}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search emergency, NHIS, urine, pain, stomach, bleeding, breathing, BP, labour, mental health..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />

            <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => (
                    <button
                        key={c}
                        type="button"
                        onClick={() => setCategory(c)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                            category === c
                                ? "bg-slate-900 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                    >
                        {c}
                    </button>
                ))}
            </div>

            <div className="space-y-2.5">
                {filtered.map((item) => {
                    const tr = item.translations[lang]
                    const isPatient = item.speaker === "Patient -> Nurse"
                    const isPlaying = playingId === item.id
                    return (
                        <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${isPatient ? "bg-rose-100 text-rose-900" : "bg-amber-100 text-amber-900"}`}>
                                        {item.speaker}
                                    </span>
                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                                        {item.category}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => speakString(item.id, tr.ttsClean)}
                                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                                            isPlaying
                                                ? "border-teal-600 bg-teal-700 text-white"
                                                : "border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-900"
                                        }`}
                                    >
                                        {isPlaying ? "🔊 Speaking..." : "🔊 Pronounce"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => copyPhrase(item)}
                                        className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700 cursor-pointer"
                                    >
                                        {copiedId === item.id ? "✓ Copied" : "Copy"}
                                    </button>
                                </div>
                            </div>
                            <p className="text-xs font-semibold text-slate-600">{item.english}</p>
                            <p className="text-sm sm:text-base font-extrabold text-teal-950 leading-snug">“{tr.native}”</p>
                            <p className="text-[11px] font-mono text-indigo-800 bg-indigo-50/80 rounded-lg px-2.5 py-1.5">
                                Say: {tr.phonetic}
                            </p>
                            <p className="text-[11px] text-slate-500">{item.clinicalNote}</p>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
