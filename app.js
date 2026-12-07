// Import Firebase SDKs from CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, serverTimestamp, deleteField } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

// ==========================================
// YOUR FIREBASE CONFIGURATION
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyC5roVwqoef-f5GlfxeJ4Ir5-olRh05Z0Y",
    authDomain: "football-talent-app.firebaseapp.com",
    projectId: "football-talent-app",
    storageBucket: "football-talent-app.firebasestorage.app",
    messagingSenderId: "1042968175565",
    appId: "1:1042968175565:web:978ce473dde234b7199a84",
    measurementId: "G-KK4KPXLL30"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const ADMIN_UID = "TU0SHfXGU3UkoMM4Ukitif00F3o2";

// ==========================================
// INTERNATIONALIZATION (i18n) DICTIONARY
// ==========================================
const translations = {
    en: {
        navHome: "Home",
        navRegister: "Register Player",
        langLabel: "Français",
        pageTitle: "Player Registration | Football Talent Hub",
        formHeading: "Player Registration Dossier",
        formSubheading: "Submit your football profile for evaluation by FIFA-licensed agents and international scouts.",
        successTitle: "Registration Saved Successfully!",
        successDesc: "Your player profile has been logged into our database pending administrative verification. To fast-track your review, please notify our agency team via WhatsApp below.",
        whatsappBtn: "Send Manual Notification via WhatsApp",
        returnHome: "Return to Directory",
        lblFullname: "Full Legal Name *",
        lblEmail: "Email Address *",
        lblPhone: "WhatsApp / Phone Number *",
        phonePrivacy: "Private: your number is visible only to the administrator, never on the public site.",
        lblNationality: "Nationality *",
        lblPosition: "Primary Position *",
        optSelectPos: "Select Position",
        lblAge: "Age *",
        lblFoot: "Preferred Foot *",
        optSelectFoot: "Select Foot",
        optLeft: "Left Foot",
        optRight: "Right Foot",
        optBoth: "Both Feet",
        lblHeight: "Height *",
        lblVideo: "Highlight Video Link (YouTube/Drive)",
        lblPhoto: "Player Passport / Action Photo *",
        lblBio: "Player Bio / Football Background History *",
        submitBtn: "Submit Player Registration",
        footerCopy: "© 2026 Football Talent Hub. All rights reserved.",
        footerSupport: "Support:",
        listingTermsHeading: "Player Profile Listing — $20.00 one time",
        listingTermsCopy: "The one-time $20.00 fee is for submitting your profile for review and possible publication. Payment is handled separately; submitting this form does not confirm payment or guarantee approval. If approved, your listing remains active until we decide to clear the system. We will notify registered players and announce it publicly before clearing profiles. The listing does not guarantee scouting, trials, or a contract. For support or more details, contact us on WhatsApp at +233 53 1919 451.",
        listingTermsConsent: "I have read and understand the $20.00 one-time listing terms above. Payment is handled separately."
    },
    fr: {
        navHome: "Accueil",
        navRegister: "Enregistrer un Joueur",
        langLabel: "English",
        pageTitle: "Enregistrement de Joueur | Hub de Talents",
        formHeading: "Dossier d'Enregistrement de Joueur",
        formSubheading: "Soumettez votre profil footballistique pour évaluation par des agents agréés FIFA et des recruteurs internationaux.",
        successTitle: "Enregistrement sauvegardé avec succès !",
        successDesc: "Votre profil de joueur a été enregistré dans notre base de données en attendant la vérification administrative. Pour accélérer votre examen, veuillez notifier notre équipe via WhatsApp ci-dessous.",
        whatsappBtn: "Envoyer une notification manuelle via WhatsApp",
        returnHome: "Retour au Répertoire",
        lblFullname: "Nom Légal Complet *",
        lblEmail: "Adresse Email *",
        lblPhone: "Numéro WhatsApp / Téléphone *",
        phonePrivacy: "Privé : votre numéro est visible uniquement par l'administrateur, jamais sur le site public.",
        lblNationality: "Nationalité *",
        lblPosition: "Poste Principal *",
        optSelectPos: "Sélectionner le Poste",
        lblAge: "Âge *",
        lblFoot: "Pied Préféré *",
        optSelectFoot: "Sélectionner le Pied",
        optLeft: "Pied Gauche",
        optRight: "Pied Droit",
        optBoth: "Les Deux Pieds",
        lblHeight: "Taille *",
        lblVideo: "Lien Vidéo Faits Saillants (YouTube/Drive)",
        lblPhoto: "Photo de Passeport / Action du Joueur *",
        lblBio: "Biographie / Historique du Parcours de Football *",
        submitBtn: "Soumettre l'Enregistrement du Joueur",
        footerCopy: "© 2026 Football Talent Hub. Tous droits réservés.",
        footerSupport: "Support :",
        listingTermsHeading: "Publication du profil du joueur — 20,00 $ une seule fois",
        listingTermsCopy: "Les frais uniques de 20,00 $ couvrent la soumission de votre profil pour examen et une éventuelle publication. Le paiement est traité séparément ; l'envoi de ce formulaire ne confirme pas le paiement et ne garantit pas l'approbation. Si votre profil est approuvé, il restera publié jusqu'à ce que nous décidions d'effacer le système. Nous informerons les joueurs inscrits et le public avant la suppression des profils. La publication ne garantit ni repérage, ni essai, ni contrat. Pour toute assistance ou information, contactez-nous sur WhatsApp au +233 53 1919 451.",
        listingTermsConsent: "J'ai lu et compris les conditions de publication uniques de 20,00 $ ci-dessus. Le paiement est traité séparément."
    }
};

