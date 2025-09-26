// ==========================
// العناصر الأساسية
// ==========================
let cartCounter = document.querySelector("#lg-bag + span");
let cartIconBtns = document.querySelectorAll(".cart");
let cartTableBody = document.querySelector("#cart tbody");

// جلب الكارت من LocalStorage أو إنشاء مصفوفة جديدة
let cartItems = JSON.parse(localStorage.getItem("cartItems")) || [];
let appliedDiscount = 0; // نسبة الخصم

// ==========================
// رسالة منبثقة
// ==========================
let msgDiv = document.createElement("div");
msgDiv.id = "cart-message";
msgDiv.style.position = "fixed";
msgDiv.style.top = "10px";
msgDiv.style.left = "50%";
msgDiv.style.transform = "translateX(-50%)";
msgDiv.style.backgroundColor = "#4CAF50";
msgDiv.style.color = "#fff";
msgDiv.style.padding = "10px 20px";
msgDiv.style.borderRadius = "5px";
msgDiv.style.display = "none";
msgDiv.style.zIndex = 1000;
document.body.appendChild(msgDiv);

function showMessage(text) {
    msgDiv.textContent = text;
    msgDiv.style.display = "block";
    setTimeout(() => {
        msgDiv.style.display = "none";
    }, 2000);
}

// ==========================
// لودر في منتصف الشاشة
// ==========================
let loader = document.createElement("div");
loader.id = "loader";
loader.style.position = "fixed";
loader.style.top = "50%";
loader.style.left = "50%";
loader.style.transform = "translate(-50%, -50%)";
loader.style.width = "80px";
loader.style.height = "80px";
loader.style.border = "8px solid #f3f3f3";
loader.style.borderTop = "8px solid #4CAF50"; // اللون الأخضر
loader.style.borderRadius = "50%";
loader.style.animation = "spin 1s linear infinite";
loader.style.display = "none";
loader.style.zIndex = "2000";
document.body.appendChild(loader);

let style = document.createElement("style");
style.innerHTML = `
@keyframes spin {
  0% { transform: translate(-50%, -50%) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
}`;
document.head.appendChild(style);

// ==========================
// تحديث الكونتر
// ==========================
function updateCartCounter() {
    let totalQty = cartItems.reduce((acc, item) => acc + item.qty, 0);
    if (cartCounter) cartCounter.textContent = totalQty;
}

// ==========================
// تحديث الجدول
// ==========================
function updateCartTable() {
    if (!cartTableBody) return;
    cartTableBody.innerHTML = "";
    cartItems.forEach((item, index) => {
        let row = document.createElement("tr");
        row.innerHTML = `
            <td><i class="far fa-times-circle remove" data-index="${index}"></i></td>
            <td><img src="${item.img}" alt=""></td>
            <td>${item.name}</td>
            <td>$${parseFloat(item.price).toFixed(2)}</td>
            <td><input type="number" value="${item.qty}" min="1" class="qty" data-index="${index}"></td>
            <td>$${(parseFloat(item.price) * parseInt(item.qty)).toFixed(2)}</td>
        `;
        cartTableBody.appendChild(row);
    });
    updateTotal();
    addRemoveEvents();
    addQtyEvents();
}

// ==========================
// تحديث التوتال + الخصم
// ==========================
function updateTotal() {
    let subTotal = cartItems.reduce((acc, item) => {
        let price = parseFloat(item.price) || 0;
        let qty = parseInt(item.qty) || 0;
        return acc + price * qty;
    }, 0);

    let discountAmount = (subTotal * appliedDiscount) / 100;
    let finalTotal = subTotal - discountAmount;

    let table = document.querySelector("#subTotal table");
    if (table && table.rows.length < 3) {
        let discountRow = table.insertRow(1);
        discountRow.innerHTML = `<td>Discount</td><td>- $0.00</td>`;
    }

    let subTotalTd = document.querySelector("#subTotal table tr:nth-child(1) td:nth-child(2)");
    let discountTd = document.querySelector("#subTotal table tr:nth-child(2) td:nth-child(2)");
    let totalTd = document.querySelector("#subTotal table tr:nth-child(3) td:nth-child(2)");

    if(subTotalTd) subTotalTd.textContent = `$${subTotal.toFixed(2)}`;
    // if(discountTd) discountTd.textContent = `- $${discountAmount.toFixed(2)}`;
    if(totalTd) totalTd.textContent = `$${finalTotal.toFixed(2)}`;
}

