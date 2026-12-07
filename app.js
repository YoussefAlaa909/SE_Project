import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  updateProfile,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// 1. Firebase Configuration & Initialization
const appId = typeof __app_id !== "undefined" ? __app_id : "haqaebi-store-app";
const firebaseConfig =
  typeof __firebase_config !== "undefined"
    ? JSON.parse(__firebase_config)
    : null;

let firebaseApp = null;
let auth = null;
let db = null;

if (firebaseConfig) {
  firebaseApp = initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
  db = getFirestore(firebaseApp);
}

// 2. Product Catalog Data (All Types of Bags)
const BAG_CATALOG = [
  {
    id: "bag-01",
    name: "حقيبة ظهر برو للابتوب والسفر",
    category: "حقائب ظهر",
    price: 1250,
    rating: 4.9,
    reviews: 128,
    badge: "الأكثر مبيعاً",
    description:
      "مقاومة للماء مع منفذ شحن USB وجيب مبطن للابتوب حتى 15.6 بوصة.",
    icon: "fa-backpack",
    gradient: "from-slate-800 to-blue-900",
    accent: "text-amber-400",
    imageUrl: "",
  },
  {
    id: "bag-02",
    name: "حقيبة يد جلد طبيعي كلاسيك",
    category: "حقائب يد",
    price: 1650,
    rating: 4.8,
    reviews: 94,
    badge: "جديد 2025",
    description:
      "تصميم أنيق من الجلد الفاخر مع حزام كتف قابل للإزالة ومساحة داخلية واسعة.",
    icon: "fa-bag-shopping",
    gradient: "from-rose-900 to-amber-900",
    accent: "text-rose-200",
    imageUrl: "",
  },
  {
    id: "bag-03",
    name: "حقيبة سفر ترولي صلبة 24 بوصة",
    category: "حقائب سفر",
    price: 2890,
    rating: 4.9,
    reviews: 76,
    badge: "ضمان 3 سنوات",
    description:
      "هيكل ABS مقاوم للصدمات مع 4 عجلات دوارة 360 درجة وقفل أمان رقمي.",
    icon: "fa-suitcase-rolling",
    gradient: "from-blue-900 to-cyan-800",
    accent: "text-cyan-300",
    imageUrl: "",
  },
  {
    id: "bag-04",
    name: "حقيبة رجال أعمال ولابتوب تنفيذية",
    category: "حقائب لابتوب",
    price: 1420,
    rating: 4.7,
    reviews: 63,
    badge: "للمحترفين",
    description:
      "تصميم نحيف وأنيق يناسب الاجتماعات الرسمية مع حماية ثلاثية الطبقات للأجهزة.",
    icon: "fa-briefcase",
    gradient: "from-zinc-900 to-slate-700",
    accent: "text-emerald-400",
    imageUrl: "",
  },
  {
    id: "bag-05",
    name: "حقيبة كروس بودي عصرية مضادة للسرقة",
    category: "حقائب كروس",
    price: 680,
    rating: 4.6,
    reviews: 142,
    badge: "خصم خاص",
    description:
      "خفيفة الوزن ومثالية للتنقل اليومي والجامعة مع سحابات مخفية لحماية مقتنياتك.",
    icon: "fa-vest-patches",
    gradient: "from-emerald-900 to-teal-800",
    accent: "text-emerald-300",
    imageUrl: "",
  },
  {
    id: "bag-06",
    name: "حقيبة ظهر جامعية خفيفة الوزن",
    category: "حقائب ظهر",
    price: 790,
    rating: 4.5,
    reviews: 89,
    badge: "",
    description:
      "ألوان عصرية وبطانة ظهر مريحة للكتفين تناسب الدراسة والرحلات القصيرة.",
    icon: "fa-backpack",
    gradient: "from-indigo-900 to-purple-900",
    accent: "text-purple-300",
    imageUrl: "",
  },
  {
    id: "bag-07",
    name: "حقيبة رياضية وصالة ألعاب (Gym Bag)",
    category: "حقائب سفر",
    price: 850,
    rating: 4.8,
    reviews: 54,
    badge: "مقاومة للرطوبة",
    description: "مزودة بجيب منفصل للأحذية وجيب مقاوم للبلل للملابس الرياضية.",
    icon: "fa-duffle-bag",
    fallbackIcon: "fa-suitcase",
    gradient: "from-orange-900 to-red-900",
    accent: "text-orange-300",
    imageUrl: "",
  },
  {
    id: "bag-08",
    name: "محفظة وحقيبة يد صغيرة للسهرة",
    category: "حقائب يد",
    price: 920,
    rating: 4.9,
    reviews: 110,
    badge: "إصدار محدود",
    description: "تفاصيل معدنية ذهبية راقية وتقسيم داخلي ذكي للبطاقات والهاتف.",
    icon: "fa-wallet",
    gradient: "from-amber-900 to-yellow-800",
    accent: "text-amber-300",
    imageUrl: "",
  },
];