let currentLang = localStorage.getItem("tcs_lang") || "en";

function updatePageLanguage() {
    const t = translations[currentLang];
    
    // Update Header / Nav
    if (document.getElementById("page-title")) document.getElementById("page-title").innerText = t.pageTitle;
    if (document.querySelector("[data-i18n='navHome']")) document.querySelector("[data-i18n='navHome']").innerText = t.navHome;
    if (document.querySelector("[data-i18n='navRegister']")) document.querySelector("[data-i18n='navRegister']").innerText = t.navRegister;
    if (document.getElementById("lang-label")) document.getElementById("lang-label").innerText = t.langLabel;

    // Update Form Headings & Success card
    if (document.getElementById("form-heading")) document.getElementById("form-heading").innerText = t.formHeading;
    if (document.getElementById("form-subheading")) document.getElementById("form-subheading").innerText = t.formSubheading;
    if (document.getElementById("success-title")) document.getElementById("success-title").innerText = t.successTitle;
    if (document.getElementById("success-desc")) document.getElementById("success-desc").innerText = t.successDesc;
    if (document.getElementById("whatsapp-btn-text")) document.getElementById("whatsapp-btn-text").innerText = t.whatsappBtn;
    if (document.getElementById("return-home-btn")) document.getElementById("return-home-btn").innerText = t.returnHome;

    // Update Form Labels & Placeholders
    if (document.getElementById("lbl-fullname")) document.getElementById("lbl-fullname").innerText = t.lblFullname;
    if (document.getElementById("lbl-email")) document.getElementById("lbl-email").innerText = t.lblEmail;
    if (document.getElementById("lbl-phone")) document.getElementById("lbl-phone").innerText = t.lblPhone;
    if (document.getElementById("phone-privacy")) document.getElementById("phone-privacy").innerText = t.phonePrivacy;
    if (document.getElementById("lbl-nationality")) document.getElementById("lbl-nationality").innerText = t.lblNationality;
    if (document.getElementById("lbl-position")) document.getElementById("lbl-position").innerText = t.lblPosition;
    if (document.getElementById("opt-select-pos")) document.getElementById("opt-select-pos").innerText = t.optSelectPos;
    if (document.getElementById("lbl-age")) document.getElementById("lbl-age").innerText = t.lblAge;
    if (document.getElementById("lbl-foot")) document.getElementById("lbl-foot").innerText = t.lblFoot;
    if (document.getElementById("opt-select-foot")) document.getElementById("opt-select-foot").innerText = t.optSelectFoot;
    if (document.getElementById("opt-left")) document.getElementById("opt-left").innerText = t.optLeft;
    if (document.getElementById("opt-right")) document.getElementById("opt-right").innerText = t.optRight;
    if (document.getElementById("opt-both")) document.getElementById("opt-both").innerText = t.optBoth;
    if (document.getElementById("lbl-height")) document.getElementById("lbl-height").innerText = t.lblHeight;
    if (document.getElementById("lbl-video")) document.getElementById("lbl-video").innerText = t.lblVideo;
    if (document.getElementById("lbl-photo")) document.getElementById("lbl-photo").innerText = t.lblPhoto;
    if (document.getElementById("lbl-bio")) document.getElementById("lbl-bio").innerText = t.lblBio;
    if (document.getElementById("submit-btn")) document.getElementById("submit-btn").innerText = t.submitBtn;

    // Update Footer
    if (document.getElementById("footer-copy")) document.getElementById("footer-copy").innerText = t.footerCopy;
    if (document.getElementById("footer-support")) document.getElementById("footer-support").innerText = t.footerSupport;
    if (document.getElementById("listing-terms-heading")) document.getElementById("listing-terms-heading").innerText = t.listingTermsHeading;
    if (document.getElementById("listing-terms-copy")) document.getElementById("listing-terms-copy").innerText = t.listingTermsCopy;
    if (document.getElementById("listing-terms-consent")) document.getElementById("listing-terms-consent").innerText = t.listingTermsConsent;
}

