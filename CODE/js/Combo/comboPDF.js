// Simpan combo ke PDF. Butuh: jsPDF (CDN) dan combo.js (konstanta IMG).

document.addEventListener("DOMContentLoaded", () => {
    const btnPDF = document.getElementById("btnSavePDF");
    if (!btnPDF) return;

    const FILE_NAME = "Combo_Build.pdf";
    const LOGO = "/IMG/LOGO/logo1.png";
    const BLUE = [0, 135, 181];
    const MARGIN_X = 15;
    const COMBOS_PER_PAGE = 5;

    // Ukuran dalam mm
    const BG_SIZE = 15;
    const ICON_SIZE = 12;
    const GAP = 3;

    const imageCache = {};
    async function loadImage(src) {
        if (!imageCache[src]) {
            const img = new Image();
            img.src = src;
            await img.decode();
            imageCache[src] = img;
        }
        return imageCache[src];
    }

    function drawHeader(doc, pageWidth, y) {
        doc.addImage(imageCache[LOGO], "PNG", MARGIN_X, y, 40, 40);

        doc.setFont("times", "bold");
        doc.setFontSize(30);
        doc.setTextColor(...BLUE);
        const title = "SHARE YOUR BUILD";
        doc.text(title, pageWidth / 2 - doc.getTextWidth(title) / 2 + 15, y + 23);

        doc.setDrawColor(...BLUE);
        doc.setLineWidth(1);
        doc.line(MARGIN_X, y + 40, pageWidth - MARGIN_X, y + 40);
        doc.setLineWidth(0.5);
        doc.line(MARGIN_X, y + 42, pageWidth - MARGIN_X, y + 42);
    }

    function drawFooters(doc, pageWidth) {
        for (let i = 1; i <= doc.internal.getNumberOfPages(); i++) {
            doc.setPage(i);
            doc.setFillColor(...BLUE);
            doc.rect(0, 287, pageWidth, 10, "F");
            doc.setFontSize(10);
            doc.setTextColor(255, 255, 255);
            doc.text("© 2025 LUCIS_CAELUM. ALL RIGHTS RESERVED.", 15, 293);
        }
    }

    // Combo dianggap kosong kalau semua slot masih gambar placeholder
    function isComboSet(border) {
        const first = border.querySelector("img.first");
        const firstIsSet = first && !first.src.includes("background1.png");
        const anyElseIsSet = [...border.querySelectorAll("img.else")].some(
            (img) => !img.src.includes("background2.png")
        );
        return firstIsSet || anyElseIsSet;
    }

    async function drawSkills(doc, border, x, y) {
        const bg1 = imageCache[IMG.slot1];
        const bg2 = imageCache[IMG.slot2];
        const bgAttr = imageCache[IMG.attrOff];
        const iconOffset = (BG_SIZE - ICON_SIZE) / 2;
        let rendered = 0;

        for (const slot of border.children) {
            if (rendered >= 10) break;

            // Slot utama
            if (slot.tagName === "IMG" && slot.classList.contains("first")) {
                const skill = await loadImage(slot.src);
                doc.addImage(bg1, "PNG", x - 3, y - 3, BG_SIZE + 5, BG_SIZE + 5);
                doc.addImage(skill, "PNG", x + iconOffset, y + iconOffset, ICON_SIZE, ICON_SIZE);
            }
            // Slot ke-2 dst + attribute
            else if (slot.classList.contains("else-slot")) {
                const img = slot.querySelector("img.else");
                if (!img) continue;

                const skill = await loadImage(img.src);
                doc.addImage(bg2, "PNG", x, y, BG_SIZE, BG_SIZE);
                doc.addImage(skill, "PNG", x + iconOffset, y + iconOffset, ICON_SIZE, ICON_SIZE);
                doc.addImage(bgAttr, "PNG", x - 4, y - 3, 8, 8);

                const attrEl = slot.querySelector(".display-attribute img");
                if (attrEl) doc.addImage(await loadImage(attrEl.src), "PNG", x - 4, y - 3, 8, 8);
            } else {
                continue;
            }

            x += BG_SIZE + GAP;
            rendered++;
        }
    }

    btnPDF.addEventListener("click", async () => {
        btnPDF.disabled = true;
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4", compress: false });
            const pageWidth = doc.internal.pageSize.getWidth();

            await Promise.all([LOGO, IMG.slot1, IMG.slot2, IMG.attrOff].map(loadImage));

            drawHeader(doc, pageWidth, 5);
            let y = 60;
            let printed = 0;

            for (const combo of document.querySelectorAll(".combo")) {
                const border = combo.querySelector(".border");
                if (!isComboSet(border)) continue;

                if (printed > 0 && printed % COMBOS_PER_PAGE === 0) {
                    doc.addPage();
                    y = 15;
                }
                printed++;

                // Judul combo
                const comboName = combo.querySelector("input[type=text]")?.value || "(Tanpa Nama)";
                doc.setFillColor(...BLUE);
                doc.rect(MARGIN_X, y, pageWidth - MARGIN_X * 2, 10, "F");
                doc.setFontSize(14);
                doc.setTextColor(255, 255, 255);
                doc.text(`COMBO ${printed} : ${comboName}`, MARGIN_X + 3, y + 7);
                y += 15;

                await drawSkills(doc, border, MARGIN_X, y);
                y += BG_SIZE + 15;
            }

            drawFooters(doc, pageWidth);
            doc.save(FILE_NAME);
        } finally {
            btnPDF.disabled = false;
        }
    });
});
