
# This file will be imported by main.py
import torch
from diffusers import StableVideoDiffusionPipeline, UNetSpatioTemporalConditionModel
from diffusers.utils import load_image, export_to_video
import os
import uuid

# Global Pipeline Cache
pipe = None

def load_trackdiffusion_model():
    global pipe
    if pipe is not None:
        return pipe

    print("Loading TrackDiffusion Model (This takes VRAM)...")
    try:
        # Load UNet
        unet = UNetSpatioTemporalConditionModel.from_pretrained(
            "pengxiang/trackdiffusion_ytvis", 
            subfolder="svd_stage2/unet", 
            torch_dtype=torch.float16,
            variant=None
        )
        
        # Load Pipeline
        pipe = StableVideoDiffusionPipeline.from_pretrained(
            "stabilityai/stable-video-diffusion-img2vid",
            unet=unet,
            torch_dtype=torch.float16,
            variant="fp16",
            low_cpu_mem_usage=True
        )
        # pipe.to("cuda") # Removed full cuda load
        pipe.enable_model_cpu_offload() # Better for consumer GPUs
        pipe.unet.enable_forward_chunking(chunk_size=1, dim=1) # Memory saver
        print("TrackDiffusion Loaded (Optimized)!")
    except Exception as e:
        print(f"Failed to load TrackDiffusion: {e}")
        return None
    return pipe

def generate_clip_from_image(image_path, output_path):
    model = load_trackdiffusion_model()
    if not model:
        raise Exception("Model not loaded")

    # Load and resize image (Smaller = Faster)
    image = load_image(image_path)
    image = image.resize((854, 480)) # 480p is much faster than 576p

    generator = torch.manual_seed(42)
    
    # Generate fewer frames (10 frames ~ 1.5s video)
    frames = model(image, decode_chunk_size=2, generator=generator, num_frames=10).frames[0]

    # Save
    export_to_video(frames, output_path, fps=7)
    return output_path