const langToggleBtn = document.getElementById("lang-toggle-btn");
if (langToggleBtn) {
    langToggleBtn.addEventListener("click", () => {
        currentLang = currentLang === "en" ? "fr" : "en";
        localStorage.setItem("tcs_lang", currentLang);
        updatePageLanguage();
    });
}

// Run language mapper on page load
updatePageLanguage();

// ==========================================
// 1. REGISTRATION LOGIC (register.html)
// ==========================================
const registrationForm = document.getElementById("registration-form");
const successCard = document.getElementById("success-card");
const whatsappNotifyBtn = document.getElementById("whatsapp-notify-btn");

if (registrationForm) {
    registrationForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const fullName = document.getElementById("fullName").value;
        const email = document.getElementById("email").value;
        const phone = document.getElementById("phone").value;
        const position = document.getElementById("position").value;
        const age = Number(document.getElementById("age").value);
        const preferredFoot = document.getElementById("preferredFoot").value;
        const height = document.getElementById("height").value;
        const nationality = document.getElementById("nationality").value;
        const photoFileInput = document.getElementById("photoFile");
        const highlightVideoUrl = document.getElementById("highlightVideoUrl").value;
        const bio = document.getElementById("bio").value;

        let photoUrl = "";

        if (photoFileInput && photoFileInput.files && photoFileInput.files[0]) {
            const file = photoFileInput.files[0];
            try {
                photoUrl = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = (event) => resolve(event.target.result);
                    reader.onerror = (error) => reject(error);
                    reader.readAsDataURL(file);
                });
            } catch (err) {
                console.error("Error reading file: ", err);
            }
        }

        try {
            const playerRef = await addDoc(collection(db, "players"), {
                fullName: fullName,
                position: position,
                age: age,
                preferredFoot: preferredFoot,
                height: height,
                nationality: nationality,
                photoUrl: photoUrl || "",
                highlightVideoUrl: highlightVideoUrl || "",
                bio: bio || "Grassroots prospect ready for trials and scouting evaluation.",
                listingTermsAccepted: document.getElementById("listing-terms").checked,
                listingTermsAcceptedAt: serverTimestamp(),
                status: "Pending Verification",
                createdAt: new Date()
            });

            await addDoc(collection(db, "playerContacts"), {
                playerId: playerRef.id,
                phone: phone,
                email: email,
                createdAt: serverTimestamp()
            });

            registrationForm.classList.add("hidden");
            if (successCard && whatsappNotifyBtn) {
                const msgText = currentLang === 'fr' 
                    ? `Bonjour Directeur, je viens de soumettre mon dossier d'enregistrement sur TCS Talent Hub.\n\nNom: ${fullName}\nPoste: ${position}\nTéléphone: ${phone}\n\nVeuillez examiner et approuver mon profil. Merci !`
                    : `Hello Director, I have just submitted my player registration dossier on TCS Talent Hub.\n\nName: ${fullName}\nPosition: ${position}\nPhone: ${phone}\n\nPlease review and approve my profile. Thank you!`;
                
                const whatsappMessage = encodeURIComponent(msgText);
                whatsappNotifyBtn.href = `https://wa.me/233531919451?text=${whatsappMessage}`;
                successCard.classList.remove("hidden");
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

        } catch (error) {
            console.error("Error submitting registration: ", error);
            alert(currentLang === 'fr' ? "Erreur lors de l'enregistrement. Veuillez vérifier votre connexion." : "Error saving registration to database. Please check your network connection and try again.");
        }
    });
}

// ==========================================
// 2. LANDING PAGE DIRECTORY & MODAL LOGIC (index.html)
// ==========================================
const playerGrid = document.getElementById("player-grid");
const filterPosition = document.getElementById("filter-position");
const filterFoot = document.getElementById("filter-foot");
const sortSelect = document.getElementById("sort-select");

const playerModal = document.getElementById("player-modal");
const closeModalBtn = document.getElementById("close-modal");
const modalContent = document.getElementById("modal-content");

let allVerifiedPlayers = [];

async function loadVerifiedPlayers() {
    if (!playerGrid) return;

    try {
        const querySnapshot = await getDocs(collection(db, "players"));
        allVerifiedPlayers = [];

        querySnapshot.forEach((docSnap) => {
            const player = docSnap.data();
            if (player.status === "Verified") {
                allVerifiedPlayers.push({ id: docSnap.id, ...player });
            }
        });

        applyFiltersAndSorting();
    } catch (error) {
        console.error("Error loading players: ", error);
    }
}

