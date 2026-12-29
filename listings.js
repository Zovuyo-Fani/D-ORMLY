import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import { escapeHtml, coverPhoto, photoList, FALLBACK_IMAGE } from "./utils.js";

const container = document.getElementById("propertyContainer");

async function loadProperties() {

    container.innerHTML = "";

    try {

        const snapshot = await getDocs(collection(db, "properties"));

        if (snapshot.empty) {

            container.innerHTML = `
                <div class="loading">
                    No properties have been uploaded yet.
                </div>
            `;

            return;

        }

        let html = "";

        snapshot.forEach((doc) => {

            const property = doc.data();

            const photoCount = photoList(property).length;

            html += `

            <div class="card">

                <img
                    src="${escapeHtml(coverPhoto(property))}"
                    alt="${escapeHtml(property.propertyName)}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'">

                <div class="content">

                    <h2>${escapeHtml(property.propertyName)}</h2>

                    <div class="price">
                        R${escapeHtml(property.rent)} / month
                    </div>

                    <div class="info">

                        📍 ${escapeHtml(property.address)}<br>

                        🎓 ${escapeHtml(property.university)}<br>

                        🛏 ${escapeHtml(property.rooms)} Room(s)<br>

                        🚿 ${escapeHtml(property.bathrooms)} Bathroom(s)<br>

                        📶 Wi-Fi: ${escapeHtml(property.wifi)}<br>

                        🚗 Parking: ${escapeHtml(property.parking)}${photoCount > 1 ? `<br>

                        📷 ${photoCount} photos` : ""}

                    <button
                        class="viewBtn"
                        onclick="viewProperty('${escapeHtml(doc.id)}')">

                        View Property

                    </button>

                    </div>

                </div>

            </div>

            `;

        });

        container.innerHTML = html;

        setUpSearch(snapshot.docs.map((d) => d.data()));

    }
    catch (error) {

        console.error(error);

        container.innerHTML = `
            <div class="loading">
                Failed to load properties.
            </div>
        `;

    }

}

function setUpSearch(properties) {
    const box = document.getElementById("searchBox");
    const price = document.getElementById("priceFilter");
    const wifi = document.getElementById("wifiFilter");
    const cards = [...container.querySelectorAll(".card")];
    const params = new URLSearchParams(window.location.search);
    let uni = (params.get("uni") || "").toLowerCase();
    let min = Number(params.get("min")) || 0;
    let max = Number(params.get("max")) || Infinity;
    box.value = params.get("q") || "";

    const none = document.createElement("div");
    none.className = "loading";
    none.textContent = "No properties match your search. Try a different area or price.";
    container.appendChild(none);

    function filter() {
        const q = box.value.trim().toLowerCase();
        const limit = Math.min(Number(price.value) || Infinity, max);
        let shown = 0;
        properties.forEach((p, i) => {
            const text = `${p.propertyName} ${p.address} ${p.university}`.toLowerCase();
            const rent = Number(p.rent);
            const ok = text.includes(q) &&
                String(p.university || "").toLowerCase().includes(uni) &&
                rent >= min && rent <= limit &&
                (!wifi.value || p.wifi === wifi.value);
            cards[i].style.display = ok ? "" : "none";
            if (ok) shown++;
        });
        none.style.display = shown ? "none" : "";
    }

    // Using the filters on this page replaces what was chosen on the home page
    document.getElementById("searchBtn").onclick = () => { uni = ""; min = 0; max = Infinity; filter(); };
    box.onkeydown = (e) => { if (e.key === "Enter") document.getElementById("searchBtn").click(); };
    filter();
}

loadProperties();

window.viewProperty = function(propertyId){

    window.location.href =
        `property.html?id=${encodeURIComponent(propertyId)}`;

}
