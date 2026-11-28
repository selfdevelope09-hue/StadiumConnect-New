import { getApp, getApps, initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyAzorBcavy3e12mTbGKgUud-Mm-TxnnZIM",
    authDomain: "stadiumconnect-8fecb.firebaseapp.com",
    projectId: "stadiumconnect-8fecb",
    storageBucket: "stadiumconnect-8fecb.firebasestorage.app",
    messagingSenderId: "458108198578",
    appId: "1:458108198578:web:83d83646f0e24e718b73ab"
};

const app = getApps().some(({ name }) => name === "[DEFAULT]")
    ? getApp()
    : initializeApp(firebaseConfig);
const auth = getAuth(app);
let currentAccountName = "";
const staffPages = new Set([
    "admin-login.html",
    "admin-vendors.html",
    "admin.html",
    "agent-dashboard.html",
    "agent-login.html",
    "agent-management.html",
    "analytics.html",
    "booking-analytics.html",
    "developer-login.html",
    "developer-panel.html",
    "owner-dashboard.html",
    "owner-login.html",
    "stadium-management.html",
    "super-admin.html",
    "vendor-dashboard.html",
    "vendor-login.html",
    "vendor-management.html"
]);

function ensureBrandAssets() {
    const brands = new Set(document.querySelectorAll(".logo, header .brand, .header .brand, .auth-brand"));

    brands.forEach((brand) => {
        if (brand.querySelector("img")) return;

        const logo = document.createElement("img");
        logo.src = "web-logo.png";
        logo.alt = "StadiumConnect";
        logo.width = 34;
        logo.height = 34;
        logo.style.cssText = "width:34px;height:34px;object-fit:contain;border-radius:8px;flex:0 0 34px;margin-right:8px";
        brand.prepend(logo);
    });

    if (!document.querySelector(".logo, .brand, .vendor-site-brand, .footer-brand, .auth-brand")) {
        const brandedHeading = [...document.querySelectorAll("header h1, header h2, .header h1, .header h2")]
            .find((heading) => heading.textContent.includes("StadiumConnect"));

        if (brandedHeading) {
            const logo = document.createElement("img");
            logo.src = "web-logo.png";
            logo.alt = "StadiumConnect";
            logo.width = 34;
            logo.height = 34;
            logo.style.cssText = "width:34px;height:34px;object-fit:contain;vertical-align:middle;margin-right:8px";
            brandedHeading.prepend(logo);
        } else {
            const brand = document.createElement("a");
            brand.className = "site-global-brand";
            brand.href = "home.html";
            brand.setAttribute("aria-label", "StadiumConnect home");
            brand.innerHTML = '<img src="web-logo.png" alt=""><span>StadiumConnect</span>';

            const brandHost = document.querySelector("header, .header, .top")
                || document.querySelector(".login-box, .container, .card")
                || document.body;
            brandHost.prepend(brand);
        }
    }

    if (!document.getElementById("site-auth-ui-style")) {
        const style = document.createElement("style");
        style.id = "site-auth-ui-style";
        style.textContent = `
            .site-global-brand{display:inline-flex;align-items:center;gap:9px;margin:0 0 16px;color:#183150;font-weight:800;text-decoration:none}
            .site-global-brand img{width:36px;height:36px;object-fit:contain;border-radius:9px}
            .site-account-link{display:inline-flex!important;align-items:center;justify-content:center;max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-decoration:none;font-weight:700}
            .site-account-floating{position:fixed;top:14px;right:16px;z-index:1100;padding:10px 15px;border:1px solid #dfe7f1;border-radius:999px;background:#fff;color:#183150;box-shadow:0 5px 18px rgba(20,38,63,.12)}
            @media(max-width:480px){.site-account-floating{top:10px;right:10px;max-width:145px;padding:8px 11px;font-size:12px}}
        `;
        document.head.append(style);
    }

    if (!document.querySelector('link[rel="icon"]')) {
        const icon = document.createElement("link");
        icon.rel = "icon";
        icon.type = "image/png";
        icon.href = "web-logo.png";
        document.head.append(icon);
    }
}

function accountLabel(user) {
    const sameAccount = user.email
        && localStorage.getItem("userEmail")?.toLowerCase() === user.email.toLowerCase();
    const savedName = sameAccount ? localStorage.getItem("userName")?.trim() : "";
    return user.displayName?.trim() || savedName || user.email?.split("@")[0] || "My account";
}

function setAccountLink(element, name) {
    element.textContent = name;
    element.href = "dashboard.html";
    element.dataset.siteAuthLink = "true";
    element.classList.add("site-account-link");
    element.setAttribute("aria-label", `Open account for ${name}`);
    element.title = name;
}