function renderPlayerCards(playersToDisplay) {
    if (!playerGrid) return;

    playerGrid.innerHTML = "";

    if (playersToDisplay.length === 0) {
        playerGrid.innerHTML = `
            <div class="col-span-full text-center py-12 text-slate-400">
                <p class="text-lg">No verified player profiles match your criteria.</p>
                <p class="text-sm mt-1">Try selecting different options or clear your filters.</p>
            </div>
        `;
        return;
    }

    playersToDisplay.forEach((player) => {
        let photoHtml = '';
        if (player.photoUrl && player.photoUrl.trim() !== "") {
            photoHtml = `
                <div class="h-56 w-full overflow-hidden rounded-lg mb-4 bg-slate-950 border border-slate-800">
                    <img src="${player.photoUrl}" alt="${player.fullName}" class="w-full h-full object-cover hover:scale-105 transition duration-300">
                </div>
            `;
        } else {
            photoHtml = `
                <div class="h-56 w-full flex items-center justify-center rounded-lg mb-4 bg-slate-950 border border-slate-800 text-slate-600">
                    <svg class="w-20 h-20" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                    </svg>
                </div>
            `;
        }

        const playerCard = document.createElement("div");
        playerCard.className = "bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-md flex flex-col justify-between hover:border-emerald-500/50 transition cursor-pointer";
        playerCard.innerHTML = `
            <div>
                ${photoHtml}
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h3 class="text-xl font-bold text-slate-100">${player.fullName}</h3>
                        <p class="text-emerald-400 text-sm font-semibold">${player.position} &bull; <span class="text-slate-300 font-normal">${player.preferredFoot} Foot</span></p>
                    </div>
                    <span class="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-2.5 py-1 rounded-full font-medium">Verified</span>
                </div>
                
                <div class="space-y-1.5 text-sm text-slate-300 mb-6">
                    <p><span class="text-slate-500">Age:</span> ${player.age} yrs</p>
                    <p><span class="text-slate-500">Height:</span> ${player.height}</p>
                    <p><span class="text-slate-500">Nationality:</span> ${player.nationality}</p>
                </div>
            </div>

            <button class="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2.5 rounded-lg transition text-sm border border-slate-700 text-center">
                View Full Dossier & Video
            </button>
        `;

        playerCard.addEventListener("click", () => {
            openPlayerModal(player);
        });

        playerGrid.appendChild(playerCard);
    });
}

function openPlayerModal(player) {
    if (!playerModal || !modalContent) return;

    let modalPhotoHtml = '';
    if (player.photoUrl && player.photoUrl.trim() !== "") {
        modalPhotoHtml = `<img src="${player.photoUrl}" alt="${player.fullName}" class="w-full h-72 object-cover rounded-xl border border-slate-800 mb-6">`;
    } else {
        modalPhotoHtml = `
            <div class="w-full h-48 flex items-center justify-center rounded-xl bg-slate-950 border border-slate-800 text-slate-600 mb-6">
                <svg class="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
            </div>
        `;
    }

    let videoSectionHtml = '';
    if (player.highlightVideoUrl && player.highlightVideoUrl.trim() !== "") {
        videoSectionHtml = `
            <div class="mt-6 bg-slate-950 border border-slate-800 p-4 rounded-xl">
                <h4 class="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2">Scouting Highlight Video</h4>
                <a href="${player.highlightVideoUrl}" target="_blank" class="inline-flex items-center gap-2 text-emerald-400 font-semibold hover:underline text-sm">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    Watch Match Highlights / Video Reel &rarr;
                </a>
            </div>
        `;
    }

    modalContent.innerHTML = `
        ${modalPhotoHtml}
        <div class="flex justify-between items-start mb-4">
            <div>
                <h2 class="text-2xl font-black text-slate-100">${player.fullName}</h2>
                <p class="text-emerald-400 font-semibold text-base">${player.position}</p>
            </div>
            <span class="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-3 py-1 rounded-full font-semibold">Verified Profile</span>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800 mb-6 text-sm">
            <div>
                <span class="block text-xs text-slate-500 uppercase">Age</span>
                <span class="font-bold text-slate-200">${player.age} Years</span>
            </div>
            <div>
                <span class="block text-xs text-slate-500 uppercase">Height</span>
                <span class="font-bold text-slate-200">${player.height}</span>
            </div>
            <div>
                <span class="block text-xs text-slate-500 uppercase">Preferred Foot</span>
                <span class="font-bold text-slate-200">${player.preferredFoot}</span>
            </div>
            <div>
                <span class="block text-xs text-slate-500 uppercase">Nationality</span>
                <span class="font-bold text-slate-200">${player.nationality}</span>
            </div>
        </div>

        <div class="mb-6">
            <h4 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Player Background & Scouting Profile</h4>
            <p class="text-slate-300 text-sm leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">"${player.bio}"</p>
        </div>

        ${videoSectionHtml}

        <div class="mt-8 pt-4 border-t border-slate-800 flex flex-col md:flex-row gap-3">
            <a href="https://wa.me/233531919451?text=${encodeURIComponent(`Hello TCS Talent Hub, I am interested in ${player.fullName}. Please verify my interest and connect me with this player.`)}" target="_blank" rel="noopener noreferrer"
               class="flex-1 text-center bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 rounded-xl transition text-sm shadow-lg shadow-emerald-500/20">
                Contact Admin to Verify Interest
            </a>
        </div>
    `;

    playerModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

function closePlayerModal() {
    if (!playerModal) return;
    playerModal.classList.add("hidden");
    document.body.style.overflow = "auto";
}

if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closePlayerModal);
}