// 3. Main Application Controller
class BagStoreApp {
  constructor() {
    this.products = [...BAG_CATALOG];
    this.selectedCategory = "الكل";
    this.searchQuery = "";
    this.cart = []; // Array of { productId, quantity }
    this.orders = [];
    this.currentUser = null; // Real logged-in user (non-anonymous)
    this.authUser = null; // Firebase auth object (can be anonymous for session)
    this.authMode = "login"; // 'login' or 'register'
    this.unsubscribeCart = null;
    this.unsubscribeOrders = null;

    this.init();
  }

  async init() {
    this.renderCategories();
    this.renderProducts();
    this.renderImageCustomizer();
    this.updateCartUI();

    if (auth) {
      // Authenticate initially so Firestore works seamlessly
      try {
        if (
          typeof __initial_auth_token !== "undefined" &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Initial auth error:", err);
      }

      // Listen for Auth State Changes
      onAuthStateChanged(auth, async (user) => {
        this.authUser = user;
        if (user && !user.isAnonymous && user.email) {
          // Registered/Logged in user with email
          this.currentUser = {
            uid: user.uid,
            email: user.email,
            name:
              user.displayName ||
              (user.email ? user.email.split("@")[0] : "مستخدم"),
          };
          this.updateAuthNavbar(true);
          this.syncUserDataFromFirestore(user.uid);
        } else {
          // Guest / Custom Token / Logged out state
          this.currentUser = null;
          this.updateAuthNavbar(false);
          if (user) {
            this.syncUserDataFromFirestore(user.uid);
          }
        }
      });
    }
  }

  // =================================================================
  // FIRESTORE REAL-TIME PERSISTENCE (RULE 1, 2, 3 COMPLIANT)
  // =================================================================
  syncUserDataFromFirestore(uid) {
    if (!db || !uid) return;

    // Cleanup previous listeners
    if (this.unsubscribeCart) this.unsubscribeCart();
    if (this.unsubscribeOrders) this.unsubscribeOrders();

    // 1. Listen to User's Cart Document
    const cartRef = doc(
      db,
      "artifacts",
      appId,
      "users",
      uid,
      "cart",
      "current",
    );
    this.unsubscribeCart = onSnapshot(
      cartRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          this.cart = Array.isArray(data.items) ? data.items : [];
        } else {
          this.cart = [];
        }
        this.updateCartUI();
      },
      (error) => {
        console.error("Cart sync error:", error);
      },
    );