// ==========================
// حذف صف مع تأكيد
// ==========================
function addRemoveEvents() {
    let removeBtns = document.querySelectorAll(".remove");
    removeBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            let index = btn.getAttribute("data-index");
            let confirmRemove = confirm("Are you sure you want to remove this product?");
            if(confirmRemove){
                cartItems.splice(index, 1);
                localStorage.setItem("cartItems", JSON.stringify(cartItems));
                updateCartTable();
                updateCartCounter();
            }
        });
    });
}

// ==========================
// تعديل الكمية
// ==========================
function addQtyEvents() {
    let qtyInputs = document.querySelectorAll(".qty");
    qtyInputs.forEach(input => {
        input.addEventListener("change", () => {
            let index = input.getAttribute("data-index");
            let value = parseInt(input.value);
            if(isNaN(value) || value < 1) value = 1;
            cartItems[index].qty = value;
            localStorage.setItem("cartItems", JSON.stringify(cartItems));
            updateCartTable();
            updateCartCounter();
        });
    });
}

// ==========================
// إضافة منتجات من صفحة الشوب
// ==========================
cartIconBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
        e.preventDefault();
        let pro = btn.closest(".pro");
        let img = pro.querySelector("img").src;
        let name = pro.querySelector(".des h5").textContent;
        let priceText = pro.querySelector(".des h4").textContent;
        let price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;

        cartItems.push({img, name, price, qty: 1});
        updateCartCounter(); // تحديث الكونتر مباشرة عند الإضافة
        localStorage.setItem("cartItems", JSON.stringify(cartItems));
        updateCartTable();
        showMessage("Done: Product added to cart");
    });
});

// ==========================
// كوبون خصم (ادخال النسبة مباشرة)
// ==========================
let couponBtn = document.querySelector("#coupon button");
if(couponBtn){
    couponBtn.addEventListener("click", (e) => {
        e.preventDefault();
        let codeInput = document.querySelector("#coupon input");
        if(codeInput && codeInput.value){
            let discountPercent = parseFloat(codeInput.value);
            if(!isNaN(discountPercent) && discountPercent > 0 && discountPercent <= 100){
                appliedDiscount = discountPercent;
                showMessage(`Coupon applied: ${discountPercent}% OFF`);
                updateTotal();
            } else {
                appliedDiscount = 0;
                showMessage("Invalid discount value!");
                updateTotal();
            }
        }
    });
}

// ==========================
// Checkout مع لودر
// ==========================
let checkoutBtn = document.querySelector("#subTotal button");
if (checkoutBtn) {
    checkoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if(cartItems.length === 0){
            showMessage("Your cart is empty!");
            return;
        }
        // عرض اللودر
        loader.style.display = "block";

        // تنفيذ الـ checkout بعد ثانية
        setTimeout(() => {
            loader.style.display = "none";

            // حفظ في History
            let checkoutHistory = JSON.parse(localStorage.getItem("checkoutHistory")) || [];
            checkoutHistory.push({date: new Date().toLocaleString(), items: cartItems});
            localStorage.setItem("checkoutHistory", JSON.stringify(checkoutHistory));

            // إفراغ الكارت
            cartItems = [];
            localStorage.setItem("cartItems", JSON.stringify(cartItems));

            // تحديث الكونتر والجدول
            updateCartTable();
            updateCartCounter();
            showMessage("Done: Checkout completed");
        }, 1000);
    });
}

// ==========================
// تحميل أولي عند فتح الصفحة
// ==========================
updateCartCounter();
updateCartTable();
