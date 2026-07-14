const form = document.getElementById("uploadForm");
const fileInput = document.getElementById("fileInput");
const dropzone = document.getElementById("dropzone");
const dropzoneEmpty = document.getElementById("dropzoneEmpty");
const dropzoneFilled = document.getElementById("dropzoneFilled");
const scanBar = document.getElementById("scanBar");
const preview = document.getElementById("preview");
const fileName = document.getElementById("fileName");
const clearBtn = document.getElementById("clearBtn");
const uploadBtn = document.getElementById("uploadBtn");
const submitLabel = document.getElementById("submitLabel");
const statusPill = document.getElementById("statusPill");
const statusText = document.getElementById("statusText");
const errorMsg = document.getElementById("errorMsg");
const log = document.getElementById("log");
const logBody = document.getElementById("logBody");
const copyBtn = document.getElementById("copyBtn");
const clock = document.getElementById("clock");

let lastResult = null;

/* ---------------- Clock ---------------- */

function tickClock() {
    clock.textContent = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

tickClock();
setInterval(tickClock, 1000);

/* ---------------- Status ---------------- */

function setStatus(state, label) {

    statusPill.classList.remove(
        "is-busy",
        "is-done",
        "is-error"
    );

    if (state) {
        statusPill.classList.add(state);
    }

    statusText.textContent = label;
}

/* ---------------- Errors ---------------- */

function showError(message) {

    errorMsg.textContent = message;
    errorMsg.classList.add("is-visible");
}

function hideError() {

    errorMsg.textContent = "";
    errorMsg.classList.remove("is-visible");
}

/* ---------------- File Selection ---------------- */

function handleFile(file) {

    if (!file) return;

    fileName.textContent = file.name;

    dropzoneEmpty.hidden = true;
    dropzoneFilled.classList.add("is-active");

    uploadBtn.disabled = false;

    hideError();

    if (file.type.startsWith("image/")) {

        preview.src = URL.createObjectURL(file);
        preview.style.display = "block";

    } else {

        preview.style.display = "none";

    }

}

fileInput.addEventListener("change", () => {
    handleFile(fileInput.files[0]);
});

/* ---------------- Clear ---------------- */

clearBtn.addEventListener("click", (e) => {

    e.preventDefault();

    fileInput.value = "";

    preview.src = "";

    dropzoneEmpty.hidden = false;
    dropzoneFilled.classList.remove("is-active");

    uploadBtn.disabled = true;

    log.hidden = true;
    logBody.innerHTML = "";

    lastResult = null;

    hideError();

    setStatus(null, "Ready");

});

/* ---------------- Drag & Drop ---------------- */

["dragover", "dragenter"].forEach(event => {

    dropzone.addEventListener(event, e => {

        e.preventDefault();

        dropzone.classList.add("is-dragover");

    });

});

["dragleave", "dragend", "drop"].forEach(event => {

    dropzone.addEventListener(event, () => {

        dropzone.classList.remove("is-dragover");

    });

});

dropzone.addEventListener("drop", e => {

    e.preventDefault();

    const file = e.dataTransfer.files[0];

    if (file) {

        fileInput.files = e.dataTransfer.files;

        handleFile(file);

    }

});

/* ---------------- Render OCR Result ---------------- */

function renderLog(data) {

    log.hidden = false;

    logBody.innerHTML = "";

    Object.entries(data).forEach(([key, value]) => {

        const row = document.createElement("div");
        row.className = "log__row";

        const keySpan = document.createElement("span");
        keySpan.className = "log__key";
        keySpan.textContent = key.replace(/_/g, " ");

        const valueSpan = document.createElement("span");
        valueSpan.className = "log__value";
        valueSpan.textContent =
            value === null || value === ""
                ? "No Data"
                : String(value);

        row.appendChild(keySpan);
        row.appendChild(valueSpan);

        logBody.appendChild(row);

    });

}

/* ---------------- Upload ---------------- */

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const file = fileInput.files[0];

    if (!file) {

        showError("Please select a certificate.");

        return;

    }

    hideError();

    uploadBtn.disabled = true;

    submitLabel.textContent = "Scanning...";

    scanBar.classList.add("is-scanning");

    setStatus("is-busy", "Scanning");

    const formData = new FormData();

    formData.append("file", file);

    try {

        const response = await fetch(
            "http://127.0.0.1:8000/api/extract",
            {
                method: "POST",
                body: formData,
                cache: "no-store"
            }
        );

        if (!response.ok) {

            throw new Error(
                `Server Error: ${response.status}`
            );

        }

        const data = await response.json();

        console.log("OCR Result:", data);

        lastResult = data;

        renderLog(data);

        setStatus("is-done", "Completed");

    }
    catch (error) {

        console.error(error);

        setStatus("is-error", "Failed");

        showError(error.message);

    }
    finally {

        uploadBtn.disabled = false;

        submitLabel.textContent = "Extract Text";

        scanBar.classList.remove("is-scanning");

    }

});

/* ---------------- Copy ---------------- */

copyBtn.addEventListener("click", async () => {

    if (!lastResult) return;

    try {

        await navigator.clipboard.writeText(
            JSON.stringify(lastResult, null, 2)
        );

        const oldText = copyBtn.textContent;

        copyBtn.textContent = "Copied!";

        setTimeout(() => {

            copyBtn.textContent = oldText;

        }, 1200);

    }
    catch {

        showError("Unable to copy.");

    }

});