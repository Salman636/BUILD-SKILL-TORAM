
// Simpan combo ke PDF dengan optimasi ukuran file.
// Membutuhkan: jsPDF (CDN) dan combo.js (konstanta IMG).

document.addEventListener("DOMContentLoaded", () => {
    const btnPDF = document.getElementById("btnSavePDF");
    if (!btnPDF) return;

    // ==========================================
    // KONFIGURASI
    // ==========================================

    const FILE_NAME = "Combo_Build.pdf";
    const LOGO = "/IMG/LOGO/logo1.png";

    const BLUE = [0, 135, 181];

    const MARGIN_X = 15;
    const COMBOS_PER_PAGE = 5;

    // Ukuran dalam mm
    const BG_SIZE = 15;
    const ICON_SIZE = 12;
    const GAP = 3;

    // Optimasi gambar
    const MAX_IMAGE_SIZE = 256;

    // Cache gambar agar tidak diproses berulang
    const imageCache = {};

    // ==========================================
    // LOAD DAN OPTIMASI GAMBAR
    // ==========================================

    async function loadImage(src) {
        if (imageCache[src]) {
            return imageCache[src];
        }

        const img = new Image();
        img.src = src;

        await img.decode();

        const scale = Math.min(
            1,
            MAX_IMAGE_SIZE / Math.max(
                img.naturalWidth,
                img.naturalHeight
            )
        );

        const width = Math.max(
            1,
            Math.round(img.naturalWidth * scale)
        );

        const height = Math.max(
            1,
            Math.round(img.naturalHeight * scale)
        );

        const canvas = document.createElement("canvas");

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");

        if (!ctx) {
            throw new Error("Gagal memproses gambar.");
        }

        ctx.drawImage(img, 0, 0, width, height);

        // PNG dipertahankan agar transparansi tidak hilang
        const optimizedImage = canvas.toDataURL("image/png");

        imageCache[src] = optimizedImage;

        return optimizedImage;
    }

    // ==========================================
    // HEADER PDF
    // ==========================================

    function drawHeader(doc, pageWidth, y) {
        doc.addImage(
            imageCache[LOGO],
            "PNG",
            MARGIN_X,
            y,
            40,
            40
        );

        doc.setFont("times", "bold");
        doc.setFontSize(30);
        doc.setTextColor(...BLUE);

        const title = "SHARE YOUR BUILD";

        doc.text(
            title,
            pageWidth / 2 -
            doc.getTextWidth(title) / 2 +
            15,
            y + 23
        );

        doc.setDrawColor(...BLUE);
        doc.setLineWidth(1);

        doc.line(
            MARGIN_X,
            y + 40,
            pageWidth - MARGIN_X,
            y + 40
        );

        doc.setLineWidth(0.5);

        doc.line(
            MARGIN_X,
            y + 42,
            pageWidth - MARGIN_X,
            y + 42
        );
    }

    // ==========================================
    // FOOTER PDF
    // ==========================================

    function drawFooters(doc, pageWidth) {
        const totalPages = doc.internal.getNumberOfPages();

        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);

            doc.setFillColor(...BLUE);

            doc.rect(
                0,
                287,
                pageWidth,
                10,
                "F"
            );

            doc.setFontSize(10);
            doc.setTextColor(255, 255, 255);

            doc.text(
                "© 2025 LUCIS_CAELUM. ALL RIGHTS RESERVED.",
                15,
                293
            );
        }
    }

    // ==========================================
    // CEK COMBO KOSONG
    // ==========================================

    function isComboSet(border) {
        if (!border) return false;

        const first = border.querySelector("img.first");

        const firstIsSet =
            first &&
            !first.src.includes("background1.png");

        const anyElseIsSet = [
            ...border.querySelectorAll("img.else")
        ].some(
            (img) => !img.src.includes("background2.png")
        );

        return firstIsSet || anyElseIsSet;
    }

    // ==========================================
    // GAMBAR SKILL COMBO
    // ==========================================

    async function drawSkills(doc, border, x, y) {
        const bg1 = imageCache[IMG.slot1];
        const bg2 = imageCache[IMG.slot2];
        const bgAttr = imageCache[IMG.attrOff];

        const iconOffset = (BG_SIZE - ICON_SIZE) / 2;

        let rendered = 0;

        for (const slot of border.children) {
            if (rendered >= 10) break;

            // Slot utama
            if (
                slot.tagName === "IMG" &&
                slot.classList.contains("first")
            ) {
                const skill = await loadImage(slot.src);

                doc.addImage(
                    bg1,
                    "PNG",
                    x - 3,
                    y - 3,
                    BG_SIZE + 5,
                    BG_SIZE + 5
                );

                doc.addImage(
                    skill,
                    "PNG",
                    x + iconOffset,
                    y + iconOffset,
                    ICON_SIZE,
                    ICON_SIZE
                );
            }

            // Slot kedua dan seterusnya
            else if (slot.classList.contains("else-slot")) {
                const img = slot.querySelector("img.else");

                if (!img) continue;

                const skill = await loadImage(img.src);

                doc.addImage(
                    bg2,
                    "PNG",
                    x,
                    y,
                    BG_SIZE,
                    BG_SIZE
                );

                doc.addImage(
                    skill,
                    "PNG",
                    x + iconOffset,
                    y + iconOffset,
                    ICON_SIZE,
                    ICON_SIZE
                );

                // Attribute
                const attrEl = slot.querySelector(
                    ".display-attribute img"
                );

                if (attrEl) {
                    const attribute = await loadImage(attrEl.src);

                    doc.addImage(
                        bgAttr,
                        "PNG",
                        x - 4,
                        y - 3,
                        8,
                        8
                    );

                    doc.addImage(
                        attribute,
                        "PNG",
                        x - 4,
                        y - 3,
                        8,
                        8
                    );
                } else {
                    doc.addImage(
                        bgAttr,
                        "PNG",
                        x - 4,
                        y - 3,
                        8,
                        8
                    );
                }
            }

            else {
                continue;
            }

            x += BG_SIZE + GAP;
            rendered++;
        }
    }

    // ==========================================
    // GENERATE PDF
    // ==========================================

    btnPDF.addEventListener("click", async () => {
        btnPDF.disabled = true;

        try {
            // Periksa library jsPDF
            if (!window.jspdf?.jsPDF) {
                throw new Error("Library jsPDF belum dimuat.");
            }

            const { jsPDF } = window.jspdf;

            const doc = new jsPDF({
                orientation: "p",
                unit: "mm",
                format: "a4",
                compress: true
            });

            const pageWidth = doc.internal.pageSize.getWidth();

            // Load gambar utama
            await Promise.all([
                LOGO,
                IMG.slot1,
                IMG.slot2,
                IMG.attrOff
            ].map(loadImage));

            // Header halaman pertama
            drawHeader(doc, pageWidth, 5);

            let y = 60;
            let printed = 0;

            const combos = document.querySelectorAll(".combo");

            for (const combo of combos) {
                const border = combo.querySelector(".border");

                if (!isComboSet(border)) continue;

                // Halaman baru setiap 5 combo
                if (
                    printed > 0 &&
                    printed % COMBOS_PER_PAGE === 0
                ) {
                    doc.addPage();
                    y = 15;
                }

                printed++;

                // Nama combo
                const comboName =
                    combo.querySelector('input[type="text"]')?.value ||
                    "(Tanpa Nama)";

                doc.setFillColor(...BLUE);

                doc.rect(
                    MARGIN_X,
                    y,
                    pageWidth - MARGIN_X * 2,
                    10,
                    "F"
                );

                doc.setFontSize(14);
                doc.setTextColor(255, 255, 255);

                doc.text(
                    `COMBO ${printed} : ${comboName}`,
                    MARGIN_X + 3,
                    y + 7
                );

                y += 15;

                // Gambar seluruh skill
                await drawSkills(
                    doc,
                    border,
                    MARGIN_X,
                    y
                );

                y += BG_SIZE + 15;
            }

            // Footer seluruh halaman
            drawFooters(doc, pageWidth);

            // Simpan PDF
            doc.save(FILE_NAME);

        } catch (error) {
            console.error("PDF ERROR:", error);

            alert(
                "Gagal membuat PDF. Periksa gambar dan library jsPDF."
            );

        } finally {
            btnPDF.disabled = false;
        }
    });
});
