# BigQuery Release Notes Dashboard

A premium, interactive web application to track, search, and share Google Cloud BigQuery release notes. The application is built using a **Python Flask** backend and a custom **vanilla HTML/JS/CSS** frontend designed with modern glassmorphism aesthetics.

---

## 🚀 Key Features

*   **Live XML Parser**: Dynamically fetches the official Google Cloud BigQuery release feed and splits daily updates into individual category cards.
*   **Intelligent Categorization**: Automatically detects update types (*Feature*, *Announcement*, *Issue*, *Deprecation*) and assigns distinct badges and border color accents.
*   **Search & Filters**: Instantly search updates by keywords or filter by category via the interactive sidebar.
*   **Performance Cache**: Implements an in-memory caching mechanism (5-minute expiration) to provide instantaneous load times and avoid rate-limiting issues.
*   **Tweet Composer Modal**: Select any specific update, customize a tweet using the visual text editor with real-time character limit validation (circular progress indicator), and post to X (formerly Twitter) in one click.
*   **Fully Responsive**: Optimizes seamlessly for desktops, tablets, and mobile devices.

---

## 📂 Project Structure

```text
bigquery_release_notes/
├── app.py                  # Flask backend with feed parser, cache & endpoints
├── templates/
│   └── index.html          # HTML structure, stats bar, and modals
└── static/
    ├── css/
    │   └── styles.css      # Premium dark glassmorphism styling & animations
    └── js/
        └── main.js         # Interactive client-side filters, modal & API calls
```

---

## 🛠️ Getting Started

### Prerequisites
*   Python 3.x
*   pip (Python package manager)

### Installation & Run

1.  **Clone the Repository** (or navigate to the project directory):
    ```bash
    git clone https://github.com/sechan9999/agycli_bigquery.git
    cd agycli_bigquery
    ```

2.  **Install dependencies**:
    ```bash
    pip install Flask
    ```

3.  **Run the Flask application**:
    ```bash
    python app.py
    ```

4.  **Open the dashboard**:
    Open your browser and navigate to **`http://127.0.0.1:5000`**

---

## 🛡️ License
Distributed under the MIT License. See `LICENSE` for more information.
