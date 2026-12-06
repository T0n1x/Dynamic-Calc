// Boundless Black 2: difficulty selector (Challenge / Normal / Easy) shown under the title.
// Each difficulty is its own data source; switching keeps every other URL parameter.
(function () {
    var BB2_MODES = [
        { key: "boundlessblack2", label: "Challenge" },
        { key: "boundlessblack2normal", label: "Normal" },
        { key: "boundlessblack2easy", label: "Easy" }
    ];

    function current() {
        return new URLSearchParams(window.location.search).get("data");
    }

    function isBB2(data) {
        return BB2_MODES.some(function (m) { return m.key === data; });
    }

    function render() {
        var data = current();
        if (!isBB2(data) || document.getElementById("bb2-mode")) return;

        // Missing Pokémon sprite -> try, in order: the other extension (.gif/.png), the other sprite folders,
        // the name without accents ("flabébé" -> "flabebe"), then the base forme ("starmie-mega" -> "starmie").
        // Covers Gen 8-9 species without an animated .gif and rom formes without art (e.g. Legends Z-A megas).
        var SPRITE_DIRS = ["front", "back", "newhd", "pokesprite"];
        function spriteCandidates(prefix, dir, name, ext) {
            var names = [], n = name, plain;
            while (true) {
                names.push(n);
                plain = n.normalize ? n.normalize("NFD").replace(/[̀-ͯ]/g, "") : n;
                if (plain !== n) names.push(plain);
                if (n.indexOf("-") < 0) break;
                n = n.replace(/-[^-]*$/, "");
            }
            // front-facing art first for the opponent and the icons, back art first for the player
            // "bb2" holds the art added for Boundless Black 2 (e.g. Legends Z-A megas): any image there is used for every view
            var ORDER = { front: ["front", "bb2", "newhd", "pokesprite", "back"], back: ["back", "bb2", "front", "newhd", "pokesprite"],
                          newhd: ["newhd", "bb2", "pokesprite", "front", "back"], pokesprite: ["pokesprite", "bb2", "newhd", "front", "back"] };
            var dirs = ORDER[dir] || [dir];
            var out = [];
            names.forEach(function (nm) {
                dirs.forEach(function (d) {
                    [ext, ext === "gif" ? "png" : "gif"].forEach(function (x) {
                        var url = prefix + d + "/" + nm + "." + x;
                        if (out.indexOf(url) < 0) out.push(url);
                    });
                });
            });
            return out;
        }
        document.addEventListener("error", function (e) {
            var img = e.target;
            if (!img || img.tagName !== "IMG") return;
            var list = img.bb2Candidates;
            if (!list) {
                var src = img.getAttribute("src") || "";
                var m = src.match(/^(.*\/img\/)([^\/]+)\/([^\/?#]+)\.(png|gif)(\?.*)?$/i);
                if (!m) return;
                var name;
                try { name = decodeURIComponent(m[3]); } catch (err) { name = m[3]; }
                if (m[2] === "items") {
                    // rom items without an icon: "garchompite_z" -> "garchompite"; none at all -> hide the icon
                    list = [];
                    if (/_[a-z]$/.test(name)) list.push(m[1] + "items/" + name.replace(/_[a-z]$/, "") + ".png");
                    img.bb2Candidates = list;
                    img.bb2Hide = true;
                } else if (SPRITE_DIRS.indexOf(m[2]) >= 0) {
                    list = img.bb2Candidates = spriteCandidates(m[1], m[2], name, m[4].toLowerCase()).slice(1);
                } else {
                    return;
                }
                img.bb2Original = src;
            }
            if (!list.length) {
                if (img.bb2Hide) img.style.visibility = "hidden";
                return;
            }
            img.bb2Setting = list.shift();
            img.setAttribute("src", img.bb2Setting);
        }, true);
        // the calc reuses <img> elements: when the calc itself sets a new sprite, start a fresh search for it
        new MutationObserver(function (muts) {
            muts.forEach(function (mu) {
                var img = mu.target;
                if (img.bb2Candidates && img.getAttribute("src") !== img.bb2Setting) { img.bb2Candidates = null; img.bb2Hide = false; img.style.visibility = ""; }
            });
        }).observe(document.body, { attributes: true, attributeFilter: ["src"], subtree: true });

        var box = document.createElement("div");
        box.id = "bb2-mode";
        box.setAttribute("role", "radiogroup");
        box.setAttribute("aria-label", "Difficulty");

        BB2_MODES.forEach(function (m, i) {
            var id = "bb2-mode-" + m.key;
            var input = document.createElement("input");
            input.type = "radio";
            input.name = "bb2-mode";
            input.id = id;
            input.value = m.key;
            input.className = "visually-hidden";
            if (m.key === data) input.checked = true;

            var label = document.createElement("label");
            label.htmlFor = id;
            label.textContent = m.label;
            label.className = "btn btn-small " + (i === 0 ? "btn-left" : i === BB2_MODES.length - 1 ? "btn-right" : "btn-mid");

            input.addEventListener("change", function () {
                var params = new URLSearchParams(window.location.search);
                params.set("data", m.key);
                window.location.search = params.toString();
            });

            box.appendChild(input);
            box.appendChild(label);
        });

        var style = document.createElement("style");
        style.textContent =
            "#bb2-mode{position:absolute;left:calc(50% + 175px);z-index:5;display:flex;align-items:center;white-space:nowrap}" +
            "#bb2-mode label{margin:0 -1px 0 0;cursor:pointer;width:auto;padding:4px 14px;font-size:15px;line-height:20px;" +
            "background:#262626 !important;color:#e8e8e8 !important;border:1px solid rgba(255,255,255,0.4) !important}" +
            "#bb2-mode label.btn-left{border-radius:8px 0 0 8px}#bb2-mode label.btn-right{border-radius:0 8px 8px 0}" +
            "#bb2-mode label:hover{background:#3a3a3a !important}" +
            "#bb2-mode input:checked + label{background:#4d4563 !important;color:#ffffff !important;font-weight:bold}" +
            "#bb2-mode input:focus-visible + label{outline:2px solid #9d8fd0;outline-offset:1px}" +
            "#bb2-version{font-size:0.55em;opacity:0.7;margin-left:6px;vertical-align:middle}";
        document.head.appendChild(style);

        var title = document.getElementById("rom-title");
        if (title && title.parentNode) {
            title.parentNode.insertBefore(box, title.nextSibling);
            // vertically centre the buttons on the title line
            var place = function () {
                box.style.top = (title.offsetTop + (title.offsetHeight - box.offsetHeight) / 2) + "px";
            };
            place();
            setTimeout(place, 500);
            setTimeout(place, 2000);
        }

        // same heading for every difficulty, with the game version from the data file (e.g. "Boundless Black 2 v1.0.9")
        var fixTitle = function () {
            if (!title || !title.textContent || title.textContent.indexOf("Boundless Black 2") !== 0) return;
            var data = (typeof npoint_data != "undefined" && npoint_data) || (typeof backup_data != "undefined" && backup_data) || null;
            var version = data && data.version ? " v" + data.version : "";
            var heading = "Boundless Black 2" + version;
            if (title.textContent !== heading) {
                title.textContent = "Boundless Black 2";
                if (version) {
                    var v = document.createElement("span");
                    v.id = "bb2-version";
                    v.textContent = version;
                    title.appendChild(v);
                }
            }
        };
        fixTitle();
        [300, 1000, 2000, 4000, 8000].forEach(function (ms) { setTimeout(fixTitle, ms); });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", render);
    } else {
        render();
    }
})();

// Boundless Black 2: Supreme Overlord needs how many allies have fainted (rom: x1.0 / 1.1 / 1.2 / 1.3 / 1.4 / 1.5)
(function () {
    function setup() {
        if (typeof TITLE === "undefined" || String(TITLE).indexOf("Boundless Black 2") !== 0) return;
        $(".abilityToggle").each(function () {
            if ($(this).siblings(".bb2-overlord").length) return;
            var sel = $('<select class="bb2-overlord calc-trigger" title="Allies fainted (Supreme Overlord)" style="display:none;margin-left:4px"></select>');
            for (var i = 0; i <= 5; i++) sel.append($("<option>").val(i).text(i + " KO"));
            $(this).after(sel);
        });
        var sync = function () {
            $(".poke-info").each(function () {
                var on = $(this).find(".ability").val() === "Supreme Overlord";
                $(this).find(".bb2-overlord").toggle(on);
                if (!on) $(this).find(".bb2-overlord").val("0");
            });
        };
        $(document).on("change keyup", ".ability", sync);
        $(document).on("change", ".set-selector", function () { setTimeout(sync, 50); });
        sync();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(setup, 1500); });
    else setTimeout(setup, 1500);
})();
