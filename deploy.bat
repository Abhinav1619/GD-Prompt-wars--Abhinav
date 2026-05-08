@echo off
REM ============================================================
REM NomadIQ — Deploy to Google Cloud Run
REM Project: gd-travel-planning
REM ============================================================

echo ================================================
echo   NomadIQ - Cloud Run Deployment
echo   Project: gd-travel-planning
echo ================================================
echo.

REM Step 1: Set project
echo [1/4] Setting GCP project...
call gcloud config set project gd-travel-planning

REM Step 2: Enable required APIs
echo [2/4] Enabling Cloud Run and Cloud Build APIs...
call gcloud services enable run.googleapis.com cloudbuild.googleapis.com containerregistry.googleapis.com

REM Step 3: Deploy using Cloud Build + Cloud Run (source-based deploy)
echo [3/4] Building and deploying to Cloud Run...
call gcloud run deploy nomadiq-travel-engine ^
  --source . ^
  --region us-central1 ^
  --platform managed ^
  --allow-unauthenticated ^
  --port 8080 ^
  --memory 512Mi ^
  --set-env-vars "GEMINI_API_KEY=AIzaSyA8XrHtT456XWd_1E-OwakLNW8Y1cvMa5Q,NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyBijLQmbh5ap7HbpLx6TsG5LmjYgazX8ho"

echo.
echo [4/4] Fetching service URL...
call gcloud run services describe nomadiq-travel-engine --region us-central1 --format "value(status.url)"

echo.
echo ================================================
echo   Deployment Complete!
echo ================================================
pause
