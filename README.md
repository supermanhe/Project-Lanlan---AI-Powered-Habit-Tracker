<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/16H7gjtiKqMkONxEJ5fkhEUrytfYDDUdo

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


# Project Lanlan - AI-Powered Habit Tracker

## 1. Project Overview
**Lanlan** is a gamified, mobile-first habit tracking application inspired by the **21-day rule**. It distinguishes itself by using Generative AI (Google Gemini) to create personalized behavioral blueprints and generating custom 3D-style achievement badges when milestones are reached.

## 2. Tech Stack & Environment
*   **Framework**: React 19 (via ES Modules).
*   **Language**: TypeScript (`.tsx`, `.ts`).
*   **Styling**: Tailwind CSS (via CDN).
*   **Icons**: Lucide React.
*   **Date Management**: `date-fns`.
*   **AI Integration**: `@google/genai` SDK.
*   **Build/Run**: Browser-native ES module loading (no complex build step required for dev, controlled via `index.html` import maps).

## 3. Project Structure

The project utilizes a flat directory structure typical for lightweight React apps:

### Core Files
*   **`index.html`**: The entry point. It handles:
    *   Import Maps (dependency management).
    *   Tailwind CSS injection.
    *   Global styles (fonts, scrollbar hiding).
    *   Mounting the root React component.
*   **`index.tsx`**: The React bootstrapper that renders `App.tsx` into the DOM.
*   **`metadata.json`**: Application metadata (name, description, permissions).

### Logic & State
*   **`App.tsx`**: The main application controller. It contains:
    *   **Router Logic**: Custom state-based routing (`dashboard`, `create`, `detail`).
    *   **UI Components**: Contains sub-components like `BadgeModal`, `DebugModal`, `CreateHabitView`, and the main `renderDashboard`.
    *   **Business Logic**: Streak calculation, check-in validation, calendar gesture handling, and state persistence.
*   **`types.ts`**: Defines the data models and internationalization:
    *   Interfaces: `Habit`, `Blueprint`, `Phase`, `AchievementBadge`.
    *   **Translations**: A dictionary object handling English (`en`), Japanese (`ja`), and Chinese (`zh`).

### Services
*   **`services/geminiService.ts`**: The bridge to Google Gemini API.
    *   `generateHabitBlueprint`: Uses **Gemini 2.5 Flash** with JSON Schema enforcement to create structured 21-day plans.
    *   `generateAchievementBadge`: Uses **Gemini 2.5 Flash Image** (mapped from Nano) to generate Base64 image assets for badges.
    *   `generateFailureSupport`: Generates text encouragement when streaks are broken.

## 4. Key Implementation Details

### A. State Management & Navigation
The app uses local React state (`useState`) for navigation, avoiding external router libraries.
*   **`view`**: Controls the active screen (`dashboard` | `create` | `detail`).
*   **`activeTab`**: Toggles the bottom bar content between `goals` (Habit List) and `badges` (Badge Wall).

### B. Data Persistence
Data is stored entirely in the browser's **LocalStorage** under the key `habitquest_habits`.
*   On load: `useEffect` parses the JSON from storage.
*   On change: `useEffect` stringifies and saves `habits` state.

### C. The AI Workflow
1.  **Habit Creation**:
    *   User enters a title (e.g., "Drink Water").
    *   `geminiService` constructs a prompt requesting a JSON object with:
        *   An Emoji.
        *   A "Phased Plan" (3 phases spanning 21 days).
        *   Micro-tasks and alternatives.
    *   The structured response is saved into the `Habit` object.

2.  **Badge Generation**:
    *   Triggered when `streak % 21 === 0`.
    *   The app prompts the AI to generate a "3D glossy achievement badge" based on the habit title.
    *   The returned Base64 image is stored directly in the `badges` array of the habit.

### D. Calendar System
The app features a custom-built calendar implementation:
*   **Collapsed Mode**: Shows a horizontal scrollable strip of the last 14 days + Today.
*   **Expanded Mode**: Shows a full monthly grid.
*   **Interaction**:
    *   Supports **Touch Gestures**: Horizontal swipe detection (`onTouchStart`, `onTouchEnd`) to switch months.
    *   **Date Limits**: Restricted to the past 3 years up to the current month.
    *   **Visuals**: Dots indicate check-ins; Habit emojis appear on the specific day if the cycle matches.

### E. Debugging & Time Travel
A hidden "Debug Mode" allows testing streaks without waiting days.
*   **Activation**: Pressing the 'G' key or the bug icon.
*   **functionality**:
    *   `debugDateOffset`: Shifts the internal "Today" calculation.
    *   "Boost 20d": Instantly simulates a 20-day streak history to test the 21-day badge trigger.

## 5. UI/UX Design Patterns
*   **Mobile-First**: Touch targets, bottom navigation, and sticky headers are designed for phone screens.
*   **Optimistic UI**: Check-ins update the UI immediately before any background processing occurs.
*   **Modals**: Custom backdrop-blur modals for Badges and Debugging.
*   **Animations**: Uses Tailwind utility classes (`animate-in`, `fade-in`, `zoom-in`) for smooth transitions.
