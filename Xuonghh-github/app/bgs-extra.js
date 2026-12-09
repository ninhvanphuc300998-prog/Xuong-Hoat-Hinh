// Thư viện mở rộng 192+ bối cảnh cho Xưởng Hoạt Hình (tổng > 215 bối cảnh)
(function () {
  // [id, tên tiếng Việt, màu trên, màu dưới, theme, từ khóa regex (tùy chọn)]
  const EXTRA = [
    // Lịch sử & Cổ đại (28)
    ["roman_colosseum", "Đấu trường La Mã", "#e8c89b", "#9e6b3b", "history", /colosseum|gladiator|arena|la mã|roman/i],
    ["greek_agora", "Quảng trường Hy Lạp", "#8ec5e8", "#d9c8a9", "history", /agora|athens|sparta|hy lạp|greek/i],
    ["egypt_market", "Chợ Ai Cập cổ", "#f5cf86", "#c4843d", "desert", /pharaoh|nile|cleopatra|ai cập/i],
    ["pyramid_inside", "Bên trong Kim tự tháp", "#594126", "#21160c", "cave", /tomb|mummy|hầm mộ|xác ướp/i],
    ["medieval_village", "Làng trung cổ", "#a8c7d8", "#6d8551", "village", /medieval|peasant|feudal|serf|trung cổ|nông nô/i],
    ["medieval_tavern", "Quán rượu trung cổ", "#694126", "#2b180c", "indoor", /tavern|inn|pub|quán rượu/i],
    ["knight_tournament", "Đấu trường hiệp sĩ", "#9fd0eb", "#6c8c47", "history", /knight|joust|tournament|hiệp sĩ/i],
    ["viking_fjord", "Vịnh Viking", "#6f8fa6", "#2b3e4f", "sea", /viking|norse|fjord|bắc âu/i],
    ["viking_hall", "Đại sảnh Viking", "#5e3e27", "#26160b", "indoor", /valhalla|mead hall/i],
    ["stonehenge", "Bãi đá cổ Stonehenge", "#8da6b8", "#4e6642", "nature", /stonehenge|druid|megalith/i],
    ["great_wall", "Vạn Lý Trường Thành", "#b5d1e6", "#6e7a5e", "history", /great wall|trường thành|dynasty|triều đại/i],
    ["imperial_city", "Hoàng thành cổ", "#d99b66", "#6e2c22", "palace", /imperial|emperor|palace|hoàng thành|triều đình/i],
    ["throne_room", "Phòng ngai vàng", "#7a2323", "#2b0d0d", "palace", /throne|king|queen|ngai vàng|nhà vua/i],
    ["samurai_dojo", "Võ đường Samurai", "#d9c49c", "#7a5b38", "indoor", /samurai|dojo|katana|shogun/i],
    ["ninja_rooftop", "Mái nhà Ninja đêm", "#1d2642", "#090c17", "night", /ninja|shinobi|sát thủ/i],
    ["aztec_temple", "Đền Aztec", "#69a882", "#3b593f", "history", /aztec|maya|inca|kim tự tháp rừng/i],
    ["renaissance_street", "Phố Phục Hưng", "#e0c29e", "#8c694a", "city", /renaissance|florence|venice|phục hưng/i],
    ["victorian_london", "London thời Victoria", "#6e7785", "#2c3138", "city", /london|victorian|sherlock|sương mù/i],
    ["paris_1789", "Paris Cách mạng", "#b09986", "#4f4038", "city", /paris|revolution|guillotine|cách mạng/i],
    ["wild_west", "Thị trấn Miền Tây", "#f0b878", "#a86234", "desert", /cowboy|western|saloon|cao bồi/i],
    ["gold_rush", "Mỏ vàng miền Tây", "#d9a96c", "#734e2a", "desert", /gold rush|prospector|đào vàng/i],
    ["industrial_1800", "Nhà máy thế kỷ 19", "#6b635e", "#26211e", "factory", /industrial|steam|coal|công nghiệp|hơi nước/i],
    ["steam_station", "Ga tàu hơi nước", "#9ea3ab", "#42464d", "city", /locomotive|steam train|tàu hơi nước/i],
    ["ww1_trench", "Chiến hào Thế chiến I", "#6b6557", "#2b2820", "war", /trench|ww1|chiến hào/i],
    ["ww2_bunker", "Hầm chỉ huy Thế chiến", "#4a5248", "#1e221d", "war", /ww2|command|bunker|chỉ huy/i],
    ["cold_war_room", "Phòng tác chiến Lạnh", "#263342", "#0f151c", "indoor", /cold war|radar|chiến tranh lạnh/i],
    ["ancient_battlefield", "Chiến trường cổ đại", "#c97b4b", "#4a2417", "war", /battlefield|spear|shield|chiến trường/i],
    ["war_camp", "Doanh trại quân đội", "#b58b59", "#4f3a21", "war", /camp|tent|barracks|doanh trại/i],

    // Việt Nam & Á Đông (16)
    ["hanoi_old_quarter", "Phố cổ Hà Nội", "#e6c38c", "#7d5b3b", "city", /hà nội|hanoi|phố cổ/i],
    ["saigon_street", "Đường phố Sài Gòn", "#8fd0ed", "#c49c68", "city", /sài gòn|saigon|hồ chí minh/i],
    ["rice_terrace", "Ruộng bậc thang", "#a8d8eb", "#5c8c42", "nature", /ruộng bậc thang|terrace|sapa/i],
    ["vn_countryside", "Làng quê Việt Nam", "#bfe0f0", "#76a34e", "village", /làng quê|lũy tre|đồng lúa/i],
    ["floating_market", "Chợ nổi miền Tây", "#a6d8eb", "#548291", "sea", /chợ nổi|sông nước|xuồng/i],
    ["pagoda_yard", "Sân chùa cổ", "#d9c29e", "#6e5236", "history", /chùa|pagoda|đình|miếu/i],
    ["zen_garden", "Vườn thiền Nhật Bản", "#d9e3d8", "#8d998b", "nature", /zen|bonsai|thiền/i],
    ["cherry_blossom", "Rừng hoa anh đào", "#ffd9e6", "#d98ca8", "nature", /sakura|cherry blossom|anh đào/i],
    ["bamboo_forest", "Rừng tre xanh", "#bfe0b4", "#3d6b34", "nature", /bamboo|rừng tre/i],
    ["lantern_street", "Phố đèn lồng", "#42202b", "#17090e", "night", /lantern|đèn lồng|hội an/i],
    ["tokyo_night", "Tokyo về đêm", "#1d2247", "#0b0d1f", "night", /tokyo|shibuya|akihabara/i],
    ["seoul_street", "Phố Seoul hiện đại", "#a3c9e8", "#58708a", "city", /seoul|korea|hàn quốc/i],
    ["beijing_gate", "Cổng thành Bắc Kinh", "#d99e6c", "#6e2922", "palace", /beijing|bắc kinh|tử cấm thành/i],
    ["halong_bay", "Vịnh Hạ Long", "#a8dce8", "#3c7e91", "sea", /hạ long|halong|vịnh/i],
    ["mekong_river", "Sông Mê Kông", "#c7d9b8", "#6e5c3e", "sea", /mê kông|mekong|delta/i],
    ["temple_courtyard", "Sân đền cổ", "#cfc1a9", "#695c48", "history", /courtyard|sân đền/i],

    // Thiên nhiên & Thời tiết (28)
    ["meadow_sunny", "Đồng cỏ nắng ấm", "#8cd3f5", "#5a9c42", "nature", /meadow|grass|field|đồng cỏ/i],
    ["dense_jungle", "Rừng rậm nhiệt đới", "#548f50", "#1e3d1c", "nature", /jungle|rainforest|rừng rậm/i],
    ["autumn_forest", "Rừng thu lá đỏ", "#f0b675", "#9c4724", "nature", /autumn|fall|mùa thu|lá đỏ/i],
    ["misty_forest", "Rừng sương mù", "#8ea1a8", "#3b4a4f", "nature", /mist|foggy forest|sương mù/i],
    ["pine_mountains", "Núi thông hùng vĩ", "#9ec9e6", "#46664f", "nature", /mountain|peak|alps|dãy núi/i],
    ["snow_peak", "Đỉnh núi tuyết", "#c4dff2", "#6c879e", "snow", /everest|snow peak|đỉnh tuyết/i],
    ["canyon_red", "Hẻm núi đỏ", "#f2ae72", "#9e4624", "desert", /canyon|grand canyon|hẻm núi/i],
    ["waterfall_cliff", "Thác nước vách đá", "#8fd1e8", "#3a7066", "sea", /waterfall|thác nước/i],
    ["calm_lake", "Hồ nước yên bình", "#bfe3f5", "#4c8ba6", "sea", /lake|pond|hồ nước/i],
    ["river_bridge", "Cầu bắc qua sông", "#b3d9ed", "#587a54", "sea", /river|bridge|cây cầu|dòng sông/i],
    ["swamp_dark", "Đầm lầy u ám", "#4d5948", "#21261e", "night", /swamp|marsh|bog|đầm lầy/i],
    ["savanna_sunset", "Thảo nguyên hoàng hôn", "#f08546", "#6b311e", "desert", /savanna|safari|thảo nguyên/i],
    ["oasis_desert", "Ốc đảo sa mạc", "#f5d08a", "#9c7c3e", "desert", /oasis|ốc đảo/i],
    ["arctic_ice", "Băng nguyên Bắc Cực", "#d9f0ff", "#7fa8c9", "snow", /arctic|glacier|iceberg|bắc cực|băng/i],
    ["antarctica", "Nam Cực giá lạnh", "#e6f5ff", "#9bbbd4", "snow", /antarctica|penguin|nam cực/i],
    ["coral_reef", "Rạn san hô đáy biển", "#2c8eb8", "#0c3b59", "sea", /coral|underwater|diving|đáy biển|san hô/i],
    ["deep_ocean", "Đại dương sâu thẳm", "#124269", "#051526", "sea", /abyss|submarine|trench|đại dương sâu/i],
    ["tropical_island", "Đảo nhiệt đới", "#7ad4f0", "#388e9c", "sea", /island|tropical|palm|hòn đảo/i],
    ["stormy_sea", "Biển bão tố", "#3d4d5e", "#161d26", "sea", /stormy sea|hurricane|sóng dữ/i],
    ["volcano_crater", "Miệng núi lửa", "#69281e", "#1c0907", "war", /crater|magma|lava|dung nham/i],
    ["thunderstorm", "Trời giông bão", "#36404f", "#14181f", "night", /thunder|lightning|sấm sét/i],
    ["rainbow_sky", "Bầu trời cầu vồng", "#8ed6f7", "#7ab86c", "nature", /rainbow|cầu vồng/i],
    ["sunrise_horizon", "Bình minh chân trời", "#ffab73", "#594878", "nature", /sunrise|dawn|bình minh/i],
    ["sunset_beach", "Bãi biển hoàng hôn", "#f28149", "#4f2c4a", "sea", /sunset|dusk|hoàng hôn/i],
    ["starry_camp", "Cắm trại đêm sao", "#1d284a", "#0a0e1c", "night", /camping|campfire|cắm trại|lửa trại/i],
    ["flower_field", "Cánh đồng hoa", "#a6def7", "#84b856", "nature", /flower|tulip|garden|vườn hoa/i],
    ["wheat_field", "Cánh đồng lúa mì", "#a8d8f0", "#d4a84a", "nature", /wheat|harvest|lúa mì|thu hoạch/i],
    ["cliff_edge", "Vách đá cheo leo", "#8ca6bf", "#45515e", "nature", /cliff|edge|vách đá/i],

    // Đô thị & Hiện đại (30)
    ["downtown_day", "Trung tâm thành phố", "#9cd0f0", "#6c7f94", "city", /downtown|skyscraper|metropolis|cao ốc/i],
    ["new_york_skyline", "Đường chân trời New York", "#8dc2e6", "#4b5e73", "city", /new york|manhattan|wall street/i],
    ["suburb_street", "Khu ngoại ô yên tĩnh", "#a8daf5", "#699c54", "village", /suburb|neighborhood|ngoại ô/i],
    ["alley_night", "Con hẻm ban đêm", "#242936", "#0d0f14", "night", /alley|dark street|con hẻm/i],
    ["cyberpunk_city", "Thành phố Cyberpunk", "#2e124a", "#0d061c", "night", /cyberpunk|neon|hologram/i],
    ["highway_road", "Đường cao tốc", "#99ccf0", "#5b636b", "city", /highway|road|traffic|cao tốc/i],
    ["gas_station", "Trạm xăng ven đường", "#f2b880", "#695547", "city", /gas station|trạm xăng/i],
    ["subway_station", "Ga tàu điện ngầm", "#545b66", "#23272e", "indoor", /subway|metro|tàu điện ngầm/i],
    ["airport_terminal", "Sân bay quốc tế", "#cce3f2", "#758899", "indoor", /airport|flight|airplane|sân bay/i],
    ["train_platform", "Sân ga hiện đại", "#a3bfd4", "#55616b", "city", /train station|platform|sân ga/i],
    ["harbor_port", "Bến cảng tàu hàng", "#8ec4de", "#4a6675", "sea", /harbor|port|dock|bến cảng/i],
    ["lighthouse_coast", "Ngọn hải đăng", "#6d8fb0", "#293c4f", "sea", /lighthouse|hải đăng/i],
    ["bridge_golden", "Cầu treo lớn", "#8bc4e6", "#426a82", "sea", /suspension bridge|golden gate/i],
    ["park_bench", "Công viên thành phố", "#a3dbf5", "#5c9948", "nature", /park|bench|công viên/i],
    ["rooftop_view", "Sân thượng tòa nhà", "#4e6285", "#1c2436", "night", /rooftop|sân thượng/i],
    ["construction_site", "Công trường xây dựng", "#b3d7ed", "#857359", "factory", /construction|crane|công trường/i],
    ["factory_modern", "Nhà máy tự động", "#788491", "#333940", "factory", /factory|assembly|nhà máy/i],
    ["power_plant", "Nhà máy điện", "#949ea8", "#474d54", "factory", /power plant|nuclear|nhà máy điện/i],
    ["warehouse", "Nhà kho hàng hóa", "#70665c", "#302b26", "indoor", /warehouse|storage|nhà kho/i],
    ["police_station", "Đồn cảnh sát", "#5e728c", "#293342", "indoor", /police|detective|cảnh sát/i],
    ["courtroom_hall", "Phòng xử án", "#8c613e", "#3d2716", "indoor", /courtroom|judge|trial|tòa án|thẩm phán/i],
    ["prison_cell", "Phòng giam", "#52575e", "#202326", "indoor", /prison|jail|cell|nhà tù/i],
    ["bank_lobby", "Sảnh ngân hàng", "#d9d2c5", "#80796d", "indoor", /bank|loan|ngân hàng/i],
    ["bank_vault", "Hầm két ngân hàng", "#606873", "#262a30", "indoor", /vault|safe|két sắt/i],
    ["stock_exchange", "Sàn chứng khoán", "#1d2c42", "#0a101a", "indoor", /stock|market|crypto|chứng khoán/i],
    ["hospital_room", "Phòng bệnh viện", "#e6f2f5", "#9dbac2", "indoor", /hospital|doctor|nurse|bệnh viện|bác sĩ/i],
    ["ambulance_night", "Xe cứu thương đêm", "#242c3d", "#0e121a", "night", /emergency|ambulance|cấp cứu/i],
    ["fire_station", "Trạm cứu hỏa", "#b84a3d", "#4a1b16", "city", /firefighter|fire truck|cứu hỏa/i],
    ["post_office", "Bưu điện", "#d9c8a9", "#877658", "indoor", /mail|post office|bưu điện/i],
    ["hotel_lobby", "Sảnh khách sạn", "#d4b483", "#6b502e", "indoor", /hotel|resort|khách sạn/i],

    // Nội thất, Đời sống & Giáo dục (34)
    ["living_room", "Phòng khách ấm cúng", "#f0dec2", "#b39062", "indoor", /living room|sofa|phòng khách/i],
    ["bedroom_day", "Phòng ngủ ban ngày", "#e8eef5", "#9fb3c9", "indoor", /bedroom|bed|sleep|phòng ngủ/i],
    ["bedroom_night", "Phòng ngủ ban đêm", "#283252", "#101424", "night", /nightmare|insomnia|mất ngủ/i],
    ["dining_room", "Phòng ăn gia đình", "#f2d8b3", "#a87a4c", "indoor", /dinner|dining|bữa tối/i],
    ["bathroom", "Phòng tắm", "#d9f0f5", "#8ab6c2", "indoor", /bathroom|shower|phòng tắm/i],
    ["attic_old", "Gác mái cũ kỹ", "#6e5842", "#2b2016", "indoor", /attic|gác mái/i],
    ["basement", "Tầng hầm", "#454240", "#1a1817", "indoor", /basement|tầng hầm/i],
    ["garage", "Nhà để xe", "#8a9199", "#3c4045", "indoor", /garage|nhà xe/i],
    ["coffee_shop", "Quán cà phê", "#d9b48f", "#6e472b", "indoor", /coffee|cafe|cà phê/i],
    ["bakery", "Tiệm bánh ngọt", "#fae1c3", "#c98b55", "indoor", /bakery|bread|cake|tiệm bánh/i],
    ["restaurant_fancy", "Nhà hàng sang trọng", "#592831", "#210c10", "indoor", /restaurant|chef|nhà hàng/i],
    ["fast_food", "Quán ăn nhanh", "#f5cf6e", "#c94d38", "indoor", /burger|pizza|taco|fast food/i],
    ["supermarket", "Siêu thị", "#e6f2fa", "#9ec1d9", "indoor", /supermarket|grocery|siêu thị/i],
    ["shopping_mall", "Trung tâm thương mại", "#e8e2f5", "#9b8eb8", "indoor", /mall|shopping|mua sắm/i],
    ["barber_shop", "Tiệm cắt tóc", "#d9e3eb", "#768a9c", "indoor", /barber|haircut|cắt tóc/i],
    ["gym_fitness", "Phòng tập gym", "#5c6470", "#252930", "indoor", /gym|workout|fitness|tập gym/i],
    ["university_hall", "Giảng đường đại học", "#d9c29c", "#7a5b34", "indoor", /university|college|lecture|đại học|giảng đường/i],
    ["science_fair", "Phòng triển lãm khoa học", "#c9e6f5", "#6899b8", "indoor", /science|experiment|khoa học/i],
    ["chemistry_lab", "Phòng hóa học", "#d1f0e8", "#5ea392", "indoor", /chemistry|flask|hóa học/i],
    ["computer_lab", "Phòng máy tính", "#2b384a", "#111721", "indoor", /computer|coding|hacker|máy tính|lập trình/i],
    ["server_room", "Phòng máy chủ", "#142636", "#060d14", "night", /server|data|database|máy chủ/i],
    ["news_studio", "Trường quay thời sự", "#22467a", "#0d1b33", "stage", /news|broadcast|anchor|thời sự/i],
    ["podcast_room", "Phòng thu Podcast", "#3b2d47", "#18111f", "stage", /podcast|microphone|thu âm/i],
    ["gaming_room", "Phòng chơi game RGB", "#2b164a", "#0f071c", "night", /gaming|esports|stream/i],
    ["cinema_hall", "Rạp chiếu phim", "#4a151d", "#170508", "stage", /cinema|movie|theater|rạp phim/i],
    ["museum_hall", "Bảo tàng lịch sử", "#e6d8c3", "#8c7a62", "indoor", /museum|fossil|exhibit|bảo tàng/i],
    ["art_gallery", "Phòng tranh nghệ thuật", "#f5f2eb", "#bdb7ab", "indoor", /gallery|painting|art|triển lãm/i],
    ["music_concert", "Sân khấu hòa nhạc", "#331747", "#11061a", "stage", /concert|band|guitar|hòa nhạc/i],
    ["circus_tent", "Rạp xiếc", "#d9453b", "#6e1c16", "stage", /circus|clown|rạp xiếc/i],
    ["amusement_park", "Công viên giải trí", "#8fd6fa", "#d479a6", "city", /carnival|roller coaster|ferris/i],
    ["stadium", "Sân vận động", "#84c7eb", "#3b7d3e", "nature", /stadium|football|soccer|sân vận động/i],
    ["boxing_ring", "Sàn đấu Boxing", "#332938", "#120d14", "stage", /boxing|ring|wrestle|võ đài/i],
    ["chess_hall", "Phòng đấu cờ", "#d9ccb4", "#6e5a42", "indoor", /chess|strategy|cờ vua/i],
    ["law_office", "Văn phòng luật sư", "#7a5b3e", "#332417", "indoor", /lawyer|attorney|luật sư/i],

    // Khoa học viễn tưởng & Giả tưởng (26)
    ["mars_surface", "Bề mặt Sao Hỏa", "#d96b43", "#6e2514", "desert", /mars|red planet|sao hỏa/i],
    ["moon_surface", "Bề mặt Mặt Trăng", "#4c525e", "#1a1d24", "space", /moon|lunar|apollo|mặt trăng/i],
    ["space_station", "Trạm vũ trụ", "#28374d", "#0c121c", "space", /space station|orbit|trạm vũ trụ/i],
    ["spaceship_bridge", "Khoang lái phi thuyền", "#1c2b42", "#09101a", "space", /spaceship|starship|phi thuyền/i],
    ["alien_planet", "Hành tinh lạ", "#7c388c", "#260f2e", "space", /alien|ufo|exoplanet|ngoài hành tinh/i],
    ["wormhole", "Hố đen vũ trụ", "#29144a", "#05020d", "space", /black hole|wormhole|hố đen/i],
    ["ai_core", "Lõi trí tuệ nhân tạo", "#0f3847", "#041217", "space", /artificial intelligence|neural|ai core/i],
    ["robot_factory", "Nhà máy Robot", "#3e4e5e", "#171f26", "factory", /robot|android|cyborg/i],
    ["time_portal", "Cổng thời gian", "#3b1c63", "#110621", "space", /time travel|portal|cổng thời gian/i],
    ["magic_tower", "Tháp pháp sư", "#342654", "#120c21", "night", /wizard|magic|sorcerer|pháp sư/i],
    ["alchemist_lab", "Phòng giả kim thuật", "#59432b", "#21170d", "indoor", /alchemist|potion|giả kim/i],
    ["dragon_lair", "Hang rồng lửa", "#5c2118", "#1c0805", "cave", /dragon|lair|hang rồng/i],
    ["enchanted_forest", "Rừng phép thuật", "#2c5e63", "#0e2429", "night", /enchanted|fairy|elf|rừng phép thuật/i],
    ["haunted_mansion", "Biệt thự ma ám", "#2e2c3d", "#0e0d14", "night", /haunted|ghost|spooky|ma ám/i],
    ["graveyard_night", "Nghĩa trang đêm", "#242938", "#0b0d14", "night", /graveyard|cemetery|zombie|nghĩa trang/i],
    ["dungeon_torches", "Ngục tối đuốc cháy", "#3d2e26", "#140e0b", "cave", /dungeon|torture|ngục tối/i],
    ["crystal_cave", "Hang động pha lê", "#2e4d6b", "#101e2e", "cave", /crystal|gem|pha lê/i],
    ["floating_islands", "Đảo bay trên mây", "#8fd4f5", "#4a8eb8", "nature", /floating island|sky island|đảo bay/i],
    ["heaven_clouds", "Thiên đường trên mây", "#fff4d6", "#a8d8f5", "nature", /heaven|angel|paradise|thiên đường/i],
    ["underworld", "Địa ngục dung nham", "#631612", "#1a0403", "war", /hell|underworld|demon|địa ngục/i],
    ["steampunk_city", "Thành phố Steampunk", "#a67546", "#3d2816", "city", /steampunk|clockwork|gear/i],
    ["post_apocalypse", "Thế giới hậu tận thế", "#8c7a62", "#362e23", "desert", /apocalypse|wasteland|ruins|tận thế/i],
    ["bunker_shelter", "Hầm tránh thảm họa", "#4d524c", "#1c1f1c", "indoor", /fallout|shelter|radiation/i],
    ["matrix_grid", "Không gian số Matrix", "#0b2b18", "#020d06", "space", /matrix|simulation|virtual|ảo/i],
    ["white_void", "Không gian trắng vô tận", "#f7f7f7", "#dcdcdc", "plain", /void|nothing|minimal|trống rỗng/i],
    ["black_void", "Không gian đen tuyệt đối", "#141414", "#000000", "plain", /pitch black|darkness|tối đen/i],

    // Bổ sung thêm đa dạng cảnh (30)
    ["boardroom_vip", "Phòng họp cấp cao", "#cfdbe6", "#7a8c9e", "indoor", /ceo|boardroom|executive/i],
    ["startup_garage", "Garage khởi nghiệp", "#d9c9b2", "#7d6d58", "indoor", /startup|founder|khởi nghiệp/i],
    ["money_vault", "Kho tiền vàng", "#f2cf66", "#8c6514", "palace", /billionaire|treasure|kho báu/i],
    ["gold_mine", "Hầm mỏ khai thác", "#524134", "#1c1510", "cave", /mine|miner|coal|hầm mỏ/i],
    ["oil_rig", "Giàn khoan dầu", "#6e8ca6", "#293b4d", "sea", /oil|rig|petroleum|dầu mỏ/i],
    ["wind_farm", "Cánh đồng điện gió", "#9cd9f7", "#67a354", "nature", /wind turbine|solar|năng lượng/i],
    ["greenhouse", "Nhà kính trồng cây", "#c4f0d8", "#5da37b", "nature", /greenhouse|botanical|nhà kính/i],
    ["vineyard", "Vườn nho", "#b3def5", "#6a9142", "village", /vineyard|wine|vườn nho/i],
    ["tea_hills", "Đồi chè xanh", "#a6dcf2", "#478a3b", "nature", /tea|đồi chè/i],
    ["bamboo_bridge", "Cầu tre qua suối", "#b5e0eb", "#568548", "village", /cầu tre|suối/i],
    ["fishing_dock", "Bến cá bình minh", "#f2b885", "#4c728a", "sea", /fisherman|dock|đánh cá/i],
    ["submarine_bay", "Khoang tàu ngầm", "#2e4454", "#101a21", "indoor", /submarine|tàu ngầm/i],
    ["rocket_launch", "Bệ phóng tên lửa", "#8cbbe0", "#45515e", "city", /rocket|launch|nasa|tên lửa/i],
    ["observatory_dome", "Đài thiên văn đêm", "#1d2847", "#0a0f1f", "night", /observatory|telescope|thiên văn/i],
    ["radio_tower", "Trạm phát sóng", "#7aa7cc", "#415946", "nature", /radio|antenna|signal|phát sóng/i],
    ["printing_press", "Xưởng in báo", "#cfc5b4", "#6e6558", "factory", /newspaper|printing|báo chí/i],
    ["bookstore", "Hiệu sách cổ", "#d9b98b", "#6b4928", "indoor", /bookstore|hiệu sách/i],
    ["pharmacy", "Hiệu thuốc", "#e0f7f4", "#7dbab2", "indoor", /pharmacy|medicine|thuốc/i],
    ["dentist", "Phòng khám nha khoa", "#e6f5fa", "#96c3d4", "indoor", /dentist|nha khoa/i],
    ["wedding_arch", "Lễ đường ngoài trời", "#fff0f5", "#94c973", "nature", /wedding|marriage|đám cưới/i],
    ["birthday_party", "Tiệc sinh nhật", "#fce3b8", "#d97a6c", "indoor", /birthday|party|sinh nhật/i],
    ["christmas_room", "Phòng Giáng sinh", "#4a1b1b", "#173822", "indoor", /christmas|xmas|giáng sinh/i],
    ["halloween_porch", "Hiên nhà Halloween", "#3b2147", "#14091a", "night", /halloween|pumpkin/i],
    ["lunar_new_year", "Phố Tết rực rỡ", "#b82525", "#540c0c", "city", /tết|lunar new year|lì xì/i],
    ["olympic_track", "Đường chạy điền kinh", "#9cd3f5", "#b84f3b", "nature", /olympic|marathon|race|chạy đua/i],
    ["swimming_pool", "Hồ bơi", "#b3ebff", "#3ea8d9", "sea", /swimming|pool|bơi lội/i],
    ["ski_slope", "Đồi trượt tuyết", "#d9f2ff", "#88b5d4", "snow", /ski|snowboard|trượt tuyết/i],
    ["bowling_alley", "Sàn Bowling", "#38244d", "#160d21", "stage", /bowling/i],
    ["casino_hall", "Sòng bạc ánh đèn", "#47141f", "#140408", "stage", /casino|poker|gamble|sòng bạc/i],
    ["court_bench", "Công viên tòa án", "#b3d7eb", "#66785e", "city", /justice|senate|congress|nghị viện/i]
  ];

  window.EXTRA_BGS = EXTRA;
  window.applyExtraBgs = function (BGS, BGN, BGKEY) {
    for (const [id, name, c0, c1, theme, rx] of EXTRA) {
      if (!BGS[id]) BGS[id] = [c0, c1];
      if (!BGN[id]) BGN[id] = name;
      if (rx && Array.isArray(BGKEY)) BGKEY.unshift([rx, id]);
    }
  };

  const THEME_MAP = {};
  for (const [id, , , , theme] of EXTRA) THEME_MAP[id] = theme;

  window.drawExtraBg = function (g, name, lt) {
    const theme = THEME_MAP[name];
    if (!theme) return false;
    const F = "rgba(0,0,0,.18)", L = "rgba(255,255,255,.22)";
    const B = (x, y, w, h) => g.fillRect(x, y, w, h);
    const Ci = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const Tr = (a, b, c, d, e, f) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(e, f); g.closePath(); g.fill(); };

    if (theme !== "space" && theme !== "plain") { g.fillStyle = F; B(-100, 560, 1480, 200); }

    switch (theme) {
      case "history":
        g.fillStyle = F;
        for (let i = 0; i < 6; i++) B(90 + i * 210, 210, 48, 350);
        B(60, 180, 1160, 40);
        Tr(50, 180, 640, 80, 1230, 180);
        break;
      case "palace":
        g.fillStyle = "rgba(255,215,100,.2)";
        for (let i = 0; i < 5; i++) B(110 + i * 250, 120, 55, 440);
        g.fillStyle = "rgba(180,30,30,.28)";
        B(480, 460, 320, 100);
        break;
      case "war":
        g.fillStyle = F;
        Tr(0, 560, 260, 340, 520, 560);
        Tr(760, 560, 1020, 320, 1280, 560);
        g.fillStyle = "rgba(255,110,40,.45)";
        for (let i = 0; i < 12; i++) Ci((i * 113 + lt * 40) % 1280, 520 - ((i * 71 + lt * 55) % 340), 4 + (i % 4));
        break;
      case "village":
        g.fillStyle = F;
        for (const x of [160, 940]) { B(x, 380, 170, 180); Tr(x - 20, 380, x + 85, 290, x + 190, 380); }
        g.fillStyle = "rgba(255,235,160,.65)"; Ci(180, 110, 52);
        break;
      case "city":
        for (let i = 0; i < 9; i++) {
          const h = 160 + ((i * 83) % 240), x = i * 145;
          g.fillStyle = F; B(x, 560 - h, 125, h);
          g.fillStyle = L;
          for (let r = 0; r < h / 52 - 1; r++) for (let q = 0; q < 2; q++) B(x + 18 + q * 50, 560 - h + 20 + r * 52, 26, 24);
        }
        break;
      case "nature":
        g.fillStyle = F;
        Tr(-60, 560, 260, 290, 580, 560);
        Tr(680, 560, 1000, 270, 1340, 560);
        g.fillStyle = "rgba(255,255,255,.55)";
        Ci(240 + Math.sin(lt * .3) * 18, 130, 44); Ci(290 + Math.sin(lt * .3) * 18, 125, 52);
        break;
      case "desert":
        g.fillStyle = "rgba(140,80,25,.28)";
        g.beginPath(); g.moveTo(0, 560); g.quadraticCurveTo(320, 410, 660, 560); g.quadraticCurveTo(960, 450, 1280, 560); g.fill();
        g.fillStyle = "rgba(255,230,140,.75)"; Ci(1020, 125, 65);
        break;
      case "sea":
        g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 4;
        for (let i = 0; i < 6; i++) {
          g.beginPath(); g.moveTo(40 + i * 210, 500);
          g.quadraticCurveTo(110 + i * 210, 472 + Math.sin(lt * 2 + i) * 8, 180 + i * 210, 500); g.stroke();
        }
        break;
      case "snow":
        g.fillStyle = "rgba(40,70,95,.32)";
        for (let i = 0; i < 5; i++) { const a = 110 + i * 255; Tr(a, 290, a - 85, 560, a + 85, 560); }
        g.fillStyle = "rgba(255,255,255,.85)";
        for (let i = 0; i < 45; i++) Ci((i * 131 + lt * 28) % 1280, (i * 89 + lt * 55) % 720, 3 + (i % 3));
        break;
      case "night":
        for (let i = 0; i < 36; i++) { g.fillStyle = "rgba(255,255,255," + (.4 + .4 * Math.sin(lt * 3 + i)) + ")"; B((i * 197) % 1280, (i * 89) % 360, 3, 3); }
        g.fillStyle = "#f7efc0"; Ci(1040, 115, 46);
        break;
      case "space":
        for (let i = 0; i < 65; i++) { g.fillStyle = "rgba(255,255,255," + (.35 + .45 * Math.sin(lt * 3 + i)) + ")"; B((i * 211) % 1280, (i * 97) % 700, 3, 3); }
        g.fillStyle = "rgba(130,180,255,.55)"; Ci(980, 180, 72);
        break;
      case "indoor":
        g.strokeStyle = "rgba(0,0,0,.22)"; g.lineWidth = 4;
        g.strokeRect(110, 80, 260, 210); g.strokeRect(910, 80, 260, 210);
        g.fillStyle = F; B(260, 500, 760, 28);
        break;
      case "factory":
        g.fillStyle = F;
        B(120, 180, 180, 380); B(360, 260, 220, 300); B(740, 200, 200, 360);
        B(180, 90, 45, 90); B(800, 100, 50, 100);
        break;
      case "stage":
        g.fillStyle = F; Tr(0, 0, 250, 0, 0, 720); Tr(1280, 0, 1030, 0, 1280, 720);
        g.fillStyle = "rgba(255,235,140,.14)"; Tr(640, -20, 380, 620, 900, 620);
        break;
      case "cave":
        g.fillStyle = F;
        for (let i = 0; i < 12; i++) Tr(i * 110, -10, i * 110 + 70, -10, i * 110 + 35, 75 + ((i * 53) % 115));
        break;
    }
    return true;
  };
})();
