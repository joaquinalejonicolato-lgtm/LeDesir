const CONFIG = {
    restaurantName: "Le Désir Restó",
    whatsappNumber: "5491167163454", // Código país + área + número sin + ni espacios
    mapsUrl: "https://maps.google.com/?q=Le+Desir+Resto",
    minGuests: 1,
    maxGuests: 12,
    // 0 = Domingo, 1 = Lunes, 2 = Martes, 3 = Miércoles, 4 = Jueves, 5 = Viernes, 6 = Sábado
    closedWeekdays: [2], // Martes cerrado
    // Horarios dinámicos según el día elegido
    timeSlotsByWeekday: {
        // Lunes y miércoles: 17:00 a 00:00
        1: ["17:00", "18:00", "19:00", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30", "23:00"],
        3: ["17:00", "18:00", "19:00", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30", "23:00"],
        // Jueves a domingo: 10:00 a 00:00
        4: ["10:00", "11:00", "12:00", "13:00", "14:00", "17:00", "19:00", "20:00", "21:00", "22:00", "23:00"],
        5: ["10:00", "11:00", "12:00", "13:00", "14:00", "17:00", "19:00", "20:00", "21:00", "22:00", "23:00"],
        6: ["10:00", "11:00", "12:00", "13:00", "14:00", "17:00", "19:00", "20:00", "21:00", "22:00", "23:00"],
        0: ["10:00", "11:00", "12:00", "13:00", "14:00", "17:00", "19:00", "20:00", "21:00", "22:00", "23:00"]
    },
    defaultTimeSlots: ["20:00", "20:30", "21:00", "21:30", "22:00", "22:30"]
};

const MONTH_NAMES = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
];

let today = new Date();
today.setHours(0, 0, 0, 0);

let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let selectedDate = null;
let selectedTime = null;
let guestsCount = 2;

/* Referencias DOM */
const calMonthTitle = document.getElementById("cal-month-title");
const calDaysGrid = document.getElementById("calendar-days");
const selectedDateLabel = document.getElementById("selected-date-label");
const timePillsWrap = document.getElementById("time-pills");
const guestsCountEl = document.getElementById("guests-count");
const guestsLabelEl = document.getElementById("guests-label");
const guestsDecBtn = document.getElementById("guests-dec-btn");
const guestsIncBtn = document.getElementById("guests-inc-btn");
const bookingErrorEl = document.getElementById("booking-error");
const directWaLink = document.getElementById("direct-wa-link");
const mapsLink = document.getElementById("maps-link");

function pad(n) {
    return String(n).padStart(2, "0");
}

function formatReadableDate(dateObj) {
    return `${pad(dateObj.getDate())}/${pad(dateObj.getMonth() + 1)}/${dateObj.getFullYear()}`;
}

function getSlotsForSelectedDate() {
    if (!selectedDate) return [];
    const day = selectedDate.getDay();
    return CONFIG.timeSlotsByWeekday[day] || CONFIG.defaultTimeSlots;
}

function showError(msg) {
    bookingErrorEl.textContent = msg;
    bookingErrorEl.classList.remove("hidden");
}

function clearError() {
    bookingErrorEl.textContent = "";
    bookingErrorEl.classList.add("hidden");
}

/* Inicializar links externos */
if (directWaLink) {
    const quickMsg = encodeURIComponent(`Hola! Quería hacer una consulta en ${CONFIG.restaurantName}.`);
    directWaLink.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${quickMsg}`;
}
if (mapsLink) {
    mapsLink.href = CONFIG.mapsUrl;
}

/* Render del calendario */
function renderCalendar() {
    calMonthTitle.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;
    calDaysGrid.innerHTML = "";

    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < startOffset; i++) {
        const spacer = document.createElement("span");
        calDaysGrid.appendChild(spacer);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const d = new Date(viewYear, viewMonth, day);
        d.setHours(0, 0, 0, 0);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cal-day-btn";
        btn.textContent = String(day);

        const isPast = d < today;
        const isClosed = CONFIG.closedWeekdays.includes(d.getDay());
        const isSelected = selectedDate && d.getTime() === selectedDate.getTime();

        if (isSelected) btn.classList.add("is-selected");
        if (isPast || isClosed) btn.disabled = true;

        btn.addEventListener("click", () => {
            selectedDate = d;
            selectedDateLabel.textContent = formatReadableDate(d);
            const slots = getSlotsForSelectedDate();
            if (!slots.includes(selectedTime)) {
                selectedTime = slots[0] || null;
            }
            clearError();
            renderCalendar();
            renderTimeSlots();
        });

        calDaysGrid.appendChild(btn);
    }
}

/* Render de horarios según el día seleccionado */
function renderTimeSlots() {
    timePillsWrap.innerHTML = "";

    if (!selectedDate) {
        const placeholder = document.createElement("p");
        placeholder.className = "time-placeholder";
        placeholder.textContent = "Primero elegí una fecha en el calendario para ver los horarios disponibles.";
        timePillsWrap.appendChild(placeholder);
        return;
    }

    const slots = getSlotsForSelectedDate();

    if (!selectedTime || !slots.includes(selectedTime)) {
        selectedTime = slots[0] || null;
    }

    slots.forEach((slot) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `time-pill ${selectedTime === slot ? "is-selected" : ""}`;
        btn.textContent = `${slot} hs`;
        btn.addEventListener("click", () => {
            selectedTime = slot;
            clearError();
            renderTimeSlots();
        });
        timePillsWrap.appendChild(btn);
    });
}

/* Render de contador de personas */
function renderGuests() {
    guestsCountEl.textContent = String(guestsCount);
    guestsLabelEl.textContent = guestsCount === 1 ? "persona" : "personas";
    guestsDecBtn.disabled = guestsCount <= CONFIG.minGuests;
    guestsIncBtn.disabled = guestsCount >= CONFIG.maxGuests;
}

/* Eventos */
document.getElementById("cal-prev-btn")?.addEventListener("click", () => {
    const prev = new Date(viewYear, viewMonth - 1, 1);
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    if (prev < currentMonthStart) return;
    viewYear = prev.getFullYear();
    viewMonth = prev.getMonth();
    renderCalendar();
});

document.getElementById("cal-next-btn")?.addEventListener("click", () => {
    const next = new Date(viewYear, viewMonth + 1, 1);
    viewYear = next.getFullYear();
    viewMonth = next.getMonth();
    renderCalendar();
});

guestsDecBtn?.addEventListener("click", () => {
    if (guestsCount > CONFIG.minGuests) {
        guestsCount -= 1;
        renderGuests();
    }
});

guestsIncBtn?.addEventListener("click", () => {
    if (guestsCount < CONFIG.maxGuests) {
        guestsCount += 1;
        renderGuests();
    }
});

document.getElementById("guest-name")?.addEventListener("input", () => {
    clearError();
});

document.getElementById("send-reservation-btn")?.addEventListener("click", () => {
    const nameInput = document.getElementById("guest-name");
    const name = nameInput?.value.trim() || "";
    const note = document.getElementById("guest-note")?.value.trim() || "";

    if (!selectedDate) {
        showError("Por favor, elegí una fecha en el calendario.");
        return;
    }
    if (!selectedTime) {
        showError("Por favor, elegí un horario.");
        return;
    }
    if (!name) {
        showError("Por favor, ingresá tu nombre para la reserva.");
        nameInput?.focus();
        return;
    }
    clearError();

    const lines = [
        `Hola! Quisiera consultar disponibilidad en *${CONFIG.restaurantName}*:`,
        "",
        `Nombre: ${name}`,
        `Fecha: ${formatReadableDate(selectedDate)}`,
        `Hora: ${selectedTime} hs`,
        `Personas: ${guestsCount}`
    ];

    if (note) lines.push(`Aclaración: ${note}`);
    lines.push("", "¿Tienen lugar?");

    const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
});

/* Inicialización */
renderCalendar();
renderTimeSlots();
renderGuests();
