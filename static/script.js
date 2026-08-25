// ================================
// SEND NORMAL CHAT MESSAGE
// ================================

async function sendMessage() {

    const input = document.getElementById("userInput");
    const message = input.value.trim();
    const chatBox = document.getElementById("chatBox");
    const sendButton = document.getElementById("sendButton");

    // Don't send empty messages
    if (message === "") {
        return;
    }

    // Show user message
    const userMessage = document.createElement("div");
    userMessage.className = "user-message";
    userMessage.textContent = message;

    chatBox.appendChild(userMessage);

    // Clear input
    input.value = "";

    // Scroll to latest message
    chatBox.scrollTop = chatBox.scrollHeight;

    // Disable button while AI is replying
    sendButton.disabled = true;
    sendButton.textContent = "Thinking...";

    // Show temporary bot message
    const thinkingMessage = document.createElement("div");
    thinkingMessage.className = "bot-message";
    thinkingMessage.textContent = "💪 FitBot is thinking...";

    chatBox.appendChild(thinkingMessage);

    chatBox.scrollTop = chatBox.scrollHeight;

    try {

        const response = await fetch("/chat", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        // Remove thinking message
        thinkingMessage.remove();

        // Show AI reply
        const botMessage = document.createElement("div");
        botMessage.className = "bot-message";
        botMessage.textContent = data.reply;

        chatBox.appendChild(botMessage);

    } catch (error) {

        console.error("Error:", error);

        thinkingMessage.textContent =
            "Sorry 😔 I couldn't connect to the server. Please try again.";
    }

    // Enable button again
    sendButton.disabled = false;
    sendButton.textContent = "Send";

    // Scroll to latest message
    chatBox.scrollTop = chatBox.scrollHeight;
}


// ================================
// SEND MESSAGE USING ENTER KEY
// ================================

document.getElementById("userInput").addEventListener(
    "keypress",
    function(event) {

        if (event.key === "Enter") {
            sendMessage();
        }
    }
);


// ================================
// SHOW BMI POPUP
// ================================

function showBMI() {

    const weight = prompt("Enter your weight in kg:");

    if (weight === null || weight.trim() === "") {
        return;
    }

    const height = prompt("Enter your height in cm:");

    if (height === null || height.trim() === "") {
        return;
    }

    calculateBMI(weight, height);
}


// ================================
// CALCULATE BMI
// ================================

async function calculateBMI(weight, height) {

    const chatBox = document.getElementById("chatBox");

    // Show user request
    const userMessage = document.createElement("div");

    userMessage.className = "user-message";

    userMessage.textContent =
        `Calculate my BMI. Weight: ${weight} kg, Height: ${height} cm`;

    chatBox.appendChild(userMessage);


    // Thinking message
    const thinkingMessage = document.createElement("div");

    thinkingMessage.className = "bot-message";

    thinkingMessage.textContent =
        "📊 Calculating your BMI...";

    chatBox.appendChild(thinkingMessage);

    chatBox.scrollTop = chatBox.scrollHeight;


    try {

        const response = await fetch("/bmi", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                weight: weight,
                height: height
            })
        });


        const data = await response.json();


        // Remove thinking message
        thinkingMessage.remove();


        // Create bot response
        const botMessage = document.createElement("div");

        botMessage.className = "bot-message";


        if (data.error) {

            botMessage.textContent =
                "❌ " + data.error;

        } else {

            botMessage.innerHTML = `
                📊 <strong>Your BMI: ${data.bmi}</strong>

                <br><br>

                🏷️ Category: ${data.category}

                <br><br>

                💡 ${data.advice}
            `;
        }


        chatBox.appendChild(botMessage);


    } catch (error) {

        console.error(error);

        thinkingMessage.textContent =
            "❌ Unable to calculate BMI. Please try again.";
    }


    chatBox.scrollTop = chatBox.scrollHeight;
}


// ================================
// SHOW FITNESS PROFILE FORM
// ================================

function showProfileForm() {

    const chatBox = document.getElementById("chatBox");


    // Prevent multiple forms
    if (document.getElementById("fitnessProfileForm")) {
        return;
    }


    const formMessage = document.createElement("div");

    formMessage.className =
        "bot-message profile-form";

    formMessage.id = "fitnessProfileForm";


    formMessage.innerHTML = `

        <h3>👤 Create Your Fitness Profile</h3>


        <input
            type="text"
            id="profileName"
            placeholder="Enter your name"
        >


        <input
            type="number"
            id="profileAge"
            placeholder="Enter your age"
            min="1"
        >


        <select id="profileSex">

            <option value="">
                Select your sex
            </option>

            <option value="male">
                Male
            </option>

            <option value="female">
                Female
            </option>

        </select>


        <input
            type="number"
            id="profileWeight"
            placeholder="Enter your weight (kg)"
            min="1"
        >


        <input
            type="number"
            id="profileHeight"
            placeholder="Enter your height (cm)"
            min="1"
        >


        <select id="fitnessGoal">

            <option value="">
                Select your fitness goal
            </option>

            <option value="Weight Loss">
                Weight Loss
            </option>

            <option value="Weight Gain">
                Weight Gain
            </option>

            <option value="Muscle Gain">
                Muscle Gain
            </option>

            <option value="General Fitness">
                General Fitness
            </option>

        </select>


        <select id="fitnessLevel">

            <option value="">
                Select your fitness level
            </option>

            <option value="Beginner">
                Beginner
            </option>

            <option value="Intermediate">
                Intermediate
            </option>

            <option value="Advanced">
                Advanced
            </option>

        </select>


        <select id="activityLevel">

            <option value="">
                Select your activity level
            </option>

            <option value="sedentary">
                Sedentary - Little or no exercise
            </option>

            <option value="light">
                Lightly Active - Exercise 1–3 days/week
            </option>

            <option value="moderate">
                Moderately Active - Exercise 3–5 days/week
            </option>

            <option value="very_active">
                Very Active - Exercise 6–7 days/week
            </option>

        </select>


        <button onclick="saveFitnessProfile()">
            Save My Profile 💪
        </button>

    `;


    chatBox.appendChild(formMessage);

    chatBox.scrollTop = chatBox.scrollHeight;
}


