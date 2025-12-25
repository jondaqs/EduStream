# EduStream PWA 🎓

EduStream is a high-fidelity, interactive learning platform designed for students from Nursery to Grade 12. It empowers teachers to create rich educational content, allows parents to track progress, and provides learners with a gamified, engaging experience.

## 🚀 Key Features

- **Multi-Role Ecosystem**: Tailored dashboards for Learners, Teachers, Parents, and Admins.
- **Content Studio**: Teachers can publish lessons with interactive quizzes and multi-format assignments (PDF, Video, Image, URL).
- **Teacher Verification**: Secure dossier submission system for local file uploads (PDF, JPEG, PNG) with Admin-level verification tools.
- **Gamified Learning**: Learners earn EduCredits, track progress in the Progress Hub, and unlock lessons.
- **Community Hub**: A moderated social space for knowledge sharing and collaboration.
- **Family Dashboard**: Parents can link child accounts, view detailed activity reports, and manage family credits.
- **AI Integration**: Powered by Google Gemini for dynamic quiz generation and automated grading.

## 🛠️ Tech Stack

- **Frontend**: React 19 (ES6 Modules)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts
- **Intelligence**: Google Gemini API (@google/genai)
- **Icons**: Lucide React

## 📦 Setup & Installation

This project is built as a Progressive Web App (PWA) and uses ESM imports directly via CDN for rapid development without heavy build steps.

1. **Clone the repository**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   cd YOUR_REPO_NAME
   ```

2. **API Key Configuration**:
   The application requires a Google Gemini API Key. Ensure the environment variable `API_KEY` is set in your hosting environment.

3. **Running Locally**:
   Simply serve the root directory using any local web server (e.g., VS Code Live Server or `npx serve .`).

## 🛡️ Governance & Moderation

- **Admins** have access to a Verification Portal to review teacher documents (supporting both PDF and image previews).
- **Content Moderation**: Admins can suspend or delete lessons and moderate community posts based on user flags.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
