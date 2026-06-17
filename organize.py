import os
import shutil

# Target directory is the directory where this script is located
target_dir = os.path.dirname(os.path.abspath(__file__))

# Define extensions and their target folders
destinations = {
    'Images': ['.jpg', '.jpeg', '.gif'],
    'Documents': ['.txt'],
    'Videos': ['.mp4']
}

print(f"Scanning directory: {target_dir}")
moved_count = 0

# Scan all files in the target directory (non-recursive)
for item in os.listdir(target_dir):
    item_path = os.path.join(target_dir, item)
    
    # Process only files
    if os.path.isfile(item_path):
        name, ext = os.path.splitext(item.lower())
        
        # Check matching target folders
        for folder, extensions in destinations.items():
            if ext in extensions:
                dest_folder = os.path.join(target_dir, folder)
                
                # Create directory if it doesn't exist (should already exist)
                os.makedirs(dest_folder, exist_ok=True)
                
                dest_path = os.path.join(dest_folder, item)
                print(f"Moving {item} -> {folder}/")
                try:
                    shutil.move(item_path, dest_path)
                    moved_count += 1
                except Exception as e:
                    print(f"Error moving {item}: {e}")

if moved_count == 0:
    print("No matching files (.jpg, .jpeg, .gif, .txt, .mp4) found in the root directory to organize.")
else:
    print(f"Successfully organized {moved_count} file(s).")
