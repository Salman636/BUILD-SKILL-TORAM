// Inti Combo Set. Butuh: comboSkills.js (data `skills`) dimuat lebih dulu.

const IMG = {
    attrOff: "/IMG/SKILL/back-off.png",
    slot1: "/IMG/COMBO/background1.png",
    slot2: "/IMG/COMBO/background2.png",
    slotFilled: "/IMG/COMBO/background3.png",
};

const popup = document.getElementById("popup");
const attrPopup = document.getElementById("attrPopup");
const combosContainer = document.getElementById("combos-container");

let comboCount = 0;
let activeComboId = null; // combo yang sedang diatur di popup
let activeSkillSlot = null; // slot popup yang sedang dipilih untuk diberi attribute

const popupSlots = () => [...document.querySelectorAll(".combo-display .display-skill")];
const listImages = () => document.querySelectorAll(".canvasContainer img");
const isPlaceholder = (img) => img.src.includes("background");

// ===================== MENU & CONTAINER SKILL =====================
// Container tiap skill dibuat otomatis dari menu: <li><a href="#Nama">Judul</a></li>
const skillImgBox = document.querySelector(".skill-img");
document.querySelectorAll("#skillList a").forEach((link) => {
    const id = link.getAttribute("href").substring(1);
    if (!id || document.getElementById("canvas_" + id)) return;

    const container = document.createElement("div");
    container.id = "canvas_" + id;
    container.className = "canvasContainer";
    container.innerHTML = "<h3></h3>";
    container.firstChild.textContent = link.textContent.trim();
    skillImgBox.appendChild(container);
});

const links = document.querySelectorAll("#skillList a");
const containers = document.querySelectorAll(".canvasContainer");
const COMBO_BUILD_STORAGE_KEY = "toramBuildSkillSelection";
let comboSkillSource = "all";
let selectedSkillCategory = "all";
let savedBuildSkillSelection = readBuildSkillSelection();

function readBuildSkillSelection() {
    try {
        const saved = JSON.parse(localStorage.getItem(COMBO_BUILD_STORAGE_KEY) || "null");
        return saved && saved.skills && typeof saved.skills === "object" ? saved.skills : {};
    } catch (error) {
        console.warn("Data Build Skill tidak dapat dibaca:", error);
        return {};
    }
}

function normalizeSkillSrc(src) {
    if (!src) return "";
    try {
        return new URL(src, window.location.origin).pathname;
    } catch (_) {
        return String(src).split("?")[0];
    }
}

function getComboSkillsForCategory(category) {
    const categorySkills = skills[category] || [];
    if (comboSkillSource !== "build") return categorySkills;

    return categorySkills.filter((skill) => {
        const src = normalizeSkillSrc(skill.src);
        return Number(savedBuildSkillSelection[src] || savedBuildSkillSelection[skill.src] || 0) > 0;
    });
}

function updateBuildSkillCount() {
    const count = Object.values(savedBuildSkillSelection)
        .filter((level) => Number(level) > 0).length;
    const label = document.getElementById("buildSkillCount");
    if (label) label.textContent = `${count} skill tersedia dari Build`;
}

function refreshVisibleComboSkills() {
    const query = document.getElementById("searchInput")?.value.trim() || "";
    if (query) {
        document.getElementById("searchInput").dispatchEvent(new Event("input", { bubbles: true }));
        return;
    }
    renderVisibleComboSkills();
}

window.getComboSkillsForCategory = getComboSkillsForCategory;

const comboSkillSourceSelect = document.getElementById("comboSkillSource");
comboSkillSourceSelect?.addEventListener("change", () => {
    comboSkillSource = comboSkillSourceSelect.value;
    refreshVisibleComboSkills();
});

document.getElementById("refreshBuildSkills")?.addEventListener("click", () => {
    savedBuildSkillSelection = readBuildSkillSelection();
    updateBuildSkillCount();
    refreshVisibleComboSkills();
});
updateBuildSkillCount();

// Klik kategori di sisi kiri untuk memfilter daftar skill di sisi kanan.
document.querySelectorAll("#skillList a").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        selectedSkillCategory = link.getAttribute("href").slice(1);
        const search = document.getElementById("searchInput");
        if (search) search.value = "";
        document.querySelector(".skill-img")?.classList.remove("searching");
        document.querySelectorAll("#skillList a").forEach((item) => item.classList.toggle("selected", item === link));
        renderVisibleComboSkills();
    });
});

