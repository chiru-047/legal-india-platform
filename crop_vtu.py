from PIL import Image, ImageChops
import urllib.request
import io
import sys

def crop_logo():
    url = 'https://static.toiimg.com/thumb/msid-67333673,width-1280,height-720,resizemode-72/67333673.jpg'
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    res = urllib.request.urlopen(req)
    img = Image.open(io.BytesIO(res.read()))
    
    # Get background color (assuming top left pixel is background, i.e., black bar)
    bg = Image.new(img.mode, img.size, img.getpixel((0,0)))
    diff = ImageChops.difference(img, bg)
    diff = ImageChops.add(diff, diff, 2.0, -100)
    
    bbox = diff.getbbox()
    if bbox:
        img = img.crop(bbox)
        
    img.save('client/public/vtu-logo-cropped.jpg')
    print("Successfully saved cropped logo.")

if __name__ == "__main__":
    crop_logo()
