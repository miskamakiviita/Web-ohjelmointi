
// Haetaan ilmoittautumislomake
const form = document.getElementById("registrationForm");

if (form) {

    // Haetaan tarvittavat HTML-elementit
    const birthDate = document.getElementById("birthDate");
    const guardianSection = document.getElementById("guardianSection");
    const errorSummary = document.getElementById("errorSummary");
    const successMessage = document.getElementById("successMessage");

    // Lasketaan henkilön ikä syntymäajan perusteella
    function calculateAge(date) {
        const today = new Date();
        const birthday = new Date(date);

        let age = today.getFullYear() - birthday.getFullYear();

        const monthDifference =
            today.getMonth() - birthday.getMonth();

        if (
            monthDifference < 0 ||
            (monthDifference === 0 &&
             today.getDate() < birthday.getDate())
        ) {
            age--;
        }

        return age;
    }

    // Näytetään huoltajan tiedot alle 18-vuotiaille
    function checkAge() {

        if (!birthDate.value) {
            guardianSection.hidden = true;
            return;
        }

        const age = calculateAge(birthDate.value);

        if (age >= 0 && age < 18) {
            guardianSection.hidden = false;
        } else {
            guardianSection.hidden = true;
        }
    }

    birthDate.addEventListener("change", checkAge);

    // Valitaan kurssi automaattisesti kurssisivulta
    const urlParams = new URLSearchParams(window.location.search);
    const selectedCourse = urlParams.get("kurssi");

    const courseSelect = document.getElementById("course");

    if (["A", "B", "T"].includes(selectedCourse)) {
        courseSelect.value = selectedCourse;
    }

    // Näytetään virheilmoitus kentän yhteydessä
    function showError(fieldId, message) {

        const errorElement =
            document.getElementById(fieldId + "Error");

        const field = document.getElementById(fieldId);

        if (errorElement) {
            errorElement.textContent = message;
        }

        if (field) {
            field.setAttribute("aria-invalid", "true");
        }
    }

    // Poistetaan virheilmoitus
    function clearError(fieldId) {

        const errorElement =
            document.getElementById(fieldId + "Error");

        const field = document.getElementById(fieldId);

        if (errorElement) {
            errorElement.textContent = "";
        }

        if (field) {
            field.removeAttribute("aria-invalid");
        }
    }

    // Tarkistetaan, onko kentässä sisältöä
    function checkRequired(fieldId, message) {

        const field = document.getElementById(fieldId);

        if (!field.value.trim()) {
            showError(fieldId, message);
            return false;
        }

        clearError(fieldId);
        return true;
    }

    // Tarkistetaan puhelinnumeron muoto
    function checkPhone(fieldId, message) {

        const field = document.getElementById(fieldId);

        const phonePattern = /^[+0-9\s()-]{6,20}$/;

        if (!phonePattern.test(field.value.trim())) {
            showError(fieldId, message);
            return false;
        }

        clearError(fieldId);
        return true;
    }

    // Tarkistetaan sähköpostiosoite
    function checkEmail(fieldId, message) {

        const field = document.getElementById(fieldId);

        if (!field.validity.valid || !field.value.trim()) {
            showError(fieldId, message);
            return false;
        }

        clearError(fieldId);
        return true;
    }

    // Tarkistetaan aiemmat ajokortit
    function checkLicenses() {

        const licenses = document.querySelectorAll(
            'input[name="previousLicenses"]'
        );

        const noneSelected = document.querySelector(
            'input[name="previousLicenses"][value="none"]'
        );

        const otherSelected = document.querySelectorAll(
            'input[name="previousLicenses"]:checked:not([value="none"])'
        );

        const error = document.getElementById("licensesError");

        const hasSelection = Array.from(licenses).some(
            license => license.checked
        );

        if (!hasSelection) {
            error.textContent =
                "Valitse vähintään yksi vaihtoehto.";
            return false;
        }

        if (noneSelected.checked && otherSelected.length > 0) {
            error.textContent =
                "Valitse joko ei aiempia ajokortteja tai aiemmat ajokortit.";
            return false;
        }

        error.textContent = "";
        return true;
    }

    // Tarkistetaan, onko teoriakurssin kieli valittu
    function checkEnglish() {

        const selected = document.querySelector(
            'input[name="english"]:checked'
        );

        const error = document.getElementById("englishError");

        if (!selected) {
            error.textContent = "Valitse kyllä tai en.";
            return false;
        }

        error.textContent = "";
        return true;
    }

    // Tarkistetaan lomakkeen kaikki tiedot
    function validateForm() {

        let valid = true;

        // Henkilötiedot
        if (!checkRequired("firstName", "Anna etunimesi.")) {
            valid = false;
        }

        if (!checkRequired("lastName", "Anna sukunimesi.")) {
            valid = false;
        }

        // Syntymäaika
        const date = new Date(birthDate.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!birthDate.value) {
            showError("birthDate", "Anna syntymäaikasi.");
            valid = false;
        } else if (
            Number.isNaN(date.getTime()) ||
            date >= today
        ) {
            showError(
                "birthDate",
                "Anna kelvollinen menneisyydessä oleva syntymäaika."
            );
            valid = false;
        } else {
            clearError("birthDate");
        }

        if (!checkPhone("phone", "Anna kelvollinen puhelinnumero.")) {
            valid = false;
        }

        if (!checkEmail("email", "Anna kelvollinen sähköpostiosoite.")) {
            valid = false;
        }

        // Kurssin valinta
        if (!checkRequired("course", "Valitse kurssi.")) {
            valid = false;
        }

        if (!checkLicenses()) {
            valid = false;
        }

        if (!checkEnglish()) {
            valid = false;
        }

        // Huoltajan tiedot, jos ilmoittautuja on alle 18-vuotias
        checkAge();

        if (!guardianSection.hidden) {

            if (!checkRequired(
                "guardianName",
                "Anna huoltajan nimi."
            )) {
                valid = false;
            }

            if (!checkPhone(
                "guardianPhone",
                "Anna kelvollinen huoltajan puhelinnumero."
            )) {
                valid = false;
            }

            if (!checkEmail(
                "guardianEmail",
                "Anna kelvollinen huoltajan sähköpostiosoite."
            )) {
                valid = false;
            }
        }

        // Tietojen oikeellisuuden vahvistaminen
        const confirmInfo = document.getElementById("confirmInfo");
        const confirmError =
            document.getElementById("confirmInfoError");

        if (!confirmInfo.checked) {
            confirmError.textContent =
                "Vahvista tietojen oikeellisuus.";
            valid = false;
        } else {
            confirmError.textContent = "";
        }

        return valid;
    }

    // Lomakkeen lähettäminen
    form.addEventListener("submit", function(event) {

        event.preventDefault();

        successMessage.hidden = true;
        errorSummary.hidden = true;

        if (!validateForm()) {

            errorSummary.textContent =
                "Lomakkeessa on virheitä. Tarkista punaisella merkityt kohdat ja korjaa ne.";

            errorSummary.hidden = false;
            errorSummary.focus();

            return;
        }

        // Näytetään onnistumisviesti
        const firstName =
            document.getElementById("firstName").value;

        const courseName =
            courseSelect.options[courseSelect.selectedIndex].text;

        successMessage.textContent =
            "Kiitos " + firstName +
            "! Ilmoittautumispyyntösi kurssille " +
            courseName +
            " on valmis. Autokoulu Ajokaista vahvistaa kurssipaikkasi puhelimitse. Huomioithan, että tämä lomake on harjoitusversio eikä tietoja lähetetä autokoulun järjestelmään.";

        successMessage.hidden = false;
        successMessage.focus();

        // Siirrytään onnistumisviestin kohdalle
        successMessage.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        // Tyhjennetään lomake uuden ilmoittautumisen varalta
        form.reset();
        guardianSection.hidden = true;

    });

    // Kun käyttäjä muuttaa kenttää, poistetaan sen vanha virheilmoitus
    form.addEventListener("input", function(event) {

        const field = event.target;

        if (field.id) {
            clearError(field.id);
        }

        errorSummary.hidden = true;
    });

    form.addEventListener("change", function(event) {

        const field = event.target;

        if (field.id) {
            clearError(field.id);
        }

        if (field.name === "previousLicenses") {
            document.getElementById("licensesError").textContent = "";
        }

        if (field.name === "english") {
            document.getElementById("englishError").textContent = "";
        }

        if (field.id === "birthDate") {
            checkAge();
        }

        errorSummary.hidden = true;
    });

}

