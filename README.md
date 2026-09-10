# 🏋️‍♂️ FitLedger

<div align="center">

![FitLedger Banner](assets/images/icon.png)

### The All-in-One Nutrition & Fitness Expense Tracking Ledger

[![Expo](https://img.shields.io/badge/Expo-~54.0.24-000020.svg?style=flat-square&logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61DAFB.svg?style=flat-square&logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-~5.9.2-3178C6.svg?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-12.6.0-FFCA28.svg?style=flat-square&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS%20%7C%20Web-brightgreen.svg?style=flat-square)]()
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

*Track macronutrients, calculate personalized metabolic baselines, and control fitness expenses — all in one unified, modern mobile application.*

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture & Tech Stack](#-architecture--tech-stack)
- [Scientific Formulas & Calculations](#-scientific-formulas--calculations)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the App](#running-the-app)
- [Firebase & Backend Setup](#-firebase--backend-setup)
- [License](#-license)

---

## 🌟 Overview

**FitLedger** is a cross-platform mobile application designed for fitness enthusiasts, athletes, and anyone striving for a healthier lifestyle. Unlike traditional single-purpose apps, FitLedger unifies **three critical pillars**:

1. **Real-time Health & Activity Dashboard**: Comprehensive daily progress, BMI visualization, calorie balance tracking, and automated wellness insights.
2. **Precision Nutrition Tracker**: Meal logging with detailed macronutrients (Protein, Carbs, Fats) and micronutrients backed by an embedded food database.
3. **Dedicated Fitness Expense Ledger**: Budget management and expense categorization for gym memberships, food, gear, and supplements.

---

## ✨ Key Features

### 📊 1. Intelligent Dashboard & Health Insights
- **Live Caloric Balance**: Automatically computes daily calorie intake and benchmarks against individual daily targets.
- **Dynamic BMI Scale**: Visual indicator with real-time category tags (*Underweight*, *Normal*, *Overweight*, *Obese*).
- **Rule-Based Smart Recommendations**: Prioritized health suggestions evaluating calorie surplus/deficit and weight goals.
- **Daily Motivational Wellness Tips**: Curated nutrition and wellness advice rotating daily, with instant randomization.

### 🥗 2. Nutrition & Macro Ledger
- **Local Food Database**: Search instant food items with zero latency using an offline-accessible USDA-derived database (`foods.json`).
- **Dynamic Portion Scaling**: Enter custom gram weights with automatic re-calculation of calories, protein, carbohydrates, fats, fiber, calcium, cholesterol, and sugars.
- **Meal-by-Meal Breakdown**: Separate tracking across Breakfast, Lunch, Dinner, and Snacks.
- **Daily Target Progress**: High-visibility color-coded progress bars comparing logged nutrients to recommended macro targets.
- **Date Navigation**: Jump backward or forward to review past eating logs or plan future meals.

### 💰 3. Fitness Expense Management
- **Category Categorization**: Log expenses into Food, Supplements, Equipment, Clothing, Memberships, Services, and Other.
- **Monthly Budget Engine**: Set a monthly budget limit (in ₹ / currency), tracking expenditures with real-time budget depletion indicators.
- **Filterable Transaction History**: Filter by category or inspect individual days.

### 👤 4. User Profiles & Automated Macro Calculation
- **Personalized Onboarding**: Profile capture for age, gender, height (cm), weight (kg), activity level, and goals (*Cut*, *Maintain*, *Bulk*).
- **Automated Macro Engine**: Instant computation of BMR (Basal Metabolic Rate), TDEE (Total Daily Energy Expenditure), target daily calories, and optimal macronutrient splits.
- **Profile Management**: Profile image support, biometric updates, and account overview modal.

---

## 🛠 Architecture & Tech Stack

| Domain | Technology |
|---|---|
| **Framework** | [React Native 0.81.5](https://reactnative.dev) with [Expo 54](https://expo.dev) |
| **Language** | [TypeScript 5.9](https://www.typescriptlang.org/) |
| **Routing** | [Expo Router v6](https://docs.expo.dev/router/introduction/) (file-based navigation with typed routes) |
| **Authentication** | [Firebase Auth](https://firebase.google.com/docs/auth) (Email/Password with persistence) |
| **Cloud Database** | [Firebase Firestore](https://firebase.google.com/docs/firestore) |
| **UI Components** | [React Native Paper](https://callstack.github.io/react-native-paper/), Custom Design Tokens, Expo Vector Icons |
| **Animations & Gestures** | React Native Reanimated 4, React Native Gesture Handler |

---

## 🧮 Scientific Formulas & Calculations

FitLedger utilizes established sports science and metabolic formulas implemented in [`hooks/use-calc-macros.ts`](hooks/use-calc-macros.ts):

### 1. Basal Metabolic Rate (BMR)
Calculated using the **Mifflin-St Jeor Equation**:

$$\text{BMR}_{\text{Male}} = 10 \times \text{weight (kg)} + 6.25 \times \text{height (cm)} - 5 \times \text{age} + 5$$

$$\text{BMR}_{\text{Female}} = 10 \times \text{weight (kg)} + 6.25 \times \text{height (cm)} - 5 \times \text{age} - 161$$

### 2. Total Daily Energy Expenditure (TDEE)
$$\text{TDEE} = \text{BMR} \times \text{Activity Multiplier}$$

- **Sedentary**: $1.200$
- **Lightly Active**: $1.375$
- **Moderately Active**: $1.550$
- **Very Active**: $1.725$
- **Extremely Active**: $1.900$

### 3. Goal Adjustments & Macro Allocation
- **Cut (Weight Loss)**: $\text{TDEE} - 300\text{ kcal}$, Protein $= 2.0\text{g/kg}$, Fat $= 26\% \text{ of calories}$, Carbs $=$ remainder.
- **Bulk (Muscle Gain)**: $\text{TDEE} + 300\text{ kcal}$, Protein $= 1.8\text{g/kg}$, Fat $= 22\% \text{ of calories}$, Carbs $=$ remainder.
- **Maintain**: $\text{TDEE}$, Protein $= 1.8\text{g/kg}$, Fat $= 24\% \text{ of calories}$, Carbs $=$ remainder.

### 4. Body Mass Index (BMI)
$$\text{BMI} = \frac{\text{weight (kg)}}{(\text{height (m)})^2}$$
- **Underweight**: $< 18.5$
- **Normal**: $18.5 - 24.9$
- **Overweight**: $25.0 - 29.9$
- **Obese**: $\ge 30.0$

---

## 📁 Project Structure

```text
Fitledger/
├── app/                          # Expo Router File-Based Routing
│   ├── (tabs)/                   # Main Tab Navigation
│   │   ├── _layout.tsx           # Bottom tabs layout & profile modal integration
│   │   ├── index.tsx             # Home Dashboard & Health Insights
│   │   ├── nutrition.tsx         # Food search, meal logging & macro breakdown
│   │   └── expense.tsx           # Fitness ledger & monthly budget manager
│   ├── _layout.tsx               # Root navigation stack & ThemeProvider
│   ├── complete-profile.tsx      # User onboarding biometric setup
│   ├── profile-details.tsx       # User profile & computed macro overview
│   ├── login.tsx                 # Firebase authentication: Sign In
│   ├── register.tsx              # Firebase authentication: Registration
│   └── modal.tsx                 # Modal presentation container
├── assets/                       # Static assets & datasets
│   ├── foods.json                # Local offline nutrition dataset
│   ├── foods.csv                 # Raw nutritional dataset
│   └── images/                   # App icons, splash screens & adaptive icons
├── components/                   # Reusable UI component library
│   ├── Button.tsx                # Custom variant buttons (Primary/Outline/Text)
│   ├── Card.tsx                  # Styled card containers
│   ├── FloatingActionButton.tsx  # FAB UI component
│   ├── ProfileImageDisplay.tsx   # User avatar / placeholder
│   ├── ProfileModal.tsx          # Account settings & quick actions drawer
│   └── ProgressBar.tsx           # Dynamic styled progress indicator
├── constants/                    # Design tokens & color palettes
│   ├── Colors.ts                 # Light & dark theme palettes
│   ├── ThemeTokens.ts            # Spacing, typography & radius tokens
│   └── theme.ts                  # Shared application theme constants
├── context/                      # Global state management
│   └── AuthContext.tsx           # Firebase authentication & Firestore user state
├── hooks/                        # Custom React business logic hooks
│   ├── use-calc-macros.ts        # BMR, TDEE, BMI & macro split calculator
│   ├── use-food-search.ts        # Fast local food dataset search engine
│   ├── use-health-insights.ts    # Rule-based dynamic recommendation engine
│   └── use-color-scheme.ts       # System color scheme detection
├── utils/                        # Infrastructure utilities
│   └── firebase.js               # Firebase Client SDK initialization
├── app.json                      # Expo application manifest
├── eas.json                      # EAS Build & release channel configurations
├── package.json                  # Dependencies and execution scripts
└── tsconfig.json                 # TypeScript compiler configuration
```

---

## 🚀 Getting Started

### Prerequisites

Ensure the following tools are installed on your workstation:
- **Node.js**: `v18.x` or higher (LTS recommended)
- **npm** or **yarn**
- **Expo Go** application on your physical iOS/Android device, or an active **Android Studio Emulator** / **Xcode iOS Simulator**.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/rohan-2510/FitLedger.git
   cd FitLedger
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

### Running the App

Start the Expo development server:

```bash
npm start
```

From the terminal interactive menu:
- Press `a` to launch on a connected **Android** device or emulator.
- Press `i` to launch on an **iOS** simulator.
- Press `w` to run in the **Web browser**.
- Scan the QR code using the **Expo Go** app on your mobile device.

---

## ☁️ Firebase & Backend Setup

FitLedger connects to **Firebase** for cloud identity management and structured persistent storage:

- **Authentication**: Email/Password authentication provider enabled in the Firebase Console.
- **Cloud Firestore**:
  - `users/{uid}`: Personal biometrics, computed macros, and budget settings.
  - `nutrition/{uid}`: Logged meals, food items, dates, and nutritional entries.
  - `expense/{uid}`: Category-based fitness transactions, amounts, and timestamps.

The Firebase configuration is located in [`utils/firebase.js`](utils/firebase.js).

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for complete details.