if (playerModal) {
    playerModal.addEventListener("click", (e) => {
        if (e.target === playerModal) {
            closePlayerModal();
        }
    });
}

function parseHeightInCm(heightStr) {
    if (!heightStr) return 0;
    const match = heightStr.match(/(\d+(\.\d+)?)/);
    if (!match) return 0;
    let val = parseFloat(match[0]);
    if (val < 3) val = val * 100;
    return val;
}

function applyFiltersAndSorting() {
    const selectedPosition = filterPosition ? filterPosition.value.trim() : "";
    const selectedFoot = filterFoot ? filterFoot.value.trim() : "";
    const sortValue = sortSelect ? sortSelect.value : "recent";

    let filtered = allVerifiedPlayers.filter(player => {
        const matchesPosition = selectedPosition === "" || (player.position && player.position.includes(selectedPosition));
        const matchesFoot = selectedFoot === "" || (player.preferredFoot && player.preferredFoot.toLowerCase() === selectedFoot.toLowerCase());
        return matchesPosition && matchesFoot;
    });

    filtered.sort((a, b) => {
        if (sortValue === "age-asc") {
            return (a.age || 0) - (b.age || 0);
        } else if (sortValue === "age-desc") {
            return (b.age || 0) - (a.age || 0);
        } else if (sortValue === "height-desc") {
            return parseHeightInCm(b.height) - parseHeightInCm(a.height);
        } else {
            const timeA = a.createdAt && a.createdAt.seconds ? a.createdAt.seconds : 0;
            const timeB = b.createdAt && b.createdAt.seconds ? b.createdAt.seconds : 0;
            return timeB - timeA;
        }
    });

    renderPlayerCards(filtered);
}

if (filterPosition) {
    filterPosition.addEventListener("change", applyFiltersAndSorting);
}
if (filterFoot) {
    filterFoot.addEventListener("change", applyFiltersAndSorting);
}
if (sortSelect) {
    sortSelect.addEventListener("change", applyFiltersAndSorting);
}

loadVerifiedPlayers();

// ==========================================
// TRANSFER ANNOUNCEMENTS (index.html / admin.html)
// ==========================================
const windowAnnouncementList = document.getElementById("window-announcement-list");
const dealAnnouncementList = document.getElementById("deal-announcement-list");
const announcementForm = document.getElementById("announcement-form");
const announcementType = document.getElementById("announcement-type");
const windowFields = document.getElementById("window-fields");
const windowEventFields = document.getElementById("window-event-fields");
const windowEvent = document.getElementById("window-event");
const windowLabel = document.getElementById("window-label");
const windowDate = document.getElementById("window-date");
const dealFields = document.getElementById("deal-fields");
const dealPlayerName = document.getElementById("deal-player-name");
const dealOldTeam = document.getElementById("deal-old-team");
const dealNewTeam = document.getElementById("deal-new-team");
const adminAnnouncementList = document.getElementById("admin-announcement-list");
const announcementFormStatus = document.getElementById("announcement-form-status");
const announcementSubmit = document.getElementById("announcement-submit");

function formatAnnouncementDate(value) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-GH", { day: "numeric", month: "long", year: "numeric" });
}

function createMalePlayerIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("h-10", "w-10");

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z");
    svg.appendChild(path);
    return svg;
}

function getAnnouncementCreatedAt(announcement) {
    return announcement.createdAt && announcement.createdAt.seconds
        ? announcement.createdAt.seconds
        : 0;
}

function createAnnouncementCard(announcement) {
    const card = document.createElement("article");
    card.className = "bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-md";

    if (announcement.type === "deal") {
        const heading = document.createElement("h3");
        heading.className = "text-lg font-bold text-slate-100";
        heading.textContent = announcement.playerName || "Player";

        const transfer = document.createElement("div");
        transfer.className = "mt-3 flex items-center gap-3 text-sm";

        const icon = document.createElement("div");
        icon.className = "h-16 w-16 shrink-0 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 flex items-center justify-center";
        icon.appendChild(createMalePlayerIcon());

        const teams = document.createElement("div");
        teams.className = "min-w-0";
        const from = document.createElement("p");
        from.className = "text-slate-400 truncate";
        from.textContent = `From: ${announcement.oldTeam || "—"}`;
        const to = document.createElement("p");
        to.className = "text-emerald-400 font-semibold truncate";
        to.textContent = `To: ${announcement.newTeam || "—"}`;
        teams.append(from, to);
        transfer.append(icon, teams);
        card.append(heading, transfer);
    } else {
        const eventName = announcement.event === "closing"
            ? "Transfer window closes"
            : "Transfer window opens";
        const eventHeading = document.createElement("h3");
        eventHeading.className = "text-lg font-bold text-slate-100";
        eventHeading.textContent = eventName;

        const label = document.createElement("p");
        label.className = "mt-2 text-sm text-slate-300";
        label.textContent = announcement.windowLabel || "Ghana Premier League";

        const date = document.createElement("p");
        date.className = "mt-3 text-sm font-semibold text-emerald-400";
        date.textContent = formatAnnouncementDate(announcement.eventDate);
        card.append(eventHeading, label, date);
    }

    return card;
}

