import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import i18n from "../i18n";
import { AUTH_EXPIRED_EVENT, logoutUser } from "../api/api";

// Global app state (Context API): theme, language, translated text and the logged-in user.
// The user object (id, username, email, token) is kept in localStorage so the
// session survives a page refresh.

const AppContext = createContext();

const englishText = {
  home: "Home",
  login: "Login",
  signup: "Sign Up",
  logout: "Logout",
  profile: "Profile",
  appName: "CarHelper",
  heroTitle: "CarHelper",
  heroText: "A smart web app for car diagnosis and pricing.",
  team: "CPIT252 - Software Design Patterns",
  imageDiagnosis: "Image Analysis",
  imageText: "Upload car damage or warning light images and get an AI inspection report.",
  problemAnalysis: "Problem Analysis",
  problemText: "Describe car symptoms and get an AI explanation with repair advice.",
  repairCost: "Repair Cost",
  repairText: "Estimate repair costs based on issue type and Saudi market prices.",
  resaleValue: "Car Valuation",
  resaleText: "Estimate a fair market value based on car details and condition.",
  username: "Username",
  email: "Email",
  password: "Password",
  submit: "Submit",
  analyze: "Analyze",
  loading: "Loading...",
  result: "Result",
  brand: "Brand",
  model: "Model",
  year: "Year",
  mileage: "Mileage",
  condition: "Condition",
  mechanicalProblems: "Mechanical Problems",
  describeSymptoms: "Describe the symptoms or problem",
  loginRequired: "Login is recommended so your result can be saved.",
  history: "History",
  noHistory: "No history found.",
  input: "Input",
  low: "Low",
  medium: "Medium",
  high: "High",
  engine: "Engine",
  paintBody: "Paint / Body",
  electrical: "Electrical",
  general: "General",
  issueName: "Issue Name",
  detectedProblems: "Detected Problems",
  repairSuggestion: "Repair Suggestion",
  estimatedCost: "Estimated Cost",
  aiDisclaimer: "Disclaimer",
  symptoms: "Describe the symptoms",
  repairType: "Repair type",
  standard: "Standard",
  halfFull: "Half Full",
  full: "Full",
  chooseImage: "Choose an image of the car or the warning light",
  welcomeBack: "Welcome Back",
  loginSubtitle: "Login to continue using CarHelper",
  forgotPassword: "Forgot Password?",
  noAccount: "Don't have an account?",
  createAccount: "Create Account",
  joinToday: "Join CarHelper today",
  haveAccount: "Already have an account?",
  confirmPassword: "Confirm Password",
  currentPassword: "Current Password",
  newPassword: "New Password",
  resetPassword: "Reset Password",
  resetSubtitle: "Enter your email, username and a new password.",
  resetting: "Resetting...",
  rememberPassword: "Remember your password?",
  backToLogin: "Back to Login",
  loginSuccess: "Login successful",
  signupSuccess: "Account created successfully. Please login.",
  resetSuccess: "Password reset successful. Please login.",
  loginFirst: "Please login to use this page.",
  sessionExpired: "Your session has expired. Please login again.",
  accountSettings: "Account Settings",
  saveChanges: "Save Changes",
  saving: "Saving...",
  profileUpdated: "Profile updated",
  passwordHint: "Leave the password fields empty to keep your current password.",
  searchHistory: "Search history...",
  allFeatures: "All features",
  newestFirst: "Newest first",
  oldestFirst: "Oldest first",
  showing: "Showing",
  of: "of",
  loadingHistory: "Loading history...",
  notFoundText: "This page does not exist.",
  goHome: "Go to Home",
  toggleTheme: "Switch light / dark mode",
  toggleLanguage: "Change language",
  mainNav: "Main navigation",
  errEmail: "Please enter a valid email address.",
  errPassword: "Password must be at least 8 characters.",
  errPasswordMatch: "Passwords do not match.",
  errUsername: "Username must be at least 3 characters.",
  errYear: "Please enter a year between 1980 and next year.",
  errMileage: "Mileage must be a positive number.",
  errFileRequired: "Please choose an image.",
  errFileType: "Only image files are allowed.",
  errFileSize: "Image must be smaller than 10 MB.",
  errCurrentPassword: "Enter your current password to set a new one."
};

