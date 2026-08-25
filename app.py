from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
import os

# Load environment variables
load_dotenv()

# Get Gemini API key
API_KEY = os.getenv("GEMINI_API_KEY")

# Create Gemini client
client = genai.Client(api_key=API_KEY)

# Create Flask app
app = Flask(__name__)
CORS(app)


# ---------------- HOME PAGE ----------------

@app.route("/")
def home():
    return render_template("index.html")


# ---------------- BMI CALCULATOR ----------------

@app.route("/bmi", methods=["POST"])
def calculate_bmi():

    try:
        data = request.get_json()

        weight = float(data.get("weight"))
        height = float(data.get("height"))

        # Convert height from cm to meters
        height_m = height / 100

        # BMI Formula
        bmi = weight / (height_m ** 2)
        bmi = round(bmi, 2)

        # BMI Category
        if bmi < 18.5:
            category = "Underweight"
            advice = (
                "Focus on a balanced diet and healthy "
                "strength-building exercises."
            )

        elif bmi < 25:
            category = "Normal Weight"
            advice = (
                "Great! Maintain your fitness with regular exercise "
                "and a balanced diet."
            )

        elif bmi < 30:
            category = "Overweight"
            advice = (
                "Focus on regular physical activity and a balanced, "
                "sustainable eating pattern."
            )

        else:
            category = "Obesity Range"
            advice = (
                "Consider speaking with a qualified healthcare "
                "professional for personalized guidance."
            )

        return jsonify({
            "bmi": bmi,
            "category": category,
            "advice": advice
        })

    except (TypeError, ValueError):

        return jsonify({
            "error": "Please enter valid height and weight."
        }), 400


# ---------------- PERSONALIZED WORKOUT PLAN ----------------

@app.route("/workout-plan", methods=["POST"])
def workout_plan():

    try:
        # Get Fitness Profile data
        data = request.get_json()

        name = data.get("name")
        age = data.get("age")
        weight = data.get("weight")
        height = data.get("height")
        goal = data.get("goal")
        level = data.get("level")

        # Prompt for Gemini
        prompt = f"""
You are FitBot, a friendly AI Fitness Counselor.

Create a SHORT, SIMPLE, and SAFE personalized workout plan.

USER FITNESS PROFILE:

Name: {name}
Age: {age}
Weight: {weight} kg
Height: {height} cm
Fitness Goal: {goal}
Fitness Level: {level}


RULES:

1. Create a workout suitable for the user's fitness level.

2. Keep the response under 150 words.

3. Use simple and easy-to-understand language.

4. Include the following sections:

• Warm-up
• Main Workout
• Sets or repetitions
• Cool-down

5. Use bullet points.

6. Avoid dangerous or extreme exercise advice.

7. Be friendly and motivating.

8. Do not diagnose medical conditions.

9. If the user has pain, injury, chest pain, or breathing difficulty,
advise them to stop exercising and seek medical advice.

Return only the personalized workout plan.
"""

        # Generate workout plan using Gemini
        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt
        )

        return jsonify({
            "reply": response.text
        })

    except Exception as e:

        print("WORKOUT PLAN ERROR:", e)

        return jsonify({
            "reply": (
                "Sorry, I couldn't generate your workout plan. "
                "Please try again."
            )
        })
    # ---------------- DAILY CALORIE CALCULATOR ----------------

