import os
import argparse
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
from googleapiclient.errors import HttpError

# Scope required to view and manage Google Drive files that you have opened or created with this app
SCOPES = ['https://www.googleapis.com/auth/drive.file']

def authenticate_google_drive():
    """Authenticates the user using local credentials.json and returns the Drive service."""
    creds = None
    # The file token.json stores the user's access and refresh tokens, and is
    # created automatically when the authorization flow completes for the first time.
    if os.path.exists('token.json'):
        creds = Credentials.from_authorized_user_file('token.json', SCOPES)
        
    # If there are no (valid) credentials available, let the user log in.
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not os.path.exists('credentials.json'):
                raise FileNotFoundError(
                    "Missing 'credentials.json' file. Please download it from "
                    "Google Cloud Console (APIs & Services > Credentials > OAuth 2.0 Client IDs > Desktop App) "
                    "and place it in the same directory as this script."
                )
            flow = InstalledAppFlow.from_client_secrets_file('credentials.json', SCOPES)
            creds = flow.run_local_server(port=0)
            
        # Save the credentials for the next run
        with open('token.json', 'w') as token:
            token.write(creds.to_json())

    try:
        service = build('drive', 'v3', credentials=creds)
        return service
    except Exception as e:
        print(f"Failed to create Google Drive service client: {e}")
        return None

def upload_file(file_path, folder_id=None, mime_type=None):
    """Uploads a local file to Google Drive."""
    if not os.path.exists(file_path):
        print(f"Error: Local file '{file_path}' does not exist.")
        return None
        
    service = authenticate_google_drive()
    if not service:
        return None

    file_name = os.path.basename(file_path)
    
    # Define file metadata.
    file_metadata = {'name': file_name}
    if folder_id:
        file_metadata['parents'] = [folder_id]

    try:
        # Create Media upload object
        media = MediaFileUpload(file_path, mimetype=mime_type, resumable=True)
        
        print(f"Uploading '{file_name}' to Google Drive...")
        file = service.files().create(
            body=file_metadata,
            media_body=media,
            fields='id, name, webViewLink'
        ).execute()
        
        print(f"\n[SUCCESS] Upload Successful!")
        print(f"File Name: {file.get('name')}")
        print(f"File ID:   {file.get('id')}")
        print(f"View Link: {file.get('webViewLink')}")
        return file
        
    except HttpError as error:
        print(f"An error occurred during upload: {error}")
        return None

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description="Upload files to Google Drive using Google Drive API v3.")
    parser.add_argument('--file', required=True, help="Path to the local file to upload.")
    parser.add_argument('--folder', help="Optional Google Drive Folder ID to upload the file into.")
    parser.add_argument('--mime', help="Optional MIME type for the file.")
    
    args = parser.parse_args()
    upload_file(args.file, folder_id=args.folder, mime_type=args.mime)