const arabicText = {
  home: "الرئيسية",
  login: "تسجيل الدخول",
  signup: "إنشاء حساب",
  logout: "تسجيل الخروج",
  profile: "الملف الشخصي",
  appName: "CarHelper",
  heroTitle: "CarHelper",
  heroText: "تطبيق ذكي لتشخيص مشاكل السيارات وتقدير الأسعار.",
  team: "CPIT252 - أنماط تصميم البرمجيات",
  imageDiagnosis: "تحليل الصور",
  imageText: "ارفع صورة ضرر أو لمبة تحذير واحصل على تقرير فحص ذكي.",
  problemAnalysis: "تحليل المشكلة",
  problemText: "اكتب أعراض السيارة واحصل على تفسير ونصيحة إصلاح بالذكاء الاصطناعي.",
  repairCost: "تكلفة الإصلاح",
  repairText: "قدّر تكلفة الإصلاح حسب نوع المشكلة وأسعار السوق السعودي.",
  resaleValue: "تقييم السيارة",
  resaleText: "قدّر القيمة السوقية العادلة حسب تفاصيل السيارة وحالتها.",
  username: "اسم المستخدم",
  email: "البريد الإلكتروني",
  password: "كلمة المرور",
  submit: "إرسال",
  analyze: "تحليل",
  loading: "جاري التحميل...",
  result: "النتيجة",
  brand: "الشركة",
  model: "الموديل",
  year: "السنة",
  mileage: "الممشى",
  condition: "الحالة",
  mechanicalProblems: "المشاكل الميكانيكية",
  describeSymptoms: "اكتب الأعراض أو المشكلة",
  loginRequired: "يفضل تسجيل الدخول حتى يتم حفظ النتيجة.",
  history: "السجل",
  noHistory: "لا يوجد سجل.",
  input: "المدخلات",
  low: "منخفضة",
  medium: "متوسطة",
  high: "ممتازة",
  engine: "المحرك",
  paintBody: "البوية / الهيكل",
  electrical: "الكهرباء",
  general: "عام",
  issueName: "اسم المشكلة",
  detectedProblems: "المشاكل المكتشفة",
  repairSuggestion: "اقتراح الإصلاح",
  estimatedCost: "التكلفة التقديرية",
  aiDisclaimer: "تنبيه",
  symptoms: "اكتب الأعراض",
  repairType: "نوع الإصلاح",
  standard: "ستاندر",
  halfFull: "نص فل",
  full: "فل",
  chooseImage: "اختر صورة للسيارة أو لمبة التحذير",
  welcomeBack: "أهلاً بعودتك",
  loginSubtitle: "سجّل الدخول لمتابعة استخدام CarHelper",
  forgotPassword: "نسيت كلمة المرور؟",
  noAccount: "ما عندك حساب؟",
  createAccount: "إنشاء حساب",
  joinToday: "انضم إلى CarHelper اليوم",
  haveAccount: "عندك حساب؟",
  confirmPassword: "تأكيد كلمة المرور",
  currentPassword: "كلمة المرور الحالية",
  newPassword: "كلمة المرور الجديدة",
  resetPassword: "إعادة تعيين كلمة المرور",
  resetSubtitle: "اكتب بريدك واسم المستخدم وكلمة مرور جديدة.",
  resetting: "جاري التعيين...",
  rememberPassword: "تذكرت كلمة المرور؟",
  backToLogin: "رجوع لتسجيل الدخول",
  loginSuccess: "تم تسجيل الدخول",
  signupSuccess: "تم إنشاء الحساب. سجّل الدخول الآن.",
  resetSuccess: "تم تغيير كلمة المرور. سجّل الدخول الآن.",
  loginFirst: "سجّل الدخول لاستخدام هذه الصفحة.",
  sessionExpired: "انتهت الجلسة. سجّل الدخول مرة ثانية.",
  accountSettings: "إعدادات الحساب",
  saveChanges: "حفظ التغييرات",
  saving: "جاري الحفظ...",
  profileUpdated: "تم تحديث الملف الشخصي",
  passwordHint: "اترك حقول كلمة المرور فاضية إذا ما تبي تغيّرها.",
  searchHistory: "ابحث في السجل...",
  allFeatures: "كل الخدمات",
  newestFirst: "الأحدث أولاً",
  oldestFirst: "الأقدم أولاً",
  showing: "عرض",
  of: "من",
  loadingHistory: "جاري تحميل السجل...",
  notFoundText: "هذه الصفحة غير موجودة.",
  goHome: "الذهاب للرئيسية",
  toggleTheme: "تبديل الوضع الفاتح / الداكن",
  toggleLanguage: "تغيير اللغة",
  mainNav: "القائمة الرئيسية",
  errEmail: "اكتب بريد إلكتروني صحيح.",
  errPassword: "كلمة المرور لازم تكون 8 أحرف على الأقل.",
  errPasswordMatch: "كلمتا المرور غير متطابقتين.",
  errUsername: "اسم المستخدم لازم يكون 3 أحرف على الأقل.",
  errYear: "اكتب سنة بين 1980 والسنة القادمة.",
  errMileage: "الممشى لازم يكون رقم موجب.",
  errFileRequired: "اختر صورة.",
  errFileType: "مسموح بالصور فقط.",
  errFileSize: "حجم الصورة لازم يكون أقل من 10 ميجا.",
  errCurrentPassword: "اكتب كلمة المرور الحالية عشان تغيّرها."
};

