import { useEffect, useId, useMemo, useRef, useState } from "react"
import { formatInstitutionTitleCase } from "../../utils/assignmentExport"

export interface GhanaInstitutionOption {
    name: string
    category: "Allied Health & Public Health" | "University / Health Faculty" | "NMTC / Nursing & Midwifery"
    location: string
    aliases: string[]
}

export const GHANA_HEALTH_INSTITUTIONS: GhanaInstitutionOption[] = [
    // Allied Health & Public Health Colleges
    {
        name: "College of Health, Yamfo (CoHY)",
        category: "Allied Health & Public Health",
        location: "Yamfo, Ahafo Region",
        aliases: ["cohy", "yamfo", "college of health yamfo", "yamfo college of health", "him", "physician assistant", "medical lab"],
    },
    {
        name: "College of Health and Well-Being, Kintampo (CoHK)",
        category: "Allied Health & Public Health",
        location: "Kintampo, Bono East Region",
        aliases: ["cohk", "kintampo", "college of health kintampo", "college of health and wellbeing", "rural health"],
    },
    {
        name: "School of Hygiene, Korle-Bu (Accra)",
        category: "Allied Health & Public Health",
        location: "Korle-Bu, Greater Accra",
        aliases: ["soh accra", "hygiene korle bu", "school of hygiene accra", "environmental health korle bu"],
    },
    {
        name: "School of Hygiene, Ho",
        category: "Allied Health & Public Health",
        location: "Ho, Volta Region",
        aliases: ["soh ho", "hygiene ho", "environmental health ho"],
    },
    {
        name: "School of Hygiene, Tamale",
        category: "Allied Health & Public Health",
        location: "Tamale, Northern Region",
        aliases: ["soh tamale", "hygiene tamale", "environmental health tamale"],
    },
    {
        name: "Public Health Nurses' Training School, Korle-Bu",
        category: "Allied Health & Public Health",
        location: "Korle-Bu, Greater Accra",
        aliases: ["phnts", "public health korle bu", "public health nurses"],
    },
    {
        name: "Yendi College of Health Sciences",
        category: "Allied Health & Public Health",
        location: "Yendi, Northern Region",
        aliases: ["yendi", "yendi health"],
    },

    // Universities & University Colleges (Allied Health, Nursing & Midwifery)
    {
        name: "University of Health and Allied Sciences (UHAS), Ho",
        category: "University / Health Faculty",
        location: "Ho & Hohoe, Volta Region",
        aliases: ["uhas", "ho", "allied sciences", "university of health and allied sciences"],
    },
    {
        name: "University of Ghana (UG), Legon",
        category: "University / Health Faculty",
        location: "Legon & Korle-Bu, Accra",
        aliases: ["ug", "legon", "sbahs", "biomedical", "allied health legon"],
    },
    {
        name: "Kwame Nkrumah University of Science and Technology (KNUST), Kumasi",
        category: "University / Health Faculty",
        location: "Kumasi, Ashanti Region",
        aliases: ["knust", "tech", "kumasi", "allied health knust"],
    },
    {
        name: "University of Cape Coast (UCC), Cape Coast",
        category: "University / Health Faculty",
        location: "Cape Coast, Central Region",
        aliases: ["ucc", "cape coast", "allied health ucc"],
    },
    {
        name: "University for Development Studies (UDS), Tamale",
        category: "University / Health Faculty",
        location: "Tamale, Northern Region",
        aliases: ["uds", "tamale", "allied health uds"],
    },
    {
        name: "University of Energy and Natural Resources (UENR), Sunyani",
        category: "University / Health Faculty",
        location: "Sunyani, Bono Region",
        aliases: ["uenr", "sunyani"],
    },
    {
        name: "Catholic University of Ghana (CUG), Fiapre-Sunyani",
        category: "University / Health Faculty",
        location: "Fiapre-Sunyani, Bono Region",
        aliases: ["cug", "fiapre", "catholic university", "sunyani"],
    },
    {
        name: "CK Tedam University of Technology and Applied Sciences (CKT-UTAS), Navrongo",
        category: "University / Health Faculty",
        location: "Navrongo, Upper East Region",
        aliases: ["ckt-utas", "ckt", "navrongo"],
    },
    {
        name: "SD Dombo University of Business and Integrated Development Studies (UBIDS), Wa",
        category: "University / Health Faculty",
        location: "Wa, Upper West Region",
        aliases: ["ubids", "wa", "sd dombo"],
    },
    {
        name: "Family Health University College, Teshie-Accra",
        category: "University / Health Faculty",
        location: "Teshie, Greater Accra",
        aliases: ["family health", "teshie"],
    },
    {
        name: "Garden City University College (GCUC), Kenyase-Kumasi",
        category: "University / Health Faculty",
        location: "Kenyase-Kumasi, Ashanti Region",
        aliases: ["gcuc", "garden city", "kenyase", "kumasi"],
    },
    {
        name: "Presbyterian University, Ghana (Asante Akyem)",
        category: "University / Health Faculty",
        location: "Agogo / Abetifi, Eastern & Ashanti",
        aliases: ["presby university", "pug", "asante akyem", "agogo"],
    },
    {
        name: "Valley View University (VVU), Oyibi",
        category: "University / Health Faculty",
        location: "Oyibi, Greater Accra",
        aliases: ["vvu", "valley view", "oyibi", "techiman"],
    },
    {
        name: "Central University, Miotso",
        category: "University / Health Faculty",
        location: "Miotso, Greater Accra",
        aliases: ["central university", "miotso"],
    },
    {
        name: "Methodist University Ghana, Dansoman",
        category: "University / Health Faculty",
        location: "Dansoman, Accra",
        aliases: ["methodist university", "mug", "dansoman"],
    },
    {
        name: "Pentecost University, Sowutuom",
        category: "University / Health Faculty",
        location: "Sowutuom, Accra",
        aliases: ["pentecost university", "sowutuom"],
    },
    {
        name: "Wisconsin International University College, Accra",
        category: "University / Health Faculty",
        location: "North Legon, Accra",
        aliases: ["wisconsin", "wiuc"],
    },
    {
        name: "Christian Service University (CSU), Kumasi",
        category: "University / Health Faculty",
        location: "Kumasi, Ashanti Region",
        aliases: ["csu", "christian service", "kumasi"],
    },
    {
        name: "All Nations University, Koforidua",
        category: "University / Health Faculty",
        location: "Koforidua, Eastern Region",
        aliases: ["all nations", "anu", "koforidua"],
    },
    {
        name: "Anglican University College of Technology (ANGUTECH), Nkoranza",
        category: "University / Health Faculty",
        location: "Nkoranza, Bono East Region",
        aliases: ["angutech", "nkoranza"],
    },
    {
        name: "Ensign Global College, Kpong",
        category: "University / Health Faculty",
        location: "Kpong, Eastern Region",
        aliases: ["ensign", "kpong"],
    },
    {
        name: "Ghana Christian University College, Amrahia",
        category: "University / Health Faculty",
        location: "Amrahia, Greater Accra",
        aliases: ["ghana christian", "amrahia"],
    },
    {
        name: "Islamic University College, Ghana (IUCG)",
        category: "University / Health Faculty",
        location: "East Legon, Accra",
        aliases: ["iucg", "islamic university"],
    },
    {
        name: "West End University College, Weija-Accra",
        category: "University / Health Faculty",
        location: "Weija, Accra",
        aliases: ["west end", "weija"],
    },
    {
        name: "Accra Technical University (ATU)",
        category: "University / Health Faculty",
        location: "Accra, Greater Accra",
        aliases: ["atu", "accra technical", "medical lab"],
    },
    {
        name: "Kumasi Technical University (KsTU)",
        category: "University / Health Faculty",
        location: "Kumasi, Ashanti Region",
        aliases: ["kstu", "kumasi technical"],
    },
    {
        name: "Takoradi Technical University (TTU)",
        category: "University / Health Faculty",
        location: "Takoradi, Western Region",
        aliases: ["ttu", "takoradi technical"],
    },
    {
        name: "Sunyani Technical University (STU)",
        category: "University / Health Faculty",
        location: "Sunyani, Bono Region",
        aliases: ["stu", "sunyani technical"],
    },
    {
        name: "Ho Technical University (HTU)",
        category: "University / Health Faculty",
        location: "Ho, Volta Region",
        aliases: ["htu", "ho technical"],
    },
    {
        name: "Tamale Technical University (TaTU)",
        category: "University / Health Faculty",
        location: "Tamale, Northern Region",
        aliases: ["tatu", "tamale technical"],
    },
    {
        name: "Koforidua Technical University (KTU)",
        category: "University / Health Faculty",
        location: "Koforidua, Eastern Region",
        aliases: ["ktu", "koforidua technical"],
    },
    {
        name: "Cape Coast Technical University (CCTU)",
        category: "University / Health Faculty",
        location: "Cape Coast, Central Region",
        aliases: ["cctu", "cape coast technical"],
    },

    // Public & Mission NMTCs, NTCs, MTCs & CHNTSs
    {
        name: "37 Military Hospital NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Accra, Greater Accra",
        aliases: ["37", "military", "gafconm", "37 nmtc"],
    },
    {
        name: "Agogo Presbyterian NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Agogo, Ashanti Region",
        aliases: ["agogo", "presby agogo"],
    },
    {
        name: "Akosombo VRA NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Akosombo, Eastern Region",
        aliases: ["akosombo", "vra"],
    },
    {
        name: "Ankaful Psychiatric Nurses Training College",
        category: "NMTC / Nursing & Midwifery",
        location: "Ankaful, Central Region",
        aliases: ["ankaful", "pntc", "psychiatric"],
    },
    {
        name: "Apam Catholic NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Apam, Central Region",
        aliases: ["apam"],
    },
    {
        name: "Asankrangwa Catholic NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Asankrangwa, Western Region",
        aliases: ["asankrangwa"],
    },
    {
        name: "Assin Foso St. Francis Xavier NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Assin Foso, Central Region",
        aliases: ["assin foso", "st francis xavier"],
    },
    {
        name: "Atebubu NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Atebubu, Bono East Region",
        aliases: ["atebubu"],
    },
    {
        name: "Atibie NMTC (Kwahu)",
        category: "NMTC / Nursing & Midwifery",
        location: "Atibie-Kwahu, Eastern Region",
        aliases: ["atibie", "kwahu"],
    },
    {
        name: "Battor Catholic NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Battor, Volta Region",
        aliases: ["battor"],
    },
    {
        name: "Bawku Presbyterian NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Bawku, Upper East Region",
        aliases: ["bawku"],
    },
    {
        name: "Bekwai SDA NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Bekwai, Ashanti Region",
        aliases: ["bekwai", "sda bekwai"],
    },
    {
        name: "Bibiani NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Bibiani, Western North Region",
        aliases: ["bibiani"],
    },
    {
        name: "Bole NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Bole, Savannah Region",
        aliases: ["bole"],
    },
    {
        name: "Dadiesoaba NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Dadiesoaba, Ahafo Region",
        aliases: ["dadiesoaba"],
    },
    {
        name: "Damongo NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Damongo, Savannah Region",
        aliases: ["damongo"],
    },
    {
        name: "Dormaa Presbyterian NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Dormaa Ahenkro, Bono Region",
        aliases: ["dormaa", "dormaa ahenkro"],
    },
    {
        name: "Dunkwa-on-Offin NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Dunkwa-on-Offin, Central Region",
        aliases: ["dunkwa"],
    },
    {
        name: "Esiama Community Health Nursing Training School",
        category: "NMTC / Nursing & Midwifery",
        location: "Esiama, Western Region",
        aliases: ["esiama", "chnts esiama"],
    },
    {
        name: "Fomena Community Health Nursing Training School",
        category: "NMTC / Nursing & Midwifery",
        location: "Fomena, Ashanti Region",
        aliases: ["fomena", "chnts fomena"],
    },
    {
        name: "Goaso NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Goaso, Ahafo Region",
        aliases: ["goaso"],
    },
    {
        name: "Gushegu NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Gushegu, Northern Region",
        aliases: ["gushegu"],
    },
    {
        name: "Hohoe Midwifery Training School",
        category: "NMTC / Nursing & Midwifery",
        location: "Hohoe, Volta Region",
        aliases: ["hohoe"],
    },
    {
        name: "Holy Family NMTC, Berekum",
        category: "NMTC / Nursing & Midwifery",
        location: "Berekum, Bono Region",
        aliases: ["berekum", "holy family berekum", "hf nmtc berekum"],
    },
    {
        name: "Holy Family NMTC, Nkawkaw",
        category: "NMTC / Nursing & Midwifery",
        location: "Nkawkaw, Eastern Region",
        aliases: ["nkawkaw", "holy family nkawkaw"],
    },
    {
        name: "Holy Family NMTC, Techiman",
        category: "NMTC / Nursing & Midwifery",
        location: "Techiman, Bono East Region",
        aliases: ["techiman", "holy family techiman", "kenten"],
    },
    {
        name: "Jirapa NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Jirapa, Upper West Region",
        aliases: ["jirapa", "st joseph jirapa"],
    },
    {
        name: "Keta NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Keta, Volta Region",
        aliases: ["keta"],
    },
    {
        name: "Kibi NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Kyebi / Kibi, Eastern Region",
        aliases: ["kibi", "kyebi"],
    },
    {
        name: "Kokofu NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Kokofu, Ashanti Region",
        aliases: ["kokofu"],
    },
    {
        name: "Korle Bu NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Korle-Bu, Accra",
        aliases: ["korle bu", "korle-bu", "kbth nmtc", "nmtc korle bu"],
    },
    {
        name: "Krachi NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Kete Krachi, Oti Region",
        aliases: ["krachi", "kete krachi"],
    },
    {
        name: "Kumasi NMTC (KATH)",
        category: "NMTC / Nursing & Midwifery",
        location: "Kumasi, Ashanti Region",
        aliases: ["kumasi nmtc", "kath", "komfo anokye", "nmtc kumasi"],
    },
    {
        name: "Kwadaso SDA NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Kwadaso-Kumasi, Ashanti Region",
        aliases: ["kwadaso", "sda kwadaso"],
    },
    {
        name: "Lawra NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Lawra, Upper West Region",
        aliases: ["lawra"],
    },
    {
        name: "Maamobi General Hospital NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Maamobi, Accra",
        aliases: ["maamobi"],
    },
    {
        name: "Midwifery Training School, Kumasi",
        category: "NMTC / Nursing & Midwifery",
        location: "Kumasi, Ashanti Region",
        aliases: ["midwifery kumasi", "mts kumasi"],
    },
    {
        name: "Nalerigu College of Nursing & Midwifery",
        category: "NMTC / Nursing & Midwifery",
        location: "Nalerigu, North East Region",
        aliases: ["nalerigu"],
    },
    {
        name: "Nandom NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Nandom, Upper West Region",
        aliases: ["nandom"],
    },
    {
        name: "Narh-Bita College of Nursing, Tema",
        category: "NMTC / Nursing & Midwifery",
        location: "Tema, Greater Accra",
        aliases: ["narh-bita", "narh bita", "tema"],
    },
    {
        name: "Navrongo Community Health Nursing Training School",
        category: "NMTC / Nursing & Midwifery",
        location: "Navrongo, Upper East Region",
        aliases: ["navrongo chnts", "chnts navrongo"],
    },
    {
        name: "Nightingale School of Nursing, Accra",
        category: "NMTC / Nursing & Midwifery",
        location: "Accra, Greater Accra",
        aliases: ["nightingale"],
    },
    {
        name: "Nkawie-Toase NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Nkawie-Toase, Ashanti Region",
        aliases: ["nkawie", "toase"],
    },
    {
        name: "Nkwanta NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Nkwanta, Oti Region",
        aliases: ["nkwanta"],
    },
    {
        name: "NMTC Bolgatanga",
        category: "NMTC / Nursing & Midwifery",
        location: "Bolgatanga, Upper East Region",
        aliases: ["bolga", "bolgatanga"],
    },
    {
        name: "NMTC Cape Coast",
        category: "NMTC / Nursing & Midwifery",
        location: "Cape Coast, Central Region",
        aliases: ["cape coast nmtc"],
    },
    {
        name: "NMTC Ho",
        category: "NMTC / Nursing & Midwifery",
        location: "Ho, Volta Region",
        aliases: ["ho nmtc"],
    },
    {
        name: "NMTC Koforidua",
        category: "NMTC / Nursing & Midwifery",
        location: "Koforidua, Eastern Region",
        aliases: ["koforidua nmtc"],
    },
    {
        name: "NMTC Mampong-Ashanti",
        category: "NMTC / Nursing & Midwifery",
        location: "Mampong, Ashanti Region",
        aliases: ["mampong", "ashanti mampong"],
    },
    {
        name: "NMTC Tamale",
        category: "NMTC / Nursing & Midwifery",
        location: "Tamale, Northern Region",
        aliases: ["tamale nmtc"],
    },
    {
        name: "NMTC Wa",
        category: "NMTC / Nursing & Midwifery",
        location: "Wa, Upper West Region",
        aliases: ["wa nmtc"],
    },
    {
        name: "Oda Community Health Nursing Training School",
        category: "NMTC / Nursing & Midwifery",
        location: "Akim Oda, Eastern Region",
        aliases: ["oda", "akim oda"],
    },
    {
        name: "Offinso St. Patrick's NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Maase-Offinso, Ashanti Region",
        aliases: ["offinso", "maase", "st patrick"],
    },
    {
        name: "Pantang Nurses Training College",
        category: "NMTC / Nursing & Midwifery",
        location: "Pantang, Greater Accra",
        aliases: ["pantang", "psychiatric pantang"],
    },
    {
        name: "Ridge (Greater Accra Regional) NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Ridge, Accra",
        aliases: ["ridge", "greater accra regional"],
    },
    {
        name: "Sampa NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Sampa, Bono Region",
        aliases: ["sampa"],
    },
    {
        name: "Sefwi Wiawso NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Sefwi Wiawso, Western North Region",
        aliases: ["sefwi", "wiawso"],
    },
    {
        name: "Sekondi NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Sekondi-Takoradi, Western Region",
        aliases: ["sekondi", "takoradi"],
    },
    {
        name: "St. John of God NMTC, Duayaw Nkwanta",
        category: "NMTC / Nursing & Midwifery",
        location: "Duayaw Nkwanta, Ahafo Region",
        aliases: ["duayaw nkwanta", "st john of god"],
    },
    {
        name: "St. Karol School of Nursing, Weija-Accra",
        category: "NMTC / Nursing & Midwifery",
        location: "Weija, Accra",
        aliases: ["st karol", "weija"],
    },
    {
        name: "St. Martin's NMTC, Agormanya",
        category: "NMTC / Nursing & Midwifery",
        location: "Agormanya, Eastern Region",
        aliases: ["agormanya", "st martin"],
    },
    {
        name: "Sunyani NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Sunyani, Bono Region",
        aliases: ["sunyani nmtc"],
    },
    {
        name: "Tamale Community Health Nursing Training School",
        category: "NMTC / Nursing & Midwifery",
        location: "Tamale, Northern Region",
        aliases: ["tamale chnts", "chnts tamale"],
    },
    {
        name: "Tarkwa Midwifery Training School",
        category: "NMTC / Nursing & Midwifery",
        location: "Tarkwa, Western Region",
        aliases: ["tarkwa"],
    },
    {
        name: "Techiman Krobo Nurses Training College",
        category: "NMTC / Nursing & Midwifery",
        location: "Techiman Krobo, Bono East Region",
        aliases: ["techiman krobo", "krobo"],
    },
    {
        name: "Tema General Hospital NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Tema, Greater Accra",
        aliases: ["tema general", "tema nmtc"],
    },
    {
        name: "Tepa NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Tepa, Ashanti Region",
        aliases: ["tepa"],
    },
    {
        name: "Teshie NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Teshie, Greater Accra",
        aliases: ["teshie nmtc"],
    },
    {
        name: "Tumu NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Tumu, Upper West Region",
        aliases: ["tumu"],
    },
    {
        name: "Twifo Praso NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Twifo Praso, Central Region",
        aliases: ["twifo praso"],
    },
    {
        name: "Walewale NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Walewale, North East Region",
        aliases: ["walewale"],
    },
    {
        name: "Wenchi Methodist NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Wenchi, Bono Region",
        aliases: ["wenchi"],
    },
    {
        name: "Western Hills School of Nursing, Accra",
        category: "NMTC / Nursing & Midwifery",
        location: "Accra, Greater Accra",
        aliases: ["western hills"],
    },
    {
        name: "Winneba Community Health Nursing Training School",
        category: "NMTC / Nursing & Midwifery",
        location: "Winneba, Central Region",
        aliases: ["winneba", "chnts winneba"],
    },
    {
        name: "Zuarungu NMTC",
        category: "NMTC / Nursing & Midwifery",
        location: "Zuarungu, Upper East Region",
        aliases: ["zuarungu"],
    },
]

