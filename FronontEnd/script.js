
/* ==========================================
   CAREERNEST - INTERNSHIP MANAGEMENT SYSTEM
   ========================================== */

// API CONFIGURATION

const API_URL = "http://localhost:8080/api/internships";

let internships = [];

let alertTimer;


// DOM SHORTCUT

const $ = id => document.getElementById(id);


// LOAD DATA WHEN PAGE OPENS

document.addEventListener("DOMContentLoaded", loadInternships);


// ==========================================
// API CONNECTION STATUS
// ==========================================

function setConnection(online) {

    $("statusDot").className =
        online ? "status-dot online" : "status-dot offline";

    $("statusText").textContent =
        online ? "API connected" : "API unavailable";
}


// ==========================================
// ALERT MESSAGE
// ==========================================

function showAlert(message, type = "success") {

    $("alertBox").textContent = message;

    $("alertBox").className = `alert ${type}`;

    clearTimeout(alertTimer);

    alertTimer = setTimeout(() => {
        $("alertBox").classList.add("hidden");
    }, 4500);
}


// ==========================================
// READ API RESPONSE
// ==========================================

async function readResponse(response) {

    const text = await response.text();

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}


function getErrorMessage(data, response) {

    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (data && typeof data === "object") {

        return data.message ||
            data.error ||
            data.detail ||
            `Request failed (${response.status})`;
    }

    return `Request failed (${response.status})`;
}


// ==========================================
// HTML SAFETY
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);
}


// ==========================================
// FORMAT CURRENCY
// ==========================================

