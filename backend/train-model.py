import pandas as pd
import os
from sklearn.ensemble import RandomForestClassifier
import joblib

DATASET_PATH = "dataset_csv"

all_data = []

for file in os.listdir(DATASET_PATH):
    if file.endswith(".csv"):
        label = file.replace(".csv", "")   

        df = pd.read_csv(os.path.join(DATASET_PATH, file), header=None)
        df["label"] = label

        all_data.append(df)

data = pd.concat(all_data, ignore_index=True)

X = data.drop("label", axis=1)
y = data["label"]

model = RandomForestClassifier(n_estimators=100)
model.fit(X, y)

joblib.dump(model, "sign_model.pkl")

print("Model trained successfully!")