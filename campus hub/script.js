
// =====================================
// STUDENT PROFILE
// =====================================

function saveProfile() {
    const profile = {
        name: document.getElementById("student-name").value.trim(),
        college: document.getElementById("college-name").value.trim(),
        department: document.getElementById("student-department").value.trim(),
        year: document.getElementById("academic-year").value
    };

    localStorage.setItem("campushub-profile", JSON.stringify(profile));

    document.getElementById("profile-message").textContent =
        "Profile saved successfully!";

    updateWelcomeMessage();
}

function loadProfile() {
    const savedProfile = localStorage.getItem("campushub-profile");

    if (!savedProfile) return;

    const profile = JSON.parse(savedProfile);

    document.getElementById("student-name").value = profile.name || "";
    document.getElementById("college-name").value = profile.college || "";
    document.getElementById("student-department").value = profile.department || "";
    document.getElementById("academic-year").value = profile.year || "";

    updateWelcomeMessage();
}

function updateWelcomeMessage() {
    const name = document.getElementById("student-name").value.trim();
    const welcomeHeading = document.querySelector(".welcome h1");

    if (welcomeHeading) {
        welcomeHeading.textContent =
            `Welcome Back, ${name || "Student"}!`;
    }
}


// =====================================
// COLLAPSIBLE SIDEBAR
// =====================================

function setupSidebar() {
    const toggleButton = document.getElementById("sidebar-toggle");
    const appContainer = document.querySelector(".app-container");

    if (!toggleButton || !appContainer) return;

    toggleButton.addEventListener("click", function () {
        appContainer.classList.toggle("sidebar-collapsed");

        const isCollapsed =
            appContainer.classList.contains("sidebar-collapsed");

        toggleButton.setAttribute("aria-expanded", String(!isCollapsed));

        toggleButton.setAttribute(
            "aria-label",
            isCollapsed ? "Expand sidebar" : "Collapse sidebar"
        );
    });
}


// =====================================
// SUBJECT MANAGEMENT
// =====================================

let subjects = [];

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}

function setupSubjects() {
    const container = document.getElementById("subject-container");
    const searchInput = document.getElementById("subject-search");

    if (!container) return;

    const savedSubjects = localStorage.getItem("campushub-subjects");

    if (savedSubjects) {
        try {
            subjects = JSON.parse(savedSubjects);
        } catch (error) {
            subjects = [];
        }
    } else {
        subjects = Array.from(
            container.querySelectorAll(".subject-card")
        ).map(card => ({
            name: card.querySelector("h3")?.textContent.trim() || "",
            description: card.querySelector("p")?.textContent.trim() || ""
        }));

        saveSubjects();
    }

    renderSubjects();

    if (searchInput) {
        searchInput.addEventListener("input", renderSubjects);
    }
}

function saveSubjects() {
    localStorage.setItem("campushub-subjects", JSON.stringify(subjects));
}

function renderSubjects() {
    const container = document.getElementById("subject-container");
    const searchInput = document.getElementById("subject-search");

    if (!container) return;

    const searchText = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const filteredSubjects = subjects
        .map((subject, index) => ({ ...subject, index }))
        .filter(subject =>
            subject.name.toLowerCase().includes(searchText) ||
            subject.description.toLowerCase().includes(searchText)
        );

    if (filteredSubjects.length === 0) {
        container.innerHTML = "<p>No subjects found.</p>";
    } else {
        container.innerHTML = filteredSubjects.map(subject => `
            <div class="subject-card">
                <h3>${escapeHTML(subject.name)}</h3>
                <p>${escapeHTML(subject.description)}</p>
                <button
                    type="button"
                    class="subject-delete-button"
                    onclick="deleteSubject(${subject.index})">
                    Delete
                </button>
            </div>
        `).join("");
    }

    const totalSubjects = document.getElementById("total-subjects");

    if (totalSubjects) {
        totalSubjects.textContent = subjects.length;
    }

    updateProgressDashboard();
}

function addSubject() {
    const nameInput = document.getElementById("subject-name");
    const descriptionInput = document.getElementById("subject-description");

    const name = nameInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!name) {
        alert("Please enter a subject name.");
        return;
    }

    subjects.push({
        name: name,
        description: description
    });

    saveSubjects();

    nameInput.value = "";
    descriptionInput.value = "";

    const searchInput = document.getElementById("subject-search");

    if (searchInput) {
        searchInput.value = "";
    }

    renderSubjects();
}

function deleteSubject(index) {
    if (index < 0 || index >= subjects.length) return;

    subjects.splice(index, 1);

    saveSubjects();
    renderSubjects();
}


// =====================================
// TIMETABLE MANAGEMENT
// =====================================

let timetable = [];