function renderAnnouncementGroup(container, announcements, emptyMessage) {
    container.replaceChildren();
    if (announcements.length === 0) {
        const message = document.createElement("p");
        message.className = "col-span-full text-sm text-slate-400";
        message.textContent = emptyMessage;
        container.appendChild(message);
        return;
    }

    announcements.forEach((announcement) => {
        container.appendChild(createAnnouncementCard(announcement));
    });
}

function renderAnnouncements(announcements) {
    if (!windowAnnouncementList || !dealAnnouncementList) return;

    const windows = announcements.filter((announcement) => announcement.type === "window");
    const deals = announcements.filter((announcement) => announcement.type === "deal");

    renderAnnouncementGroup(windowAnnouncementList, windows, "No transfer-window updates have been announced.");
    renderAnnouncementGroup(dealAnnouncementList, deals, "No completed deals have been announced.");
}

async function loadAnnouncements() {
    if (!windowAnnouncementList || !dealAnnouncementList) return;

    try {
        const snapshot = await getDocs(collection(db, "announcements"));
        const announcements = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data()
        }));
        announcements.sort((a, b) => getAnnouncementCreatedAt(b) - getAnnouncementCreatedAt(a));
        renderAnnouncements(announcements);
    } catch (error) {
        console.error("Error loading transfer announcements: ", error);
        windowAnnouncementList.textContent = "Transfer windows could not be loaded. Please try again later.";
        dealAnnouncementList.textContent = "Completed deals could not be loaded. Please try again later.";
    }
}

function syncAnnouncementFormFields() {
    if (!announcementType || !windowFields || !dealFields) return;
    const isDeal = announcementType.value === "deal";

    windowFields.classList.toggle("hidden", isDeal);
    windowEventFields.classList.toggle("hidden", isDeal);
    dealFields.classList.toggle("hidden", !isDeal);
    dealFields.classList.toggle("grid", isDeal);

    [windowEvent, windowLabel, windowDate].forEach((input) => {
        if (!input) return;
        input.disabled = isDeal;
        input.required = !isDeal;
    });
    [dealPlayerName, dealOldTeam, dealNewTeam].forEach((input) => {
        if (!input) return;
        input.disabled = !isDeal;
        input.required = isDeal;
    });
}

if (announcementType) {
    announcementType.addEventListener("change", syncAnnouncementFormFields);
    syncAnnouncementFormFields();
}

if (announcementForm) {
    announcementForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!announcementType || !announcementSubmit || !announcementFormStatus) return;

        const isDeal = announcementType.value === "deal";
        const announcement = isDeal
            ? {
                type: "deal",
                playerName: dealPlayerName.value.trim(),
                oldTeam: dealOldTeam.value.trim(),
                newTeam: dealNewTeam.value.trim()
            }
            : {
                type: "window",
                event: windowEvent.value,
                windowLabel: windowLabel.value.trim(),
                eventDate: windowDate.value
            };

        announcementSubmit.disabled = true;
        announcementFormStatus.textContent = "Publishing update...";
        try {
            await addDoc(collection(db, "announcements"), {
                ...announcement,
                createdAt: serverTimestamp()
            });
            announcementForm.reset();
            syncAnnouncementFormFields();
            announcementFormStatus.textContent = "Update published on the public site.";
            await loadAdminAnnouncements();
        } catch (error) {
            console.error("Error publishing transfer update: ", error);
            announcementFormStatus.textContent = "The update could not be published. Please check the connection and try again.";
        } finally {
            announcementSubmit.disabled = false;
        }
    });
}

