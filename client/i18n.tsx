import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Locale = "en" | "hi" | "mr";

type Dict = Record<string, string>;

const dictionaries: Record<Locale, Dict> = {
  en: {
    home: "Home",
    dashboard: "Dashboard",
    soil: "Soil",
    crop: "Crop",
    weather: "Weather",
    reports: "Reports",
    openDashboard: "Open Dashboard",
    brand: "Aaranya AI - Crop Monitoring",
    brand_short: "Aaranya Ai",
    hero_tag:
      "Enhance your farm with real‑time soil, crop, and climate insights powered by AI. Make precise, sustainable decisions that boost yield and cut costs.",
    viewReports: "View Reports",
    stats_yield: "Yield uplift",
    stats_water: "Water usage",
    stats_accuracy: "Model accuracy",
    crop_health: "Crop Health",
    soil_moisture: "Soil Moisture",
    pest_risk: "Pest Risk",
    analytics: "Analytics",
    time_series: "Time-series",
    kpis: "KPIs",
    precision_simple: "Precision agriculture made simple",
    explore_dashboard: "Explore the dashboard",
    ready_cta: "Ready to enhance your farm operations?",
    unified_view:
      "Get a unified view of soil, crop, and weather data—beautifully visualized and easy to act on.",
    dashboard_overview: "Dashboard Overview",
    realtime_snapshot: "Real-time snapshot of fields, soil, and climate signals.",
    crop_coverage: "Crop Coverage",
    temp: "Temperature",
    active_alerts: "Active Alerts",
    alerts_notifications: "Alerts & Notifications",
    back_home: "Back to Home",
    placeholder_text:
      "This section is ready to be customized. Tell me what you want here and I will build it.",
    not_found: "Oops! Page not found",
    language: "Language",

    // Lands feature
    lands: "Lands",
    add_land: "Add Land",
    land_name: "Land name",
    latitude: "Latitude",
    longitude: "Longitude",
    area_ha: "Area (hectares)",
    notes: "Notes",
    register_land: "Register Land",
    select_land: "Select Land",
    no_lands: "No lands added yet",
    selected_land: "Selected Land",
    current_land: "Current Land",
    change_land: "Change Land",
    details: "Details",
    delete: "Delete",
    select: "Select",
    sensor_data: "Sensor Data",
    ndvi: "NDVI",
    evi: "EVI",
    rainfall: "Rainfall",
    use_current_location: "Use my location",
    map_preview: "Map Preview",
    location_permission_denied: "Location permission denied",

    // Soil page
    soil_title: "Soil Health",
    realtime: "Real-time",
    ph: "pH",
    ec: "EC",
    npk: "NPK",
    nitrogen: "Nitrogen",
    phosphorus: "Phosphorus",
    potassium: "Potassium",
    alerts: "Alerts",
    irrigation_needed: "Irrigation needed (low moisture)",
    fertilizer_needed: "Fertilizer needed (nutrient deficiency)",
    profile: "Profile",
    plots: "Plots",
    switch_land: "Switch Land",

    // Crop Health page
    crop_health_title: "Crop Health",
    health_score: "Health Score",
    risk_level: "Risk Level",
    low: "Low",
    medium: "Medium",
    high: "High",
    measures: "Recommended Measures",
    refresh: "Refresh",
    last_updated: "Last updated",

    // Reports page
    reports_overview: "Reports",
    report_subtitle: "AI-guided insights for your land",
    land_summary: "Land Summary",
    no_land_selected: "No land selected",
    go_to_lands: "Go to Lands",
    recommendations: "Recommendations",
    print_report: "Print Report",
    satellite_imagery: "Satellite Imagery",
    metrics: "Metrics",

    // Weather page
    weather_title: "Weather",
    weather_subtitle: "7‑day outlook and crop guidance",
    weekly_forecast: "Weekly Forecast",
    current_conditions: "Current Conditions",
    suggested_crops: "Suggested Crops",
    season_kharif: "Kharif",
    season_rabi: "Rabi",
    season_zaid: "Zaid",
    temp_max: "Max Temp",
    temp_min: "Min Temp",
    precip_week: "Weekly Rainfall",
    reason_rain_high: "High rainfall expected—paddy and water‑tolerant crops preferred.",
    reason_rain_low: "Low rainfall—prefer drought‑tolerant millets and pulses.",
    reason_heat: "High temperatures—opt for heat‑tolerant varieties and adjust irrigation.",
    reason_cool: "Cool conditions—rabi crops perform well.",
    use_selected_land: "Use selected land",
    loading_weather: "Loading weather…",
    fetch_failed: "Failed to load weather",
    date: "Date",
    wind: "Wind",
    humidity: "Humidity",
  },
  hi: {
    home: "होम",
    dashboard: "डैशबोर्ड",
    soil: "मिट्टी",
    crop: "फसल",
    weather: "मौसम",
    reports: "रिपोर्ट्स",
    openDashboard: "डैशबोर्ड खोलें",
    brand: "Aaranya AI - Crop Monitoring",
    brand_short: "Aaranya Ai",
    hero_tag:
      "एआई द्वारा संचालित वास्तविक‑समय मिट्टी, फसल और मौसम की जानकारी से अपनी खेती को बेहतर बनाएं। बेहतर उपज और कम लागत के लिए सटीक निर्णय लें।",
    viewReports: "रिपोर्ट देखें",
    stats_yield: "उपज वृद्धि",
    stats_water: "जल उपयोग",
    stats_accuracy: "मॉडल सटीकता",
    crop_health: "फसल स्वास्थ्य",
    soil_moisture: "मिट्टी नमी",
    pest_risk: "कीट जोखिम",
    analytics: "एनालिटिक्स",
    time_series: "समय‑श्रृंखला",
    kpis: "केपीआई",
    precision_simple: "प्रिसीजन एग्रीकल्चर, सरल रूप में",
    explore_dashboard: "डैशबोर्ड देखें",
    ready_cta: "क्या आप अपने खेती संचालन को बेहतर बनाना चाहते हैं?",
    unified_view:
      "मि���्टी, फसल और मौसम डेटा का एकीकृत दृश्य—सुंदर तरीके से प्रदर्शित और उपयोग में आसान।",
    dashboard_overview: "डैशबोर्ड अवलोकन",
    realtime_snapshot: "खेत, मिट्टी और जलवायु संकेतों की रीयल‑टाइम झलक।",
    crop_coverage: "कवर की गई फसल",
    temp: "तापमान",
    active_alerts: "सक्रिय अलर्ट",
    alerts_notifications: "अलर्ट्स और सूचनाएं",
    back_home: "होम पर लौटें",
    placeholder_text: "यह स��क्शन कस्टमाइज़ करने के लिए तैयार है। बताएं आपको क्या चाहिए और मैं बनाता हूँ।",
    not_found: "पेज नहीं मिला",
    language: "भाषा",

    // Lands feature
    lands: "भूमि",
    add_land: "भूमि जोड़ें",
    land_name: "भूमि का नाम",
    latitude: "अक्षांश",
    longitude: "देशांतर",
    area_ha: "क्षेत��रफल (हेक्टेयर)",
    notes: "नोट्स",
    register_land: "भूमि पंजीकृत करें",
    select_land: "भूमि चुनें",
    no_lands: "अभी तक कोई भूमि नहीं जोड़ी गई",
    selected_land: "चयनित भूमि",
    current_land: "वर्तमान भूमि",
    change_land: "भूमि बदलें",
    details: "विवरण",
    delete: "हटाएँ",
    select: "चुनें",
    sensor_data: "सेंसर डेटा",
    ndvi: "एनडीवीआई",
    evi: "ईवीआई",
    rainfall: "वर्षा",
    use_current_location: "मेरी लो��ेशन ��ा उपयोग करें",
    map_preview: "मानचित्र पूर्वावलोकन",
    location_permission_denied: "स्थान की अनुमति अस्व���कृत",

    // Soil page
    soil_title: "मिट्टी स्वास्थ्य",
    realtime: "रीयल‑टाइम",
    ph: "पीएच",
    ec: "ईसी",
    npk: "एनपीके",
    nitrogen: "नाइट्रोजन",
    phosphorus: "फास्फोरस",
    potassium: "पोटेशियम",
    alerts: "अलर्ट",
    irrigation_needed: "सिंचाई आवश्यक (कम नमी)",
    fertilizer_needed: "उर्वरक आवश्यक (पोषक कमी)",
    profile: "प्रोफ़ाइल",
    plots: "खेत",
    switch_land: "भूमि बदलें",

    // Crop Health page
    crop_health_title: "फसल स्वास्थ्य",
    health_score: "स्वास्थ्य स्कोर",
    risk_level: "जोखिम स्तर",
    low: "कम",
    medium: "मध्यम",
    high: "उच्च",
    measures: "सिफारिशी उपाय",
    refresh: "रिफ्रेश",
    last_updated: "अंतिम अपडेट",

    // Reports page
    reports_overview: "रिपोर्ट्स",
    report_subtitle: "आपकी भूमि के लिए एआई सुझाव",
    land_summary: "भूमि सारांश",
    no_land_selected: "कोई भूमि चयनित नहीं",
    go_to_lands: "भूमि पर जाएं",
    recommendations: "सिफारिशें",
    print_report: "रिपोर्ट प्रिंट करें",
    satellite_imagery: "उपग्रह चित्र",
    metrics: "मेट्रिक्स",

    // Weather page
    weather_title: "मौसम",
    weather_subtitle: "7‑दिन का पूर्वानुमान और फसल मार्गदर्शन",
    weekly_forecast: "साप्ताहिक पूर्वानुमान",
    current_conditions: "वर्तमान स्थिति",
    suggested_crops: "सुझाई गई फसलें",
    season_kharif: "खरीफ",
    season_rabi: "रबी",
    season_zaid: "ज़ैद",
    temp_max: "अधिकतम तापमान",
    temp_min: "न्यूनतम तापमान",
    precip_week: "साप्त��हिक वर्षा",
    reason_rain_high: "उच्च वर्षा—धान और पानी सहनशील फसलें बेहतर।",
    reason_rain_low: "कम वर्षा—सूखा सहनशील मिलेट और दालें उपयुक्त।",
    reason_heat: "उच्च तापमान—गर्मी सहनशील किस्में चुनें और सिंचाई समायोजित करें।",
    reason_cool: "ठंडे हालात—रबी फसलें अच्छा प्रदर्शन करती हैं।",
    use_selected_land: "चयनित भूमि का उपयोग करें",
    loading_weather: "मौसम लोड हो रहा है…",
    fetch_failed: "मौसम लोड करने में विफल",
    date: "तिथि",
    wind: "हवा",
    humidity: "नमी",
  },
  mr: {
    home: "मुख्यपृष्ठ",
    dashboard: "डॅशबोर्ड",
    soil: "माती",
    crop: "पिक",
    weather: "हवामान",
    reports: "अहवाल",
    openDashboard: "डॅशबोर्ड उघडा",
    brand: "Aaranya AI - Crop Monitoring",
    brand_short: "Aaranya Ai",
    hero_tag:
      "एआयवर आधारित वास्तविक‑वेळ माती, पिक आणि हवामानाची माहिती वापरून शेती ��ुधारवा. अचूक निर्णय घ्या, उत्पादन वाढवा आणि खर्च कमी करा.",
    viewReports: "अहवाल पहा",
    stats_yield: "उत्पादन वाढ",
    stats_water: "पाण्याचा वापर",
    stats_accuracy: "मॉडेल अचूकता",
    crop_health: "पिक आरोग्य",
    soil_moisture: "मातीतील आर्द्रता",
    pest_risk: "किडींचा धोका",
    analytics: "विश्लेषण",
    time_series: "समय‑मालिका",
    kpis: "केपीआय",
    precision_simple: "प्रिसीजन शेती — सोप्या शब्दांत",
    explore_dashboard: "डॅशबोर्ड पाहा",
    ready_cta: "तुमच्या शेतीच्या कामांना उन्नत करायचे आहे का?",
    unified_view:
      "माती, पिक आणि हवामान���चा एकत्��ित आढावा — सुंदर आणि वापरण्यास सोपा.",
    dashboard_overview: "डॅशबोर्ड आढावा",
    realtime_snapshot: "शेती, माती ��णि हवामान संकेतांचा थेट आढावा.",
    crop_coverage: "पिक आच्छादन",
    temp: "तापमान",
    active_alerts: "सक्रिय अलर्ट",
    alerts_notifications: "अलर्ट्स आणि सूचना",
    back_home: "मुख्यपृष्ठावर परत",
    placeholder_text:
      "हा विभाग सानुकूल करण्यास तयार आहे. तुम्हाला काय हवे ते सांगा, मी तयार करतो.",
    not_found: "पृष्ठ सापडले नाही",
    language: "भाषा",

    // Lands feature
    lands: "जमीन",
    add_land: "जमीन जोडा",
    land_name: "जमिनीचे नाव",
    latitude: "अक्षांश",
    longitude: "रेखांश",
    area_ha: "क्षेत्रफळ (हेक्टर)",
    notes: "नोंदी",
    register_land: "जमीन ��ोंदवा",
    select_land: "जमीन निवडा",
    no_lands: "अजून कोणतीही जमीन जोडलेली नाही",
    selected_land: "निवडलेली जमीन",
    current_land: "सध्याची जमीन",
    change_land: "जमीन बदला",
    details: "तपशील",
    delete: "काढून टाका",
    select: "निवडा",
    sensor_data: "सेन्सर डेटा",
    ndvi: "NDVI",
    evi: "EVI",
    rainfall: "पर्जन्य",
    use_current_location: "माझे स्थान वापरा",
    map_preview: "नकाशा पूर्वावलोकन",
    location_permission_denied: "स्थान परवानगी नाकारली",

    // Soil page
    soil_title: "माती आरोग्य",
    realtime: "प्रत्यक्ष",
    ph: "pH",
    ec: "EC",
    npk: "NPK",
    nitrogen: "नायट्रोजन",
    phosphorus: "फॉस्फरस",
    potassium: "पोटॅशियम",
    alerts: "अलर्ट",
    irrigation_needed: "सिंचन आवश्यक (कमी आर्द्रता)",
    fertilizer_needed: "खत आवश्यक (पोषक तूट)",
    profile: "प्रोफाइल",
    plots: "शेती",
    switch_land: "जमीन बदला",

    // Crop Health page
    crop_health_title: "पिक आरोग्य",
    health_score: "आरोग्य गुण",
    risk_level: "जोखीम पातळी",
    low: "कमी",
    medium: "मध्यम",
    high: "उच्च",
    measures: "शिफारस केलेले उपाय",
    refresh: "रिफ्रेश",
    last_updated: "शेवटचे अद्यतन",

    // Reports page
    reports_overview: "अहवाल",
    report_subtitle: "तुमच्या जमिनीसाठी एआय सूचना",
    land_summary: "जमीन सारांश",
    no_land_selected: "कोणतीही जमीन निवडलेली नाही",
    go_to_lands: "जमीन पृष्ठावर जा",
    recommendations: "शिफारसी",
    print_report: "अहवाल प्रिंट करा",
    satellite_imagery: "उपग्रह प्रतिमा",
    metrics: "मापदंड",

    // Weather page
    weather_title: "हवामान",
    weather_subtitle: "7‑दिवसांचा अंदाज आणि पिक मार्गदर्शन",
    weekly_forecast: "साप्ताहिक अंदाज",
    current_conditions: "सध्याची स्थ��ती",
    suggested_crops: "सूचवल���ली पिके",
    season_kharif: "खरीप",
    season_rabi: "रब्बी",
    season_zaid: "जायद",
    temp_max: "कमाल तापमान",
    temp_min: "किमान तापमान",
    precip_week: "साप्ताहिक पर्जन्य",
    reason_rain_high: "जास्त पाऊस—भात व पाण्याला सहन करणारी पिके योग्य.",
    reason_rain_low: "कमी पाऊस—दुष्काळ सहनशील बाजरी/ज्वारी व कडधान्ये निवडा.",
    reason_heat: "उच्च उष्णता—उष्णता सहनशील वाण आणि सिंचन समायोजित करा.",
    reason_cool: "थंड वातावरण—रब्बी पिके चांगली वाढतात.",
    use_selected_land: "निवडलेली जमीन वापरा",
    loading_weather: "हवामान लोड होत आहे…",
    fetch_failed: "हवामान लोड करण्यात अयशस्वी",
    date: "दिनांक",
    wind: "वारा",
    humidity: "आर��द्रता",
  },
};

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const initial: Locale = (typeof window !== "undefined" && (localStorage.getItem("locale") as Locale)) ||
    ((typeof navigator !== "undefined" && (navigator.language || "en").slice(0, 2)) as Locale) ||
    "en";
  const [locale, setLocaleState] = useState<Locale>(["en", "hi", "mr"].includes(initial) ? initial : "en");

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    if (typeof window !== "undefined") localStorage.setItem("locale", l);
  };

  useEffect(() => {
    if (typeof document !== "undefined") document.documentElement.lang = locale;
  }, [locale]);

  const t = useMemo(() => {
    const dict = dictionaries[locale] || dictionaries.en;
    return (key: string) => dict[key] ?? dictionaries.en[key] ?? key;
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useTranslation must be used within LanguageProvider");
  return ctx;
}
