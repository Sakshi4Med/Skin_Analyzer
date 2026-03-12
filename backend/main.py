from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any

from core.pipeline import process_images

app = FastAPI(title="Skin Analyzer API", version="1.0.0")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalysisResponse(BaseModel):
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None

@app.get("/")
def read_root():
    return {"message": "Welcome to the Skin Analyzer API"}

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_skin(
    normal_image: UploadFile = File(...),
    texture_image: UploadFile = File(...),
    uv_image: UploadFile = File(...)
):
    try:
        # Read the uploaded files into memory
        normal_data = await normal_image.read()
        texture_data = await texture_image.read()
        uv_data = await uv_image.read()

        # Check that we have files
        if not normal_data or not texture_data or not uv_data:
            raise HTTPException(status_code=400, detail="All three images (normal, texture, root) must be provided.")

        # Process the files through the CV/LLM pipeline
        analysis_data = await process_images(
            normal_data, texture_data, uv_data
        )

        return AnalysisResponse(
            success=True,
            data=analysis_data
        )

    except Exception as e:
        return AnalysisResponse(
            success=False,
            error=str(e)
        )
