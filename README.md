# Diseasify 🌾

**Diseasify** is an advanced agricultural platform designed to empower farmers with AI-driven insights, real-time data, and specialized tools to improve crop yield and health. By leveraging modern web technologies and machine learning, Diseasify attempts to bridge the gap between technology and traditional farming.

## 🚀 Features

- **🌱 Soil Analysis**: Analyze soil parameters (pH, Nitrogen, Phosphorus, Potassium, Moisture) to get AI-powered crop recommendations.
- **🔍 Disease Diagnosis**: (Planned/Implemented) Diagnose crop diseases using image recognition.
- **☁️ Weather Forecast**: Real-time weather updates to help farmers plan their agricultural activities.
- **💰 Market Insights**: Track current market prices for various crops to maximize profitability.
- **🔐 Secure Authentication**: Robust user signup and login system to save user data and history.

## 🛠️ Tech Stack

### Frontend & Backend
- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) (with [Mongoose](https://mongoosejs.com/))
- **Authentication**: JWT & Bcrypt

### Machine Learning
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Model Serialization**: Joblib
- **Language**: Python

## 📋 Prerequisites

Ensure you have the following installed on your machine:
- **Node.js**: v18.17.0 or later
- **npm** or **yarn**
- **Python**: 3.8 or later
- **MongoDB**: A local instance or a cloud MongoDB Atlas URI

## 💿 Installation

1. **Clone the Repository**
   ```bash
   git clone https://github.com/your-username/diseasify.git
   cd diseasify
   ```

2. **Install Node Dependencies**
   ```bash
   npm install
   ```

3. **Install Python Dependencies**
   Navigate to the ML directory and install the required libraries.
   ```bash
   cd ml
   pip install fastapi uvicorn joblib scikit-learn
   cd ..
   ```

4. **Environment Configuration**
   Create a `.env` file in the root directory and add the following variables:
   ```env
   # Database
   MONGO_URI=mongodb://localhost:27017/diseasify

   # Authentication
   JWT_SECRET=your_super_secret_jwt_key

   # Add API key of any Weather forecast 
   NEXT_PUBLIC_WEATHER_API_KEY=your_weather_api_key
   ```

## 🏃‍♂️ Running the Application

To run the full application, you need to start both the Next.js frontend and the Python ML backend.

### 1. Start the ML Backend
Open a terminal and run the FastAPI server:
```bash
# From the root directory
uvicorn ml.api:app --reload --port 8000
```
*The ML API will be available at `http://localhost:8000`.*

### 2. Start the Next.js Frontend
Open a new terminal window and run:
```bash
npm run dev
```
*The web app will be available at `http://localhost:3000`.*

## 📂 Project Structure

```bash
.
├── app/                # Next.js App Router (Pages & API)
│   ├── api/            # Internal API routes (Auth, etc.)
│   ├── auth/           # Login/Signup pages
│   ├── diagnose/       # Disease diagnosis page
│   ├── market/         # Market data page
│   ├── soil/           # Soil analysis page
│   └── weather/        # Weather page
├── components/         # Reusable React components
├── lib/                # Utility libraries (DB connection, etc.)
├── ml/                 # Machine Learning Service (FastAPI)
│   ├── api.py          # ML API entry point
│   └── crop_model.pkl  # Trained ML model
├── models/             # Mongoose Data Models
└── public/             # Static assets
```

## 🤝 Contributing

Contributions are welcome! If you have suggestions or improvements, please fork the repo, create a feature branch, and submit a pull request.

## 📄 License

This project is licensed under the MIT License.
