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
            "#bb2-mode{position:absolute;left:calc(50% + 150px);z-index:5;display:flex;align-items:center;white-space:nowrap}" +
            "#bb2-mode label{margin:0 -1px 0 0;cursor:pointer;width:auto;padding:4px 14px;font-size:15px;line-height:20px;" +
            "background:#262626 !important;color:#e8e8e8 !important;border:1px solid rgba(255,255,255,0.4) !important}" +
            "#bb2-mode label.btn-left{border-radius:8px 0 0 8px}#bb2-mode label.btn-right{border-radius:0 8px 8px 0}" +
            "#bb2-mode label:hover{background:#3a3a3a !important}" +
            "#bb2-mode input:checked + label{background:#4d4563 !important;color:#ffffff !important;font-weight:bold}" +
            "#bb2-mode input:focus-visible + label{outline:2px solid #9d8fd0;outline-offset:1px}";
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

        // keep the plain game name as the page heading for every difficulty
        var fixTitle = function () {
            if (title && title.textContent && title.textContent.indexOf("Boundless Black 2") === 0) {
                title.textContent = "Boundless Black 2";
            }
        };
        fixTitle();
        setTimeout(fixTitle, 500);
        setTimeout(fixTitle, 2000);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", render);
    } else {
        render();
    }
})();
