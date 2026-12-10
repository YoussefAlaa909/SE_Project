// =========================================================================
// 1. LOCAL STORAGE BACK-END ENGINE
// =========================================================================
const LocalDB = {
  getUsers: () => JSON.parse(localStorage.getItem("haqaebi_users") || "[]"),
  saveUsers: (users) => localStorage.setItem("haqaebi_users", JSON.stringify(users)),

  getSession: () => JSON.parse(localStorage.getItem("haqaebi_session") || "null"),
  setSession: (user) => localStorage.setItem("haqaebi_session", JSON.stringify(user)),

  getCart: (uid) => JSON.parse(localStorage.getItem(`haqaebi_cart_${uid}`) || "[]"),
  saveCart: (uid, items) => localStorage.setItem(`haqaebi_cart_${uid}`, JSON.stringify(items)),

  getOrders: (uid) => JSON.parse(localStorage.getItem(`haqaebi_orders_${uid}`) || "[]"),
  saveOrders: (uid, orders) => localStorage.setItem(`haqaebi_orders_${uid}`, JSON.stringify(orders)),
};

// =========================================================================
// 2. PRODUCT CATALOG DATA
// =========================================================================
const BAG_CATALOG = [
  {
    id: "bag-01",
    name: "حقيبة ظهر برو للابتوب والسفر",
    category: "حقائب ظهر",
    price: 1250,
    rating: 4.9,
    badge: "الأكثر مبيعاً",
    description: "مقاومة للماء مع منفذ شحن USB وجيب مبطن للابتوب حتى 15.6 بوصة.",
    icon: "svg-backpack",
    theme: "theme-slate",
    imageUrl: "", // ضع رابط الصورة هنا
  },
  {
    id: "bag-02",
    name: "حقيبة يد جلد طبيعي كلاسيك",
    category: "حقائب يد",
    price: 1650,
    rating: 4.8,
    badge: "جديد 2025",
    description: "تصميم أنيق من الجلد الفاخر مع حزام كتف قابل للإزالة ومساحة داخلية واسعة.",
    icon: "handbag",
    theme: "theme-rose",
    imageUrl: "",
  },
  {
    id: "bag-03",
    name: "حقيبة سفر ترولي صلبة 24 بوصة",
    category: "حقائب سفر",
    price: 2890,
    rating: 4.9,
    badge: "ضمان 3 سنوات",
    description: "هيكل ABS مقاوم للصدمات مع 4 عجلات دوارة 360 درجة وقفل أمان رقمي.",
    icon: "suitcase",
    theme: "theme-blue",
    imageUrl: "",
  },
  {
    id: "bag-04",
    name: "حقيبة رجال أعمال ولابتوب تنفيذية",
    category: "حقائب لابتوب",
    price: 1420,
    rating: 4.7,
    badge: "للمحترفين",
    description: "تصميم نحيف وأنيق يناسب الاجتماعات الرسمية مع حماية ثلاثية الطبقات للأجهزة.",
    icon: "briefcase",
    theme: "theme-zinc",
    imageUrl: "",
  },
  {
    id: "bag-05",
    name: "حقيبة كروس بودي عصرية مضادة للسرقة",
    category: "حقائب كروس",
    price: 680,
    rating: 4.6,
    badge: "خصم خاص",
    description: "خفيفة الوزن ومثالية للتنقل اليومي والجامعة مع سحابات مخفية لحماية مقتنياتك.",
    icon: "crossbody",
    theme: "theme-emerald",
    imageUrl: "",
  },
  {
    id: "bag-06",
    name: "حقيبة ظهر جامعية خفيفة الوزن",
    category: "حقائب ظهر",
    price: 790,
    rating: 4.5,
    badge: "",
    description: "ألوان عصرية وبطانة ظهر مريحة للكتفين تناسب الدراسة والرحلات القصيرة.",
    icon: "svg-backpack",
    theme: "theme-indigo",
    imageUrl: "",
  },
  {
    id: "bag-07",
    name: "حقيبة رياضية وصالة ألعاب (Gym Bag)",
    category: "حقائب سفر",
    price: 850,
    rating: 4.8,
    badge: "مقاومة للرطوبة",
    description: "مزودة بجيب منفصل للأحذية وجيب مقاوم للبلل للملابس الرياضية.",
    icon: "suitcase",
    theme: "theme-orange",
    imageUrl: "",
  },
  {
    id: "bag-08",
    name: "محفظة وحقيبة يد صغيرة للسهرة",
    category: "حقائب يد",
    price: 920,
    rating: 4.9,
    badge: "إصدار محدود",
    description: "تفاصيل معدنية ذهبية راقية وتقسيم داخلي ذكي للبطاقات والهاتف.",
    icon: "wallet",
    theme: "theme-amber",
    imageUrl: "",
  },
];

