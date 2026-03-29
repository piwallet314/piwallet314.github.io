// Configuration
const scopes = ['username', 'payments'];
const BACKEND_URL = "https://YOUR-BACKEND-URL.com"; // استبدل هذا برابط السيرفر الخاص بك

// UI Elements
const btnAuth = document.getElementById('btn-auth');
const btnFetch = document.getElementById('btn-fetch');
const btnPay = document.getElementById('btn-pay');
const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const piUsername = document.getElementById('pi-username');
const ghUsernameInput = document.getElementById('github-username');
const ghResult = document.getElementById('github-result');
const ghAvatar = document.getElementById('gh-avatar');
const ghName = document.getElementById('gh-name');
const ghBio = document.getElementById('gh-bio');
const statusMsg = document.getElementById('status-message');

// Initialize Pi SDK
try {
    window.Pi.init({ version: "2.0", sandbox: true });
} catch (e) {
    console.error("Pi SDK could not be initialized. Make sure you are in Pi Browser.");
    showMessage("الرجاء فتح التطبيق داخل متصفح Pi", "error");
}

// Authentication Flow
btnAuth.addEventListener('click', async () => {
    try {
        const auth = await window.Pi.authenticate(scopes, onIncompletePaymentFound);
        console.log("Authenticated:", auth);
        
        piUsername.textContent = `مرحباً، ${auth.user.username}`;
        authSection.classList.add('hidden');
        appSection.classList.remove('hidden');
        showMessage("تم تسجيل الدخول بنجاح", "success");
    } catch (err) {
        console.error(err);
        showMessage("فشل تسجيل الدخول", "error");
    }
});

// GitHub Fetch Logic
btnFetch.addEventListener('click', async () => {
    const username = ghUsernameInput.value.trim();
    if (!username) {
        showMessage("يرجى إدخال اسم المستخدم", "error");
        return;
    }

    try {
        btnFetch.disabled = true;
        btnFetch.textContent = "...";
        
        const response = await fetch(`https://api.github.com/users/${username}`);
        if (!response.ok) throw new Error("المستخدم غير موجود");
        
        const data = await response.json();
        
        ghAvatar.src = data.avatar_url;
        ghName.textContent = data.name || data.login;
        ghBio.textContent = data.bio || "لا يوجد وصف متوفر";
        
        ghResult.classList.remove('hidden');
        showMessage("تم جلب البيانات بنجاح", "success");
    } catch (err) {
        showMessage(err.message, "error");
        ghResult.classList.add('hidden');
    } finally {
        btnFetch.disabled = false;
        btnFetch.textContent = "جلب البيانات";
    }
});

// Pi Payment Logic
btnPay.addEventListener('click', async () => {
    const paymentData = {
        amount: 1.0,
        memo: "ربط حساب GitHub",
        metadata: { github_username: ghUsernameInput.value }
    };

    const callbacks = {
        onReadyForServerApproval: async (paymentId) => {
            console.log("Ready for approval:", paymentId);
            showMessage("بانتظار موافقة السيرفر...", "success");
            
            // استدعاء السيرفر الخاص بك للموافقة
            await fetch(`${BACKEND_URL}/approve`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paymentId })
            });
        },
        onReadyForServerCompletion: async (paymentId, txid) => {
            console.log("Ready for completion:", paymentId, txid);
            showMessage("إتمام العملية...", "success");

            // استدعاء السيرفر لإتمام العملية
            await fetch(`${BACKEND_URL}/complete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paymentId, txid })
            });
            
            showMessage("تمت العملية بنجاح!", "success");
        },
        onCancel: (paymentId) => {
            console.log("Cancelled:", paymentId);
            showMessage("تم إلغاء العملية", "error");
        },
        onError: (error, payment) => {
            console.error(error);
            showMessage("حدث خطأ في الدفع", "error");
        }
    };

    try {
        await window.Pi.createPayment(paymentData, callbacks);
    } catch (err) {
        console.error(err);
        showMessage("فشل إنشاء طلب الدفع", "error");
    }
});

// Helpers
function onIncompletePaymentFound(payment) {
    console.log("Incomplete payment found:", payment);
};

function showMessage(msg, type) {
    statusMsg.textContent = msg;
    statusMsg.className = `status-msg ${type}`;
    setTimeout(() => {
        statusMsg.textContent = "";
    }, 5000);
}
