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
 
/* ---------- Clock ---------- */
function tickClock() {
    clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
tickClock();
setInterval(tickClock, 1000);
 
/* ---------- Status pill ---------- */
function setStatus(state, label) {
    statusPill.classList.remove("is-busy", "is-done", "is-error");
    if (state) statusPill.classList.add(state);
    statusText.textContent = label;
}
 
/* ---------- File selection ---------- */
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
 
fileInput.addEventListener("change", () => handleFile(fileInput.files[0]));
 
clearBtn.addEventListener("click", (e) => {
    e.preventDefault();
    fileInput.value = "";
    dropzoneEmpty.hidden = false;
    dropzoneFilled.classList.remove("is-active");
    uploadBtn.disabled = true;
    log.hidden = true;
    logBody.innerHTML = "";
    setStatus(null, "Ready");
});
 
/* ---------- Drag and drop ---------- */
["dragover", "dragenter"].forEach((evt) =>
    dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add("is-dragover");
    })
);
 
["dragleave", "dragend"].forEach((evt) =>
    dropzone.addEventListener(evt, () => dropzone.classList.remove("is-dragover"))
);
 
dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("is-dragover");
    const file = e.dataTransfer.files[0];
    if (file) {
        fileInput.files = e.dataTransfer.files;
        handleFile(file);
    }
});
 
/* ---------- Error display ---------- */
function showError(message) {
    errorMsg.textContent = message;
    errorMsg.classList.add("is-visible");
}
 
function hideError() {
    errorMsg.textContent = "";
    errorMsg.classList.remove("is-visible");
}
 
/* ---------- Render results as a field/value log ---------- */
function renderLog(data) {
    logBody.innerHTML = "";
    log.hidden = false;
 
    const entries = Object.entries(data);
    entries.forEach(([key, value], i) => {
        const row = document.createElement("div");
        row.className = "log__row";
        row.style.animationDelay = `${i * 60}ms`;
 
        const k = document.createElement("span");
        k.className = "log__key";
        k.textContent = key.replace(/_/g, " ");
 
        const v = document.createElement("span");
        v.className = "log__value";
        v.textContent = value === null || value === "" ? "—" : String(value);
 
        row.append(k, v);
        logBody.appendChild(row);
    });
}
 
/* ---------- Submit ---------- */
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const file = fileInput.files[0];
    if (!file) {
        showError("Choose a certificate file first.");
        return;
    }
 
    hideError();
    uploadBtn.disabled = true;
    submitLabel.textContent = "Scanning…";
    scanBar.classList.add("is-scanning");
    setStatus("is-busy", "Scanning");
 
    const formData = new FormData();
    formData.append("file", file);
 
    try {
        // UPDATED: Pointing to the correct FastAPI backend URL
        const response = await fetch("http://127.0.0.1:8000/extract", { 
            method: "POST",
             body: formData
         });
 
        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }
 
        const data = await response.json();
        lastResult = data;
        renderLog(data);
        setStatus("is-done", "Done");
    } catch (err) {
        setStatus("is-error", "Error");
        showError(err.message || "Something went wrong while processing this file.");
    } finally {
        scanBar.classList.remove("is-scanning");
        uploadBtn.disabled = false;
        submitLabel.textContent = "Extract Text";
    }
});
 
/* ---------- Copy JSON ---------- */
copyBtn.addEventListener("click", async () => {
    if (!lastResult) return;
    try {
        await navigator.clipboard.writeText(JSON.stringify(lastResult, null, 2));
        const original = copyBtn.textContent;
        copyBtn.textContent = "Copied";
        setTimeout(() => (copyBtn.textContent = original), 1200);
    } catch {
        showError("Could not copy to clipboard.");
    }
});