"""把選定的主題曲變成沒有人聲的營業版。在 ACE-Step 專案資料夾裡執行：
uv run --no-sync python <本檔> <主題曲.flac> <輸出資料夾>"""
import sys, os
sys.path.insert(0, os.getcwd())
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams, GenerationConfig, generate_music
dit = AceStepHandler(); dit.initialize_service(project_root=os.getcwd(), config_path='acestep-v15-turbo', device='cuda', offload_to_cpu=True, offload_dit_to_cpu=True)
CAP = 'Instrumental only, no vocals. Catchy Taiwanese night market dance-pop, Middle Eastern darbuka groove, saz lead melody, brass riffs, punchy disco bass, handclaps, bright busy cooking game background music'
for k, strength in enumerate((0.6, 0.35)):
    r = generate_music(dit, LLMHandler(), GenerationParams(task_type='cover', src_audio=sys.argv[1], caption=CAP, lyrics='[Instrumental]', instrumental=True, vocal_language='unknown', bpm=128, keyscale='A minor', timesignature='4', audio_cover_strength=strength, inference_steps=8, shift=3.0, seed=7 + k, thinking=False),
                       GenerationConfig(batch_size=1, use_random_seed=False, seeds=[7 + k], audio_format='flac'), save_dir=f'{sys.argv[2]}/shop{k}')
    print('shop', k, r.success, r.error, [a['path'] for a in r.audios], flush=True)