function setupTimetable() {
    const savedTimetable = localStorage.getItem("campushub-timetable");

    if (savedTimetable) {
        try {
            timetable = JSON.parse(savedTimetable);
        } catch (error) {
            timetable = [];
        }
    }

    displayTimetable();
    updateTodayLectureCount();
}

function saveTimetable() {
    localStorage.setItem("campushub-timetable", JSON.stringify(timetable));
}

function addTimetableEntry() {
    const subject = document.getElementById("lecture-subject").value.trim();
    const day = document.getElementById("lecture-day").value;
    const start = document.getElementById("lecture-start").value;
    const end = document.getElementById("lecture-end").value;
    const type = document.getElementById("lecture-type").value;

    if (!subject || !day || !start || !end) {
        alert("Please fill in all timetable details.");
        return;
    }

    if (start >= end) {
        alert("End time must be later than start time.");
        return;
    }

    timetable.push({
        subject: subject,
        day: day,
        start: start,
        end: end,
        type: type
    });

    saveTimetable();

    document.getElementById("lecture-subject").value = "";
    document.getElementById("lecture-day").value = "";
    document.getElementById("lecture-start").value = "";
    document.getElementById("lecture-end").value = "";

    displayTimetable();
    updateTodayLectureCount();
}

function displayTimetable() {
    const daySelector = document.getElementById("view-timetable-day");
    const container = document.getElementById("timetable-list");

    if (!daySelector || !container) return;

    const selectedDay = daySelector.value;

    const dayEntries = timetable
        .map((entry, index) => ({ ...entry, index }))
        .filter(entry => entry.day === selectedDay)
        .sort((a, b) => a.start.localeCompare(b.start));

    if (dayEntries.length === 0) {
        container.innerHTML = "<p>No lectures added for this day.</p>";
        return;
    }

    container.innerHTML = dayEntries.map(entry => `
        <div class="schedule">
            <h3>${escapeHTML(entry.subject)}</h3>
            <p>${escapeHTML(entry.type)}</p>
            <p>${escapeHTML(entry.start)} - ${escapeHTML(entry.end)}</p>
            <button type="button"
                onclick="deleteTimetableEntry(${entry.index})">
                Delete
            </button>
        </div>
    `).join("");
}

function deleteTimetableEntry(index) {
    if (index < 0 || index >= timetable.length) return;

    timetable.splice(index, 1);

    saveTimetable();
    displayTimetable();
    updateTodayLectureCount();
}

function updateTodayLectureCount() {
    const today = new Date().toLocaleDateString("en-US", {
        weekday: "long"
    });

    const count = timetable.filter(entry => entry.day === today).length;
    const countElement = document.getElementById("today-lecture-count");

    if (countElement) {
        countElement.textContent = count;
    }
}


// =====================================
// MY TASKS
// =====================================

let tasks = [];

function setupTasks() {
    const savedTasks = localStorage.getItem("campushub-tasks");

    if (savedTasks) {
        try {
            tasks = JSON.parse(savedTasks);
        } catch (error) {
            tasks = [];
        }
    }

    renderTasks();
    updatePendingTaskCount();
}

function saveTasks() {
    localStorage.setItem("campushub-tasks", JSON.stringify(tasks));
}

function addTask() {
    const input = document.getElementById("task-name");
    const taskName = input.value.trim();

    if (!taskName) {
        alert("Please enter a task.");
        return;
    }

    tasks.push({
        name: taskName,
        completed: false
    });

    input.value = "";

    saveTasks();
    renderTasks();
    updatePendingTaskCount();
}

function renderTasks() {
    const container = document.getElementById("task-list");

    if (!container) return;

    if (tasks.length === 0) {
        container.innerHTML = "<p>No tasks added yet.</p>";
    } else {
        container.innerHTML = tasks.map((task, index) => `
            <div class="task-item ${task.completed ? "completed" : ""}">
                <span>${escapeHTML(task.name)}</span>

                <div>
                    <button type="button" onclick="toggleTask(${index})">
                        ${task.completed ? "Undo" : "Complete"}
                    </button>

                    <button type="button" onclick="deleteTask(${index})">
                        Delete
                    </button>
                </div>
            </div>
        `).join("");
    }

    updateProgressDashboard();
}

function toggleTask(index) {
    if (index < 0 || index >= tasks.length) return;

    tasks[index].completed = !tasks[index].completed;

    saveTasks();
    renderTasks();
    updatePendingTaskCount();
}

function deleteTask(index) {
    if (index < 0 || index >= tasks.length) return;

    tasks.splice(index, 1);

    saveTasks();
    renderTasks();
    updatePendingTaskCount();
}

function updatePendingTaskCount() {
    const count = tasks.filter(task => !task.completed).length;
    const counter = document.getElementById("pending-task-count");

    if (counter) {
        counter.textContent = count;
    }
}


// =====================================
// ATTENDANCE TRACKER
// =====================================

let attendance = [];

