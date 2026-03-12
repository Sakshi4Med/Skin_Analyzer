from core.vision import ImageProcessor
from core.llm import generate_skincare_analysis
import asyncio

async def process_images(normal_data: bytes, texture_data: bytes, uv_data: bytes):
    """
    Orchestrates the image processing and LLM analysis using Groq Vision.
    Visualization overlays have been removed as per user request.
    """
    processor = ImageProcessor()
    
    # 1. Decode Images for Groq
    normal_img = processor.decode_to_pil(normal_data)
    texture_img = processor.decode_to_pil(texture_data)
    uv_img = processor.decode_to_pil(uv_data)
    
    # 2. Extract Data via Groq Llama 4 Scout Vision
    # Returns structured JSON including clinical analysis and product recommendations
    analysis_data = await generate_skincare_analysis(normal_img, texture_img, uv_img)
    
    # 3. Add Original Images to Response
    analysis_data['base64_images'] = {
        'normal': processor.encode_image_base64(normal_data),
        'texture': processor.encode_image_base64(texture_data),
        'uv': processor.encode_image_base64(uv_data),
    }

    return analysis_data
