# BigQuery Release Notes Dashboard

A premium, interactive web application to track, search, and share Google Cloud BigQuery release notes. The application is built using a **Python Flask** backend and a custom **vanilla HTML/JS/CSS** frontend designed with modern glassmorphism aesthetics.

---

## 🔗 Live Demo

Access the live production application deployed on Vercel:
👉 **[https://agycli-bigquery.vercel.app](https://agycli-bigquery.vercel.app)**

---

## 🚀 Key Features

*   **Live XML Parser**: Dynamically fetches the official Google Cloud BigQuery release feed and splits daily updates into individual category cards.
*   **Intelligent Categorization**: Automatically detects update types (*Feature*, *Announcement*, *Issue*, *Deprecation*) and assigns distinct badges and border color accents.
*   **Search & Filters**: Instantly search updates by keywords or filter by category via the interactive sidebar.
*   **Performance Cache**: Implements an in-memory caching mechanism (5-minute expiration) to provide instantaneous load times and avoid rate-limiting issues.
*   **Tweet Composer Modal**: Select any specific update, customize a tweet using the visual text editor with real-time character limit validation (circular progress indicator), and post to X (formerly Twitter) in one click.
*   **CI/CD Deployment**: Connected directly to Vercel for automated deployments whenever code is pushed to GitHub.
*   **Fully Responsive**: Optimizes seamlessly for desktops, tablets, and mobile devices.

---

## 📂 Project Structure

```text
bigquery_release_notes/
├── app.py                  # Flask backend with feed parser, cache & endpoints
├── organize.py             # File organizer script (.jpg/jpeg/gif, .txt, .mp4)
├── requirements.txt        # Backend dependencies list
├── vercel.json             # Vercel Serverless Routing configurations
├── templates/
│   └── index.html          # HTML structure, stats bar, and modal composer
├── static/
│   ├── css/
│   │   └── styles.css      # Premium dark glassmorphism styling & animations
│   └── js/
│       └── main.js         # Client-side search filters, modal & API calls
├── Images/                 # Project assets and image uploads folder
├── Documents/              # Documentation and text files folder
└── Videos/                 # Video demos and screen recordings folder
```

---

## 🛠️ Getting Started

### Prerequisites
*   Python 3.x
*   pip (Python package manager)

### Installation & Run Locally

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/sechan9999/agycli_bigquery.git
    cd agycli_bigquery
    ```

2.  **Install dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Run the Flask application**:
    ```bash
    python app.py
    ```

4.  **Open the dashboard**:
    Open your browser and navigate to **`http://127.0.0.1:5000`**

### Deploying to Vercel

The project is pre-configured for serverless hosting. To deploy your own instance using the Vercel CLI:
```bash
npx vercel --prod
```

---

## 🧹 File Organization Automation
The project contains an automated organization script [organize.py](file:///C:/Users/secha/.gemini/agy-cli-projects/bigquery_release_notes/organize.py) to sort media and documentation files. To run it:
```bash
python organize.py
```
*   `.jpg`, `.jpeg`, `.gif` files will be moved to `Images/`
*   `.txt` files will be moved to `Documents/`
*   `.mp4` files will be moved to `Videos/`

---

## 🛡️ License
Distributed under the MIT License. See `LICENSE` for more information.
