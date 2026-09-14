import fitz # PyMuPDF
import glob
import os

pdf_files = glob.glob('C:/Users/chiru/.gemini/antigravity/brain/87bd9510-e93c-435d-b0a9-d08e5d6b502b/.user_uploaded/media_1788198562*.pdf')

for file in pdf_files:
    print(f'\n--- {os.path.basename(file)} ---')
    try:
        doc = fitz.open(file)
        text = ''
        for i in range(min(5, len(doc))): # first 5 pages
            text += doc[i].get_text()
        print(text[:1000]) # print first 1000 chars
        if len(doc) > 5:
            print(f'... and {len(doc) - 5} more pages.')
    except Exception as e:
        print(f'Error reading PDF: {e}')
