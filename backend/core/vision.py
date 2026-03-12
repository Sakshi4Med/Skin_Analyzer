import base64
import cv2
import numpy as np
from io import BytesIO
from PIL import Image

class ImageProcessor:
    @staticmethod
    def decode_to_pil(image_bytes: bytes) -> Image.Image:
        """Convert raw image bytes to a PIL Image."""
        return Image.open(BytesIO(image_bytes)).convert('RGB')
        
    @staticmethod
    def encode_image_base64(image_bytes: bytes) -> str:
        """Encode raw bytes to a base64 string."""
        return base64.b64encode(image_bytes).decode('utf-8')

    @staticmethod
    def pil_to_cv(pil_img: Image.Image) -> np.ndarray:
        """Convert PIL image to OpenCV format (BGR)."""
        return cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)