async function loadAdminAnnouncements() {
    if (!adminAnnouncementList) return;

    try {
        const snapshot = await getDocs(collection(db, "announcements"));
        const announcements = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data()
        }));
        announcements.sort((a, b) => getAnnouncementCreatedAt(b) - getAnnouncementCreatedAt(a));
        adminAnnouncementList.replaceChildren();

        if (announcements.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "text-slate-400 text-sm";
            emptyMessage.textContent = "No transfer updates have been published.";
            adminAnnouncementList.appendChild(emptyMessage);
            return;
        }

        announcements.forEach((announcement) => {
            const row = document.createElement("div");
            row.className = "bg-slate-950 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3";

            const summary = document.createElement("div");
            const title = document.createElement("p");
            title.className = "font-semibold text-slate-100";
            const detail = document.createElement("p");
            detail.className = "text-sm text-slate-400 mt-1";

            if (announcement.type === "deal") {
                title.textContent = announcement.playerName || "Player transfer";
                detail.textContent = `${announcement.oldTeam || "—"} → ${announcement.newTeam || "—"}`;
            } else {
                title.textContent = announcement.event === "closing"
                    ? "Transfer window closes"
                    : "Transfer window opens";
                const formattedDate = formatAnnouncementDate(announcement.eventDate);
                detail.textContent = [announcement.windowLabel, formattedDate].filter(Boolean).join(" · ");
            }
            summary.append(title, detail);

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-announcement-btn bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-semibold px-4 py-2 rounded-lg text-sm transition w-full md:w-auto";
            deleteButton.dataset.id = announcement.id;
            deleteButton.textContent = "Delete update";
            row.append(summary, deleteButton);
            adminAnnouncementList.appendChild(row);
        });

        adminAnnouncementList.querySelectorAll(".delete-announcement-btn").forEach((button) => {
            button.addEventListener("click", async () => {
                const id = button.dataset.id;
                if (!id || !confirm("Delete this transfer update from the public site?")) return;
                button.disabled = true;
                try {
                    await deleteDoc(doc(db, "announcements", id));
                    await loadAdminAnnouncements();
                } catch (error) {
                    console.error("Error deleting transfer update: ", error);
                    alert("The update could not be deleted. Please try again.");
                    button.disabled = false;
                }
            });
        });
    } catch (error) {
        console.error("Error loading admin transfer updates: ", error);
        adminAnnouncementList.textContent = "Published updates could not be loaded.";
    }
}

loadAnnouncements();

// ==========================================
// 3. ADMIN DASHBOARD LOGIC (admin.html)
// ==========================================
const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("login-section");
const dashboardSection = document.getElementById("dashboard-section");
const logoutBtn = document.getElementById("logout-btn");
const adminPlayerList = document.getElementById("admin-player-list");
const adminVerifiedList = document.getElementById("admin-verified-list");

if (loginForm) {
    const loginStatus = document.getElementById("login-status");
    const loginSubmit = loginForm.querySelector("button[type='submit']");
    let dashboardLoaded = false;

    const showAdminDashboard = () => {
        loginSection.classList.add("hidden");
        dashboardSection.classList.remove("hidden");
        if (!dashboardLoaded) {
            dashboardLoaded = true;
            loadAdminDashboardData();
            loadAdminAnnouncements();
        }
    };

    onAuthStateChanged(auth, async (user) => {
        if (!user) {
            dashboardLoaded = false;
            dashboardSection.classList.add("hidden");
            loginSection.classList.remove("hidden");
            return;
        }

        if (user.uid !== ADMIN_UID) {
            if (loginStatus) loginStatus.textContent = "This account is not authorized to access the admin dashboard.";
            try {
                await signOut(auth);
            } catch (error) {
                console.error("Error signing out unauthorized user: ", error);
            }
            return;
        }

        showAdminDashboard();
    });

    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!loginStatus || !loginSubmit) return;
        loginStatus.textContent = "Signing in...";
        loginSubmit.disabled = true;

        try {
            const email = document.getElementById("admin-email").value.trim();
            const password = document.getElementById("admin-password").value;
            const credential = await signInWithEmailAndPassword(auth, email, password);
            document.getElementById("admin-password").value = "";

            if (credential.user.uid !== ADMIN_UID) {
                await signOut(auth);
                loginStatus.textContent = "This account is not authorized to access the admin dashboard.";
            } else {
                loginStatus.textContent = "";
            }
        } catch (error) {
            console.error("Error signing in to admin dashboard: ", error);
            loginStatus.textContent = error.code === "auth/operation-not-allowed"
                ? "Email/Password sign-in is disabled. Enable it in Firebase Authentication settings."
                : "Sign-in failed. Check your email and password, then try again.";
        } finally {
            loginSubmit.disabled = false;
        }
    });

    logoutBtn.addEventListener("click", async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error locking admin dashboard: ", error);
            alert("Could not sign out. Please try again.");
        }
    });
}