/** Reads a value from localStorage without crashing in private mode. */
function readStorage(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch (error) {
    return fallback;
  }
}

function readSavedUser() {
  try {
    const saved = JSON.parse(localStorage.getItem("user") || "null");
    // Sessions saved before tokens existed are not valid any more.
    return saved?.token ? saved : null;
  } catch (error) {
    return null;
  }
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => readStorage("theme", "dark"));
  const [language, setLanguageState] = useState(() => readStorage("language", "en"));
  const [user, setUser] = useState(readSavedUser);
  const [notice, setNotice] = useState("");

  const text = language === "ar" ? arabicText : englishText;

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
    document.body.dir = language === "ar" ? "rtl" : "ltr";
    localStorage.setItem("language", language);
    i18n.changeLanguage(language);
  }, [language]);

  const clearSession = useCallback(() => {
    setUser(null);
    localStorage.removeItem("user");
  }, []);

  // When any API call returns 401 the token is no longer valid: log out,
  // and the ProtectedRoute guard will send the user to /login.
  useEffect(() => {
    function handleExpired() {
      clearSession();
      setNotice("sessionExpired");
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, [clearSession]);

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  function setLanguage(newLanguage) {
    setLanguageState(newLanguage === "ar" ? "ar" : "en");
  }

  function toggleLanguage() {
    setLanguage(language === "en" ? "ar" : "en");
  }

  /** Saves the user returned by login (keeps the existing token on profile updates). */
  function saveUser(newUser) {
    const merged = { ...(user || {}), ...newUser };
    delete merged.message;
    setUser(merged);
    localStorage.setItem("user", JSON.stringify(merged));
    setNotice("");
  }

  /** Invalidates the token on the server, then clears it locally. */
  function logout() {
    if (user?.id) {
      logoutUser(user.id).catch(() => {});
    }
    clearSession();
  }

  return (
    <AppContext.Provider
      value={{
        theme,
        language,
        user,
        text,
        notice,
        setNotice,
        toggleTheme,
        toggleLanguage,
        setLanguage,
        saveUser,
        logout
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