@app.route("/calories", methods=["POST"])
def calculate_calories():

    try:
        data = request.get_json()

        age = float(data.get("age"))
        weight = float(data.get("weight"))
        height = float(data.get("height"))

        sex = data.get("sex")
        activity = data.get("activity")
        goal = data.get("goal")

        # Calculate BMR using Mifflin-St Jeor equation
        if sex == "male":

            bmr = (
                10 * weight
                + 6.25 * height
                - 5 * age
                + 5
            )

        elif sex == "female":

            bmr = (
                10 * weight
                + 6.25 * height
                - 5 * age
                - 161
            )

        else:

            return jsonify({
                "error": "Please select a valid sex."
            }), 400


        # Activity level multipliers
        activity_multipliers = {

            "sedentary": 1.2,

            "light": 1.375,

            "moderate": 1.55,

            "very_active": 1.725
        }


        multiplier = activity_multipliers.get(
            activity,
            1.2
        )


        # Estimated maintenance calories
        maintenance_calories = bmr * multiplier


        # Goal-based calorie target
        if goal == "Weight Loss":

            target_calories = maintenance_calories - 400

        elif goal == "Weight Gain":

            target_calories = maintenance_calories + 300

        elif goal == "Muscle Gain":

            target_calories = maintenance_calories + 250

        else:

            target_calories = maintenance_calories


        return jsonify({

            "bmr": round(bmr),

            "maintenance_calories":
                round(maintenance_calories),

            "target_calories":
                round(target_calories),

            "goal": goal

        })


    except (TypeError, ValueError):

        return jsonify({

            "error":
                "Please enter valid profile details."

        }), 400

# ---------------- WATER INTAKE CALCULATOR ----------------

@app.route("/water-intake", methods=["POST"])
def calculate_water_intake():

    try:
        data = request.get_json()

        weight = float(data.get("weight"))

        if weight <= 0:
            return jsonify({
                "error": "Please enter a valid weight."
            }), 400

        # Approximate daily water estimate:
        # 35 ml per kg of body weight
        water_ml = weight * 35

        water_litres = water_ml / 1000

        return jsonify({
            "weight": weight,
            "water_ml": round(water_ml),
            "water_litres": round(water_litres, 1)
        })

    except (TypeError, ValueError):

        return jsonify({
            "error": "Please enter a valid weight."
        }), 400
# ---------------- CHAT API ----------------

@app.route("/chat", methods=["POST"])
def chat():

    try:

        data = request.get_json()
        user_message = data.get("message", "").strip()

        # Check empty message
        if not user_message:

            return jsonify({
                "reply": "Please enter a message."
            })

        # AI Instructions
        prompt = f"""
You are FitBot, a friendly AI Fitness Counselor.

Your goal is to give SHORT, SIMPLE, SWEET, and CLEAR fitness advice.


STRICT RESPONSE RULES:

1. Keep answers concise. Prefer 3–6 bullet points.

2. Use simple and easy-to-understand language.

3. Do NOT give long introductions.

4. Do NOT give unnecessary explanations.

5. Give only the most important information.

6. Use bullet points whenever suitable.

7. Use emojis occasionally, but do not overuse them.

8. Be friendly and motivating.

9. Do not give extreme diets or dangerous exercise advice.

10. Do not diagnose medical conditions.

11. If the user mentions severe pain, serious injury,
chest pain, or breathing difficulty,
advise them to seek medical care.

12. Avoid very long paragraphs.

13. Keep most responses under 100 words.

14. Answer directly.


LANGUAGE RULES:

15. Detect the language used by the user.

16. Always reply in the SAME language as the user's question.

17. If the user asks in Tamil, reply in Tamil.

18. If the user asks in Hindi, reply in Hindi.

19. If the user asks in Tanglish, reply in simple Tanglish.

20. If the user mixes languages,
reply naturally using the same mixed-language style.

21. Never switch to English unless the user asks for English.


WORKOUT FORMAT:

For workout-related questions, use simple bullet points:

• Exercise – reps/duration
• Exercise – reps/duration
• Exercise – reps/duration


User's question:

{user_message}
"""

        # Generate AI response
        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt
        )

        return jsonify({
            "reply": response.text
        })

    except Exception as e:

        print("CHAT ERROR:", e)

        return jsonify({
            "reply": (
                "Sorry, something went wrong. "
                "Please try again."
            )
        })


# ---------------- RUN FLASK SERVER ----------------

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)