function setupAttendance() {
    const savedAttendance = localStorage.getItem("campushub-attendance");

    if (savedAttendance) {
        try {
            attendance = JSON.parse(savedAttendance);
        } catch (error) {
            attendance = [];
        }
    }

    const targetInput = document.getElementById("attendance-target");

    if (targetInput) {
        const savedTarget = localStorage.getItem("campushub-attendance-target");
        targetInput.value = savedTarget || 75;

        targetInput.addEventListener("change", function () {
            const target = Number(targetInput.value);

            if (!Number.isFinite(target) || target < 1 || target > 100) {
                alert("Please enter a target between 1 and 100.");
                targetInput.value =
                    localStorage.getItem("campushub-attendance-target") || 75;
                return;
            }

            localStorage.setItem("campushub-attendance-target", target);
            renderAttendance();
        });
    }

    renderAttendance();
}

function saveAttendance() {
    localStorage.setItem("campushub-attendance", JSON.stringify(attendance));
}

function addAttendance() {
    const subjectInput = document.getElementById("attendance-subject");
    const attendedInput = document.getElementById("attendance-attended");
    const totalInput = document.getElementById("attendance-total");

    const subject = subjectInput.value.trim();
    const attended = Number(attendedInput.value);
    const total = Number(totalInput.value);

    if (
        !subject ||
        attendedInput.value === "" ||
        totalInput.value === ""
    ) {
        alert("Please fill in all attendance details.");
        return;
    }

    if (
        !Number.isInteger(attended) ||
        !Number.isInteger(total) ||
        attended < 0 ||
        total < 1 ||
        attended > total
    ) {
        alert("Please enter valid lecture numbers. Attended classes cannot exceed total classes.");
        return;
    }

    const existingSubject = attendance.find(
        item => item.subject.toLowerCase() === subject.toLowerCase()
    );

    if (existingSubject) {
        alert("This subject already exists. Update its attendance instead.");
        return;
    }

    attendance.push({
        subject: subject,
        attended: attended,
        total: total
    });

    saveAttendance();

    subjectInput.value = "";
    attendedInput.value = "";
    totalInput.value = "";

    renderAttendance();
}

function renderAttendance() {
    const container = document.getElementById("attendance-list");
    const overallElement = document.getElementById("overall-attendance");
    const targetInput = document.getElementById("attendance-target");

    if (!container || !overallElement) return;

    const target = Number(targetInput?.value) || 75;

    const totalAttended = attendance.reduce(
        (sum, item) => sum + item.attended, 0
    );

    const totalClasses = attendance.reduce(
        (sum, item) => sum + item.total, 0
    );

    const overallPercentage = totalClasses
        ? (totalAttended / totalClasses) * 100
        : 0;

    overallElement.textContent = `${overallPercentage.toFixed(2)}%`;

    if (attendance.length === 0) {
        container.innerHTML = "<p>No attendance added yet.</p>";
    } else {
        container.innerHTML = attendance.map((item, index) => {
            const percentage = (item.attended / item.total) * 100;

            const lecturesNeeded = percentage >= target
                ? 0
                : Math.ceil(
                    (target * item.total - 100 * item.attended) / (100 - target)
                );

            const status = percentage >= target
                ? "Meeting target"
                : `Attend ${lecturesNeeded} more consecutive classes to reach ${target}%`;

            return `
                <div class="attendance-card">
                    <h3>${escapeHTML(item.subject)}</h3>

                    <p>
                        ${item.attended} / ${item.total} classes attended
                    </p>

                    <h2>${percentage.toFixed(2)}%</h2>

                    <p>${status}</p>

                    <div class="attendance-actions">
                        <button type="button" onclick="changeAttendance(${index}, 1)">
                            + Attended
                        </button>

                        <button type="button" onclick="changeAttendance(${index}, 0)">
                            + Missed
                        </button>

                        <button type="button" onclick="deleteAttendance(${index})">
                            Delete
                        </button>
                    </div>
                </div>
            `;
        }).join("");
    }

    updateProgressDashboard();
}

function changeAttendance(index, attended) {
    if (index < 0 || index >= attendance.length) return;

    attendance[index].total++;

    if (attended === 1) {
        attendance[index].attended++;
    }

    saveAttendance();
    renderAttendance();
}

function deleteAttendance(index) {
    if (index < 0 || index >= attendance.length) return;

    attendance.splice(index, 1);

    saveAttendance();
    renderAttendance();
}


// =====================================
// STUDY PROGRESS DASHBOARD
// =====================================

