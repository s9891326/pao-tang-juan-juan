"""用 ACE-Step 1.5 生成有人唱的主題曲。在 ACE-Step 專案資料夾裡執行：
uv run --no-sync python <本檔> <輸出資料夾> <曲風 a|b> <張數> [種子]"""
import sys, os, pathlib, time
sys.path.insert(0, os.getcwd())
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams, GenerationConfig, generate_music
out, style, n = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2], int(sys.argv[3]); seed = int(sys.argv[4]) if len(sys.argv) > 4 else 100
STYLE = {
    'a': ('Extremely catchy comedic Taiwanese night market dance-pop, Middle Eastern darbuka groove, saz and brass riffs, punchy disco bass, handclaps, goofy energetic male lead vocal, big gang-shout chorus, clear Mandarin diction, bright polished mix, game theme song', 128, 'A minor'),
    'b': ('Super catchy bubbly Mandarin novelty pop song, funky slap bass, accordion and trumpet hooks, four-on-the-floor disco beat, playful sweet female lead vocal with children crowd answering, singalong earworm chorus, bright polished mix, mobile game theme', 126, 'C major'),
}
cap, bpm, key = STYLE[style]; root = os.getcwd(); t = time.time()
dit = AceStepHandler(); print(dit.initialize_service(project_root=root, config_path='acestep-v15-turbo', device='cuda', offload_to_cpu=True, offload_dit_to_cpu=True)[1])
llm = LLMHandler(); print(llm.initialize(checkpoint_dir=os.path.join(root, 'checkpoints'), lm_model_path='acestep-5Hz-lm-1.7B', backend='pt', device='cuda', offload_to_cpu=True)); print('載入', round(time.time() - t))
lyr = (pathlib.Path(__file__).parent / 'lyrics.txt').read_text('utf8')
for i in range(n):
    t = time.time(); d = out / f'{style}{seed + i}'; d.mkdir(parents=True, exist_ok=True)
    r = generate_music(dit, llm, GenerationParams(caption=cap, lyrics=lyr, vocal_language='zh', bpm=bpm, keyscale=key, timesignature='4', duration=95, inference_steps=8, shift=3.0, seed=seed + i, use_cot_caption=False),
                       GenerationConfig(batch_size=1, use_random_seed=False, seeds=[seed + i], audio_format='flac'), save_dir=str(d))
    print(style, seed + i, r.success, r.error, [a['path'] for a in r.audios], round(time.time() - t), '秒', flush=True)
