from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import cv2
import numpy as np
import mediapipe as mp
import joblib
import base64
import time

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Load model
model = joblib.load("sign_model.pkl")

# ✅ MediaPipe setup
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(max_num_hands=1)

# 🔥 Word formation variables
current_word = ""
last_letter = ""
last_time = 0

@app.post("/predict")
async def predict(data: dict):
    global current_word, last_letter, last_time

    try:
        image_data = data["image"]

        # 🔹 Decode image
        image_bytes = base64.b64decode(image_data)
        np_arr = np.frombuffer(image_bytes, np.uint8)
        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        if frame is None:
            return {"sign": current_word, "letter": ""}

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        # 🔹 Detect hand
        result = hands.process(rgb)

        print("Hand detected:", bool(result.multi_hand_landmarks))

        if result.multi_hand_landmarks:

            for hand_landmarks in result.multi_hand_landmarks:

                # 🔥 STEP 1: collect landmarks
                landmarks = []
                for lm in hand_landmarks.landmark:
                    landmarks.append((lm.x, lm.y))

                # 🔥 STEP 2: normalize (VERY IMPORTANT)
                base_x, base_y = landmarks[0]

                landmark_list = []
                for x, y in landmarks:
                    landmark_list.append(x - base_x)
                    landmark_list.append(y - base_y)

                print("Landmarks length:", len(landmark_list))  # should be 42

                # 🔥 STEP 3: prediction
                proba = model.predict_proba([landmark_list])[0]
                confidence = max(proba)
                prediction = model.predict([landmark_list])[0].lower()

                print("Prediction:", prediction, "Confidence:", confidence)

                # 🔥 STEP 4: confidence filter
                if confidence > 0.5:   # lowered for testing

                    current_time = time.time()

                    # 🔥 STEP 5: avoid repeated letters
                    if prediction != last_letter or (current_time - last_time) > 1:

                        if prediction == "space":
                            current_word += " "
                        elif prediction == "del":
                            current_word = current_word[:-1]
                        else:
                            current_word += prediction

                        last_letter = prediction
                        last_time = current_time

                    return {"sign": current_word, "letter": prediction}

        return {"sign": current_word, "letter": ""}

    except Exception as e:
        print("Error:", e)
        return {"sign": current_word, "letter": ""}