async function loadAdminDashboardData() {
    if (!adminPlayerList || !adminVerifiedList) return;

    try {
        const querySnapshot = await getDocs(collection(db, "players"));
        const contactsSnapshot = await getDocs(collection(db, "playerContacts"));
        const contactsByPlayerId = new Map();
        contactsSnapshot.forEach((contactSnap) => {
            const contact = contactSnap.data();
            if (contact.playerId) {
                contactsByPlayerId.set(contact.playerId, contact);
            }
        });

        for (const docSnap of querySnapshot.docs) {
            const player = docSnap.data();
            const hasLegacyContact = (typeof player.phone === "string" && player.phone.trim()) || (typeof player.email === "string" && player.email.trim());
            if (!hasLegacyContact) continue;
            if (!contactsByPlayerId.has(docSnap.id)) {
                await addDoc(collection(db, "playerContacts"), {
                    playerId: docSnap.id,
                    phone: typeof player.phone === "string" ? player.phone : "",
                    email: typeof player.email === "string" ? player.email : "",
                    createdAt: serverTimestamp()
                });
            }
            await updateDoc(doc(db, "players", docSnap.id), {
                phone: deleteField(),
                email: deleteField()
            });
        }

        adminPlayerList.innerHTML = "";
        adminVerifiedList.innerHTML = "";
        let pendingCount = 0;
        let verifiedCount = 0;

        querySnapshot.forEach((docSnap) => {
            const player = docSnap.data();
            const playerId = docSnap.id;
            const contact = contactsByPlayerId.get(playerId);
            const privatePhone = contact && contact.phone ? contact.phone : "Not available";
            const privateEmail = contact && contact.email ? contact.email : "";

            let thumbHtml = player.photoUrl ? `<img src="${player.photoUrl}" class="w-12 h-12 object-cover rounded-lg border border-slate-700">` : `<div class="w-12 h-12 bg-slate-900 rounded-lg border border-slate-700 flex items-center justify-center text-slate-500"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg></div>`;

            if (player.status === "Pending Verification") {
                pendingCount++;
                const row = document.createElement("div");
                row.className = "bg-slate-950 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4";
                row.innerHTML = `
                    <div class="flex items-center gap-3">
                        ${thumbHtml}
                        <div>
                            <h3 class="font-bold text-lg text-slate-100">${player.fullName} <span class="text-emerald-400 text-sm">(${player.position} - ${player.preferredFoot} Foot)</span></h3>
                            <p class="text-xs text-slate-400">Phone: ${privatePhone}${privateEmail ? ` | Email: ${privateEmail}` : ""} | Age: ${player.age} | Nat: ${player.nationality}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 w-full md:w-auto">
                        <button data-id="${playerId}" class="approve-btn flex-1 md:flex-none bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm transition">
                            Approve
                        </button>
                        <button data-id="${playerId}" class="delete-btn flex-1 md:flex-none bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-semibold px-4 py-2 rounded-lg text-sm transition">
                            Delete
                        </button>
                    </div>
                `;
                adminPlayerList.appendChild(row);
            } else if (player.status === "Verified") {
                verifiedCount++;
                const row = document.createElement("div");
                row.className = "bg-slate-950 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4";
                row.innerHTML = `
                    <div class="flex items-center gap-3">
                        ${thumbHtml}
                        <div>
                            <h3 class="font-bold text-lg text-slate-100">${player.fullName} <span class="text-emerald-400 text-sm">(${player.position} - ${player.preferredFoot} Foot)</span></h3>
                            <p class="text-xs text-slate-400">Phone: ${privatePhone}${privateEmail ? ` | Email: ${privateEmail}` : ""} | Age: ${player.age} | Nat: ${player.nationality}</p>
                        </div>
                    </div>
                    <button data-id="${playerId}" class="delete-verified-btn bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-semibold px-4 py-2 rounded-lg text-sm transition w-full md:w-auto">
                        Remove / Delete Profile
                    </button>
                `;
                adminVerifiedList.appendChild(row);
            }
        });

        if (pendingCount === 0) {
            adminPlayerList.innerHTML = `<p class="text-slate-400 text-sm py-4 text-center">No pending registrations waiting for review.</p>`;
        }
        if (verifiedCount === 0) {
            adminVerifiedList.innerHTML = `<p class="text-slate-400 text-sm py-4 text-center">No active verified players on the directory.</p>`;
        }

        document.querySelectorAll(".approve-btn").forEach((button) => {
            button.addEventListener("click", async (e) => {
                await approvePlayer(e.target.getAttribute("data-id"));
            });
        });

        document.querySelectorAll(".delete-btn, .delete-verified-btn").forEach((button) => {
            button.addEventListener("click", async (e) => {
                await deletePlayer(e.target.getAttribute("data-id"));
            });
        });

    } catch (error) {
        console.error("Error loading admin data: ", error);
    }
}

async function approvePlayer(id) {
    try {
        const playerDocRef = doc(db, "players", id);
        await updateDoc(playerDocRef, {
            status: "Verified"
        });

        alert("Player approved and verified successfully!");
        loadAdminDashboardData();
    } catch (error) {
        console.error("Error updating document: ", error);
        alert("Failed to verify player.");
    }
}

async function deletePlayer(id) {
    if (confirm("Are you sure you want to delete this player profile completely?")) {
        try {
            await deleteDoc(doc(db, "players", id));
            alert("Player profile deleted successfully.");
            loadAdminDashboardData();
        } catch (error) {
            console.error("Error deleting document: ", error);
            alert("Failed to delete player profile.");
        }
    }
}