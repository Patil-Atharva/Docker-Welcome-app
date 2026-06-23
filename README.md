# Docker Welcome App: Hello World Multiverse 🐳

Welcome! This is an interactive, visually stunning "Hello World" portal built using **Python (Flask)** on the backend and a glassmorphic **HTML/CSS/JS** frontend. 

It is designed to be a starting sandbox to learn how to run Python scripts inside virtual environments, containerize them with Docker, and publish them to Docker Hub.

---

## 🚀 1. Run Locally (Without Docker)

To run the application directly on your machine:

1. **Set up the virtual environment:**
   ```bash
   python -m venv .venv
   ```
2. **Activate and install dependencies:**
   * **Windows (PowerShell):**
     ```powershell
     .venv\Scripts\pip install -r requirements.txt
     ```
   * **macOS / Linux:**
     ```bash
     source .venv/bin/activate
     pip install -r requirements.txt
     ```
3. **Start the Flask server:**
   ```bash
   python app.py
   ```
4. **Access the application:** Open `http://localhost:5000` in your web browser.

---

## 🐳 2. Run with Docker (Command Line)

### A. Build the Image
To build the Docker container image locally, navigate to the project root directory containing the `Dockerfile` and run:
```bash
docker build -t flask-welcome-app:latest .
```
> **What this does:** Docker compiles the instructions inside `Dockerfile`, downloads the `python:3.11-slim` base image, installs Flask dependencies, and packages the code into an image tagged `flask-welcome-app:latest`.

### B. Run the Container
Start a container containerizing your application:
```bash
docker run -d -p 8080:5000 --name my-welcome-app flask-welcome-app:latest
```
* `-d`: Runs the container in **detached mode** (in the background).
* `-p 8080:5000`: Maps port `8080` on your host machine to port `5000` inside the container.
* `--name my-welcome-app`: Names the active container instance.

### C. Access the Containerized App
Open **`http://localhost:8080`** in your browser. You will see the application served directly from your Docker container!

### D. Useful Docker Commands
* **Check running containers:** `docker ps`
* **Stop the container:** `docker stop my-welcome-app`
* **Start the container again:** `docker start my-welcome-app`
* **Check container logs:** `docker logs my-welcome-app`
* **Delete the container:** `docker rm -f my-welcome-app`

---

## ⚡ 3. Run with Docker Compose (Local Dev hot-reloading)

To run the container while making live changes to your Python, CSS, or JS code (without rebuilding the image every time):
```bash
docker compose up --build
```
This maps your local folder into the container using a **Volume mount**. If you change something in `templates/index.html` or `app.py`, the Flask server will automatically detect it and reload.

To stop the Docker Compose stack:
```bash
docker compose down
```

---

## 📤 4. Upload to Docker Hub

Sharing your image with the world is simple!

### Step A: Log in to Docker Hub
Sign up for a free account at [Docker Hub](https://hub.docker.com/). Then, run this command in your terminal:
```bash
docker login
```
Enter your Docker Hub username and password when prompted.

### Step B: Tag Your Image
Docker Hub requires your local image to follow a specific naming convention: `<dockerhub-username>/<repo-name>:<tag>`. 

Tag your existing local image:
```bash
docker tag flask-welcome-app:latest <your-dockerhub-username>/flask-welcome-app:latest
```
*(Replace `<your-dockerhub-username>` with your actual Docker Hub profile username)*.

### Step C: Push the Image
Upload the tagged image to your public Docker Hub registry:
```bash
docker push <your-dockerhub-username>/flask-welcome-app:latest
```

---

## 📥 5. Run the Pushed Image Anywhere

Now that your image is on Docker Hub, anyone can download and run it on any system with Docker installed! They don't need Python, Flask, or your code files. They only need to run:
```bash
docker run -d -p 8080:5000 --name hello-world-multiverse <your-dockerhub-username>/flask-welcome-app:latest
```
And load **`http://localhost:8080`**!
