
const SUPABASE_URL = "https://ermzrekcggfkwsqinnae.supabase.co";
const SUPABASE_KEY = "sb_publishable_sXjW4HL1d8EZ1fPodhusbw_cMQWBfUN";

// Only initialise the student portal on the page containing the portal.
// This prevents errors if script.js is also included on another public page.
if (document.getElementById("student-dashboard")) {

    const supabaseClient = supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );

    // =====================================
    // DASHBOARD STATE
    // =====================================

    let currentDashboardSection = "home";
    let isAdmin = false;

    const subjectNames = [
        "Biology",
        "Chemistry",
        "Mathematics",
        "Physical Education"
    ];

    // =====================================
    // PAGE ELEMENTS
    // =====================================

    const publicSite = document.getElementById("public-site");
    const authSection = document.getElementById("student-auth");
    const dashboard = document.getElementById("student-dashboard");
    const dashboardTop = document.querySelector(".dashboard-top");
    const dashboardNav = document.querySelector(".dashboard-nav");
    const dashboardFooter = document.getElementById("dashboard-footer");
    const featureView = document.getElementById("feature-view");
    const adminPanel = document.getElementById("admin-panel");


    // =====================================
    // SHOW PUBLIC HOMEPAGE
    // =====================================

    function showPublicSite() {

        publicSite.style.display = "block";
        authSection.style.display = "none";
        dashboard.style.display = "none";

        dashboardFooter.style.display = "none";

        featureView.style.display = "none";
        adminPanel.style.display = "none";

        document.getElementById("admin-panel-button").style.display = "none";

        isAdmin = false;
        currentDashboardSection = "home";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    // =====================================
    // SHOW AUTHENTICATION SCREEN
    // =====================================

    function showAuth(type) {

        publicSite.style.display = "none";
        authSection.style.display = "flex";

        dashboard.style.display = "none";
        dashboardFooter.style.display = "none";

        document.getElementById("login-form").style.display =
            type === "login" ? "block" : "none";

        document.getElementById("register-form").style.display =
            type === "register" ? "block" : "none";

        document.getElementById("register-login-link").style.display =
            type === "register" ? "block" : "none";

        document.getElementById("login-register-link").style.display =
            type === "login" ? "block" : "none";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    // =====================================
    // HEADER LOGIN AND REGISTER BUTTONS
    // =====================================

    document.querySelectorAll("[data-open-auth]").forEach(button => {

        button.addEventListener("click", function() {

            const type = this.dataset.openAuth;

            showAuth(type);

        });

    });


    // =====================================
    // BACK TO PUBLIC WEBSITE
    // =====================================

    document.getElementById("back-to-public").addEventListener("click", function() {

        showPublicSite();

    });


    // =====================================
    // SWITCH BETWEEN LOGIN AND REGISTRATION
    // =====================================

    document.getElementById("switchToLogin").addEventListener("click", function() {

        showAuth("login");

    });

    document.getElementById("switchToRegister").addEventListener("click", function() {

        showAuth("register");

    });


    // =====================================
    // DISPLAY STUDENT NAME
    // =====================================

    function updateStudentName(user) {

        const name =
            user?.user_metadata?.full_name ||
            user?.email?.split("@")[0] ||
            "Student";

        document.getElementById("student-greeting").textContent =
            `Welcome back, ${name}!`;

    }


    // =====================================
    // DASHBOARD BACK BUTTON
    // =====================================

    function createDashboardBackButton(section) {

        let backButton = section.querySelector(".section-home-back");

        if (!backButton) {

            backButton = document.createElement("button");

            backButton.type = "button";
            backButton.className = "back-btn section-home-back";
            backButton.textContent = "← Back to Home";

            backButton.addEventListener("click", function() {

                showDashboardSection("home");

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

            });

            section.insertBefore(backButton, section.firstChild);

        }

    }


    // =====================================
    // DASHBOARD SECTION NAVIGATION
    // =====================================

    function showDashboardSection(sectionId) {

        document.querySelectorAll(
            "#student-dashboard .dashboard-section"
        ).forEach(section => {

            section.style.display = "none";

        });

        featureView.style.display = "none";
        adminPanel.style.display = "none";

        const selectedSection = document.getElementById(sectionId);

        if (!selectedSection) {

            console.error("Dashboard section not found:", sectionId);

            return;
        }

        if (sectionId === "home") {

            dashboardTop.style.display = "";
            dashboardNav.style.display = "";

        } else {

            dashboardTop.style.display = "none";
            dashboardNav.style.display = "none";

            createDashboardBackButton(selectedSection);

        }

        selectedSection.style.display = "";

        currentDashboardSection = sectionId;

        document.querySelectorAll(".dashboard-nav button").forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.section === sectionId
            );

        });

    }


    // =====================================
    // STUDENT NAVIGATION BUTTONS
    // =====================================

    document.querySelectorAll(".dashboard-nav button").forEach(button => {

        button.addEventListener("click", function() {

            const sectionId = this.dataset.section;

            showDashboardSection(sectionId);

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    });


    // =====================================
    // SHOW DASHBOARD
    // =====================================

    function showDashboard(user) {

        // Hide the ENTIRE public website
        publicSite.style.display = "none";

        // Hide authentication
        authSection.style.display = "none";

        // Show student dashboard
        dashboard.style.display = "block";

        // Show dashboard footer
        dashboardFooter.style.display = "block";

        updateStudentName(user);

        showDashboardSection("home");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    // =====================================
    // SHOW LOGIN PAGE / LOGOUT DESTINATION
    // =====================================

    function showLoginPage() {

        showPublicSite();

    }


    // =====================================
    // STUDENT REGISTRATION
    // =====================================

    document.getElementById("register-form").addEventListener("submit", async function(e) {

        e.preventDefault();

        const name = document.getElementById("student-name").value.trim();
        const email = document.getElementById("register-email").value.trim();
        const password = document.getElementById("register-password").value;

        const { data, error } = await supabaseClient.auth.signUp({

            email: email,
            password: password,

            options: {
                data: {
                    full_name: name
                }
            }

        });

        if (error) {

            alert(error.message);

            return;
        }

        if (data.session) {

            alert("Registration successful! Welcome to Learn with Shama.");

            await checkAdminAccess();

            showDashboard(data.user);

        } else {

            alert("Registration successful! Please check your email to confirm your account before logging in.");

            showAuth("login");

        }

    });


    // =====================================
    // STUDENT LOGIN
    // =====================================

    document.getElementById("login-form").addEventListener("submit", async function(e) {

        e.preventDefault();

        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;

        const { data, error } = await supabaseClient.auth.signInWithPassword({

            email: email,
            password: password

        });

        if (error) {

            alert(error.message);

            return;
        }

        alert("Welcome to Learn with Shama!");

        await checkAdminAccess();

        showDashboard(data.user);

    });


    // =====================================
    // DASHBOARD FEATURE NAVIGATION
    // =====================================

    document.querySelectorAll("[data-feature]").forEach(button => {

        button.addEventListener("click", async function() {

            const feature = this.dataset.feature;

            console.log("Selected feature:", feature);

            document.querySelectorAll(
                "#student-dashboard .dashboard-section"
            ).forEach(section => {

                section.style.display = "none";

            });

            dashboardTop.style.display = "none";
            dashboardNav.style.display = "none";

            adminPanel.style.display = "none";

            featureView.style.display = "block";

            const topicList = document.getElementById("topic-list");
            const topicContent = document.getElementById("topic-content");
            const learningArea = document.getElementById("subject-learning-area");
            const description = document.getElementById("feature-description");

            document.getElementById("feature-title").textContent = feature;

            topicList.innerHTML = "";
            topicContent.innerHTML = "";
            description.textContent = "";

            learningArea.style.display = "none";


            // =====================================
            // SUBJECT TOPICS
            // =====================================

            if (subjectNames.includes(feature)) {

                description.textContent =
                    `Welcome to ${feature}. Choose a topic below to begin learning.`;

                learningArea.style.display = "block";

                topicList.textContent = "Loading published topics...";

                topicContent.innerHTML = `
                    <h3>Choose a topic to begin</h3>
                    <p>Your learning content will appear here.</p>
                `;

                const { data, error } = await supabaseClient
                    .from("topics")
                    .select("title, content")
                    .eq("subject", feature)
                    .eq("is_published", true)
                    .order("created_at", { ascending: false });

                console.log("Selected subject:", feature);
                console.log("Topics returned:", data);

                if (error) {

                    console.error("Loading student topics:", error);

                    topicList.textContent =
                        "Could not load topics. Please try again.";

                    return;
                }

                topicList.innerHTML = "";

                if (!data || data.length === 0) {

                    topicList.textContent =
                        "No published topics are available yet.";

                    return;
                }

                data.forEach(topic => {

                    const topicButton = document.createElement("button");

                    topicButton.textContent = topic.title;
                    topicButton.className = "topic-button";

                    topicButton.addEventListener("click", function() {

                        topicContent.innerHTML = "";

                        const heading = document.createElement("h3");
                        heading.textContent = topic.title;

                        const paragraph = document.createElement("p");
                        paragraph.textContent = topic.content;

                        topicContent.appendChild(heading);
                        topicContent.appendChild(paragraph);

                    });

                    topicList.appendChild(topicButton);

                });

            }


            // =====================================
            // ASSIGNMENTS
            // =====================================

            else if (feature === "Assignments") {

                learningArea.style.display = "block";

                description.textContent =
                    "View and complete your assignments.";

                topicList.textContent = "Loading assignments...";

                const { data, error } = await supabaseClient
                    .from("assignments")
                    .select("id, subject, title, instructions, deadline")
                    .eq("is_published", true)
                    .order("created_at", { ascending: false });

                if (error) {

                    console.error("Loading assignments:", error);

                    topicList.textContent =
                        "Could not load assignments.";

                    return;
                }

                topicList.innerHTML = "";

                if (!data || data.length === 0) {

                    topicList.textContent =
                        "No published assignments available.";

                    return;
                }

                data.forEach(assignment => {

                    const item = document.createElement("div");

                    const heading = document.createElement("h3");
                    heading.textContent = assignment.title;

                    const subject = document.createElement("p");
                    subject.textContent = "Subject: " + assignment.subject;

                    const instructions = document.createElement("p");
                    instructions.textContent = assignment.instructions;

                    const deadline = document.createElement("p");

                    deadline.textContent = assignment.deadline
                        ? "Deadline: " + new Date(assignment.deadline).toLocaleString()
                        : "No deadline specified";

                    item.appendChild(heading);
                    item.appendChild(subject);
                    item.appendChild(instructions);
                    item.appendChild(deadline);

                    topicList.appendChild(item);

                });

            }


            // =====================================
            // OTHER FEATURES
            // =====================================

            else {

                description.textContent =
                    `Welcome to ${feature}. We will develop this learning space next.`;

            }

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    });


    // =====================================
    // TAKE ME BACK FROM FEATURE
    // =====================================

    document.getElementById("backToDashboard").addEventListener("click", function() {

        showDashboardSection(currentDashboardSection);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // =====================================
    // ADMIN PANEL NAVIGATION
    // =====================================

    document.getElementById("admin-panel-button").addEventListener("click", function() {

        if (!isAdmin) {
            return;
        }

        document.querySelectorAll(
            "#student-dashboard .dashboard-section"
        ).forEach(section => {

            section.style.display = "none";

        });

        featureView.style.display = "none";

        dashboardTop.style.display = "";
        dashboardNav.style.display = "none";

        adminPanel.style.display = "block";

        document.querySelectorAll(".dashboard-nav button").forEach(button => {

            button.classList.remove("active");

        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // =====================================
    // TAKE ME BACK FROM ADMIN PANEL
    // =====================================

    document.getElementById("back-from-admin").addEventListener("click", function() {

        showDashboardSection(currentDashboardSection);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // =====================================
    // STUDENT LOGOUT
    // =====================================

    document.getElementById("logoutBtn").addEventListener("click", async function() {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {

            alert(error.message);

            return;
        }

        alert("You have logged out successfully.");

        showPublicSite();

    });


    // =====================================
    // CHECK EXISTING LOGIN SESSION
    // =====================================

    async function checkSession() {

        const { data, error } = await supabaseClient.auth.getSession();

        if (error) {

            console.error("Session error:", error.message);

            showPublicSite();

            return;
        }

        if (data.session) {

            await checkAdminAccess();

            showDashboard(data.session.user);

        } else {

            // No active session: show the public homepage.
            // Do not automatically open the registration form.
            showPublicSite();

        }

    }


    // =====================================
    // LISTEN FOR AUTHENTICATION CHANGES
    // =====================================

    supabaseClient.auth.onAuthStateChange((event, session) => {

        if (event === "SIGNED_OUT") {

            showPublicSite();

        }

    });


    // =====================================
    // ADMIN PANEL ACCESS
    // =====================================

    async function checkAdminAccess() {

        const adminButton = document.getElementById("admin-panel-button");

        adminButton.style.display = "none";
        adminPanel.style.display = "none";

        isAdmin = false;

        const { data: { user }, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError || !user) {

            return;
        }

        const { data, error } = await supabaseClient
            .from("user_roles")
            .select("role")
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) {

            console.error("Admin access check:", error);

            return;
        }

        if (data && data.role === "admin") {

            isAdmin = true;

            adminButton.style.display = "inline-block";

            await loadAdminTopics();
            await loadAdminAssignments();

        }

    }


    // =====================================
    // ADMIN TOPIC SYSTEM
    // =====================================

    const topicForm = document.getElementById("add-topic-form");

    if (topicForm) {

        topicForm.addEventListener("submit", async function(e) {

            e.preventDefault();

            const message = document.getElementById("admin-message");

            const saveButton = topicForm.querySelector(
                'button[type="submit"]'
            );

            const subject = document.getElementById("topic-subject").value;
            const title = document.getElementById("topic-title").value.trim();
            const content = document.getElementById("topic-content-input").value.trim();
            const isPublished = document.getElementById("topic-published").checked;

            if (!subject || !title || !content) {

                message.textContent = "Please complete all fields.";

                return;
            }

            saveButton.disabled = true;
            saveButton.textContent = "Saving...";

            try {

                const { data: { user }, error: userError } =
                    await supabaseClient.auth.getUser();

                if (userError || !user) {

                    throw new Error("Please log in again.");

                }

                const { error } = await supabaseClient
                    .from("topics")
                    .insert({

                        subject: subject,
                        title: title,
                        content: content,
                        is_published: isPublished,
                        created_by: user.id

                    });

                if (error) {

                    throw error;

                }

                message.textContent = "Topic saved successfully!";

                topicForm.reset();

                await loadAdminTopics();

            } catch (error) {

                console.error("Topic saving error:", error);

                message.textContent =
                    "Could not save topic: " + error.message;

            } finally {

                saveButton.disabled = false;
                saveButton.textContent = "Save Topic";

            }

        });

    }


    // =====================================
    // SAVE NEW ASSIGNMENTS
    // =====================================

    const assignmentButton = document.getElementById("save-assignment");

    if (assignmentButton) {

        assignmentButton.addEventListener("click", async function(e) {

            e.preventDefault();

            const subject =
                document.getElementById("assignment-subject").value;

            const title =
                document.getElementById("assignment-title").value.trim();

            const instructions =
                document.getElementById("assignment-instructions").value.trim();

            const deadline =
                document.getElementById("assignment-deadline").value;

            const isPublished =
                document.getElementById("assignment-published").checked;

            if (!subject || !title || !instructions || !deadline) {

                alert("Please complete all assignment fields.");

                return;
            }

            assignmentButton.disabled = true;
            assignmentButton.textContent = "Saving...";

            try {

                const { error } = await supabaseClient
                    .from("assignments")
                    .insert({

                        subject: subject,
                        title: title,
                        instructions: instructions,
                        deadline: deadline,
                        is_published: isPublished

                    });

                if (error) {

                    throw error;

                }

                alert("Assignment saved successfully!");

                document.getElementById("assignment-subject").value = "";
                document.getElementById("assignment-title").value = "";
                document.getElementById("assignment-instructions").value = "";
                document.getElementById("assignment-deadline").value = "";
                document.getElementById("assignment-published").checked = false;

                await loadAdminAssignments();

            } catch (error) {

                console.error("Assignment saving error:", error);

                alert("Could not save assignment: " + error.message);

            } finally {

                assignmentButton.disabled = false;
                assignmentButton.textContent = "Save Assignment";

            }

        });

    }


    // =====================================
    // LOAD EXISTING TOPICS
    // =====================================

    async function loadAdminTopics() {

        const topicList = document.getElementById("admin-topic-list");

        if (!topicList) return;

        topicList.textContent = "Loading topics...";

        const { data, error } = await supabaseClient
            .from("topics")
            .select("id, subject, title, is_published, created_at")
            .order("created_at", { ascending: false });

        if (error) {

            console.error("Loading topics error:", error);

            topicList.textContent =
                "Could not load topics: " + error.message;

            return;
        }

        topicList.innerHTML = "";

        if (!data || data.length === 0) {

            topicList.textContent = "No topics have been saved yet.";

            return;
        }

        data.forEach(topic => {

            const item = document.createElement("div");

            const heading = document.createElement("h4");
            heading.textContent = topic.title;

            const subject = document.createElement("p");
            subject.textContent = "Subject: " + topic.subject;

            const status = document.createElement("p");

            status.textContent = topic.is_published
                ? "Status: Published"
                : "Status: Unpublished";

            item.appendChild(heading);
            item.appendChild(subject);
            item.appendChild(status);

            topicList.appendChild(item);

        });

    }


    // =====================================
    // LOAD EXISTING ASSIGNMENTS
    // =====================================

    async function loadAdminAssignments() {

        const assignmentList =
            document.getElementById("admin-assignment-list");

        if (!assignmentList) return;

        assignmentList.textContent = "Loading assignments...";

        const { data, error } = await supabaseClient
            .from("assignments")
            .select("id, subject, title, deadline, is_published, created_at")
            .order("created_at", { ascending: false });

        if (error) {

            console.error("Loading assignments error:", error);

            assignmentList.textContent =
                "Could not load assignments: " + error.message;

            return;
        }

        assignmentList.innerHTML = "";

        if (!data || data.length === 0) {

            assignmentList.textContent =
                "No assignments have been saved yet.";

            return;
        }

        data.forEach(assignment => {

            const item = document.createElement("div");

            const heading = document.createElement("h4");
            heading.textContent = assignment.title;

            const subject = document.createElement("p");
            subject.textContent = "Subject: " + assignment.subject;

            const deadline = document.createElement("p");

            deadline.textContent = assignment.deadline
                ? "Deadline: " + new Date(assignment.deadline).toLocaleString()
                : "No deadline specified";

            const status = document.createElement("p");

            status.textContent = assignment.is_published
                ? "Status: Published"
                : "Status: Unpublished";

            item.appendChild(heading);
            item.appendChild(subject);
            item.appendChild(deadline);
            item.appendChild(status);

            assignmentList.appendChild(item);

        });

    }


    // =====================================
    // INITIALISE PORTAL
    // =====================================

    checkSession();

    console.log("Learn with Shama student portal connected!");

}

// =====================================
// LEARN WITH SHAMA — DAILY CHALLENGE
// PUBLIC HOMEPAGE
// =====================================

(function () {

    const subjectElement = document.getElementById("challengeSubject");
    const questionElement = document.getElementById("challengeQuestion");
    const optionsElement = document.getElementById("challengeOptions");
    const submitButton = document.getElementById("submitDailyChallenge");
    const feedbackElement = document.getElementById("challengeFeedback");

    if (
        !subjectElement ||
        !questionElement ||
        !optionsElement ||
        !submitButton ||
        !feedbackElement
    ) {
        return;
    }

    // QUESTION BANK

    const questions = {

        "Biology": [
            {
                question: "Which organ pumps blood around the human body?",
                options: ["Lungs", "Heart", "Kidneys", "Liver"],
                answer: 1,
                explanation: "The heart pumps blood around the body through the circulatory system."
            },
            {
                question: "What is the basic structural and functional unit of life?",
                options: ["Tissue", "Organ", "Cell", "System"],
                answer: 2,
                explanation: "The cell is the basic structural and functional unit of living organisms."
            }
        ],

        "Chemistry": [
            {
                question: "What is the chemical symbol for oxygen?",
                options: ["Ox", "O", "Og", "Oy"],
                answer: 1,
                explanation: "O is the chemical symbol for oxygen."
            },
            {
                question: "What is the pH of a neutral solution at room temperature?",
                options: ["2", "5", "7", "10"],
                answer: 2,
                explanation: "A neutral solution has a pH of 7 at room temperature."
            }
        ],

        "Mathematics": [
            {
                question: "What is 15 × 4?",
                options: ["45", "50", "60", "65"],
                answer: 2,
                explanation: "15 multiplied by 4 equals 60."
            },
            {
                question: "What is the square root of 144?",
                options: ["10", "11", "12", "14"],
                answer: 2,
                explanation: "12 × 12 = 144, so the square root is 12."
            }
        ],

        "Physical Education": [
            {
                question: "Which component of fitness measures the ability of the heart and lungs to supply oxygen during exercise?",
                options: [
                    "Flexibility",
                    "Cardiorespiratory endurance",
                    "Muscular strength",
                    "Speed"
                ],
                answer: 1,
                explanation: "Cardiorespiratory endurance is the ability of the heart and lungs to support sustained physical activity."
            },
            {
                question: "Which activity mainly improves flexibility?",
                options: [
                    "Stretching",
                    "Sprinting",
                    "Weightlifting",
                    "Long-distance running"
                ],
                answer: 0,
                explanation: "Stretching helps improve the range of movement around joints."
            }
        ]

    };

    // SELECT ONE QUESTION FOR EACH DAY

    const today = new Date();
    const dateKey = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    const dayNumber = Math.floor(
        new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        ).getTime() / 86400000
    );

    const subjects = Object.keys(questions);

    const subjectIndex = dayNumber % subjects.length;
    const selectedSubject = subjects[subjectIndex];

    const questionList = questions[selectedSubject];

    const questionIndex =
        Math.floor(dayNumber / subjects.length) % questionList.length;

    const dailyQuestion = questionList[questionIndex];

    // DISPLAY TODAY'S QUESTION

    subjectElement.textContent = selectedSubject + " | Daily Challenge";

    questionElement.textContent = dailyQuestion.question;

    optionsElement.innerHTML = "";

    dailyQuestion.options.forEach((option, index) => {

        const label = document.createElement("label");
        label.className = "challenge-option";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "dailyChallengeAnswer";
        radio.value = index;

        const text = document.createElement("span");
        text.textContent = option;

        label.appendChild(radio);
        label.appendChild(text);

        optionsElement.appendChild(label);

    });

    feedbackElement.textContent = "";
    submitButton.disabled = false;

    // SUBMIT AND MARK ANSWER

    submitButton.addEventListener("click", function () {

        const selectedAnswer = optionsElement.querySelector(
            'input[name="dailyChallengeAnswer"]:checked'
        );

        if (!selectedAnswer) {

            feedbackElement.textContent = "Please select an answer first.";
            feedbackElement.className = "challenge-feedback incorrect";

            return;
        }

        const answer = Number(selectedAnswer.value);

        const isCorrect = answer === dailyQuestion.answer;

        if (isCorrect) {

            feedbackElement.textContent =
                "Correct! " + dailyQuestion.explanation;

            feedbackElement.className = "challenge-feedback correct";

        } else {

            feedbackElement.textContent =
                "Not quite! The correct answer is " +
                dailyQuestion.options[dailyQuestion.answer] +
                ". " + dailyQuestion.explanation;

            feedbackElement.className = "challenge-feedback incorrect";

        }

        // Prevent multiple submissions for the same displayed question.
        submitButton.disabled = true;

        optionsElement.querySelectorAll("input").forEach(input => {
            input.disabled = true;
        });

    });

    // TAKE THE CHALLENGE BUTTON

    const takeChallengeButton = document.querySelector(
        '#public-site [data-feature="Daily Challenge"]'
    );

    if (takeChallengeButton) {

        takeChallengeButton.addEventListener("click", function () {

            const challengeCard = document.querySelector(".daily-question-card");

            if (challengeCard) {

                challengeCard.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

            }

        });

    }

    console.log("Learn with Shama Daily Challenge loaded:", dateKey);

})();
