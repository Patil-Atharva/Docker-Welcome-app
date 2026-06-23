FROM python:3.11-slim

# Prevent Python from writing .pyc files to disk and buffering stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set the working directory inside the container
WORKDIR /app

# Copy dependency definition first to leverage Docker layer caching
COPY requirements.txt .

# Install dependencies without saving pip cache to keep the image slim
RUN pip install --no-cache-dir -r requirements.txt

# Copy all application files (backend code, templates, styles, scripts)
COPY . .

# Expose the port the Flask application runs on
EXPOSE 5000

# Specify the default startup command
CMD ["python", "app.py"]