// ===================== HELPER TAMPILAN SKILL =====================
function createSkillList(className) {
    const list = document.createElement("div");
    list.classList.add(className);
    Object.assign(list.style, { display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" });
    return list;
}

// Satu baris skill: ikon + isi (nama / nama dengan label)
function createSkillRow(skill, content) {
    const item = document.createElement("div");
    Object.assign(item.style, { display: "flex", alignItems: "center", gap: "15px" });

    const bg = document.createElement("div");
    Object.assign(bg.style, {
        width: "50px", height: "50px",
        backgroundImage: `url('${IMG.attrOff}')`, backgroundSize: "cover",
        display: "flex", justifyContent: "center", alignItems: "center",
        cursor: "pointer",
    });

    const img = document.createElement("img");
    img.src = skill.src;
    img.alt = skill.name;
    img.style.width = img.style.height = "40px";

    bg.appendChild(img);
    item.append(bg, content);
    return item;
}

// ===================== COMBO (HALAMAN UTAMA) =====================
function updateComboNumbers() {
    const allCombos = document.querySelectorAll(".combo");
    allCombos.forEach((combo, index) => {
        const n = index + 1;
        combo.id = `combo${n}`;
        const title = combo.querySelector("h2");
        if (title) title.innerText = `Combo ${n}`;
        const first = combo.querySelector(".first");
        if (first) first.id = `combo${n}-skill1`;
        combo.querySelectorAll(".else").forEach((img, i) => (img.id = `combo${n}-skill${i + 2}`));
    });
    comboCount = allCombos.length;
}

function createCombo() {
    comboCount++;
    const n = comboCount;

    const combo = document.createElement("div");
    combo.classList.add("combo");
    combo.id = `combo${n}`;

    let slots = `<img src="${IMG.slot1}" alt="combo-border" class="first" id="combo${n}-skill1">`;
    for (let i = 2; i <= 3; i++) {
        slots += `
        <div class="else-slot">
            <img src="${IMG.slot2}" alt="combo-border" class="else" id="combo${n}-skill${i}">
            <div class="display-attribute">
                <img src="${IMG.attrOff}" alt="attr-border" class="attr" id="combo${n}-attr${i}">
            </div>
        </div>`;
    }

    combo.innerHTML = `
    ${n > 5 ? `<button class="remove-combo">-</button>` : ""}
    <h2>Combo ${n}</h2>
    <input id="comboName-${n}" type="text" maxlength="40" placeholder="Masukkan nama combo...">
    <div class="border">${slots}</div>
    <button class="set-combo-btn">Set Combo</button>`;

    const removeBtn = combo.querySelector(".remove-combo");
    if (removeBtn) {
        removeBtn.onclick = () => {
            combo.remove();
            updateComboNumbers();
        };
    }

    combosContainer.insertBefore(combo, document.querySelector(".add-combo"));
}

for (let i = 0; i < 5; i++) createCombo();
document.getElementById("add-combo-btn").onclick = createCombo;

// Tombol "Set Combo" (delegasi, jadi berlaku juga untuk combo yang ditambah kemudian)
combosContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".set-combo-btn");
    if (btn) openComboPopup(btn.closest(".combo"));
});

// ===================== SLOT POPUP =====================
// Kosongkan slot. Slot ke-2 dst punya wadah .attribute.
function clearPopupSlot(slot, index, hideAttr) {
    slot.innerHTML = "";
    slot.style.backgroundImage = "";
    if (index > 0) {
        const attr = document.createElement("div");
        attr.classList.add("attribute");
        if (hideAttr) attr.style.display = "none";
        slot.appendChild(attr);
    }
}

// Isi slot dengan skill. imgBeforeAttr: ikon diletakkan sebelum div .attribute
function setSlotSkill(slot, src, alt, imgBeforeAttr) {
    slot.querySelector(":scope > img")?.remove();
    slot.style.backgroundImage = `url('${IMG.slotFilled}')`;
    slot.style.backgroundSize = "cover";

    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    img.style.width = img.style.height = "45px";

    const attr = slot.querySelector(".attribute");
    if (imgBeforeAttr && attr) slot.insertBefore(img, attr);
    else slot.appendChild(img);
}