function updateProgressDashboard() {

    // Overall Attendance

    const totalAttended = attendance.reduce(
        (sum, item) => sum + Number(item.attended || 0), 0
    );

    const totalLectures = attendance.reduce(
        (sum, item) => sum + Number(item.total || 0), 0
    );

    const overallPercentage = totalLectures > 0
        ? Math.round((totalAttended / totalLectures) * 100)
        : 0;

    const attendanceElement =
        document.getElementById("progress-attendance");

    if (attendanceElement) {
        attendanceElement.textContent = overallPercentage + "%";
    }

    // Total Subjects

    const subjectsElement =
        document.getElementById("progress-subjects");

    if (subjectsElement) {
        subjectsElement.textContent = subjects.length;
    }

    // Completed and Pending Tasks

    const completedTasks = tasks.filter(
        task => task.completed
    ).length;

    const pendingTasks = tasks.length - completedTasks;

    const completedElement =
        document.getElementById("progress-completed-tasks");

    const pendingElement =
        document.getElementById("progress-pending-tasks");

    if (completedElement) {
        completedElement.textContent = completedTasks;
    }

    if (pendingElement) {
        pendingElement.textContent = pendingTasks;
    }

    // Subject-wise Attendance

    const subjectList =
        document.getElementById("progress-subject-list");

    if (subjectList) {
        if (attendance.length === 0) {
            subjectList.innerHTML =
                "<p>No attendance data added yet.</p>";
        } else {
            subjectList.innerHTML = attendance.map(item => {

                const percentage = Number(item.total) > 0
                    ? Math.round(
                        (Number(item.attended) / Number(item.total)) * 100
                    )
                    : 0;

                const safePercentage =
                    Math.min(100, Math.max(0, percentage));

                return `
                    <div class="progress-subject-item">

                        <p>${escapeHTML(item.subject)}</p>

                        <div class="progress-bar">
                            <div class="progress-fill"
                                style="width: ${safePercentage}%">
                            </div>
                        </div>

                        <span>${percentage}%</span>

                    </div>
                `;
            }).join("");
        }
    }

    // Task Completion

    const taskSummary =
        document.getElementById("progress-task-summary");

    if (taskSummary) {

        const taskPercentage = tasks.length > 0
            ? Math.round(
                (completedTasks / tasks.length) * 100
            )
            : 0;

        taskSummary.innerHTML = `
            <p>${completedTasks} of ${tasks.length} tasks completed</p>

            <div class="progress-bar">
                <div class="progress-fill"
                    style="width: ${taskPercentage}%">
                </div>
            </div>

            <p>${taskPercentage}% completed</p>
        `;
    }
}


// =====================================
// QUICK NOTES
// =====================================

let notes = [];

function setupNotes() {
    const savedNotes = localStorage.getItem("campushub-notes");

    if (savedNotes) {
        try {
            notes = JSON.parse(savedNotes);

            if (!Array.isArray(notes)) {
                notes = [];
            }
        } catch (error) {
            notes = [];
        }
    }

    renderNotes();
}

function saveNotes() {
    localStorage.setItem("campushub-notes", JSON.stringify(notes));
}

function addNote() {
    const titleInput = document.getElementById("note-title");
    const contentInput = document.getElementById("note-content");

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
        alert("Please enter both a title and note content.");
        return;
    }

    notes.push({
        title: title,
        content: content
    });

    saveNotes();

    titleInput.value = "";
    contentInput.value = "";

    renderNotes();
}

function renderNotes() {
    const container = document.getElementById("notes-container");

    if (!container) return;

    if (notes.length === 0) {
        container.innerHTML = "<p>No notes added yet.</p>";
        return;
    }

    container.innerHTML = notes.map((note, index) => `
        <div class="note-card">

            <h3>${escapeHTML(note.title)}</h3>

            <p>${escapeHTML(note.content).replace(/\n/g, "<br>")}</p>

            <div class="note-actions">

                <button type="button" onclick="editNote(${index})">
                    Edit
                </button>

                <button type="button" onclick="deleteNote(${index})">
                    Delete
                </button>

            </div>

        </div>
    `).join("");
}

function editNote(index) {
    if (index < 0 || index >= notes.length) return;

    const updatedTitle = prompt(
        "Edit note title:",
        notes[index].title
    );

    if (updatedTitle === null) return;

    const updatedContent = prompt(
        "Edit note content:",
        notes[index].content
    );

    if (updatedContent === null) return;

    if (!updatedTitle.trim() || !updatedContent.trim()) {
        alert("Title and content cannot be empty.");
        return;
    }

    notes[index].title = updatedTitle.trim();
    notes[index].content = updatedContent.trim();

    saveNotes();
    renderNotes();
}

function deleteNote(index) {
    if (index < 0 || index >= notes.length) return;

    if (!confirm("Are you sure you want to delete this note?")) return;

    notes.splice(index, 1);

    saveNotes();
    renderNotes();
}


// =====================================
// PAGE LOAD
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    loadProfile();

    setupSidebar();

    setupSubjects();

    setupTimetable();

    setupTasks();

    setupAttendance();

    setupNotes();

    updateProgressDashboard();

});