function rupees(value) {

    const amount = Number(value);

    return Number.isFinite(amount)
        ? new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(amount)
        : "₹0";
}


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(value) {

    if (!value) return "—";

    const parts = String(value).split("-");

    if (parts.length === 3 && parts[0].length === 4) {

        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    return String(value);
}


// ==========================================
// LOAD INTERNSHIPS - GET
// ==========================================

async function loadInternships() {

    $("internshipTableBody").innerHTML = `
        <tr>
            <td colspan="8" class="empty">
                Loading internships...
            </td>
        </tr>
    `;

    try {

        const response = await fetch(API_URL, {
            headers: {
                Accept: "application/json"
            }
        });

        const data = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(data, response));
        }

        if (!Array.isArray(data)) {
            throw new Error("GET API must return a JSON array.");
        }

        internships = data;

        setConnection(true);

        renderAll();

    } catch (error) {

        internships = [];

        setConnection(false);

        updateStats();

        updateFilters();

        $("internshipTableBody").innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    Unable to load internships.
                    <br><br>
                    ${escapeHTML(error.message)}
                    <br><br>
                    Check whether your Spring Boot application is running.
                </td>
            </tr>
        `;

        $("recordCount").textContent = "Showing 0 internships";

        showAlert(error.message, "error");
    }
}


// ==========================================
// RENDER ALL SECTIONS
// ==========================================

function renderAll() {

    updateStats();

    updateFilters();

    renderTable();
}


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateStats() {

    const total = internships.length;

    const companies = new Set(
        internships
            .map(i => String(i.companyName || "").trim().toLowerCase())
            .filter(Boolean)
    ).size;

    const remote = internships.filter(
        i => String(i.workMode || "").toLowerCase() === "remote"
    ).length;

    const stipendTotal = internships.reduce(
        (sum, i) => sum + (Number(i.stipend) || 0),
        0
    );

    const average = total > 0 ? stipendTotal / total : 0;

    $("totalInternships").textContent = total;

    $("totalCompanies").textContent = companies;

    $("remoteCount").textContent = remote;

    $("averageStipend").textContent = rupees(average);
}


// ==========================================
// FILTER OPTIONS
// ==========================================

function updateFilters() {

    const modeSelect = $("workModeFilter");

    const domainSelect = $("domainFilter");

    const oldMode = modeSelect.value;

    const oldDomain = domainSelect.value;


    const modes = [
        ...new Set(
            internships
                .map(i => String(i.workMode || "").trim())
                .filter(Boolean)
        )
    ].sort();


    const domains = [
        ...new Set(
            internships
                .map(i => String(i.domain || "").trim())
                .filter(Boolean)
        )
    ].sort();


    modeSelect.innerHTML =
        '<option value="">All work modes</option>' +
        modes.map(mode =>
            `<option value="${escapeHTML(mode)}">${escapeHTML(mode)}</option>`
        ).join("");


    domainSelect.innerHTML =
        '<option value="">All domains</option>' +
        domains.map(domain =>
            `<option value="${escapeHTML(domain)}">${escapeHTML(domain)}</option>`
        ).join("");


    if (modes.includes(oldMode)) {
        modeSelect.value = oldMode;
    }

    if (domains.includes(oldDomain)) {
        domainSelect.value = oldDomain;
    }
}


// ==========================================
// WORK MODE CSS CLASS
// ==========================================

function modeClass(mode) {

    const value = String(mode || "").toLowerCase();

    if (value === "remote") return "mode-remote";

    if (value === "on-site") return "mode-on-site";

    if (value === "hybrid") return "mode-hybrid";

    return "mode-remote";
}


// ==========================================
// DISPLAY INTERNSHIPS - GET
// ==========================================

function renderTable() {

    const query = $("searchInput").value.trim().toLowerCase();

    const modeFilter = $("workModeFilter").value;

    const domainFilter = $("domainFilter").value;

    const sort = $("sortFilter").value;


    const rows = internships.filter(i => {

        const searchable = [
            i.internshipTitle,
            i.companyName,
            i.domain,
            i.workMode
        ].join(" ").toLowerCase();

        return searchable.includes(query)
            && (!modeFilter || i.workMode === modeFilter)
            && (!domainFilter || i.domain === domainFilter);
    });


    // SORT RECORDS

    rows.sort((a, b) => {

        if (sort === "stipend-desc") {
            return Number(b.stipend) - Number(a.stipend);
        }

        if (sort === "stipend-asc") {
            return Number(a.stipend) - Number(b.stipend);
        }

        if (sort === "deadline-asc") {
            return String(a.applicationDeadline || "")
                .localeCompare(String(b.applicationDeadline || ""));
        }

        if (sort === "deadline-desc") {
            return String(b.applicationDeadline || "")
                .localeCompare(String(a.applicationDeadline || ""));
        }

        return String(a.internshipTitle || "")
            .localeCompare(String(b.internshipTitle || ""));
    });


    if (!rows.length) {

        $("internshipTableBody").innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    No internships found.
                    <br><br>
                    Try changing your search or filters.
                </td>
            </tr>
        `;

    } else {

        $("internshipTableBody").innerHTML = rows.map(i => {

            return `
                <tr>

                    <td>
                        <div class="internship-title">
                            🚀 ${escapeHTML(i.internshipTitle)}
                        </div>

                        <div class="internship-id">
                            ID: ${escapeHTML(i.internshipId)}
                        </div>
                    </td>

                    <td>
                        <span class="company-name">
                            ${escapeHTML(i.companyName)}
                        </span>
                    </td>

                    <td>
                        <span class="domain-pill">
                            ${escapeHTML(i.domain)}
                        </span>
                    </td>

                    <td>
                        ${escapeHTML(i.durationMonths)} months
                    </td>

                    <td class="stipend">
                        ${rupees(i.stipend)}
                    </td>

                    <td>
                        <span class="mode-pill ${modeClass(i.workMode)}">
                            ${escapeHTML(i.workMode)}
                        </span>
                    </td>

                    <td>
                        ${escapeHTML(formatDate(i.applicationDeadline))}
                    </td>

                    <td>
                        <div class="action-group">

                            <button
                                class="action-btn view-btn"
                                data-action="view"
                                data-id="${escapeHTML(i.internshipId)}">
                                View
                            </button>

                            <button
                                class="action-btn edit-btn"
                                data-action="edit"
                                data-id="${escapeHTML(i.internshipId)}">
                                Edit
                            </button>

                            <button
                                class="action-btn delete-btn"
                                data-action="delete"
                                data-id="${escapeHTML(i.internshipId)}">
                                Delete
                            </button>

                        </div>
                    </td>

                </tr>
            `;

        }).join("");
    }


    $("recordCount").textContent =
        `Showing ${rows.length} of ${internships.length} internships`;
}