// Buka popup untuk satu combo dan muat isinya
function openComboPopup(combo) {
    activeComboId = combo.id;
    popup.style.display = "block";
    const search = document.getElementById("searchInput");
    if (search) search.value = "";
    selectedSkillCategory = "all";
    renderAllComboSkills();
    popup.querySelector("h2").textContent = "Atur " + activeComboId;
    popup.querySelector("p").textContent = "Silakan pilih skill untuk " + activeComboId + ".";

    listImages().forEach((img) => (img.style.opacity = "1"));
    const slots = popupSlots();
    slots.forEach((slot, i) => clearPopupSlot(slot, i, true));

    const loadSkill = (src, alt, attrValue, index) => {
        const slot = slots[index];
        setSlotSkill(slot, src, alt, true);

        const attrBox = slot.querySelector(".attribute");
        if (index > 0 && attrBox) {
            attrBox.style.display = "block";
            attrBox.style.backgroundImage = `url('${IMG.attrOff}')`;
            if (attrValue && attrValue !== "none") {
                attrBox.style.backgroundSize = "contain";
                const attrImg = document.createElement("img");
                attrImg.src = `/IMG/COMBO/${attrValue}.png`;
                attrImg.style.width = attrImg.style.height = "29px";
                attrBox.dataset.attr = attrValue;
                attrBox.appendChild(attrImg);
            } else {
                attrBox.dataset.attr = "none";
            }
        }

        // skill yang sudah dipakai dibuat transparan di daftar
        listImages().forEach((li) => {
            if (li.alt === alt) li.style.opacity = "0.5";
        });
    };

    const firstImg = combo.querySelector(".border img.first");
    if (firstImg && firstImg.alt && !isPlaceholder(firstImg)) {
        loadSkill(firstImg.src, firstImg.alt, null, 0);
    }

    combo.querySelectorAll(".border .else-slot").forEach((elseSlot, i) => {
        const img = elseSlot.querySelector("img.else");
        const attrValue = elseSlot.querySelector(".display-attribute")?.dataset.attr || "none";
        if (img && img.alt && !isPlaceholder(img)) loadSkill(img.src, img.alt, attrValue, i + 1);
    });
}

// ===================== TAMPILKAN SKILL BERDASARKAN KATEGORI =====================
function renderVisibleComboSkills() {
    const query = document.getElementById("searchInput")?.value.trim() || "";
    if (query) return;

    containers.forEach((container) => {
        const category = container.id.replace("canvas_", "");
        if (!skills[category]) return;

        container.classList.remove("active");
        container.querySelector(".generated-skill-list")?.remove();
        if (selectedSkillCategory !== "all" && selectedSkillCategory !== category) return;

        const list = createSkillList("generated-skill-list");
        const availableSkills = getComboSkillsForCategory(category);
        availableSkills.forEach((skill) => {
            const name = document.createElement("span");
            name.textContent = skill.name;
            Object.assign(name.style, { fontSize: "14px", fontWeight: "600" });
            list.appendChild(createSkillRow(skill, name));
        });
        if (list.children.length) {
            container.appendChild(list);
            container.classList.add("active");
        }
    });
}

// Alias agar pemanggilan lama tetap kompatibel.
function renderAllComboSkills() {
    selectedSkillCategory = "all";
    document.querySelectorAll("#skillList a").forEach((item) => item.classList.remove("selected"));
    renderVisibleComboSkills();
}

// Saat popup dibuka, tampilkan semua kategori sekaligus.
renderAllComboSkills();

// ===================== PILIH SKILL -> MASUK SLOT =====================
document.addEventListener("click", (e) => {
    const skillImg = e.target;
    if (skillImg.tagName !== "IMG" || !skillImg.closest(".canvasContainer")) return;

    const name = skillImg.alt;

    if ([...document.querySelectorAll(".combo-display .display-skill img")].some((img) => img.alt === name)) {
        alert("Skill ini sudah ada di combo ini!");
        return;
    }

    const skillObj = Object.values(skills).flat().find((s) => s.name === name);
    const slots = popupSlots();
    const i = slots.findIndex((slot) => !slot.querySelector("img"));

    if (i === -1) {
        alert("Combo skill sudah penuh!");
        return;
    }
    if (skillObj?.on && i < skillObj.on - 1) {
        alert(`${skillObj.name} hanya bisa dipasang mulai slot ${skillObj.on}`);
        return;
    }

    setSlotSkill(slots[i], skillImg.src, skillImg.alt, false);

    const attr = slots[i].querySelector(".attribute");
    if (attr) {
        attr.style.display = "block";
        attr.style.backgroundImage = `url('${IMG.attrOff}')`;
        attr.dataset.attr = "none";
    }
    skillImg.style.opacity = "0.5";
});

// ===================== ATTRIBUTE =====================
// Klik slot (ke-2 dst) yang sudah ada skill -> buka popup attribute
popupSlots().forEach((slot, index) => {
    slot.addEventListener("click", () => {
        if (index === 0 || !slot.querySelector("img")) return;
        activeSkillSlot = slot;
        attrPopup.style.display = "block";
    });
});

