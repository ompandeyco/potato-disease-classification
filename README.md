# Potato Disease Classification Using Deep Learning

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue.svg?logo=python&logoColor=white)](https://www.python.org/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.14%2B-orange.svg?logo=tensorflow&logoColor=white)](https://www.tensorflow.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100%2B-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-17.0.2-61DAFB.svg?logo=react&logoColor=black)](https://reactjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An end-to-end deep learning web and mobile system for automated detection and classification of potato plant leaf diseases. Leveraging a custom Convolutional Neural Network (CNN) trained on high-resolution crop imagery, the system accurately diagnoses early-stage foliar conditions into **Early Blight**, **Late Blight**, or **Healthy**, and exposes predictions through high-performance REST APIs and interactive interfaces.

---

## Web Application Interface

![Web Application UI](assets/web_app_ui.jpg)

---

## Project Overview & Details

Early diagnosis of foliar diseases in potato crops is vital to prevent catastrophic yield losses caused by fungal and oomycete pathogens (*Alternaria solani* and *Phytophthora infestans*). This project provides an integrated pipeline encompassing data augmentation, CNN model training, model quantization (TF-Lite), a high-throughput **FastAPI** backend, and a modern **React.js** web application with drag-and-drop inference.

### Dataset Specifications
- **Source**: PlantVillage Potato Dataset
- **Image Dimensions**: $256 \times 256$ pixels (3-channel RGB)
- **Total Samples**: $2,152$ images across 3 balanced target classes:
  - **Early Blight** (*Alternaria solani*): $1,000$ images
  - **Late Blight** (*Phytophthora infestans*): $1,000$ images
  - **Healthy**: $152$ images

![Dataset Samples](assets/dataset_samples.png)

---

## Model Architecture

The classification backbone is a custom sequential Convolutional Neural Network built with **TensorFlow / Keras**, engineered for high spatial feature extraction while maintaining a lightweight footprint for edge and cloud deployment:

- **Input Layer**: $(256, 256, 3)$ RGB tensor
- **Convolutional Backbone**:
  - $6 \times$ `Conv2D` layers ($3 \times 3$ kernel, ReLU activation, filter progression: $32 \rightarrow 64 \rightarrow 64 \rightarrow 64 \rightarrow 64 \rightarrow 64$)
  - $6 \times$ `MaxPooling2D` layers ($2 \times 2$ pool size)
- **Classifier Head**:
  - `Flatten` layer ($256$ units)
  - `Dense` hidden layer ($64$ units, ReLU activation)
  - `Dense` output layer ($3$ units, Softmax activation)
- **Total Parameters**: **183,747** ($717.76\text{ KB}$), all trainable
- **Optimization**: Adam optimizer with Sparse Categorical Cross-Entropy loss ($50$ epochs)

---

## Model Performance

The trained model delivers near-flawless discriminative accuracy on held-out test partitions:

| Metric | Score / Value |
| :--- | :---: |
| **Training Accuracy** | **99.48%** |
| **Validation Accuracy** | **100.00%** |
| **Test Accuracy** | **100.00%** |
| **Test Loss** | **0.0063** |
| **Model Size** | **$2.18\text{ MB}$ (.h5) / $204\text{ KB}$ (TF-Lite)** |

### Training History & Accuracy/Loss Curves

![Training and Validation Curves](assets/training_accuracy_loss.png)

### Model Test Predictions

![Sample Predictions Grid](assets/model_predictions_grid.png)

---

## Technology Stack

| Domain | Technologies & Libraries |
| :--- | :--- |
| **Deep Learning & Modeling** | TensorFlow, Keras, NumPy, Matplotlib, TF-Lite, Pillow |
| **Backend API** | FastAPI, Uvicorn, Python-Multipart, Starlette |
| **Frontend Web Client** | React 17, Material-UI (v4), Axios, HTML5 / CSS3 |
| **Mobile Application** | React Native, React Native CLI |
| **Model Serving & Ops** | TensorFlow Serving (Docker), GCP Cloud Functions |

---

## Project Workflow

```
[ PlantVillage Images ] 
          │
          ▼
[ Preprocessing & Data Augmentation ] (Resize 256x256, RandomFlip, RandomRotation)
          │
          ▼
[ 6-Block Deep CNN Training ] ───► Export to: potatoes.h5 & TF-Lite models
          │
          ▼
[ FastAPI Inference Engine (Port 8000) ] ◄── CORS enabled, dynamic path resolution
          ▲
          │ HTTP Multipart Upload (/predict)
          ▼
[ React Web Dashboard (Port 3000) / React Native Mobile App ]
```

---

## Repository Structure

```
potato-disease-classification/
├── assets/                       # README figures, UI screenshots, and training charts
│   ├── dataset_samples.png
│   ├── model_predictions_grid.png
│   ├── training_accuracy_loss.png
│   └── web_app_ui.jpg
├── api/                          # FastAPI REST API backend
│   ├── main.py                   # Main FastAPI server with dynamic model resolution
│   ├── main-tf-serving.py        # Alternative client routing to TF-Serving Docker
│   └── requirements.txt          # Backend dependencies
├── frontend/                     # React.js web client
│   ├── src/
│   │   ├── home.js               # Main drag-and-drop leaf classification interface
│   │   └── App.js
│   ├── .env.example              # Frontend environment variables template
│   └── package.json
├── mobile-app/                   # React Native mobile application
│   ├── App.js
│   └── package.json
├── training/                     # Jupyter notebooks for model development
│   ├── potato-disease-classification-model.ipynb
│   ├── tf-lite-converter.ipynb
│   └── requirements.txt
├── gcp/                          # GCP Cloud Function deployment handlers
│   ├── main.py
│   └── requirements.txt
├── saved_models/                 # Exported TensorFlow SavedModel formats (1, 2, 3)
├── tf-lite-models/               # Quantized mobile models (.tflite)
├── test_images_from_internet/    # Independent test sample images for inference
├── models.config.example         # TF-Serving multi-model configuration template
├── potatoes.h5                   # Trained Keras H5 model weights
├── run_project.bat               # 1-click Windows runner for backend & frontend
└── README.md
```

---

## Setup & Installation

### 1. Prerequisites
- **Python 3.8 - 3.11** ([Python Download](https://www.python.org/downloads/))
- **Node.js v16+ & npm** ([Node.js Download](https://nodejs.org/))

---

### 2. Quick Start (Windows 1-Click Runner)

If you are on Windows, simply double-click or run:
```cmd
run_project.bat
```
This automatically spins up the **FastAPI backend** on port `8000` and the **React web app** on port `3000` in dedicated console windows.

---

### 3. Manual Step-by-Step Setup

#### A. Backend (FastAPI) Setup

1. Open a terminal and navigate to the project directory:
   ```bash
   cd e:/potato-disease-classification-main
   ```

2. Create and activate a Python virtual environment:
   ```bash
   python -m venv .venv
   # Windows PowerShell:
   .\.venv\Scripts\Activate.ps1
   # Linux / macOS:
   source .venv/bin/activate
   ```

3. Install required dependencies:
   ```bash
   pip install -r api/requirements.txt
   ```

4. Start the FastAPI server using Uvicorn:
   ```bash
   uvicorn main:app --app-dir api --reload --host 0.0.0.0 --port 8000
   ```
   - **API Endpoint:** `http://localhost:8000`
   - **Interactive API Docs (Swagger):** `http://localhost:8000/docs`
   - **Health Check:** `http://localhost:8000/ping`

---

#### B. Frontend (React) Setup

1. Open a second terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```

2. Configure environment variables:
   Ensure `frontend/.env` exists (copied from `frontend/.env.example`):
   ```env
   REACT_APP_API_URL=http://localhost:8000/predict
   GENERATE_SOURCEMAP=false
   ```

3. Install npm packages:
   ```bash
   npm install --legacy-peer-deps
   ```

4. Launch the React development server:
   ```bash
   npm start
   ```
   The client will open in your browser at `http://localhost:3000`.

---

#### C. Running with Docker & TensorFlow Serving (Optional)

1. Copy `models.config.example` to `models.config` and configure your local absolute paths.
2. Run the official TensorFlow Serving Docker container:
   ```bash
   docker run -t --rm -p 8501:8501 \
     -v "E:/potato-disease-classification-main:/potato-disease-classification" \
     tensorflow/serving \
     --rest_api_port=8501 \
     --model_config_file=/potato-disease-classification/models.config
   ```
3. Run the TF Serving FastAPI gateway:
   ```bash
   cd api
   uvicorn main-tf-serving:app --reload --host 0.0.0.0 --port 8000
   ```

---

#### D. Mobile Application (React Native)

1. Navigate to the mobile app directory:
   ```bash
   cd mobile-app
   ```
2. Install dependencies:
   ```bash
   npm install
   # For macOS / iOS users:
   # cd ios && pod install && cd ..
   ```
3. Configure `mobile-app/.env` with your machine's local IP address (e.g. `URL=http://192.168.1.X:8000/predict`).
4. Launch the mobile app:
   ```bash
   # Android:
   npm run android
   # iOS:
   npm run ios
   ```

---

#### E. Retraining & Model Quantization (Jupyter)

1. Launch Jupyter Notebook:
   ```bash
   jupyter notebook
   ```
2. Open `training/potato-disease-classification-model.ipynb` to view training curves or retrain on updated PlantVillage datasets.
3. Open `training/tf-lite-converter.ipynb` to perform post-training float16 or int8 quantization to generate `.tflite` binaries for mobile edge devices.

---

## API Documentation & Prediction Format

### Health Check Endpoint
```http
GET /ping
```
**Response:**
```json
"Hello, I am alive"
```

### Inference Endpoint
```http
POST /predict
Content-Type: multipart/form-data
```
**Payload:** Multipart form file under key `file`.

**Sample cURL Request:**
```bash
curl -X POST "http://localhost:8000/predict" \
  -F "file=@test_images_from_internet/early_blight_1.jpg"
```

**JSON Response:**
```json
{
  "class": "Early Blight",
  "confidence": 1.0
}
```

---

## Conclusion

This project demonstrates a production-grade deep learning solution for agricultural disease classification. By combining high-accuracy CNN modeling ($100\%$ test accuracy), optimized API serving through FastAPI, and clean web and mobile user experiences, it offers an accessible, scalable tool for farmers and agronomists to protect potato yields through prompt, data-driven pathogen identification.