// Course API:n osoite ja asiakasnumero
const API_URL = "https://vectorsigma.org/briefer/api/v1";
const CUSTOMER_NUMBER = 9;

// Tallennetaan kaikki API:sta haetut kurssit tähän
let kaikkiKurssit = [];

// Haetaan kurssit API:sta
async function haeKurssit() {
    const tulokset = document.getElementById("api-tulokset");

    // Jos ei olla kurssisivulla, lopetetaan
    if (!tulokset) {
        return;
    }

    try {
        let kaikkiTulokset = [];
        let cursor = null;
        let jatkuu = true;

        // Haetaan kaikki kurssisivut
        while (jatkuu) {
            let osoite =
                `${API_URL}/items?customer=${CUSTOMER_NUMBER}&lang=fi&limit=50`;

            if (cursor) {
                osoite += `&cursor=${encodeURIComponent(cursor)}`;
            }

            const vastaus = await haeVastaus(osoite);
            const tiedot = await vastaus.json();

            if (!vastaus.ok) {
                throw new Error(
                    tiedot.error || "Kurssien hakeminen epäonnistui."
                );
            }

            if (Array.isArray(tiedot.items)) {
                kaikkiTulokset = kaikkiTulokset.concat(tiedot.items);
            }

            cursor = tiedot.next;
            jatkuu = Boolean(cursor);
        }

        kaikkiKurssit = kaikkiTulokset;

        if (kaikkiKurssit.length === 0) {
            tulokset.textContent = "Kursseja ei löytynyt tällä hetkellä.";
            return;
        }

        naytaKurssit();

    } catch (virhe) {
        console.error("Kurssien haku epäonnistui:", virhe);
        const virheilmoitus = document.createElement("p");
        virheilmoitus.textContent =
            "Kurssien ajantasaisia tietoja ei saatu ladattua. Alla olevat yhteystiedot auttavat sinua kysymään kurssien saatavuudesta.";

        tulokset.prepend(virheilmoitus);
    }
}