attrPopup.querySelectorAll(".attr-options img").forEach((attrImg) => {
    attrImg.addEventListener("click", function () {
        const attrBox = activeSkillSlot?.querySelector(".attribute");
        if (!attrBox) return;

        const attrName = this.getAttribute("data-attr") || this.alt || "none";
        attrBox.style.display = "block";
        attrBox.innerHTML = "";
        attrBox.dataset.attr = attrName;

        const img = document.createElement("img");
        img.src = this.src;
        img.alt = attrName;
        img.style.width = img.style.height = "30px";
        attrBox.appendChild(img);

        attrPopup.style.display = "none";
    });
});

attrPopup.querySelector(".closeAttr").addEventListener("click", () => (attrPopup.style.display = "none"));
document.querySelector(".close").onclick = () => (popup.style.display = "none");

// Klik di luar popup = tutup
window.addEventListener("click", (e) => {
    if (e.target === popup || e.target === attrPopup) e.target.style.display = "none";
});

// ===================== HAPUS SKILL TERAKHIR =====================
document.getElementById("remove-combo-skill").addEventListener("click", () => {
    const slots = popupSlots();
    const i = slots.findLastIndex((slot) => slot.querySelector(":scope > img"));
    if (i === -1) return;

    const removedName = slots[i].querySelector(":scope > img").alt;
    listImages().forEach((img) => {
        if (img.alt === removedName) img.style.opacity = "1";
    });
    clearPopupSlot(slots[i], i, false);
});

// ===================== SIMPAN KE COMBO =====================
function renderFirstSkill(skill, id) {
    const img = document.createElement("img");
    img.src = skill.src;
    img.alt = skill.alt;
    img.classList.add("first");
    img.id = id;
    Object.assign(img.style, {
        backgroundImage: `url('${IMG.slot1}')`, backgroundSize: "contain",
        height: "90px", width: "90px", padding: "20px",
    });
    return img;
}

function renderElseSkill(skill, slotNumber, comboId) {
    const safeAttr = skill.attr.trim().toLowerCase();

    const elseSlot = document.createElement("div");
    elseSlot.classList.add("else-slot");
    Object.assign(elseSlot.style, {
        backgroundImage: `url('${IMG.slot2}')`, backgroundSize: "contain",
        height: "50px", width: "50px", margin: "10px", position: "relative",
    });

    const img = document.createElement("img");
    img.src = skill.src;
    img.alt = skill.alt;
    img.classList.add("else");
    img.id = `${comboId}-skill${slotNumber}`;
    Object.assign(img.style, {
        width: "38px", height: "38px", position: "absolute",
        top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: "5",
    });

    const attrDiv = document.createElement("div");
    attrDiv.classList.add("display-attribute");
    attrDiv.id = `${comboId}-attr${slotNumber}`;
    attrDiv.dataset.attr = safeAttr; // dibaca lagi saat combo dibuka ulang
    Object.assign(attrDiv.style, { position: "absolute", top: "0", left: "0" });

    const attrImg = document.createElement("img");
    Object.assign(attrImg.style, {
        backgroundImage: `url('${IMG.attrOff}')`, backgroundSize: "contain",
        position: "absolute", width: "30px", height: "30px",
        top: "-15px", left: "-18px", zIndex: "10",
    });
    const hasAttr = safeAttr && safeAttr !== "none" && safeAttr !== "undefined";
    attrImg.src = hasAttr ? `/IMG/COMBO/${safeAttr}.png` : IMG.attrOff;

    attrDiv.appendChild(attrImg);
    elseSlot.append(attrDiv, img);
    return elseSlot;
}

document.getElementById("save-combo-skill").addEventListener("click", () => {
    if (!activeComboId) return;

    try {
        const border = document.getElementById(activeComboId).querySelector(".border");

        const chosen = popupSlots()
            .map((slot) => {
                const img = slot.querySelector(":scope > img");
                if (!img) return null;
                const attr = slot.querySelector(".attribute")?.dataset.attr || "none";
                return { src: img.src, alt: img.alt, attr };
            })
            .filter(Boolean);

        if (chosen.length === 0) {
            alert("⚠️ Pilih minimal 1 skill sebelum menyimpan!");
            return;
        }

        border.innerHTML = "";
        chosen.forEach((skill, index) => {
            border.appendChild(
                index === 0
                    ? renderFirstSkill(skill, `${activeComboId}-skill1`)
                    : renderElseSkill(skill, index + 1, activeComboId)
            );
        });

        popup.style.display = "none";
    } catch (error) {
        console.error("Gagal menyimpan combo:", error);
        alert("Terjadi kesalahan saat menyimpan. Cek Console (F12) untuk detail.");
    }
});
