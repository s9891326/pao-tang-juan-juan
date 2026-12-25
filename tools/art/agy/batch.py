import subprocess,sys,pathlib,concurrent.futures as c
# 用法：python batch.py <輸出資料夾> [批次名…]。檔名 a__b.svg 對應 assets/a/b.svg
out=pathlib.Path(sys.argv[1]); out.mkdir(parents=True,exist_ok=True); here=pathlib.Path(__file__).parent
B={}
B['ing1']='''(all 96x96, folder ing)
- ing__skin.svg: a stack of soft thin round spring-roll crepes with toast spots
- ing__powder.svg: ceramic bowl heaped with peanut candy powder and crushed peanuts
- ing__taro.svg: one generous scoop of taro purple ice cream, softly frilly melted skirt (like a real scoop, NOT tentacles), taro bits
- ing__peanut.svg: same scoop shape in peanut brown with peanut pieces and one whole peanut
- ing__pineapple.svg: same scoop shape in bright yellow with a small pineapple wedge and leaves
- ing__cilantro.svg: fresh bunch of cilantro, tied, frilly leaves
- ing__nocilantro.svg: the same cilantro bunch behind a bold red prohibition ring with slash
- ing__mochi.svg: three glossy white mochi balls
- ing__milk.svg: condensed milk can tilted, dripping thick white milk'''
B['ing2']='''(all 96x96, folder ing)
- ing__balls.svg: red-white striped paper bag full of golden round fried sweet potato balls
- ing__rawballs.svg: small steel tray with 5 raw pale yellow sweet potato dough balls, floury
- ing__plum.svg: shaker jar with purple-pink plum powder and a plum picture on it, powder shaking out
- ing__tea.svg: clear plastic cup of deep green herbal tea with mint leaf, dome lid, red straw
- ing__melon.svg: same cup with amber winter melon tea, dome lid, red straw
- ing__mix.svg: same cup, two clear layers: green herbal tea above, amber winter melon tea below, dome lid, red straw
- ing__ice.svg: three shiny pale blue ice cubes
- ing__lid.svg: a clear plastic dome cup lid with a red straw'''
B['st1']='''(folder station)
- station__board.svg 250x140: wooden cutting board, slight top-down view, full-bleed rounded rectangle, light wood, quiet grain
- station__skin.svg 220x124: crepe laid flat in slight top-down perspective: ellipse centre (110,62) rx 104 ry 56, slightly irregular edge, toast spots
The next ones are overlays aligned to skin.svg, each 220x124, content strictly inside ellipse centre (110,62) rx 86 ry 42:
- station__lay-powder1.svg: thin sprinkling of peanut powder and few crumbs (max 60 shapes)
- station__lay-powder2.svg: clearly thicker mound of peanut powder with nut pieces (max 90 shapes)
- station__lay-cilantro.svg: scattered cilantro leaves around the rim, centre empty
- station__lay-mochi.svg: 5 small white mochi around the rim
- station__lay-milk.svg: zigzag drizzle of glossy condensed milk'''
B['st2']='''(folder station)
- station__scoop-taro.svg 66x62: a taro purple ice cream scoop seen slightly from above
- station__scoop-peanut.svg 66x62: same, peanut brown with nut bits
- station__scoop-pineapple.svg 66x62: same, bright yellow with pineapple bits
- station__roll.svg 200x90: finished peanut ice cream roll lying horizontally, wrapped crepe, right end cut showing purple and yellow ice cream, peanut powder and cilantro, short red-white striped paper sleeve on the left. Mouth-watering.
- station__block.svg 220x120: big peanut brittle candy block, slight top-down box, spans x 4-216, packed with peanuts, shiny caramel glaze, side texture even from top to bottom
- station__planer.svg 130x80: wooden hand plane side view, steel blade at the bottom touching y 76
- station__tray.svg 250x80: empty stainless steel shallow tray, slight top-down; hollow about x 20-230, y 14-60
- station__powder.svg 210x60: heap of peanut candy powder, flat bottom at y 57 (max 90 shapes)
- station__spoon.svg 120x80: wooden scoop heaped with peanut powder, handle to upper right'''
B['st3']='''(folder station)
- station__pot.svg 210x130: frying pot, slight top-down, golden oil ellipse centre (105,58) rx 84 ry 38, tiny bubbles, two handles
- station__balls-raw.svg 84x64: 5 raw pale yellow dough balls clustered
- station__balls-done.svg 84x64: same cluster puffed, golden, shiny
- station__balls-burnt.svg 84x64: same cluster charred black with little smoke curls
- station__balls-bag.svg 72x80: red-white striped paper bag filled with golden sweet potato balls
- station__balls-plum.svg 72x80: the same bag, balls generously dusted with purple-pink plum powder
- station__milkcan.svg 90x100: condensed milk can tilted down-left, pouring spout at the lower left
- station__shaker.svg 90x100: plum powder shaker tilted down-left, holes at lower left'''
B['st4']='''(folder station)
- station__drink-machine.svg 210x130: two old-fashioned drink barrels side by side on a metal frame (left: herbal tea, deep green with leaf emblem; right: winter melon tea, amber with melon emblem), glossy, each with a chrome tap; tap spouts end exactly at (55,118) and (155,118)
- station__cup-empty.svg 60x84: an EMPTY clear plastic cup, no lid, no straw. Rim ellipse at y 18, inner body trapezoid corners (9,20) (51,20) (45,78) (15,78). Body fill very transparent (white at 0.15 opacity) because the liquid is drawn behind it, with thin white highlight stripes
- station__cup-ice.svg 60x84: overlay aligned to that cup: three pale blue semi-transparent ice cubes floating at y 24-48 inside the body, nothing else
- station__cup-lid.svg 60x84: overlay aligned to that cup: clear dome lid covering the rim, x 5-55, y 6-24, plus a red striped straw rising to y 2; nothing else
- station__cupstack.svg 80x80: stack of clear plastic cups nested upside down
- station__icebucket.svg 80x80: steel bucket full of ice cubes with a scoop
- station__lids.svg 80x80: neat pile of clear dome lids with red straws beside them'''
B['bgw']='''(folder scene)
- scene__bg-wide.svg 1280x720 opaque background (up to 38KB): y 0-400 is the view from a stall out to an old Taiwanese street: arcade shophouses, mint tiled pillars, iron window grilles, red lanterns and bulb strings, distant temple roof, warm late afternoon light; LOW contrast and bright because characters stand in front; thin outlines only. From y 392 a thick wooden counter edge (y 392-412), below it a calm pale terrazzo/wood work surface to y 720 with very little pattern.'''
B['bgt']='''(folder scene)
- scene__bg-tall.svg 720x1280 opaque background (up to 38KB): portrait. y 0-480 is the view from a stall out to an old Taiwanese street: arcade shophouses, mint tiled pillars, iron window grilles, red lanterns and bulb strings, distant temple roof, warm late afternoon light; LOW contrast and bright because characters stand in front; thin outlines only. Thick wooden counter edge y 472-492, below it a calm pale terrazzo/wood work surface to y 1280 with very little pattern.'''
B['hero']='''(folder scene)
- scene__hero.svg 720x720 (up to 38KB): key art, the most important picture: a lovely peanut ice cream roll cart (red-white scalloped awning, ice tubs in purple/brown/yellow, big shiny peanut brittle block with a wood plane, two drink barrels, hanging lantern), and in front the mascot: a cheerful peanut roll character with arms and legs, taro ice cream and cilantro popping out of its head like hair, waving, big smile. Rich detail, dynamic, joyful.
- scene__cat.svg 160x130: orange tabby street cat crouching low, sneaky cute grin, facing left, one paw reaching'''
B['ui1']='''(all 64x64, folder ui, bold simple icons with 3.5px outline)
- ui__coin (gold coin with peanut), ui__heart, ui__star (gold), ui__star-off (grey), ui__clock, ui__trash (bin), ui__lock, ui__trophy, ui__sound, ui__mute, ui__home, ui__pause, ui__crown, ui__fire, ui__shop (tiny stall), ui__bolt, ui__moon, ui__hand (white cartoon pointing/grabbing hand, index fingertip at top-left (14,8)), ui__favicon (peanut roll mascot face with taro ice cream and cilantro hair)
File names are exactly those with .svg.'''
B['up']='''(all 96x96, folder up, upgrade icons)
- up__blade (gleaming wood plane), up__fan (retro electric fan), up__fryer (frying pot with golden balls), up__drink (drink barrel with tap and cup), up__board (two stacked cutting boards), up__recipe (old recipe book with peanut roll drawing), up__sign (neon sign shaped like a peanut roll, no letters), up__stool (red plastic Taiwanese stool)
File names are exactly those with .svg.'''
bd='''(all 128x128, folder badge) Achievement badges. Every one: identical scalloped bottle-cap circle about 120px in diameter, ring colour %s, inner disc lighter tint, a big clear picture in the middle.
'''
B['bd1']=bd%'bronze #D08A52'+'''- badge__first (a peanut roll), badge__serve50 (stack of order slips), badge__combo10 (flame), badge__day5 (calendar and sun), badge__burnt (charred balls smoking), badge__cat (orange cat and broom), badge__thief (fisherman hat caught by a hand), badge__pkplay (two crossed wood planes)
File names are exactly those with .svg.'''
B['bd2']=bd%'silver #B9C4D6'+'''- badge__serve300 (queue of customers), badge__day10 (calendar and red lantern), badge__crispy (glowing golden balls), badge__shave (flexed arm holding a wood plane), badge__nocilantro (cilantro and shield), badge__cilantro (cilantro bouquet), badge__influencer (phone and heart), badge__perfect (five stars), badge__pkwin (peanut roll lifting a trophy)
File names are exactly those with .svg.'''
B['bd3']=bd%'gold #FFC93C'+'''- badge__combo25 (big flame with lightning), badge__day15 (temple with fireworks), badge__speed (winged hand), badge__rich (pile of gold coins), badge__upgrades (shining food cart), badge__endless (moon and infinity sign), badge__pkking (peanut roll wearing a crown)
File names are exactly those with .svg.'''
C=dict(granny='market grandma: curly grey permed hair, floral blouse, jade bangle, shopping bag',student='high-school girl: ponytail, white uniform shirt, school bag strap',uncle='burly neighbour uncle: white tank top, buzz cut, stubble, towel round neck',office='tired office man: glasses, loosened tie, ID lanyard',kid='small boy with a missing front tooth, baseball cap, striped T-shirt; shorter, top of head at y 60',tourist='blond backpacker with sunburnt nose, camera round neck, big backpack',monk='kind bald Buddhist monk, ochre robe, prayer beads',biker='food delivery rider: open-face helmet with raised visor, green uniform jacket',star='glamorous food influencer: long pink wavy hair, sunglasses on head, selfie stick with phone',thief='shady person: fisherman hat pulled low, face mask pulled down to chin, shifty eyes, turned-up collar')
for k,v in C.items(): B['c-'+k]=f'''(folder cust, each 200x260, up to 14KB)
Character: {v}. Front-facing half-body, big head (head about half the height), top of head not above y 12, body cut flat exactly at y 260 bottom edge, distinctive silhouette, charming expressive picture-book face, shaded hair and clothing folds.
Three files with exactly the same body, hair, clothes and position; only face and one hand gesture differ:
- cust__{k}-ok.svg: hopeful smile
- cust__{k}-happy.svg: overjoyed, eyes closed in crescent arcs, blushing, open mouth
- cust__{k}-mad.svg: impatient and angry, frowning brows, reddened face, anger mark'''
sel=sys.argv[2:] or list(B)
def run(k):
    (out/f'r-{k}.txt').write_text(B[k],'utf8')
    r=subprocess.run([sys.executable,str(here/'gen.py'),k,str(out/f'r-{k}.txt'),str(out)],capture_output=True,text=True,encoding='utf8',errors='replace'); print(k,(r.stdout+r.stderr[-300:]).replace('\n',' | '),flush=True)
with c.ThreadPoolExecutor(6) as p: list(p.map(run,sel))
