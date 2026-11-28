/* =========================================================
   NICOLÁS TURISMO — JavaScript común a todas las páginas
   ========================================================= */
(function () {
    "use strict";
    var CFG = window.NT_CONFIG || {};
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

    /* ---------- Idioma ES / EN ---------- */
    var ATTRS = ["placeholder", "alt", "aria-label", "title"];
    function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

    window.setLanguage = function (lang) {
        lang = lang === "en" ? "en" : "es";
        document.documentElement.setAttribute("data-lang", lang);
        document.documentElement.lang = lang;
        safeSet("nt_lang", lang);
        $$(".lang-switch button").forEach(function (b) {
            var on = b.dataset.lang === lang;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", on);
        });
        ATTRS.forEach(function (a) {
            $$("[data-" + lang + "-" + a + "]").forEach(function (el) {
                el.setAttribute(a, el.getAttribute("data-" + lang + "-" + a));
            });
        });
        $$("[data-" + lang + "-text]").forEach(function (el) { el.textContent = el.getAttribute("data-" + lang + "-text"); });
        $$(".lightbox [data-lb-" + lang + "]").forEach(function (el) { el.setAttribute("aria-label", el.getAttribute("data-lb-" + lang)); });
        if (document.body.dataset.title_es) {
            document.title = lang === "en" ? document.body.dataset.title_en : document.body.dataset.title_es;
        }
    };
    function lang() { return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "es"; }

    /* ---------- WhatsApp, redes y correo desde config.js ---------- */
    function waLink(text) {
        return "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(text || CFG.whatsappMensaje || "");
    }
    function setupContacts() {
        var hasWa = /^\d{8,15}$/.test(CFG.whatsapp || "");
        $$("[data-whatsapp]").forEach(function (a) {
            if (!hasWa) return;
            var msg = a.getAttribute("data-wa-text") || CFG.whatsappMensaje;
            a.href = waLink(msg);
            a.target = "_blank"; a.rel = "noopener";
            a.classList.add("is-ready");
        });
        ["facebook", "instagram", "tiktok", "youtube"].forEach(function (n) {
            $$('[data-social="' + n + '"]').forEach(function (a) {
                if (CFG[n]) { a.href = CFG[n]; a.target = "_blank"; a.rel = "noopener"; a.classList.add("is-ready"); }
            });
        });
        $$('[data-social="email"]').forEach(function (a) {
            if (CFG.email) { a.href = "mailto:" + CFG.email; a.classList.add("is-ready"); }
        });
    }

    /* ---------- Volver arriba ---------- */
    function setupBackTop() {
        var b = $("#backTop"); if (!b) return;
        window.addEventListener("scroll", function () { b.classList.toggle("show", window.scrollY > 500); }, { passive: true });
        b.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    }

    /* ---------- Filtros + buscador (destinos y agenda) ---------- */
    function setupFilter() {
        var wrap = $("[data-filter-area]"); if (!wrap) return;
        var items = $$("[data-item]", wrap);
        var chips = $$("[data-chip]");
        var input = $("#siteSearch");
        var empty = $("#emptyState");
        var cat = "todos";
        function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
        function apply() {
            var q = norm(input ? input.value : "").trim(), shown = 0;
            items.forEach(function (it) {
                var okCat = cat === "todos" || it.dataset.cat === cat;
                var okQ = !q || norm(it.dataset.search).indexOf(q) > -1;
                it.classList.toggle("d-none", !(okCat && okQ));
                if (okCat && okQ) shown++;
            });
            if (empty) empty.classList.toggle("d-none", shown > 0);
        }
        chips.forEach(function (c) {
            c.addEventListener("click", function () {
                cat = c.dataset.chip;
                chips.forEach(function (x) { x.classList.toggle("is-active", x === c); x.setAttribute("aria-pressed", x === c); });
                apply();
            });
        });
        if (input) input.addEventListener("input", apply);
        var heroSearch = $("#heroSearch");
        if (heroSearch) heroSearch.addEventListener("submit", function (e) {
            e.preventDefault();
            if (input) { input.value = $("#heroSearchInput").value; apply(); }
            var t = $("#destinos"); if (t) t.scrollIntoView({ behavior: "smooth" });
        });
        apply();
    }

    /* ---------- Galería con ampliación (lightbox) ---------- */
    function setupLightbox() {
        var items = $$("[data-lightbox]"); if (!items.length || !window.bootstrap) return;
        var m = document.createElement("div");
        m.className = "modal fade lightbox"; m.tabIndex = -1; m.setAttribute("aria-hidden", "true");
        m.innerHTML = '<div class="modal-dialog modal-dialog-centered modal-xl"><div class="modal-content">' +
            '<button class="lb-close" aria-label="Cerrar" data-lb-es="Cerrar" data-lb-en="Close" data-bs-dismiss="modal"><i class="bi bi-x-lg"></i></button>' +
            '<button class="lb-btn lb-prev" aria-label="Anterior" data-lb-es="Anterior" data-lb-en="Previous"><i class="bi bi-chevron-left"></i></button>' +
            '<img alt=""><div class="caption"></div>' +
            '<button class="lb-btn lb-next" aria-label="Siguiente" data-lb-es="Siguiente" data-lb-en="Next"><i class="bi bi-chevron-right"></i></button></div></div>';
        document.body.appendChild(m); setLanguage(lang());
        var modal = new bootstrap.Modal(m), img = $("img", m), cap = $(".caption", m), idx = 0;
        function show(i) {
            idx = (i + items.length) % items.length;
            var it = items[idx];
            img.src = it.dataset.full; img.alt = it.dataset.alt || "";
            cap.textContent = it.dataset[lang() === "en" ? "capEn" : "capEs"] || "";
        }
        items.forEach(function (it, i) {
            it.addEventListener("click", function (e) { e.preventDefault(); show(i); modal.show(); });
        });
        $(".lb-prev", m).addEventListener("click", function () { show(idx - 1); });
        $(".lb-next", m).addEventListener("click", function () { show(idx + 1); });
        m.addEventListener("keydown", function (e) {
            if (e.key === "ArrowLeft") show(idx - 1);
            if (e.key === "ArrowRight") show(idx + 1);
        });
    }

    /* ---------- Reseñas y calificaciones (guardadas en este navegador) ---------- */
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function setupReviews() {
        var box = $("#reviews"); if (!box) return;
        var key = "nt_reviews_" + box.dataset.page;
        var list = $("#reviewList"), avg = $("#reviewAvg"), form = $("#reviewForm");
        function load() { try { return JSON.parse(safeGet(key) || "[]"); } catch (e) { return []; } }
        function render() {
            var data = load();
            if (!data.length) {
                list.innerHTML = '<p class="text-muted mb-0">' + (lang() === "en" ? "No reviews yet. Be the first to share your experience." : "Aún no hay reseñas. Sé la primera persona en compartir su experiencia.") + "</p>";
                avg.textContent = ""; return;
            }
            var sum = data.reduce(function (a, r) { return a + r.stars; }, 0);
            avg.innerHTML = '<span class="stars">' + "★".repeat(Math.round(sum / data.length)) + "</span> " + (sum / data.length).toFixed(1) + " (" + data.length + ")";
            list.innerHTML = data.slice().reverse().map(function (r) {
                return '<div class="review-item"><span class="stars">' + "★".repeat(r.stars) + "☆".repeat(5 - r.stars) + "</span> <strong>" + esc(r.name) + '</strong> <small class="text-muted">· ' + esc(r.date) + "</small><p class=\"mb-0\">" + esc(r.text) + "</p></div>";
            }).join("");
        }
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var st = form.querySelector('input[name="stars"]:checked');
            var name = form.elements.name.value.trim(), text = form.elements.text.value.trim();
            var err = $("#reviewError");
            if (!st || !name || !text) { err.classList.remove("d-none"); return; }
            err.classList.add("d-none");
            var data = load();
            data.push({ stars: +st.value, name: name.slice(0, 40), text: text.slice(0, 500), date: new Date().toLocaleDateString(lang() === "en" ? "en-US" : "es-CO") });
            safeSet(key, JSON.stringify(data));
            form.reset(); render();
        });
        render();
        document.addEventListener("nt:lang", render);
    }

    /* ---------- Formulario de contacto ---------- */
    function setupContactForm() {
        var f = $("#contactForm"); if (!f) return;
        var ok = $("#contactOk"), bad = $("#contactBad");
        f.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!f.checkValidity()) { f.classList.add("was-validated"); return; }
            var d = {
                nombre: f.elements.nombre.value.trim(), correo: f.elements.correo.value.trim(),
                tipo: f.elements.tipo.value, mensaje: f.elements.mensaje.value.trim()
            };
            var text = "Nombre: " + d.nombre + "\nCorreo: " + d.correo + "\nTipo: " + d.tipo + "\nMensaje: " + d.mensaje;
            function done() { ok.classList.remove("d-none"); bad.classList.add("d-none"); $("#contactDemo").classList.add("d-none"); f.reset(); f.classList.remove("was-validated"); }
            function fail() { bad.classList.remove("d-none"); ok.classList.add("d-none"); }
            if (CFG.formEndpoint) {
                fetch(CFG.formEndpoint, { method: "POST", headers: { "Accept": "application/json", "Content-Type": "application/json" }, body: JSON.stringify(d) })
                    .then(function (r) { r.ok ? done() : fail(); }).catch(fail);
            } else if (/^\d{8,15}$/.test(CFG.whatsapp || "")) {
                window.open(waLink(text), "_blank", "noopener"); done();
            } else if (CFG.email) {
                window.location.href = "mailto:" + CFG.email + "?subject=" + encodeURIComponent("Contacto Nicolás Turismo – " + d.tipo) + "&body=" + encodeURIComponent(text);
                done();
            } else {
                f.reset(); f.classList.remove("was-validated"); $("#contactDemo").classList.remove("d-none"); ok.classList.add("d-none"); bad.classList.add("d-none"); // sin canal configurado (ver js/config.js)
            }
        });
    }

    /* ---------- Inicio ---------- */
    document.addEventListener("DOMContentLoaded", function () {
        var langSaved = safeGet("nt_lang") === "en" ? "en" : "es";
        setLanguage(langSaved);
        $$(".lang-switch button").forEach(function (b) {
            b.addEventListener("click", function () { setLanguage(b.dataset.lang); document.dispatchEvent(new Event("nt:lang")); });
        });
        setupContacts(); setupBackTop(); setupFilter(); setupLightbox(); setupReviews(); setupContactForm();
    });
})();