// Haetaan vastaus ja käsitellään palvelimen 429-virhe
async function haeVastaus(osoite) {
    const enintaanYrityksia = 3;

    for (let yritys = 1; yritys <= enintaanYrityksia; yritys++) {
        const vastaus = await fetch(osoite);

        if (vastaus.status !== 429) {
            return vastaus;
        }

        if (yritys === enintaanYrityksia) {
            throw new Error("Palvelin on ruuhkautunut. Yritä myöhemmin uudelleen.");
        }

        const odotusaika =
            Number(vastaus.headers.get("Retry-After")) || 2;

        await new Promise(resolve =>
            setTimeout(resolve, odotusaika * 1000)
        );
    }

    throw new Error("Palvelin ei vastannut.");
}

// Näytetään kurssit valitun suodattimen perusteella
function naytaKurssit() {
    const tulokset = document.getElementById("api-tulokset");
    const suodatin = document.getElementById("kurssi-suodatin");

    if (!tulokset) {
        return;
    }

    const valinta = suodatin ? suodatin.value : "kaikki";

    const suodatetutKurssit = kaikkiKurssit.filter(kurssi => {
        return valinta === "kaikki" || kurssi.licence === valinta;
    });

    const tilanne = document.getElementById("kurssi-tilanne")
    
    if (tilanne) {
        tilanne.textContent =
            `Näytetään ${suodatetutKurssit.length} / ${kaikkiKurssit.length} kurssia.`;
    }
    tulokset.innerHTML = "";

    if (suodatetutKurssit.length === 0) {
        tulokset.textContent = "Valitulla ajokorttiluokalla ei löytynyt kursseja.";
        return;
    }

    suodatetutKurssit.forEach(kurssi => {
        const kortti = document.createElement("article");
        kortti.className = "course-card";

        const numero = document.createElement("span");
        numero.className = "course-number";
        numero.textContent = kurssi.licence || "Kurssi";

        const otsikko = document.createElement("h3");
        otsikko.textContent = kurssi.name || "Nimetön kurssi";

        const paiva = document.createElement("p");
        paiva.textContent =
            "Alkamispäivä: " + (kurssi.start || "Ei ilmoitettu");

        const paikat = document.createElement("p");
        const vapaatPaikat = Number(kurssi.seats_left);

        paikat.textContent =
            "Vapaita paikkoja: " +
            (Number.isFinite(vapaatPaikat) ? vapaatPaikat : "Ei ilmoitettu");

        const hinta = document.createElement("p");
        const kurssinHinta = Number(kurssi.price);

        hinta.textContent =
            "Hinta: " +
            (kurssi.price != null && Number.isFinite(kurssinHinta)
                ? kurssinHinta + " €"
                : "Ei ilmoitettu");

        const paikatLoppu = Number.isFinite(vapaatPaikat) && vapaatPaikat <= 0;

        let ilmoittautuminen;

        if (paikatLoppu) {
            ilmoittautuminen = document.createElement("p");
            ilmoittautuminen.textContent = "Kurssi on täynnä.";
        } else {
            ilmoittautuminen = document.createElement("a");
            ilmoittautuminen.href =
                "about.html?kurssi=" +
                encodeURIComponent(kurssi.licence || "");
            ilmoittautuminen.textContent = "Ilmoittaudu kurssille";
        }

        kortti.append(
            numero,
            otsikko,
            paiva,
            paikat,
            hinta,
            ilmoittautuminen
        );

        tulokset.appendChild(kortti);
    });
}