interface Props {
    label?: string
    value: string
    onChange: (value: string) => void
    placeholder?: string
    helper?: string
    error?: string
    disabled?: boolean
    required?: boolean
    preferredTrack?: "nursing" | "allied"
}

export default function GhanaInstitutionAutocomplete({
    label = "School / Institution",
    value,
    onChange,
    placeholder = "Start typing your school (e.g. Yamfo, Berekum, Korle Bu, UHAS)...",
    helper = "Type your school or town and tap to select from the pop-out list",
    error,
    disabled = false,
    required = false,
    preferredTrack,
}: Props) {
    const inputId = useId()
    const wrapperRef = useRef<HTMLDivElement>(null)
    const [open, setOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(0)

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener("mousedown", handleOutsideClick)
        return () => document.removeEventListener("mousedown", handleOutsideClick)
    }, [])

    const suggestions = useMemo(() => {
        const q = value.trim().toLowerCase()
        const scored = GHANA_HEALTH_INSTITUTIONS.map((item) => {
            const nameLower = item.name.toLowerCase()
            const locLower = item.location.toLowerCase()
            const aliasMatch = item.aliases.some((a) => a.includes(q))
            const exactAlias = item.aliases.some((a) => a === q || a.startsWith(q))

            if (!q) {
                const trackBoost =
                    preferredTrack === "allied" && item.category !== "NMTC / Nursing & Midwifery"
                        ? 20
                        : preferredTrack === "nursing" && item.category === "NMTC / Nursing & Midwifery"
                          ? 15
                          : 0
                return { item, score: 10 + trackBoost }
            }

            let score = 0
            if (nameLower === q) score += 120
            else if (nameLower.startsWith(q)) score += 95
            else if (exactAlias) score += 90
            else if (nameLower.includes(q)) score += 70
            else if (aliasMatch) score += 65
            else if (locLower.includes(q)) score += 50

            if (score > 0 && preferredTrack === "allied" && item.category !== "NMTC / Nursing & Midwifery") {
                score += 12
            }
            return { item, score }
        })
            .filter((entry) => entry.score > 0)
            .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))

        return scored.slice(0, 14).map((s) => s.item)
    }, [value, preferredTrack])

    const exactMatchExists = useMemo(() => {
        const q = value.trim().toLowerCase()
        if (!q) return true
        return GHANA_HEALTH_INSTITUTIONS.some((i) => i.name.toLowerCase() === q)
    }, [value])

    const handleSelect = (schoolName: string) => {
        onChange(schoolName)
        setOpen(false)
        setActiveIndex(0)
    }

    const handleBlur = () => {
        const trimmed = value.trim()
        if (trimmed && !exactMatchExists) {
            onChange(formatInstitutionTitleCase(trimmed))
        }
    }

    return (
        <div ref={wrapperRef} className="relative">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-medium text-on-surface mb-1.5">
                    {label}
                    {required && <span className="text-danger-700 ml-0.5">*</span>}
                </label>
            )}
            <div className="relative">
                <input
                    id={inputId}
                    type="text"
                    role="combobox"
                    aria-expanded={open}
                    aria-autocomplete="list"
                    autoComplete="off"
                    required={required}
                    disabled={disabled}
                    value={value}
                    placeholder={placeholder}
                    onFocus={() => {
                        setOpen(true)
                        setActiveIndex(0)
                    }}
                    onBlur={handleBlur}
                    onChange={(e) => {
                        onChange(e.target.value)
                        setOpen(true)
                        setActiveIndex(0)
                    }}
                    onKeyDown={(e) => {
                        if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
                            setOpen(true)
                            return
                        }
                        if (!open || suggestions.length === 0) return
                        if (e.key === "ArrowDown") {
                            e.preventDefault()
                            setActiveIndex((prev) => (prev + 1) % suggestions.length)
                        } else if (e.key === "ArrowUp") {
                            e.preventDefault()
                            setActiveIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length)
                        } else if (e.key === "Enter") {
                            e.preventDefault()
                            const chosen = suggestions[activeIndex]
                            if (chosen) handleSelect(chosen.name)
                        } else if (e.key === "Escape") {
                            setOpen(false)
                        }
                    }}
                    className={`block w-full h-11 rounded-lg border bg-white pl-3.5 pr-16 text-sm text-on-surface placeholder:text-gray-400 focus:outline-none focus:ring-2 disabled:bg-surface-muted disabled:text-on-surface-muted ${
                        error
                            ? "border-danger-600 focus:border-danger-600 focus:ring-danger-100"
                            : "border-border focus:border-brand-500 focus:ring-brand-100"
                    }`}
                />
                {value && !disabled && (
                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault()
                            onChange("")
                            setOpen(true)
                            setActiveIndex(0)
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs font-semibold text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                    >
                        Clear
                    </button>
                )}
            </div>

            {open && !disabled && (
                <div className="absolute left-0 right-0 z-50 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-brand-200 bg-white shadow-xl ring-1 ring-black/5">
                    <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-slate-50/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 backdrop-blur-xs">
                        <span>
                            {value.trim()
                                ? `${suggestions.length} matching school${suggestions.length === 1 ? "" : "s"}`
                                : "Popular Nursing & Allied Health Schools"}
                        </span>
                        <span className="text-brand-700">Tap to select</span>
                    </div>

                    {suggestions.length > 0 ? (
                        <ul role="listbox" className="divide-y divide-gray-100">
                            {suggestions.map((inst, idx) => {
                                const isActive = idx === activeIndex
                                const badgeStyle =
                                    inst.category === "Allied Health & Public Health"
                                        ? "bg-teal-50 text-teal-800 border-teal-200"
                                        : inst.category === "University / Health Faculty"
                                          ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                                          : "bg-emerald-50 text-emerald-800 border-emerald-200"
                                return (
                                    <li key={inst.name} role="option" aria-selected={isActive}>
                                        <button
                                            type="button"
                                            onMouseDown={(e) => {
                                                e.preventDefault()
                                                handleSelect(inst.name)
                                            }}
                                            onMouseEnter={() => setActiveIndex(idx)}
                                            className={`w-full text-left px-3.5 py-2.5 transition-colors flex flex-col gap-1 ${
                                                isActive ? "bg-brand-50/90" : "hover:bg-slate-50"
                                            }`}
                                        >
                                            <span className="text-sm font-semibold text-slate-900 leading-snug">
                                                {inst.name}
                                            </span>
                                            <span className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                                                <span className={`inline-flex items-center rounded border px-1.5 py-0.2 font-semibold ${badgeStyle}`}>
                                                    {inst.category}
                                                </span>
                                                <span>• {inst.location}</span>
                                            </span>
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    ) : (
                        <div className="p-3 text-xs text-slate-600 space-y-2">
                            <p>No exact match in the quick list for &ldquo;{value.trim()}&rdquo;.</p>
                            {value.trim() && (
                                <button
                                    type="button"
                                    onMouseDown={(e) => {
                                        e.preventDefault()
                                        handleSelect(formatInstitutionTitleCase(value.trim()))
                                    }}
                                    className="w-full rounded-lg border border-brand-300 bg-brand-50 px-3 py-2 text-left text-xs font-bold text-brand-900 hover:bg-brand-100"
                                >
                                    ✓ Use &ldquo;{formatInstitutionTitleCase(value.trim())}&rdquo;
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}

            {error ? (
                <p className="mt-1.5 text-sm text-danger-700">{error}</p>
            ) : helper ? (
                <p className="mt-1.5 text-xs text-on-surface-muted">{helper}</p>
            ) : null}
        </div>
    )
}