    // 2. Listen to User's Orders Collection
    const ordersCol = collection(
      db,
      "artifacts",
      appId,
      "users",
      uid,
      "orders",
    );
    this.unsubscribeOrders = onSnapshot(
      ordersCol,
      (snapshot) => {
        const loadedOrders = [];
        snapshot.forEach((doc) => {
          loadedOrders.push({ docId: doc.id, ...doc.data() });
        });
        // Sort in JS memory (Rule 2: No orderBy in Firestore query)
        loadedOrders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        this.orders = loadedOrders;
      },
      (error) => {
        console.error("Orders sync error:", error);
      },
    );
  }

  async saveCartToFirestore() {
    this.updateCartUI();
    if (!db || !this.authUser) return;
    try {
      const cartRef = doc(
        db,
        "artifacts",
        appId,
        "users",
        this.authUser.uid,
        "cart",
        "current",
      );
      await setDoc(cartRef, {
        items: this.cart,
        updatedAt: Date.now(),
      });
    } catch (err) {
      console.error("Error saving cart:", err);
    }
  }

  // =================================================================
  // AUTHENTICATION (LOGIN / REGISTRATION / LOGOUT)
  // =================================================================
  openAuthModal(mode = "login") {
    this.switchAuthTab(mode);
    const modal = document.getElementById("auth-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  closeAuthModal() {
    const modal = document.getElementById("auth-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.getElementById("auth-error-box").classList.add("hidden");
  }

  switchAuthTab(mode) {
    this.authMode = mode;
    const nameGroup = document.getElementById("auth-name-group");
    const title = document.getElementById("auth-modal-title");
    const subtitle = document.getElementById("auth-modal-subtitle");
    const submitBtn = document.getElementById("auth-submit-btn");
    const tabLogin = document.getElementById("tab-login");
    const tabRegister = document.getElementById("tab-register");
    const nameInput = document.getElementById("auth-name");

    document.getElementById("auth-error-box").classList.add("hidden");

    if (mode === "register") {
      nameGroup.classList.remove("hidden");
      nameInput.required = true;
      title.textContent = "إنشاء حساب جديد";
      subtitle.textContent = "سجل حسابك لحفظ سلة المشتريات وفواتيرك";
      submitBtn.innerHTML = "<span>إنشاء الحساب والمتابعة</span>";
      tabRegister.className =
        "py-2 rounded-lg text-sm font-bold bg-white text-slate-900 shadow-sm transition";
      tabLogin.className =
        "py-2 rounded-lg text-sm font-bold text-slate-600 hover:text-slate-900 transition";
    } else {
      nameGroup.classList.add("hidden");
      nameInput.required = false;
      title.textContent = "تسجيل الدخول";
      subtitle.textContent = "أدخل بريدك الإلكتروني وكلمة المرور";
      submitBtn.innerHTML = "<span>تسجيل الدخول</span>";
      tabLogin.className =
        "py-2 rounded-lg text-sm font-bold bg-white text-slate-900 shadow-sm transition";
      tabRegister.className =
        "py-2 rounded-lg text-sm font-bold text-slate-600 hover:text-slate-900 transition";
    }
  }

  async handleAuthSubmit(e) {
    e.preventDefault();
    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;
    const name = document.getElementById("auth-name").value.trim();
    const errorBox = document.getElementById("auth-error-box");
    const submitBtn = document.getElementById("auth-submit-btn");

    errorBox.classList.add("hidden");
    submitBtn.disabled = true;
    submitBtn.innerHTML =
      '<i class="fa-solid fa-spinner fa-spin"></i> <span>جاري المعالجة...</span>';

    // Keep current guest cart items to merge after login
    const guestCartBackup = [...this.cart];

    try {
      if (this.authMode === "register") {
        if (!name) throw new Error("يرجى إدخال الاسم الكامل");
        const userCred = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
        await updateProfile(userCred.user, { displayName: name });

        // Save User Profile in Firestore
        if (db) {
          await setDoc(
            doc(
              db,
              "artifacts",
              appId,
              "users",
              userCred.user.uid,
              "profile",
              "info",
            ),
            {
              name: name,
              email: email,
              createdAt: Date.now(),
            },
          );
        }

        // Merge guest cart if not empty
        if (guestCartBackup.length > 0 && db) {
          await setDoc(
            doc(
              db,
              "artifacts",
              appId,
              "users",
              userCred.user.uid,
              "cart",
              "current",
            ),
            {
              items: guestCartBackup,
              updatedAt: Date.now(),
            },
          );
        }

        this.showToast(`أهلاً بك يا ${name}! تم إنشاء حسابك بنجاح.`, "success");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        this.showToast("تم تسجيل الدخول بنجاح!", "success");
      }

      document.getElementById("auth-form").reset();
      this.closeAuthModal();
    } catch (err) {
      let msg = "حدث خطأ أثناء المصادقة. تأكد من البيانات.";
      if (err.code === "auth/email-already-in-use")
        msg = "هذا البريد الإلكتروني مسجل بالفعل.";
      else if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      )
        msg = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
      else if (err.code === "auth/weak-password")
        msg = "كلمة المرور ضعيفة جداً (6 أحرف على الأقل).";
      else if (err.message) msg = err.message;

      errorBox.textContent = msg;
      errorBox.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      this.switchAuthTab(this.authMode);
    }
  }

  async logout() {
    try {
      await signOut(auth);
      await signInAnonymously(auth);
      this.cart = [];
      this.orders = [];
      this.updateCartUI();
      this.showToast("تم تسجيل الخروج بنجاح", "info");
    } catch (err) {
      console.error("Logout error:", err);
    }
  }

  updateAuthNavbar(isLoggedIn) {
    const loggedOutDiv = document.getElementById("nav-auth-logged-out");
    const loggedInDiv = document.getElementById("nav-auth-logged-in");
    const ordersBtn = document.getElementById("nav-orders-btn");

    if (isLoggedIn && this.currentUser) {
      loggedOutDiv.classList.add("hidden");
      loggedInDiv.classList.remove("hidden");
      loggedInDiv.classList.add("flex");
      ordersBtn.classList.remove("hidden");
      ordersBtn.classList.add("flex");

      document.getElementById("nav-user-name").textContent =
        this.currentUser.name;
      document.getElementById("user-avatar-initial").textContent =
        this.currentUser.name.charAt(0).toUpperCase();
    } else {
      loggedOutDiv.classList.remove("hidden");
      loggedInDiv.classList.add("hidden");
      loggedInDiv.classList.remove("flex");
      ordersBtn.classList.add("hidden");
      ordersBtn.classList.remove("flex");
    }
  }

  // =================================================================
  // HOME PAGE CATALOG, FILTERING & SEARCH
  // =================================================================
  renderCategories() {
    const categories = [
      "الكل",
      "حقائب ظهر",
      "حقائب يد",
      "حقائب لابتوب",
      "حقائب سفر",
      "حقائب كروس",
    ];
    const container = document.getElementById("category-filters");
    container.innerHTML = categories
      .map((cat) => {
        const isActive = this.selectedCategory === cat;
        return `
    <button onclick="app.selectCategory('${cat}')" 
        class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
          isActive
            ? "bg-slate-900 text-white shadow-sm"
            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
        }">
        ${cat}
    </button>
`;
      })
      .join("");
  }

  selectCategory(category) {
    this.selectedCategory = category;
    this.renderCategories();
    this.renderProducts();
  }

  handleSearch(query) {
    this.searchQuery = query.trim().toLowerCase();
    // Keep both desktop and mobile inputs synced
    document.getElementById("desktop-search").value = query;
    document.getElementById("mobile-search").value = query;
    this.renderProducts();
  }

  resetFilters() {
    this.selectedCategory = "الكل";
    this.searchQuery = "";
    document.getElementById("desktop-search").value = "";
    document.getElementById("mobile-search").value = "";
    this.renderCategories();
    this.renderProducts();
  }

  renderProducts() {
    const grid = document.getElementById("products-grid");
    const emptyState = document.getElementById("empty-search-state");

    const filtered = this.products.filter((p) => {
      const matchCategory =
        this.selectedCategory === "الكل" ||
        p.category === this.selectedCategory;
      const matchSearch =
        !this.searchQuery ||
        p.name.toLowerCase().includes(this.searchQuery) ||
        p.description.toLowerCase().includes(this.searchQuery) ||
        p.category.toLowerCase().includes(this.searchQuery);
      return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    grid.innerHTML = filtered
      .map((product) => {
        const visualContent = product.imageUrl
          ? `<img src="${product.imageUrl}" alt="${product.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
        <div class="hidden w-full h-full bg-gradient-to-br ${product.gradient} items-center justify-center">
            <i class="fa-solid ${product.fallbackIcon || product.icon} text-6xl ${product.accent}"></i>
        </div>`
          : `<div class="w-full h-full bg-gradient-to-br ${product.gradient} flex flex-col items-center justify-center relative overflow-hidden">
            <div class="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/5"></div>
            <div class="absolute -left-6 -top-6 w-24 h-24 rounded-full bg-white/5"></div>
            <i class="fa-solid ${product.fallbackIcon || product.icon} text-6xl ${product.accent} group-hover:scale-110 transition duration-300 drop-shadow-lg"></i>
            <span class="text-[11px] text-white/70 font-semibold mt-3 tracking-wide">${product.category}</span>
        </div>`;

        return `
    <div class="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl transition duration-300 flex flex-col group">
        <!-- Visual Banner -->
        <div class="h-52 relative overflow-hidden">
            ${visualContent}
            ${
              product.badge
                ? `
                <span class="absolute top-3 right-3 bg-amber-500 text-slate-950 text-[11px] font-extrabold px-3 py-1 rounded-full shadow">
                    ${product.badge}
                </span>
            `
                : ""
            }
            <span class="absolute bottom-3 left-3 bg-slate-900/75 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                <i class="fa-solid fa-star text-amber-400 text-[11px]"></i>
                <span>${product.rating}</span>
            </span>
        </div>

        <!-- Card Body -->
        <div class="p-5 flex-1 flex flex-col justify-between">
            <div>
                <span class="text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-md">${product.category}</span>
                <h4 class="text-base font-extrabold text-slate-900 mt-2 line-clamp-1">${product.name}</h4>
                <p class="text-xs text-slate-500 mt-1.5 leading-relaxed line-clamp-2">${product.description}</p>
            </div>

            <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                    <span class="text-[11px] text-slate-400 block">السعر</span>
                    <span class="text-lg font-extrabold text-slate-900">${product.price.toLocaleString()} <small class="text-xs font-bold text-slate-500">ج.م</small></span>
                </div>
                <button onclick="app.addToCart('${product.id}')" 
                    class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition active:scale-95">
                    <i class="fa-solid fa-cart-plus"></i>
                    <span>أضف للسلة</span>
                </button>
            </div>
        </div>
    </div>
`;
      })
      .join("");
  }

  // =================================================================
  // SHOPPING CART MANAGEMENT
  // =================================================================
  toggleCart(open) {
    const drawer = document.getElementById("cart-drawer");
    if (open) {
      drawer.classList.remove("hidden");
    } else {
      drawer.classList.add("hidden");
    }
  }

  addToCart(productId) {
    const existing = this.cart.find((item) => item.productId === productId);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.cart.push({ productId, quantity: 1 });
    }
    this.saveCartToFirestore();
    const prod = this.products.find((p) => p.id === productId);
    this.showToast(`تمت إضافة "${prod.name}" إلى السلة`, "success");
  }

  updateQuantity(productId, delta) {
    const index = this.cart.findIndex((item) => item.productId === productId);
    if (index === -1) return;

    this.cart[index].quantity += delta;
    if (this.cart[index].quantity <= 0) {
      this.cart.splice(index, 1);
    }
    this.saveCartToFirestore();
  }

  removeFromCart(productId) {
    this.cart = this.cart.filter((item) => item.productId !== productId);
    this.saveCartToFirestore();
    this.showToast("تم حذف المنتج من السلة", "info");
  }

  calculateTotals() {
    let subtotal = 0;
    this.cart.forEach((item) => {
      const product = this.products.find((p) => p.id === item.productId);
      if (product) {
        subtotal += product.price * item.quantity;
      }
    });
    const tax = Math.round(subtotal * 0.14);
    const shipping = subtotal > 0 ? 50 : 0;
    const total = subtotal + tax + shipping;
    return { subtotal, tax, shipping, total };
  }

  updateCartUI() {
    const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById("cart-badge").textContent = totalItems;
    document.getElementById("drawer-cart-count").textContent = totalItems;

    const container = document.getElementById("cart-items-container");
    const footer = document.getElementById("cart-footer");

    if (this.cart.length === 0) {
      container.innerHTML = `
    <div class="text-center py-16">
        <div class="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4 text-2xl">
            <i class="fa-solid fa-cart-arrow-down"></i>
        </div>
        <h4 class="font-bold text-slate-800">سلة المشتريات فارغة</h4>
        <p class="text-xs text-slate-500 mt-1">تصفح تشكيلة الحقائب وأضف ما يعجبك</p>
    </div>
`;
      footer.classList.add("hidden");
      return;
    }

    footer.classList.remove("hidden");
    container.innerHTML = this.cart
      .map((item) => {
        const product = this.products.find((p) => p.id === item.productId);
        if (!product) return "";
        return `
    <div class="flex items-center gap-3.5 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
        <div class="w-14 h-14 rounded-xl bg-gradient-to-br ${product.gradient} flex items-center justify-center shrink-0">
            <i class="fa-solid ${product.fallbackIcon || product.icon} text-xl ${product.accent}"></i>
        </div>
        <div class="flex-1 min-w-0">
            <h5 class="text-sm font-bold text-slate-900 truncate">${product.name}</h5>
            <p class="text-xs font-extrabold text-blue-600 mt-0.5">${(product.price * item.quantity).toLocaleString()} ج.م</p>
            
            <div class="flex items-center gap-2 mt-2">
                <button onclick="app.updateQuantity('${product.id}', -1)" class="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">-</button>
                <span class="text-xs font-extrabold w-5 text-center">${item.quantity}</span>
                <button onclick="app.updateQuantity('${product.id}', 1)" class="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">+</button>
            </div>
        </div>
        <button onclick="app.removeFromCart('${product.id}')" class="p-2 text-slate-400 hover:text-red-600 transition">
            <i class="fa-solid fa-trash-can text-sm"></i>
        </button>
    </div>
`;
      })
      .join("");

    const { subtotal, tax, shipping, total } = this.calculateTotals();
    document.getElementById("cart-subtotal").textContent =
      `${subtotal.toLocaleString()} ج.م`;
    document.getElementById("cart-tax").textContent =
      `${tax.toLocaleString()} ج.م`;
    document.getElementById("cart-shipping").textContent =
      `${shipping.toLocaleString()} ج.م`;
    document.getElementById("cart-total").textContent =
      `${total.toLocaleString()} ج.م`;
  }

  // =================================================================
  // BILLING, CHECKOUT & RECEIPT GENERATION
  // =================================================================
  openCheckoutModal() {
    if (this.cart.length === 0) return;

    // Enforce Login before Checkout (Best practice for Software Engineering specs)
    if (!this.currentUser) {
      this.toggleCart(false);
      this.showToast(
        "يرجى تسجيل الدخول أو إنشاء حساب لإتمام الطلب وإصدار الفاتورة",
        "info",
      );
      this.openAuthModal("login");
      return;
    }

    this.toggleCart(false);
    const { total } = this.calculateTotals();
    document.getElementById("checkout-name").value =
      this.currentUser.name || "";
    document.getElementById("checkout-final-amount").textContent =
      `${total.toLocaleString()} ج.م`;

    const modal = document.getElementById("checkout-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  closeCheckoutModal() {
    const modal = document.getElementById("checkout-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  async processOrder(e) {
    e.preventDefault();
    if (this.cart.length === 0) return;

    const btn = document.getElementById("confirm-order-btn");
    btn.disabled = true;
    btn.innerHTML =
      '<i class="fa-solid fa-spinner fa-spin"></i> <span>جاري إصدار الفاتورة...</span>';

    const customerName = document.getElementById("checkout-name").value.trim();
    const phone = document.getElementById("checkout-phone").value.trim();
    const city = document.getElementById("checkout-city").value;
    const address = document.getElementById("checkout-address").value.trim();
    const paymentMethod = document.querySelector(
      'input[name="paymentMethod"]:checked',
    ).value;

    const { subtotal, tax, shipping, total } = this.calculateTotals();

    // Build detailed itemized list
    const orderItems = this.cart.map((item) => {
      const p = this.products.find((prod) => prod.id === item.productId);
      return {
        productId: p.id,
        name: p.name,
        unitPrice: p.price,
        quantity: item.quantity,
        lineTotal: p.price * item.quantity,
      };
    });

    const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
    const now = new Date();
    const formattedDate = now.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const orderRecord = {
      orderId,
      customerName,
      customerEmail: this.currentUser
        ? this.currentUser.email
        : "guest@store.com",
      phone,
      fullAddress: `${city} - ${address}`,
      paymentMethod,
      items: orderItems,
      subtotal,
      tax,
      shipping,
      total,
      dateString: formattedDate,
      createdAt: Date.now(),
    };

    try {
      // Save Order Receipt to Firestore
      if (db && this.authUser) {
        const ordersCol = collection(
          db,
          "artifacts",
          appId,
          "users",
          this.authUser.uid,
          "orders",
        );
        await addDoc(ordersCol, orderRecord);
      }

      // Clear Shopping Cart
      this.cart = [];
      await this.saveCartToFirestore();

      this.closeCheckoutModal();
      document.getElementById("checkout-form").reset();

      // Display Official Receipt
      this.showReceipt(orderRecord);
      this.showToast("تم تأكيد الطلب وإصدار الإيصال بنجاح!", "success");
    } catch (err) {
      console.error("Order processing error:", err);
      this.showToast("حدث خطأ أثناء حفظ الفاتورة، حاول مرة أخرى.", "error");
    } finally {
      btn.disabled = false;
      btn.innerHTML =
        '<i class="fa-solid fa-file-invoice-dollar"></i> <span>تأكيد الطلب وإصدار الإيصال</span>';
    }
  }

  showReceipt(order) {
    document.getElementById("receipt-id").textContent = `#${order.orderId}`;
    document.getElementById("receipt-date").textContent = order.dateString;
    document.getElementById("receipt-customer-name").textContent =
      order.customerName;
    document.getElementById("receipt-customer-phone").textContent = order.phone;
    document.getElementById("receipt-customer-address").textContent =
      order.fullAddress;
    document.getElementById("receipt-payment-method").textContent =
      order.paymentMethod;

    const tbody = document.getElementById("receipt-items-list");
    tbody.innerHTML = order.items
      .map(
        (item) => `
<tr>
    <td class="py-2.5 font-bold text-slate-800">${item.name}</td>
    <td class="py-2.5 text-center font-semibold text-slate-600">${item.quantity}</td>
    <td class="py-2.5 text-left font-bold text-slate-900">${item.lineTotal.toLocaleString()} ج.م</td>
</tr>
`,
      )
      .join("");

    document.getElementById("receipt-subtotal").textContent =
      `${order.subtotal.toLocaleString()} ج.م`;
    document.getElementById("receipt-tax").textContent =
      `${order.tax.toLocaleString()} ج.م`;
    document.getElementById("receipt-shipping").textContent =
      `${order.shipping.toLocaleString()} ج.م`;
    document.getElementById("receipt-total").textContent =
      `${order.total.toLocaleString()} ج.م`;

    const modal = document.getElementById("receipt-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  closeReceiptModal() {
    const modal = document.getElementById("receipt-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  // =================================================================
  // ORDER HISTORY MODAL
  // =================================================================
  openOrdersModal() {
    const list = document.getElementById("orders-history-list");
    if (this.orders.length === 0) {
      list.innerHTML = `
    <div class="text-center py-12 bg-slate-50 rounded-2xl border border-slate-200">
        <i class="fa-solid fa-receipt text-4xl text-slate-300 mb-3"></i>
        <p class="font-bold text-slate-700">لا توجد فواتير سابقة حتى الآن</p>
        <p class="text-xs text-slate-500 mt-1">عند إتمام أول عملية شراء ستظهر فاتورتك هنا</p>
    </div>
`;
    } else {
      list.innerHTML = this.orders
        .map(
          (ord, idx) => `
    <div class="p-4 rounded-2xl border border-slate-200 hover:border-blue-300 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
            <div class="flex items-center gap-2">
                <span class="font-mono font-extrabold text-sm text-blue-700">#${ord.orderId}</span>
                <span class="text-[11px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">مكتمل</span>
            </div>
            <p class="text-xs text-slate-500 mt-1">${ord.dateString} • ${ord.items.length} منتجات</p>
        </div>
        <div class="flex items-center justify-between sm:justify-end gap-4">
            <span class="font-extrabold text-slate-900">${ord.total.toLocaleString()} ج.م</span>
            <button onclick='app.viewPastOrder(${idx})' class="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 transition">
                عرض الإيصال
            </button>
        </div>
    </div>
`,
        )
        .join("");
    }

    const modal = document.getElementById("orders-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  viewPastOrder(index) {
    const order = this.orders[index];
    if (order) {
      this.closeOrdersModal();
      this.showReceipt(order);
    }
  }

  closeOrdersModal() {
    const modal = document.getElementById("orders-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  // =================================================================
  // OPTIONAL IMAGE URL CUSTOMIZER (FOR UNSPLASH / PEXELS LINKS)
  // =================================================================
  openImageHelperModal() {
    const modal = document.getElementById("image-helper-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  closeImageHelperModal() {
    const modal = document.getElementById("image-helper-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  renderImageCustomizer() {
    const container = document.getElementById("image-customizer-list");
    container.innerHTML = this.products
      .map(
        (p, idx) => `
<div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
    <label class="block text-xs font-bold text-slate-800 mb-1">${p.name}</label>
    <input type="url" value="${p.imageUrl}" oninput="app.updateProductImage(${idx}, this.value)"
        placeholder="https://images.unsplash.com/..." dir="ltr"
        class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:border-blue-600">
</div>
`,
      )
      .join("");
  }

  updateProductImage(index, url) {
    this.products[index].imageUrl = url.trim();
    this.renderProducts();
  }

  // =================================================================
  // UI HELPERS & TOAST NOTIFICATIONS
  // =================================================================
  navigate(section) {
    if (section === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");

    const styles = {
      success: "bg-slate-900 text-white border-emerald-500",
      error: "bg-red-600 text-white border-red-800",
      info: "bg-slate-800 text-white border-blue-500",
    };

    const icons = {
      success: "fa-circle-check text-emerald-400",
      error: "fa-circle-exclamation text-white",
      info: "fa-circle-info text-blue-400",
    };

    toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border-r-4 text-xs sm:text-sm font-bold transition-all duration-300 ${styles[type] || styles.info}`;
    toast.innerHTML = `
<i class="fa-solid ${icons[type] || icons.info} text-base"></i>
<span class="flex-1">${message}</span>
`;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }
}

// Expose app instance globally for inline event handlers
window.app = new BagStoreApp();