// =========================================================================
// 3. MAIN APPLICATION CONTROLLER
// =========================================================================
class BagStoreApp {
  constructor() {
    this.products = [...BAG_CATALOG];
    this.selectedCategory = "الكل";
    this.searchQuery = "";
    this.cart = [];
    this.orders = [];
    this.currentUser = null;
    this.authMode = "login";

    this.init();
  }

  init() {
    this.renderCategories();
    this.renderProducts();

    const savedUser = LocalDB.getSession();
    if (savedUser) {
      this.currentUser = savedUser;
      this.updateAuthNavbar(true);
      this.cart = LocalDB.getCart(savedUser.uid);
      this.orders = LocalDB.getOrders(savedUser.uid);
    } else {
      this.updateAuthNavbar(false);
      this.cart = LocalDB.getCart("guest");
    }

    this.updateCartUI();
  }

  saveCart() {
    this.updateCartUI();
    const uid = this.currentUser ? this.currentUser.uid : "guest";
    LocalDB.saveCart(uid, this.cart);
  }

  // =================================================================
  // AUTHENTICATION
  // =================================================================
  openAuthModal(mode = "login") {
    this.switchAuthTab(mode);
    document.getElementById("auth-modal").classList.remove("hidden");
  }

  closeAuthModal() {
    document.getElementById("auth-modal").classList.add("hidden");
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
      tabRegister.classList.add("active");
      tabLogin.classList.remove("active");
    } else {
      nameGroup.classList.add("hidden");
      nameInput.required = false;
      title.textContent = "تسجيل الدخول";
      subtitle.textContent = "أدخل بريدك الإلكتروني وكلمة المرور";
      submitBtn.innerHTML = "<span>تسجيل الدخول</span>";
      tabLogin.classList.add("active");
      tabRegister.classList.remove("active");
    }
  }

  handleAuthSubmit(e) {
    e.preventDefault();
    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;
    const name = document.getElementById("auth-name").value.trim();
    const errorBox = document.getElementById("auth-error-box");

    errorBox.classList.add("hidden");
    const guestCartBackup = [...this.cart];

    try {
      const users = LocalDB.getUsers();

      if (this.authMode === "register") {
        if (!name) throw new Error("يرجى إدخال الاسم الكامل.");
        if (password.length < 6) throw new Error("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");

        if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
          throw new Error("هذا البريد الإلكتروني مسجل بالفعل.");
        }

        const newUser = {
          uid: "user-" + Date.now(),
          name,
          email,
          password,
          createdAt: Date.now(),
        };

        users.push(newUser);
        LocalDB.saveUsers(users);

        const sessionUser = { uid: newUser.uid, name: newUser.name, email: newUser.email };
        LocalDB.setSession(sessionUser);
        this.currentUser = sessionUser;

        if (guestCartBackup.length > 0) {
          LocalDB.saveCart(newUser.uid, guestCartBackup);
          LocalDB.saveCart("guest", []);
        }

        this.cart = LocalDB.getCart(newUser.uid);
        this.orders = LocalDB.getOrders(newUser.uid);
        this.updateAuthNavbar(true);
        this.updateCartUI();
        this.showToast(`أهلاً بك يا ${name}! تم إنشاء حسابك بنجاح.`, "success");
      } else {
        const foundUser = users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );

        if (!foundUser) {
          throw new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
        }

        const sessionUser = { uid: foundUser.uid, name: foundUser.name, email: foundUser.email };
        LocalDB.setSession(sessionUser);
        this.currentUser = sessionUser;

        const existingCart = LocalDB.getCart(foundUser.uid);
        if (guestCartBackup.length > 0 && existingCart.length === 0) {
          LocalDB.saveCart(foundUser.uid, guestCartBackup);
          LocalDB.saveCart("guest", []);
        }

        this.cart = LocalDB.getCart(foundUser.uid);
        this.orders = LocalDB.getOrders(foundUser.uid);
        this.updateAuthNavbar(true);
        this.updateCartUI();
        this.showToast(`مرحباً بعودتك يا ${foundUser.name}!`, "success");
      }

      document.getElementById("auth-form").reset();
      this.closeAuthModal();
    } catch (err) {
      errorBox.textContent = err.message || "حدث خطأ أثناء المصادقة.";
      errorBox.classList.remove("hidden");
    }
  }

  logout() {
    LocalDB.setSession(null);
    this.currentUser = null;
    this.cart = LocalDB.getCart("guest");
    this.orders = [];
    this.updateAuthNavbar(false);
    this.updateCartUI();
    this.showToast("تم تسجيل الخروج بنجاح", "info");
  }

  updateAuthNavbar(isLoggedIn) {
    const loggedOutDiv = document.getElementById("nav-auth-logged-out");
    const loggedInDiv = document.getElementById("nav-auth-logged-in");
    const ordersBtn = document.getElementById("nav-orders-btn");

    if (isLoggedIn && this.currentUser) {
      loggedOutDiv.classList.add("hidden");
      loggedInDiv.classList.remove("hidden");
      ordersBtn.classList.remove("hidden");

      document.getElementById("nav-user-name").textContent = this.currentUser.name;
      document.getElementById("user-avatar-initial").textContent = this.currentUser.name.charAt(0).toUpperCase();
    } else {
      loggedOutDiv.classList.remove("hidden");
      loggedInDiv.classList.add("hidden");
      ordersBtn.classList.add("hidden");
    }
  }

  // =================================================================
  // CATALOG & SEARCH
  // =================================================================
  renderCategories() {
    const categories = ["الكل", "حقائب ظهر", "حقائب يد", "حقائب لابتوب", "حقائب سفر", "حقائب كروس"];
    const container = document.getElementById("category-filters");
    container.innerHTML = categories
      .map((cat) => {
        const activeClass = this.selectedCategory === cat ? "active" : "";
        return `<button onclick="app.selectCategory('${cat}')" class="cat-btn ${activeClass}">${cat}</button>`;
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
    this.renderProducts();
  }

  resetFilters() {
    this.selectedCategory = "الكل";
    this.searchQuery = "";
    const searchInput = document.getElementById("desktop-search");
    if (searchInput) searchInput.value = "";
    this.renderCategories();
    this.renderProducts();
  }

  getIconHTML(iconName, isCard = true) {
    const size = isCard ? "3.5rem" : "1.4rem";
    const margin = isCard ? "margin-bottom: 0.6rem;" : "";
    const style = `width: ${size}; height: ${size}; ${margin}`;

    const icons = {
      "svg-backpack": `<svg style="${style}" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 5a3 3 0 0 1 6 0v1h1a4 4 0 0 1 4 4v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a4 4 0 0 1 4-4h1V5zm2 0v1h2V5a1 1 0 1 0-2 0zm-3 8v5h8v-5H8zm2 2h4v1h-4v-1z"/>
        </svg>`,
      handbag: `<svg style="${style}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>`,
      suitcase: `<svg style="${style}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="14" height="16" x="5" y="4" rx="2"/><path d="M9 4V2h6v2"/><circle cx="8" cy="21" r="1"/><circle cx="16" cy="21" r="1"/>
        </svg>`,
      briefcase: `<svg style="${style}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
        </svg>`,
      crossbody: `<svg style="${style}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 10h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9Z"/><path d="M4 10 19 3"/><path d="M9 14h6"/>
        </svg>`,
      wallet: `<svg style="${style}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>
        </svg>`,
    };

    return icons[iconName] || icons.handbag;
  }

  renderProducts() {
    const grid = document.getElementById("products-grid");
    const emptyState = document.getElementById("empty-search-state");

    const filtered = this.products.filter((p) => {
      const matchCategory = this.selectedCategory === "الكل" || p.category === this.selectedCategory;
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
          ? `<img src="${product.imageUrl}" alt="${product.name}">`
          : `<div class="product-icon-bg ${product.theme}">
                 ${this.getIconHTML(product.icon, true)}
                 <span>${product.category}</span>
             </div>`;

        return `
          <article class="product-card">
              <div class="product-banner">
                  ${visualContent}
                  ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
                  <span class="product-rating">
                      <svg class="text-amber" viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                      </svg>
                      <span>${product.rating}</span>
                  </span>
              </div>

              <div class="product-body">
                  <div>
                      <span class="product-cat">${product.category}</span>
                      <h4>${product.name}</h4>
                      <p>${product.description}</p>
                  </div>

                  <div class="product-footer">
                      <div class="product-price">
                          <span>السعر</span>
                          <strong>${product.price.toLocaleString()} <small>ج.م</small></strong>
                      </div>
                      <button onclick="app.addToCart('${product.id}')" class="btn btn-primary">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
                              <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/><path d="M12 7v4"/><path d="M10 9h4"/>
                          </svg>
                          <span>أضف للسلة</span>
                      </button>
                  </div>
              </div>
          </article>
        `;
      })
      .join("");
  }

  // =================================================================
  // SHOPPING CART
  // =================================================================
  toggleCart(open) {
    const drawer = document.getElementById("cart-drawer");
    if (open) drawer.classList.remove("hidden");
    else drawer.classList.add("hidden");
  }

  addToCart(productId) {
    const existing = this.cart.find((item) => item.productId === productId);
    if (existing) existing.quantity += 1;
    else this.cart.push({ productId, quantity: 1 });

    this.saveCart();
    const prod = this.products.find((p) => p.id === productId);
    this.showToast(`تمت إضافة "${prod.name}" إلى السلة`, "success");
  }

  updateQuantity(productId, delta) {
    const index = this.cart.findIndex((item) => item.productId === productId);
    if (index === -1) return;

    this.cart[index].quantity += delta;
    if (this.cart[index].quantity <= 0) this.cart.splice(index, 1);
    this.saveCart();
  }

  removeFromCart(productId) {
    this.cart = this.cart.filter((item) => item.productId !== productId);
    this.saveCart();
    this.showToast("تم حذف المنتج من السلة", "info");
  }

  calculateTotals() {
    let subtotal = 0;
    this.cart.forEach((item) => {
      const product = this.products.find((p) => p.id === item.productId);
      if (product) subtotal += product.price * item.quantity;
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
        <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="48" height="48">
                <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
            </svg>
            <h4>سلة المشتريات فارغة</h4>
            <p>تصفح تشكيلة الحقائب وأضف ما يعجبك</p>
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
          <div class="cart-item">
              <div class="cart-item-icon ${product.theme}">
                  ${this.getIconHTML(product.icon, false)}
              </div>
              <div class="cart-item-info">
                  <h5>${product.name}</h5>
                  <span class="cart-item-price">${(product.price * item.quantity).toLocaleString()} ج.م</span>
                  <div class="qty-controls">
                      <button onclick="app.updateQuantity('${product.id}', -1)">-</button>
                      <span>${item.quantity}</span>
                      <button onclick="app.updateQuantity('${product.id}', 1)">+</button>
                  </div>
              </div>
              <button onclick="app.removeFromCart('${product.id}')" class="btn-icon-danger">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
                      <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                  </svg>
              </button>
          </div>
        `;
      })
      .join("");

    const { subtotal, tax, shipping, total } = this.calculateTotals();
    document.getElementById("cart-subtotal").textContent = `${subtotal.toLocaleString()} ج.م`;
    document.getElementById("cart-tax").textContent = `${tax.toLocaleString()} ج.م`;
    document.getElementById("cart-shipping").textContent = `${shipping.toLocaleString()} ج.م`;
    document.getElementById("cart-total").textContent = `${total.toLocaleString()} ج.م`;
  }

  // =================================================================
  // CHECKOUT & RECEIPTS
  // =================================================================
  openCheckoutModal() {
    if (this.cart.length === 0) return;

    if (!this.currentUser) {
      this.toggleCart(false);
      this.showToast("يرجى تسجيل الدخول أو إنشاء حساب لإتمام الطلب وإصدار الفاتورة", "info");
      this.openAuthModal("login");
      return;
    }

    this.toggleCart(false);
    const { total } = this.calculateTotals();
    document.getElementById("checkout-name").value = this.currentUser.name || "";
    document.getElementById("checkout-final-amount").textContent = `${total.toLocaleString()} ج.م`;
    document.getElementById("checkout-modal").classList.remove("hidden");
  }

  closeCheckoutModal() {
    document.getElementById("checkout-modal").classList.add("hidden");
  }

  processOrder(e) {
    e.preventDefault();
    if (this.cart.length === 0) return;

    const customerName = document.getElementById("checkout-name").value.trim();
    const phone = document.getElementById("checkout-phone").value.trim();
    const city = document.getElementById("checkout-city").value;
    const address = document.getElementById("checkout-address").value.trim();
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

    const { subtotal, tax, shipping, total } = this.calculateTotals();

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
    const formattedDate = new Date().toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const orderRecord = {
      orderId,
      customerName,
      phone,
      fullAddress: `${city} - ${address}`,
      paymentMethod,
      items: orderItems,
      subtotal,
      tax,
      shipping,
      total,
      dateString: formattedDate,
    };

    const uid = this.currentUser ? this.currentUser.uid : "guest";
    const existingOrders = LocalDB.getOrders(uid);
    existingOrders.unshift(orderRecord);
    LocalDB.saveOrders(uid, existingOrders);
    this.orders = existingOrders;

    this.cart = [];
    this.saveCart();

    this.closeCheckoutModal();
    document.getElementById("checkout-form").reset();
    this.showReceipt(orderRecord);
    this.showToast("تم تأكيد الطلب وإصدار الإيصال بنجاح!", "success");
  }

  showReceipt(order) {
    document.getElementById("receipt-id").textContent = `#${order.orderId}`;
    document.getElementById("receipt-date").textContent = order.dateString;
    document.getElementById("receipt-customer-name").textContent = order.customerName;
    document.getElementById("receipt-customer-phone").textContent = order.phone;
    document.getElementById("receipt-customer-address").textContent = order.fullAddress;
    document.getElementById("receipt-payment-method").textContent = order.paymentMethod;

    document.getElementById("receipt-items-list").innerHTML = order.items
      .map(
        (item) => `
          <tr>
              <td><strong>${item.name}</strong></td>
              <td>${item.quantity}</td>
              <td><strong>${item.lineTotal.toLocaleString()} ج.م</strong></td>
          </tr>
        `
      )
      .join("");

    document.getElementById("receipt-subtotal").textContent = `${order.subtotal.toLocaleString()} ج.م`;
    document.getElementById("receipt-tax").textContent = `${order.tax.toLocaleString()} ج.م`;
    document.getElementById("receipt-shipping").textContent = `${order.shipping.toLocaleString()} ج.م`;
    document.getElementById("receipt-total").textContent = `${order.total.toLocaleString()} ج.م`;

    document.getElementById("receipt-modal").classList.remove("hidden");
  }

  closeReceiptModal() {
    document.getElementById("receipt-modal").classList.add("hidden");
  }

  // =================================================================
  // ORDER HISTORY
  // =================================================================
  openOrdersModal() {
    const list = document.getElementById("orders-history-list");
    if (this.orders.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="48" height="48">
                <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>
            </svg>
            <h4>لا توجد فواتير سابقة حتى الآن</h4>
            <p>عند إتمام أول عملية شراء ستظهر فاتورتك هنا</p>
        </div>
      `;
    } else {
      list.innerHTML = this.orders
        .map(
          (ord, idx) => `
            <div class="order-card">
                <div>
                    <span class="badge-success">مكتمل</span>
                    <strong style="margin-right: 8px; font-family: monospace;">#${ord.orderId}</strong>
                    <p style="font-size: 0.75rem; color: #64748b; margin-top: 4px;">${ord.dateString} • ${ord.items.length} منتجات</p>
                </div>
                <div style="display: flex; align-items: center; gap: 12px;">
                    <strong>${ord.total.toLocaleString()} ج.م</strong>
                    <button onclick="app.viewPastOrder(${idx})" class="btn btn-outline">عرض الإيصال</button>
                </div>
            </div>
          `
        )
        .join("");
    }
    document.getElementById("orders-modal").classList.remove("hidden");
  }

  viewPastOrder(index) {
    const order = this.orders[index];
    if (order) {
      this.closeOrdersModal();
      this.showReceipt(order);
    }
  }

  closeOrdersModal() {
    document.getElementById("orders-modal").classList.add("hidden");
  }

  navigate(section) {
    if (section === "home") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    const icons = {
      success: `<svg class="text-emerald" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`,
      error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
      info: `<svg class="text-blue" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
    };

    toast.className = `toast ${type}`;
    toast.innerHTML = `${icons[type] || icons.info}<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
}

window.app = new BagStoreApp();