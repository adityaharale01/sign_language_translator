import cv2
import mediapipe as mp
import os
import csv

mp_hands = mp.solutions.hands
hands = mp_hands.Hands(max_num_hands=1)

DATASET_PATH = "dataset"
OUTPUT_PATH = "dataset_csv"

os.makedirs(OUTPUT_PATH, exist_ok=True)

for label in os.listdir(DATASET_PATH):
    folder = os.path.join(DATASET_PATH, label)

    if not os.path.isdir(folder):
        continue

    with open(f"{OUTPUT_PATH}/{label}.csv", "w", newline="") as f:
        writer = csv.writer(f)

        for file in os.listdir(folder):
            img_path = os.path.join(folder, file)

            img = cv2.imread(img_path)
            if img is None:
                continue

            rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            result = hands.process(rgb)

            if result.multi_hand_landmarks:

                for hand_landmarks in result.multi_hand_landmarks:

                    landmarks = []
                    for lm in hand_landmarks.landmark:
                        landmarks.append((lm.x, lm.y))

                    base_x, base_y = landmarks[0]

                    row = []
                    for x, y in landmarks:
                        row.append(x - base_x)
                        row.append(y - base_y)

                    writer.writerow(row)

print("CSV created successfully!")