// ================================
// SAVE FITNESS PROFILE
// ================================

function saveFitnessProfile() {

    const name =
        document.getElementById("profileName").value.trim();

    const age =
        document.getElementById("profileAge").value;

    const sex =
        document.getElementById("profileSex").value;

    const weight =
        document.getElementById("profileWeight").value;

    const height =
        document.getElementById("profileHeight").value;

    const goal =
        document.getElementById("fitnessGoal").value;

    const level =
        document.getElementById("fitnessLevel").value;

    const activity =
        document.getElementById("activityLevel").value;


    // Check all fields
    if (
        !name ||
        !age ||
        !sex ||
        !weight ||
        !height ||
        !goal ||
        !level ||
        !activity
    ) {

        alert("Please fill all the details!");

        return;
    }


    // Create profile object
    const profile = {

        name: name,
        age: age,
        sex: sex,
        weight: weight,
        height: height,
        goal: goal,
        level: level,
        activity: activity
    };


    // Save profile in browser
    localStorage.setItem(
        "fitnessProfile",
        JSON.stringify(profile)
    );


    const chatBox =
        document.getElementById("chatBox");


    // Remove form
    const form =
        document.getElementById("fitnessProfileForm");

    form.remove();


    // Show profile summary
    const profileMessage =
        document.createElement("div");

    profileMessage.className =
        "user-message";


    profileMessage.innerHTML = `

        👤 <strong>My Fitness Profile</strong>

        <br><br>

        Name: ${profile.name}<br>

        Age: ${profile.age}<br>

        Sex: ${profile.sex}<br>

        Weight: ${profile.weight} kg<br>

        Height: ${profile.height} cm<br>

        Goal: ${profile.goal}<br>

        Fitness Level: ${profile.level}<br>

        Activity Level: ${profile.activity}

    `;


    chatBox.appendChild(profileMessage);


    // Bot confirmation
    const botMessage =
        document.createElement("div");

    botMessage.className =
        "bot-message";


    botMessage.innerHTML = `

        🎉 Great, ${profile.name}!

        <br><br>

        Your fitness profile has been saved successfully. 💪

        <br><br>

        I can now help you with:

        <br><br>

        🏋️ Personalized Workout Plan<br>
        🔥 Daily Calorie Estimate<br>
        📊 Fitness Suggestions

    `;


    chatBox.appendChild(botMessage);

    chatBox.scrollTop = chatBox.scrollHeight;
}


// ================================
// GENERATE PERSONALIZED WORKOUT
// ================================

async function generateWorkout() {

    const profileData =
        localStorage.getItem("fitnessProfile");

    const chatBox =
        document.getElementById("chatBox");


    // Check profile
    if (!profileData) {

        const botMessage =
            document.createElement("div");

        botMessage.className =
            "bot-message";

        botMessage.textContent =
            "👤 Please create your Fitness Profile first before generating a personalized workout plan.";

        chatBox.appendChild(botMessage);

        chatBox.scrollTop =
            chatBox.scrollHeight;

        return;
    }


    const profile =
        JSON.parse(profileData);


    // User request
    const userMessage =
        document.createElement("div");

    userMessage.className =
        "user-message";

    userMessage.textContent =
        "🏋️ Generate my personalized workout plan";

    chatBox.appendChild(userMessage);


    // Thinking message
    const thinkingMessage =
        document.createElement("div");

    thinkingMessage.className =
        "bot-message";

    thinkingMessage.textContent =
        "💪 Creating your personalized workout plan...";

    chatBox.appendChild(thinkingMessage);

    chatBox.scrollTop =
        chatBox.scrollHeight;


    try {

        const response =
            await fetch("/workout-plan", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(profile)
            });


        const data =
            await response.json();


        // Remove thinking
        thinkingMessage.remove();


        // Show workout plan
        const botMessage =
            document.createElement("div");

        botMessage.className =
            "bot-message";

        botMessage.textContent =
            data.reply;

        chatBox.appendChild(botMessage);


    } catch (error) {

        console.error(
            "Workout Error:",
            error
        );

        thinkingMessage.textContent =
            "❌ Sorry, I couldn't generate your workout plan. Please try again.";
    }


    chatBox.scrollTop =
        chatBox.scrollHeight;
}
// ================================
// CALCULATE DAILY CALORIES
// ================================

