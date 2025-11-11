# Google Sheets Setup Guide

## Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google Sheets API
4. Enable Google Drive API

## Step 2: Create Service Account
1. Go to "IAM & Admin" → "Service Accounts"
2. Click "Create Service Account"
3. Give it a name (e.g., "hospital-system-sheets")
4. Create and download JSON key file

## Step 3: Create Spreadsheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create new spreadsheet
3. Name it "Hospital Management System"
4. Copy the spreadsheet ID from URL (between /d/ and /edit)

## Step 4: Share Spreadsheet
1. Click "Share" button in your spreadsheet
2. Add your service account email (found in JSON file)
3. Give "Editor" permissions

## Step 5: Configure Environment Variables
```bash
# Copy .env.example to .env.local
cp .env.example .env.local

# Fill in these values:
GOOGLE_SPREADSHEET_ID=your_spreadsheet_id_here
GOOGLE_SERVICE_ACCOUNT_EMAIL=your_service_account_email
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
JWT_SECRET=your_random_secret_key_here
```

## Step 6: Test the Setup
1. Run `npm run dev`
2. Try to sign up a new user
3. Check if data appears in your Google Sheet

## Troubleshooting
- Make sure service account has access to the sheet
- Check that APIs are enabled in Google Cloud Console
- Verify environment variables are set correctly