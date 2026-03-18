from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import cv2
import numpy as np
import mediapipe as mp
import joblib
import base64
import time
import math
from collections import deque, Counter

prediction_buffer = deque(maxlen=5)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Load trained model
model = joblib.load("sign_model.pkl")

# ✅ MediaPipe setup
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(max_num_hands=1)

# 🔥 Word formation variables
current_word = ""
last_letter = ""
last_time = 0


# 🔥 Angle function
def angle(a, b, c):
    ba = (a[0]-b[0], a[1]-b[1])
    bc = (c[0]-b[0], c[1]-b[1])

    dot = ba[0]*bc[0] + ba[1]*bc[1]
    mag1 = (ba[0]**2 + ba[1]**2)**0.5
    mag2 = (bc[0]**2 + bc[1]**2)**0.5

    return dot / (mag1 * mag2 + 1e-6)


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
                    landmarks.append((lm.x, lm.y, lm.z))

                # 🔥 STEP 2: normalize
                xs = [x for x,y,z in landmarks]
                ys = [y for x,y,z in landmarks]

                min_x, max_x = min(xs), max(xs)
                min_y, max_y = min(ys), max(ys)

                landmark_list = []

                for x, y, z in landmarks:
                    landmark_list.append((x - min_x) / (max_x - min_x + 1e-6))
                    landmark_list.append((y - min_y) / (max_y - min_y + 1e-6))
                    landmark_list.append(z)

                # # 🔥 STEP 3: ADD ANGLE FEATURES (IMPORTANT)
                # landmark_list.append(angle(landmarks[0], landmarks[5], landmarks[8]))
                # landmark_list.append(angle(landmarks[0], landmarks[9], landmarks[12]))
                # landmark_list.append(angle(landmarks[0], landmarks[13], landmarks[16]))
                # landmark_list.append(angle(landmarks[0], landmarks[17], landmarks[20]))

                print("Features length:", len(landmark_list))  # should be 67

                # 🔥 STEP 4: prediction
                proba = model.predict_proba([landmark_list])[0]
                prediction = model.predict([landmark_list])[0].lower()

                # 🔥 add to buffer
                prediction_buffer.append(prediction)

                # 🔥 majority voting
                most_common = Counter(prediction_buffer).most_common(1)[0][0]
                freq = Counter(prediction_buffer)[most_common]
                confidence = freq / len(prediction_buffer)

                print("Smoothed:", most_common, "Confidence:", confidence)

                # 🔥 only accept stable prediction
                if confidence < 0.6:
                    return {"sign": current_word, "letter": ""}
                    
                prediction = most_common

                print("Prediction:", prediction, "Confidence:", confidence)

                # 🔥 STEP 5: confidence filter
                if confidence > 0.4:

                    current_time = time.time()

                    # 🔥 STEP 6: avoid repeated letters
                    if prediction != last_letter and (current_time - last_time) > 1.2:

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