function updateSignedInUI(user) {
    const name = accountLabel(user);
    const firstName = name.split(/\s+/)[0];
    currentAccountName = name;

    document.querySelectorAll("#userName, [data-site-user-name]").forEach((element) => {
        element.textContent = name;
    });
    document.querySelectorAll("#userGreeting, [data-site-user-first-name]").forEach((element) => {
        element.textContent = firstName;
    });
    document.querySelectorAll("#userEmail, [data-site-user-email]").forEach((element) => {
        element.textContent = user.email || "";
    });

    if (["stadium-booking.html", "stadium-booking-3d.html"].includes(location.pathname.split("/").pop())) {
        const fullName = document.getElementById("fullName");
        const email = document.getElementById("email");
        if (fullName && !fullName.value) fullName.value = name;
        if (email && !email.value && user.email) email.value = user.email;
    }

    const headers = new Set(document.querySelectorAll("header, .header"));
    headers.forEach((header) => {
        let accountLinkFound = Boolean(header.querySelector("#userName"));

        header.querySelectorAll('a[href="login.html"], a[href="./login.html"], a[data-site-auth-link="true"]').forEach((link) => {
            setAccountLink(link, name);
            accountLinkFound = true;
        });

        header.querySelectorAll('button[onclick*="login.html"], button[data-site-auth-button="true"]').forEach((button) => {
            button.textContent = name;
            button.removeAttribute("onclick");
            button.onclick = () => {
                location.href = "dashboard.html";
            };
            button.dataset.siteAuthButton = "true";
            button.classList.add("site-account-link");
            button.setAttribute("aria-label", `Open account for ${name}`);
            accountLinkFound = true;
        });

        header.querySelectorAll('a[href="register.html"], a[href="./register.html"]').forEach((link) => {
            const label = link.textContent.trim().toLowerCase();
            if (label === "join as vendor" || label.includes("vendor")) return;
            link.hidden = true;
            link.dataset.siteAuthHidden = "true";
        });

        header.querySelectorAll('button[onclick*="register.html"]').forEach((button) => {
            button.hidden = true;
            button.dataset.siteAuthHidden = "true";
        });
        header.querySelectorAll('[data-site-auth-hidden="true"]').forEach((element) => {
            element.hidden = true;
        });

        if (!accountLinkFound && !staffPages.has(location.pathname.split("/").pop())) {
            const account = document.createElement("a");
            account.className = "site-account-link";
            account.dataset.siteInjectedAccount = "true";
            account.href = "dashboard.html";
            account.textContent = name;
            account.title = name;
            account.setAttribute("aria-label", `Open account for ${name}`);
            const actions = header.querySelector(".header-actions") || header;
            actions.append(account);
        }
    });

    if (!headers.size && !staffPages.has(location.pathname.split("/").pop())) {
        let account = document.getElementById("site-floating-account");
        if (!account) {
            account = document.createElement("a");
            account.id = "site-floating-account";
            account.className = "site-account-link site-account-floating";
            account.dataset.siteInjectedAccount = "true";
            account.href = "dashboard.html";
            account.setAttribute("aria-label", `Open account for ${name}`);
            document.body.append(account);
        }
        account.textContent = name;
        account.title = name;
    }
}

function updateSignedOutUI() {
    if (currentAccountName) {
        document.querySelectorAll("#userName, [data-site-user-name]").forEach((element) => {
            if (element.textContent === currentAccountName) element.textContent = "Guest";
        });
        document.querySelectorAll("#userGreeting, [data-site-user-first-name]").forEach((element) => {
            if (element.textContent === currentAccountName.split(/\s+/)[0]) element.textContent = "User";
        });
        document.querySelectorAll("#userEmail, [data-site-user-email]").forEach((element) => {
            element.textContent = "";
        });
    }

    document.querySelectorAll('a[data-site-auth-link="true"]').forEach((link) => {
        link.textContent = "Login";
        link.href = "login.html";
        link.removeAttribute("aria-label");
        link.removeAttribute("title");
        link.classList.remove("site-account-link");
        delete link.dataset.siteAuthLink;
    });
    document.querySelectorAll('button[data-site-auth-button="true"]').forEach((button) => {
        button.textContent = "Login";
        button.onclick = null;
        button.setAttribute("onclick", "location.href='login.html'");
        button.removeAttribute("aria-label");
        button.classList.remove("site-account-link");
        delete button.dataset.siteAuthButton;
    });
    document.querySelectorAll('[data-site-auth-hidden="true"]').forEach((element) => {
        element.hidden = false;
        delete element.dataset.siteAuthHidden;
    });
    document.querySelectorAll('[data-site-injected-account="true"]').forEach((element) => element.remove());
    currentAccountName = "";
}

ensureBrandAssets();

onAuthStateChanged(auth, (user) => {
    if (user) updateSignedInUI(user);
    else updateSignedOutUI();
}, (error) => {
    console.error("Unable to load the signed-in StadiumConnect account state.", error);
});
