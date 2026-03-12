import os
import json
import base64
import typing_extensions as typing
from io import BytesIO
from groq import Groq
from PIL import Image
from dotenv import load_dotenv

load_dotenv()

api_key = os.environ.get("GROQ_API_KEY")
if api_key:
    client = Groq(api_key=api_key)
    # Using Llama 4 Scout Vision (Multimodal successor on Groq)
    MODEL_NAME = "meta-llama/llama-4-scout-17b-16e-instruct" 
else:
    client = None
    print("Failed to initialize Groq client: GROQ_API_KEY not found.")


class SkinCondition(typing.TypedDict):
    name: str # e.g. "Wrinkle", "Pores", "Pigmentation", "Oily", "Sensitive", "Acne", "Dark Circles", "Blackheads"
    score: int # 0-100, higher is healthier
    nursing_methods: str
    symptom_describe: str
    symptom_impact: str
    symptom_improve: str
    product_recommendations: str # NEW: Specific products or ingredients

class SkinAnalysisDetails(typing.TypedDict):
    overall_score: int # 0-100
    conditions: list[SkinCondition]


def pil_to_base64_url(img: Image.Image) -> str:
    """Convert PIL image to a base64 data URL."""
    buffered = BytesIO()
    img.save(buffered, format="JPEG")
    img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
    return f"data:image/jpeg;base64,{img_str}"

async def generate_skincare_analysis(normal_img: Image.Image, texture_img: Image.Image, uv_img: Image.Image) -> dict:
    """
    Calls the Groq Vision API to analyze 3 images and output a structured JSON report with product recommendations.
    """
    if not client:
        raise ValueError("Groq Client not initialized. Please ensure GROQ_API_KEY is set in the environment or .env file.")
        
    prompt = """
    Act as an expert dermatologist and skincare consultant taking in 3 photos of a patient's face. 
    Image 1: Normal lighting. Use this to analyze Acne, Wrinkles, Pores, and Dark Circles.
    Image 2: Texture lighting. Use this to analyze Oiliness.
    Image 3: UV lighting. Use this to analyze Pigmentation and Blackheads.
    
    You must provide a highly structured and detailed report in JSON format.
    
    Expected JSON Structure:
    {
      "overall_score": int (0-100),
      "conditions": [
        {
          "name": "Wrinkle" | "Pores" | "Pigmentation" | "Oily" | "Sensitive" | "Acne" | "Dark Circles" | "Blackheads",
          "score": int (0-100),
          "nursing_methods": "detailed care routine and steps",
          "symptom_describe": "clinical observation of this condition on the patient",
          "symptom_impact": "how this affects the patient's skin health",
          "symptom_improve": "expected timeline and path for improvement",
          "product_recommendations": "Specific skincare product types (e.g. Salicylic Acid cleansers for acne, Retinol for wrinkles) and core ingredients to look for or avoid."
        },
        ... (repeat for all conditions)
      ]
    }
    
    Be exact, objective, and critical based on the visual evidence provided in the images.
    """
    
    try:
        # Groq supports multiple images in a single request for Llama 4 Scout
        completion = client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {"type": "image_url", "image_url": {"url": pil_to_base64_url(normal_img)}},
                        {"type": "image_url", "image_url": {"url": pil_to_base64_url(texture_img)}},
                        {"type": "image_url", "image_url": {"url": pil_to_base64_url(uv_img)}},
                    ],
                }
            ],
            response_format={"type": "json_object"},
            temperature=0.2,
        )
        return json.loads(completion.choices[0].message.content)
    except Exception as e:
        print(f"Failed to generate recommendations from Groq: {e}")
        raise e