// Suodattimen muutoksen kuuntelu ja tallennus
const kurssiSuodatin = document.getElementById("kurssi-suodatin");

if (kurssiSuodatin) {
    // Haetaan aiemmin tallennettu valinta
    const tallennettuValinta = localStorage.getItem("ajokaista-suodatin");

    // Palautetaan valinta, jos se löytyy vaihtoehdoista
    if (
        tallennettuValinta &&
        Array.from(kurssiSuodatin.options).some(
            vaihtoehto => vaihtoehto.value === tallennettuValinta
        )
    ) {
        kurssiSuodatin.value = tallennettuValinta;
    }

    // Tallennetaan uusi valinta
    kurssiSuodatin.addEventListener("change", function() {
        localStorage.setItem("ajokaista-suodatin", kurssiSuodatin.value);
        naytaKurssit();
    });
}

// Käynnistetään kurssien haku
haeKurssit();


async function haeAsiakasTiedot() {
    const kohde = document.getElementById("asiakas-tiedot");

    if (!kohde) {
        return;
    }

    kohde.textContent = "Ladataan autokoulun tietoja...";

    try {
        const osoite =
            `${API_URL}/customer?customer=${CUSTOMER_NUMBER}&lang=fi`;

        const vastaus = await haeVastaus(osoite);
        const tiedot = await vastaus.json();

        if (!vastaus.ok) {
            throw new Error(
                tiedot.error || "Asiakastietojen hakeminen epäonnistui."
            );
        }

        kohde.innerHTML = "";

        const otsikko = document.createElement("h2");
        otsikko.textContent = tiedot.company || "Autokoulu";

        const yhteyshenkilo = document.createElement("p");
        yhteyshenkilo.textContent =
            "Yhteyshenkilö: " + (tiedot.contact || "Ei ilmoitettu");

        const osoiteTeksti = document.createElement("p");
        osoiteTeksti.textContent =
            "Osoite: " + (tiedot.address || "Ei ilmoitettu");

        const paikkakunta = document.createElement("p");
        paikkakunta.textContent =
            "Paikkakunta: " + (tiedot.town || "Ei ilmoitettu");

        const aukioloOtsikko = document.createElement("h3");
        aukioloOtsikko.textContent = "Aukioloajat";

        kohde.append(
            otsikko,
            yhteyshenkilo,
            osoiteTeksti,
            paikkakunta,
            aukioloOtsikko
        );

        if (Array.isArray(tiedot.hours) && tiedot.hours.length > 0) {
            tiedot.hours.forEach(aika => {
                const rivi = document.createElement("p");
                rivi.textContent =
                    `${aika.days || "Päivät ilmoittamatta"}: ` +
                    `${aika.open || "?"}–${aika.close || "?"}`;
                kohde.appendChild(rivi);
            });
        } else {
            const eiAikoja = document.createElement("p");
            eiAikoja.textContent = "Aukioloaikoja ei ole ilmoitettu.";
            kohde.appendChild(eiAikoja);
        }

    } catch (virhe) {
        console.error("Asiakastietojen haku epäonnistui:", virhe);
        kohde.textContent =
            "Autokoulun tietojen lataaminen epäonnistui.";
    }
}

