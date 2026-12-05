// Pencarian skill. Butuh: comboSkills.js dan combo.js (skills, containers, createSkillRow, createSkillList).

const searchInput = document.getElementById("searchInput");
const skillListEl = document.getElementById("skillList");

const searchResultContainer = document.createElement("div");
searchResultContainer.id = "canvas_Search";
searchResultContainer.classList.add("canvasContainer");
searchResultContainer.innerHTML = "<h3>Hasil Pencarian</h3>";
document.querySelector(".skill-img").prepend(searchResultContainer);

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function createSearchRow(skill, category, regex) {
    const name = document.createElement("span");
    Object.assign(name.style, { fontSize: "14px", fontWeight: "600" });
    name.innerHTML = skill.name.replace(
        regex,
        `<mark style="background:#ffe066;border-radius:3px;padding:0 2px;">$1</mark>`
    );

    const label = document.createElement("span");
    label.textContent = category;
    Object.assign(label.style, { fontSize: "11px", color: "#888", marginLeft: "4px" });

    const text = document.createElement("div");
    Object.assign(text.style, { display: "flex", flexDirection: "column" });
    text.append(name, label);

    return createSkillRow(skill, text);
}

searchInput.addEventListener("input", function () {
    const query = this.value.trim().toLowerCase();

    // Kosong -> kembali ke tampilan normal
    if (!query) {
        searchResultContainer.classList.remove("active");
        skillListEl.style.display = "";
        return;
    }

    skillListEl.style.display = "none";
    containers.forEach((c) => c.classList.remove("active"));
    searchResultContainer.classList.add("active");
    searchResultContainer.querySelector(".search-result-list")?.remove();

    const regex = new RegExp(`(${escapeRegExp(query)})`, "gi");
    const resultList = createSkillList("search-result-list");
    let found = 0;

    for (const category in skills) {
        skills[category].forEach((skill) => {
            if (!skill.name.toLowerCase().includes(query)) return;
            found++;
            resultList.appendChild(createSearchRow(skill, category, regex));
        });
    }

    if (found === 0) {
        const empty = document.createElement("p");
        empty.textContent = "Skill tidak ditemukan.";
        Object.assign(empty.style, { color: "#aaa", fontStyle: "italic" });
        resultList.appendChild(empty);
    }

    searchResultContainer.appendChild(resultList);
});