async function calculateCalories() {

    const profileData =
        localStorage.getItem("fitnessProfile");

    const chatBox =
        document.getElementById("chatBox");


    // Check whether profile exists
    if (!profileData) {

        const botMessage =
            document.createElement("div");

        botMessage.className =
            "bot-message";

        botMessage.textContent =
            "👤 Please create your Fitness Profile first before calculating your daily calories.";

        chatBox.appendChild(botMessage);

        chatBox.scrollTop =
            chatBox.scrollHeight;

        return;
    }


    // Get saved profile
    const profile =
        JSON.parse(profileData);


    // Show user request
    const userMessage =
        document.createElement("div");

    userMessage.className =
        "user-message";

    userMessage.textContent =
        "🔥 Calculate my daily calories";

    chatBox.appendChild(userMessage);


    // Show calculating message
    const thinkingMessage =
        document.createElement("div");

    thinkingMessage.className =
        "bot-message";

    thinkingMessage.textContent =
        "🔥 Calculating your daily calorie needs...";

    chatBox.appendChild(thinkingMessage);

    chatBox.scrollTop =
        chatBox.scrollHeight;


    try {

        const response =
            await fetch("/calories", {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify(profile)

            });


        const data =
            await response.json();


        // Remove thinking message
        thinkingMessage.remove();


        // Create bot response
        const botMessage =
            document.createElement("div");

        botMessage.className =
            "bot-message";


        // Show error
        if (data.error) {

            botMessage.textContent =
                "❌ " + data.error;

        }

        // Show calorie result
        else {

            botMessage.innerHTML = `

                🔥 <strong>Your Daily Calorie Estimate</strong>

                <br><br>

                ⚡ BMR: ${data.bmr} calories/day

                <br><br>

                🍽️ Maintenance Calories:
                ${data.maintenance_calories} calories/day

                <br><br>

                🎯 Goal: ${data.goal}

                <br><br>

                🔥 Suggested Daily Target:
                <strong>
                    ${data.target_calories} calories/day
                </strong>

                <br><br>

                💡 This is an estimate. Your actual calorie needs can vary.
            `;
        }


        chatBox.appendChild(botMessage);


    } catch (error) {

        console.error(
            "Calorie Error:",
            error
        );

        thinkingMessage.textContent =
            "❌ Sorry, I couldn't calculate your calories. Please try again.";
    }


    chatBox.scrollTop =
        chatBox.scrollHeight;
}
// ================================
// CALCULATE WATER INTAKE
// ================================

async function calculateWaterIntake() {

    const profileData =
        localStorage.getItem("fitnessProfile");

    const chatBox =
        document.getElementById("chatBox");


    // Check whether profile exists
    if (!profileData) {

        const botMessage =
            document.createElement("div");

        botMessage.className =
            "bot-message";

        botMessage.textContent =
            "👤 Please create your Fitness Profile first before calculating your water intake.";

        chatBox.appendChild(botMessage);

        chatBox.scrollTop =
            chatBox.scrollHeight;

        return;
    }


    // Get saved profile
    const profile =
        JSON.parse(profileData);


    // Show user request
    const userMessage =
        document.createElement("div");

    userMessage.className =
        "user-message";

    userMessage.textContent =
        "💧 Calculate my daily water intake";

    chatBox.appendChild(userMessage);


    // Show calculating message
    const thinkingMessage =
        document.createElement("div");

    thinkingMessage.className =
        "bot-message";

    thinkingMessage.textContent =
        "💧 Calculating your daily water intake...";

    chatBox.appendChild(thinkingMessage);

    chatBox.scrollTop =
        chatBox.scrollHeight;


    try {

        const response =
            await fetch("/water-intake", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(profile)
            });


        const data =
            await response.json();


        // Remove thinking message
        thinkingMessage.remove();


        const botMessage =
            document.createElement("div");

        botMessage.className =
            "bot-message";


        if (data.error) {

            botMessage.textContent =
                "❌ " + data.error;

        } else {

            botMessage.innerHTML = `

                💧 <strong>Your Daily Water Intake</strong>

                <br><br>

                ⚖️ Weight: ${data.weight} kg

                <br><br>

                💧 Recommended Water:
                <strong>
                    ${data.water_litres} litres/day
                </strong>

                <br><br>

                📊 Approximately ${data.water_ml} ml per day

                <br><br>

                💡 Drink water throughout the day.
                Your needs may increase with exercise, heat, or other factors.
            `;
        }


        chatBox.appendChild(botMessage);


    } catch (error) {

        console.error(
            "Water Intake Error:",
            error
        );

        thinkingMessage.textContent =
            "❌ Sorry, I couldn't calculate your water intake. Please try again.";
    }


    chatBox.scrollTop =
        chatBox.scrollHeight;
}