haeAsiakasTiedot();

// Yhteydenottolomakkeen toiminta
const contactForm = document.getElementById("contactForm");

if (contactForm) {
    const contactFields = [
        {
            id: "contactName",
            message: "Kirjoita nimesi."
        },
        {
            id: "contactEmail",
            message: "Kirjoita kelvollinen sähköpostiosoite."
        },
        {
            id: "contactSubject",
            message: "Kirjoita viestin aihe."
        },
        {
            id: "contactMessage",
            message: "Kirjoita viestisi."
        }
    ];

    const contactErrorSummary =
        document.getElementById("contactErrorSummary");

    const contactSuccess =
        document.getElementById("contactSuccess");

    function clearContactError(field) {
        const error = document.getElementById(field.id + "Error");

        error.textContent = "";
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
    }

    contactForm.addEventListener("input", function(event) {
        const field = event.target;

        if (field.id) {
            clearContactError(field);
        }

        contactErrorSummary.hidden = true;
        contactSuccess.hidden = true;
    });

    contactForm.addEventListener("submit", function(event) {
        event.preventDefault();

        contactErrorSummary.hidden = true;
        contactSuccess.hidden = true;

        let firstInvalidField = null;

        contactFields.forEach(item => {
            const field = document.getElementById(item.id);
            const error = document.getElementById(item.id + "Error");

            if (!field.value.trim() || !field.validity.valid) {
                error.textContent = item.message;
                field.setAttribute("aria-invalid", "true");
                field.setAttribute("aria-describedby", item.id + "Error");

                if (!firstInvalidField) {
                    firstInvalidField = field;
                }
            } else {
                clearContactError(field);
            }
        });

        if (firstInvalidField) {
            contactErrorSummary.textContent =
                "Lomakkeessa on virheitä. Tarkista kentät.";
            contactErrorSummary.hidden = false;
            firstInvalidField.focus();
            return;
        }

        const name = document.getElementById("contactName").value;

        contactSuccess.textContent =
            "Kiitos " + name +
            "! Viestisi on valmis. Tämä on harjoituslomake, eikä viestiä lähetetä oikeasti.";

        contactSuccess.hidden = false;
        contactSuccess.focus();

        contactForm.reset();
    });
}

let kaikkiArvostelut = [];

const arvosteluSuodatin = document.getElementById("arvostelu-suodatin");
const arvosteluLista = document.getElementById("arvostelu-lista");
const arvosteluTilanne = document.getElementById("arvostelu-tilanne");

const ARVOSTELU_VALINTA = "ajokaista-arvostelu-suodatin";