// ==========================================
// OPEN ADD FORM
// ==========================================

function openAddForm() {

    $("internshipForm").reset();

    $("internshipId").value = "";

    $("modalTitle").textContent = "Add new internship";

    $("saveBtn").textContent = "Save internship";

    $("modalOverlay").classList.remove("hidden");

    $("internshipTitle").focus();
}


// ==========================================
// OPEN EDIT FORM
// ==========================================

function openEditForm(id) {

    const i = internships.find(
        item => String(item.internshipId) === String(id)
    );

    if (!i) {

        showAlert("Internship not found. Refresh and try again.", "error");

        return;
    }


    $("internshipId").value = i.internshipId;

    $("internshipTitle").value = i.internshipTitle ?? "";

    $("companyName").value = i.companyName ?? "";

    $("domain").value = i.domain ?? "";

    $("durationMonths").value = i.durationMonths ?? "";

    $("stipend").value = i.stipend ?? "";

    $("workMode").value = i.workMode ?? "";

    $("applicationDeadline").value = i.applicationDeadline ?? "";


    $("modalTitle").textContent = "Update internship";

    $("saveBtn").textContent = "Update internship";

    $("modalOverlay").classList.remove("hidden");

    $("internshipTitle").focus();
}


// ==========================================
// CLOSE FORM
// ==========================================

function closeForm() {

    $("modalOverlay").classList.add("hidden");

    $("internshipForm").reset();

    $("internshipId").value = "";
}


// ==========================================
// GET FORM DATA
// ==========================================

function getFormData() {

    return {

        internshipTitle: $("internshipTitle").value.trim(),

        companyName: $("companyName").value.trim(),

        domain: $("domain").value,

        durationMonths: Number($("durationMonths").value),

        stipend: Number($("stipend").value),

        workMode: $("workMode").value,

        applicationDeadline: $("applicationDeadline").value

    };
}


// ==========================================
// FORM VALIDATION
// ==========================================

function validateForm(data) {

    if (
        !data.internshipTitle ||
        !data.companyName ||
        !data.domain ||
        !data.workMode ||
        !data.applicationDeadline
    ) {
        return "Please complete all required fields.";
    }

    if (
        !Number.isInteger(data.durationMonths) ||
        data.durationMonths <= 0 ||
        data.durationMonths > 60
    ) {
        return "Duration must be a whole number between 1 and 60 months.";
    }

    if (
        !Number.isFinite(data.stipend) ||
        data.stipend < 0
    ) {
        return "Stipend cannot be negative.";
    }

    return "";
}


// ==========================================
// POST AND PUT OPERATIONS
// ==========================================

$("internshipForm").addEventListener("submit", async event => {

    event.preventDefault();

    const id = $("internshipId").value;

    const editing = Boolean(id);

    const data = getFormData();

    const error = validateForm(data);


    if (error) {

        showAlert(error, "error");

        return;
    }


    $("saveBtn").disabled = true;

    $("saveBtn").textContent =
        editing ? "Updating..." : "Saving...";


    try {

        const response = await fetch(
            editing
                ? `${API_URL}/${encodeURIComponent(id)}`
                : API_URL,
            {
                method: editing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },

                body: JSON.stringify(data)
            }
        );


        const result = await readResponse(response);

        if (!response.ok) {

            throw new Error(getErrorMessage(result, response));
        }


        closeForm();

        await loadInternships();

        showAlert(
            editing
                ? "Internship updated successfully! 🎉"
                : "New internship added successfully! 🚀",
            "success"
        );


    } catch (error) {

        showAlert(error.message, "error");

    } finally {

        $("saveBtn").disabled = false;

        $("saveBtn").textContent =
            editing ? "Update internship" : "Save internship";
    }

});


