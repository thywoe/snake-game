FROM python:3.13-slim

WORKDIR /app

# Copy requirements first for better caching
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application files
COPY app.py .
COPY static/ static/

# Create logs directory
RUN mkdir -p /app/logs

# Expose port
EXPOSE 5000

# Set Flask to production mode and run
ENV FLASK_APP=app.py
ENV FLASK_ENV=production

CMD ["python", "app.py"]