function naytaArvostelut() {
    if (!arvosteluLista) return;

    const naytaVainHyvat = arvosteluSuodatin
        ? arvosteluSuodatin.checked
        : false;

    const suodatetut = kaikkiArvostelut.filter(arvostelu => {
        return !naytaVainHyvat || Number(arvostelu.rating) >= 4;
    });

    arvosteluLista.innerHTML = "";

    if (arvosteluTilanne) {
        arvosteluTilanne.textContent =
            `Näytetään ${suodatetut.length} / ${kaikkiArvostelut.length} arvostelua.`;
    }

    if (suodatetut.length === 0) {
        arvosteluLista.textContent =
            "Valitsemallasi suodattimella ei löytynyt arvosteluja.";
        return;
    }

    suodatetut.forEach(arvostelu => {
        const kortti = document.createElement("article");
        kortti.className = "course-card";

        // Arvostelun tunnistetiedot
        kortti.dataset.id = arvostelu.id;
        kortti.dataset.rating = arvostelu.rating;

        // Tähdet
        const tahdet = document.createElement("p");
        const maara = Math.max(0, Math.min(5, Number(arvostelu.rating) || 0));
        tahdet.textContent = "★".repeat(maara);

        // Arvosteluteksti sellaisenaan
        const teksti = document.createElement("p");
        teksti.textContent = arvostelu.text ?? "";

        // Kirjoittajan nimi tai Anonyymi
        const kirjoittaja = document.createElement("strong");

        kirjoittaja.textContent =
            typeof arvostelu.name === "string" &&
            arvostelu.name.trim() !== ""
                ? arvostelu.name
                : "Anonyymi";

        kortti.append(tahdet, teksti, kirjoittaja);
        arvosteluLista.appendChild(kortti);
    });
}

async function haeArvostelut() {
    if (!arvosteluLista) return;

    try {
        const parametrit = new URLSearchParams({
            customer: CUSTOMER_NUMBER,
            lang: "fi"
        });

        const testi = new URLSearchParams(window.location.search)
            .get("simulate");

        if (testi === "new" || testi === "500") {
            parametrit.set("simulate", testi);
        }

        const osoite = `${API_URL}/reviews?${parametrit}`;
        const vastaus = await haeVastaus(osoite);

        if (!vastaus.ok) {
            throw new Error("Arvostelujen hakeminen epäonnistui.");
        }

        const tiedot = await vastaus.json();

        if (!Array.isArray(tiedot.items)) {
            throw new Error("Arvostelutietojen muoto on virheellinen.");
        }

        kaikkiArvostelut = tiedot.items;

        naytaArvostelut();

    } catch (virhe) {
        console.error("Arvostelujen haku epäonnistui:", virhe);

        arvosteluLista.textContent =
            "Arvosteluja ei voitu ladata juuri nyt.";

        if (arvosteluTilanne) {
            arvosteluTilanne.textContent =
                "Arvostelupalvelu ei ole käytettävissä.";
        }
    }
}

// Palautetaan tallennettu checkbox-valinta
if (arvosteluSuodatin) {
    arvosteluSuodatin.checked =
        localStorage.getItem(ARVOSTELU_VALINTA) === "true";

    arvosteluSuodatin.addEventListener("change", function () {
        localStorage.setItem(
            ARVOSTELU_VALINTA,
            arvosteluSuodatin.checked
        );

        naytaArvostelut();
    });
}

// Arvostelut haetaan vain sivulla, jolla arvosteluosio on
if (arvosteluLista) {
    haeArvostelut();
}

// Estetään tulevaisuuden syntymäpäivät
const syntymaaikaKentta = document.getElementById("birthDate");

if (syntymaaikaKentta) {
    const tanaan = new Date();
    const vuosi = tanaan.getFullYear();
    const kuukausi = String(tanaan.getMonth() + 1).padStart(2, "0");
    const paiva = String(tanaan.getDate()).padStart(2, "0");

    syntymaaikaKentta.max = `${vuosi}-${kuukausi}-${paiva}`;
}
