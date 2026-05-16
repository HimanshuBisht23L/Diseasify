# Diseasify 🌾

**Diseasify** is an advanced agricultural platform designed to empower farmers with AI-driven insights, real-time data, and specialized tools to improve crop yield and health. By leveraging modern web technologies and machine learning, Diseasify attempts to bridge the gap between technology and traditional farming.

## 🚀 Features

- **🌱 Soil Analysis**: Analyze soil parameters (pH, Nitrogen, Phosphorus, Potassium, Moisture) to get AI-powered crop recommendations.
- **🔍 Disease Diagnosis**: Diagnose crop diseases using advanced image recognition capabilities powered by TensorFlow.
- **☁️ Weather Forecast**: Real-time weather updates to help farmers plan their agricultural activities.
- **💰 Market Insights**: Track current market prices for various crops to maximize profitability.
- **🔐 Secure Authentication**: Robust user signup and login system to save user data and history.

## 📸 Screenshots

| Landing Page | Market Page |
|:---:|:---:|
| ![Landing Page](code/public/screenshots/Landing.png) | ![Market Page](code/public/screenshots/MarketPage.png) |

| Soil Analysis | Disease Diagnosis |
|:---:|:---:|
| ![Soil Analysis](code/public/screenshots/soilanylisisPage.png) | ![Disease Diagnosis](code/public/screenshots/diagnosePage.png) |

## 🛠️ Tech Stack

### Frontend (Next.js App)
- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) (via [Mongoose](https://mongoosejs.com/))
- **Caching/State**: [Redis](https://redis.io/)
- **Image Storage**: [Cloudinary](https://cloudinary.com/)
- **Animations**: [AOS](https://michalsnik.github.io/aos/)
- **Authentication**: JWT & Bcrypt.js

### Machine Learning & Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Deep Learning**: [TensorFlow](https://www.tensorflow.org/) (Keras)
- **Image Processing**: Pillow (PIL), NumPy
- **Language**: Python 3.x

## 📋 Prerequisites

Ensure you have the following installed on your machine:
- **Node.js**: v18.17.0 or later
- **npm** or **yarn**
- **Python**: 3.9 or later
- **MongoDB**: A local instance or a cloud MongoDB Atlas URI
- **Redis**: A local instance or a cloud Redis connection
- **Cloudinary**: A Cloudinary account for uploading user images

## 💿 Installation

1. **Clone the Repository**
   ```bash
   git clone https://github.com/your-username/diseasify.git
   cd diseasify
   ```

2. **Install Frontend Dependencies**
   Navigate to the `code` directory:
   ```bash
   cd code
   npm install
   ```

3. **Install ML/Backend Dependencies**
   Navigate to the `ML` directory:
   ```bash
   cd ../ML
   pip install fastapi uvicorn tensorflow pillow numpy python-multipart
   ```

4. **Environment Configuration**
   
   Create a `.env.local` file in the `code/` directory with the following variables:
   ```env
   # Database
   MONGO_URI=Your_MongoDB_URL
   
   # Authentication
   JWT_SECRET=your_super_secret_jwt_key
   
   # External APIs
   NEXT_PUBLIC_WEATHER_API_KEY=your_weather_api_key
   
   # Cloudinary (Images)
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   
   # Redis (Caching)
   REDIS_HOST=your_redis_host
   REDIS_PORT=your_redis_port
   REDIS_PASSWORD=your_redis_password
   REDIS_USERNAME=default
   
   # Scheduler
   CRON_SECRET=Your Self Generated Key
   ```

5. **Running the Application**

   **Start the ML Backend**:
   ```bash
   # Inside ML/ directory
   uvicorn api:app --reload --port 8000
   ```
   *The ML API will be available at `http://localhost:8000`.*

   **Start the Next.js Frontend**:
   ```bash
   # Inside code/ directory
   npm run dev
   ```
   *The web app will be available at `http://localhost:3000`.*

## 🧠 Model Training

You can retrain the disease detection models for specific crops. The training script is located in `ML/train_disease_model.py`.

### 1. Prepare Dataset
**Dataset Used**: The models are trained on the **PlantVillage Dataset** from Kaggle: [PlantVillage Dataset](https://www.kaggle.com/datasets/abdallahalidev/plantvillage-dataset).
- **Total Dataset Size**: The official dataset contains approximately **54,303 images** divided into 38 categories by species and disease.
- **Local Implementation**: This project currently utilizes **47,010 images** locally for specific supported crops (apple, cherry, corn, grape, peach, potato, strawberry, and tomato).

**Download the dataset** and organize the images into the `ML/dataset/` directory with the following structure:

**A. For Disease Detection Models (`train_disease_model.py`)**:
Arrange images by crop and then by disease/healthy status.
```
ML/dataset/
├── tomato/
│   ├── tomato_bacterial_spot/
│   ├── tomato_early_blight/
│   ├── tomato_healthy/
│   └── ...
├── potato/
│   ├── potato_early_blight/
│   ├── potato_late_blight/
│   └── ...
└── ...
```

**B. For Crop Classifier (`train_crops_classifiers.py`)**:
Create a `CropClassifiers` folder. Inside it, group **all** images for a specific crop (healthy + diseased) into a single folder named after the crop.
```
ML/dataset/CropClassifiers/
├── tomato/   <-- Contains ALL tomato images (bacterial spot + early blight + healthy...)
├── potato/   <-- Contains ALL potato images
├── corn/
└── ...
```
**Available Crops**: `apple`, `cherry`, `corn`, `grape`, `peach`, `potato`, `strawberry`, `tomato`.

### 2. Configure Training Script
Open `ML/train_disease_model.py` and modify the **CONFIGURATION** section to select the crop you want to train.

```python
# CONFIGURATION
CROP_NAME = "tomato"  # <--- Change this to the crop name (e.g., "potato", "corn")
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "./dataset/tomato") # <--- Update path if needed
MODELS_DIR = os.path.join(BASE_DIR, "models")
```

### 3. Run Training
Run the script to train the model for the selected crop. This will save the `/<cropname>/..` model and `classes.json` in the `models/` directory.

```bash
cd ML
python train_disease_model.py
```

**Repeat this process for each crop** you wish to train (tomato, potato, etc.) by updating the `CROP_NAME` and `DATASET_PATH` each time.

## 📂 Project Structure

```bash
.
├── code/                   # Frontend Application (Next.js)
│   ├── app/                # App Router (Pages & API)
│   │   ├── api/            # Internal API routes
│   │   ├── auth/           # Login/Signup
│   │   ├── diagnose/       # Disease diagnosis
│   │   ├── market/         # Market data
│   │   ├── soil/           # Soil analysis
│   │   └── weather/        # Weather forecast
│   ├── components/         # Reusable React components
│   ├── lib/                # Utilities (DB, Redis, etc.)
│   ├── models/             # Mongoose Models
│   └── public/             # Static assets
├── ML/                     # Machine Learning Service (FastAPI)
│   ├── api.py              # API Entry Point
│   ├── diseasse_predict.py # Disease prediction logic
│   ├── train_disease_model.py # Script to train crop disease models
│   ├── dataset/            # Training datasets (tomato, potato, etc.)
│   ├── models/             # Saved Keras/TensorFlow models
│   └── soil_anylisis/      # Soil analysis logic
└── README.md               # Project Documentation
```

## 🤝 Contributing

Contributions are welcome! If you have suggestions or improvements, please fork the repo, create a feature branch, and submit a pull request.

## 📄 License

This project is licensed under the MIT License.