// ==========================================
// GET - INTERNSHIP BY ID
// ==========================================

async function viewInternship(id) {

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                headers: {
                    Accept: "application/json"
                }
            }
        );


        const i = await readResponse(response);

        if (!response.ok) {

            throw new Error(getErrorMessage(i, response));
        }

        if (!i || typeof i !== "object") {

            throw new Error("Internship details could not be read.");
        }


        const details = [

            ["Internship ID", i.internshipId],

            ["Internship title", "🚀 " + (i.internshipTitle ?? "")],

            ["Company name", i.companyName],

            ["Domain", i.domain],

            ["Duration", `${i.durationMonths ?? "—"} months`],

            ["Monthly stipend", rupees(i.stipend)],

            ["Work mode", i.workMode],

            ["Application deadline", formatDate(i.applicationDeadline)]

        ];


        $("viewDetails").innerHTML = details.map(([label, value]) => {

            return `
                <div class="detail-card">
                    <div class="detail-label">${escapeHTML(label)}</div>
                    <div class="detail-value">${escapeHTML(value ?? "—")}</div>
                </div>
            `;

        }).join("");


        $("viewOverlay").classList.remove("hidden");


    } catch (error) {

        showAlert(error.message, "error");
    }

}


// ==========================================
// CLOSE VIEW MODAL
// ==========================================

function closeView() {

    $("viewOverlay").classList.add("hidden");
}


// ==========================================
// DELETE INTERNSHIP
// ==========================================

async function deleteInternship(id) {

    const i = internships.find(
        item => String(item.internshipId) === String(id)
    );


    if (!i) {

        showAlert("Internship not found. Refresh and try again.", "error");

        return;
    }


    const confirmed = window.confirm(
        `Are you sure you want to delete "${i.internshipTitle}" at ${i.companyName}?`
    );


    if (!confirmed) return;


    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "DELETE",

                headers: {
                    Accept: "application/json"
                }
            }
        );


        const result = await readResponse(response);

        if (!response.ok) {

            throw new Error(getErrorMessage(result, response));
        }


        await loadInternships();

        showAlert(
            "Internship deleted successfully.",
            "success"
        );


    } catch (error) {

        showAlert(error.message, "error");
    }

}


// ==========================================
// TABLE ACTIONS
// ==========================================

$("internshipTableBody").addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;


    if (button.dataset.action === "view") {
        viewInternship(id);
    }

    if (button.dataset.action === "edit") {
        openEditForm(id);
    }

    if (button.dataset.action === "delete") {
        deleteInternship(id);
    }

});


// ==========================================
// BUTTON EVENTS
// ==========================================

$("addBtn").addEventListener("click", openAddForm);

$("refreshBtn").addEventListener("click", loadInternships);

$("closeBtn").addEventListener("click", closeForm);

$("cancelBtn").addEventListener("click", closeForm);

$("closeViewBtn").addEventListener("click", closeView);

$("closeViewAction").addEventListener("click", closeView);


// ==========================================
// SEARCH
// ==========================================

$("searchInput").addEventListener("input", renderTable);


// ==========================================
// FILTERS AND SORTING
// ==========================================

$("workModeFilter").addEventListener("change", renderTable);

$("domainFilter").addEventListener("change", renderTable);

$("sortFilter").addEventListener("change", renderTable);


// ==========================================
// CLICK OUTSIDE MODAL TO CLOSE
// ==========================================

$("modalOverlay").addEventListener("click", event => {

    if (event.target === $("modalOverlay")) {
        closeForm();
    }

});


$("viewOverlay").addEventListener("click", event => {

    if (event.target === $("viewOverlay")) {
        closeView();
    }

});


// ==========================================
// ESCAPE KEY
// ==========================================

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeForm();

        closeView();
    }

});
