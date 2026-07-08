-- New categories
INSERT INTO public.categories (name, slug, description, image_url) VALUES
  ('Skateboarding', 'skateboarding', 'Durable, grippy shoes built for the board.', 'https://images.unsplash.com/photo-1520256862855-398228c41684?w=800&q=80'),
  ('Kids', 'kids', 'Playful, comfortable footwear for growing feet.', 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&q=80')
ON CONFLICT (slug) DO NOTHING;

DO $$
DECLARE
  elem jsonb;
  vv jsonb;
  pid uuid;
  cat_id uuid;
  products jsonb := '[
    {"slug":"velocity-air-runner","name":"Velocity Air Runner","cat":"running","brand":"Swoosh","gender":"men","price":139.99,"featured":true,
     "desc":"A responsive daily trainer with a lightweight foam midsole and breathable engineered mesh upper for effortless long-distance miles.",
     "img":"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
     "variants":[["8","Black",24],["9","Black",12],["10","Black",3],["9","White",0],["10","White",7]]},
    {"slug":"trailblaze-gtx","name":"Trailblaze GTX","cat":"running","brand":"Swoosh","gender":"women","price":159.99,"featured":false,
     "desc":"Rugged trail runner with aggressive lug traction and a water-resistant shell to keep you steady on any terrain.",
     "img":"https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80",
     "variants":[["6","Teal",15],["7","Teal",9],["8","Teal",2],["7","Grey",0]]},
    {"slug":"pace-setter-elite","name":"Pace Setter Elite","cat":"running","brand":"Swoosh","gender":"unisex","price":189.99,"featured":true,
     "desc":"Carbon-plated racing shoe engineered for speed, delivering explosive energy return on race day.",
     "img":"https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800&q=80",
     "variants":[["9","Volt",8],["10","Volt",5],["11","Volt",1]]},
    {"slug":"cushion-cloud-9","name":"Cushion Cloud 9","cat":"running","brand":"Swoosh","gender":"women","price":129.99,"featured":false,
     "desc":"Plush max-cushion recovery shoe with a rocker geometry that keeps easy runs smooth and joint-friendly.",
     "img":"https://images.unsplash.com/photo-1584735175315-9d5df23860e6?w=800&q=80",
     "variants":[["6","Pink",20],["7","Pink",14],["8","Pink",6]]},
    {"slug":"skyrise-dunk-hi","name":"Skyrise Dunk Hi","cat":"basketball","brand":"Swoosh","gender":"men","price":149.99,"featured":true,
     "desc":"High-top hardwood icon with padded ankle support and a herringbone outsole for hard cuts and quick stops.",
     "img":"https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80",
     "variants":[["9","Red",18],["10","Red",10],["11","Red",4],["12","Red",0]]},
    {"slug":"court-crossover-2","name":"Court Crossover 2","cat":"basketball","brand":"Swoosh","gender":"unisex","price":119.99,"featured":false,
     "desc":"Low-profile guard shoe tuned for lateral quickness with a grippy translucent outsole.",
     "img":"https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&q=80",
     "variants":[["8","Blue",13],["9","Blue",7],["10","Blue",2]]},
    {"slug":"rim-rocker-flight","name":"Rim Rocker Flight","cat":"basketball","brand":"Swoosh","gender":"men","price":169.99,"featured":false,
     "desc":"Explosive cushioning system built for vertical athletes who play above the rim.",
     "img":"https://images.unsplash.com/photo-1556906781-9a412961c28c?w=800&q=80",
     "variants":[["10","Black",9],["11","Black",5],["12","Black",1]]},
    {"slug":"power-lift-trainer","name":"Power Lift Trainer","cat":"training","brand":"Swoosh","gender":"men","price":109.99,"featured":true,
     "desc":"Flat, stable platform trainer built for heavy lifts, box jumps, and full-gym versatility.",
     "img":"https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=800&q=80",
     "variants":[["9","Grey",22],["10","Grey",16],["11","Grey",8]]},
    {"slug":"flex-motion-tr","name":"Flex Motion TR","cat":"training","brand":"Swoosh","gender":"women","price":94.99,"featured":false,
     "desc":"Flexible studio trainer with breathable knit and responsive cushioning for HIIT and cardio.",
     "img":"https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800&q=80",
     "variants":[["6","Lilac",17],["7","Lilac",11],["8","Lilac",0]]},
    {"slug":"grit-metcon-x","name":"Grit Metcon X","cat":"training","brand":"Swoosh","gender":"unisex","price":134.99,"featured":false,
     "desc":"Durable cross-training workhorse with rope-guard sidewalls and a wide, planted heel.",
     "img":"https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&q=80",
     "variants":[["8","Olive",14],["9","Olive",6],["10","Olive",3]]},
    {"slug":"retro-classic-og","name":"Retro Classic OG","cat":"lifestyle","brand":"Swoosh","gender":"unisex","price":99.99,"featured":true,
     "desc":"Timeless leather sneaker with vintage styling that pairs with everything in your rotation.",
     "img":"https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=800&q=80",
     "variants":[["7","White",30],["8","White",25],["9","White",18],["10","White",12]]},
    {"slug":"urban-street-low","name":"Urban Street Low","cat":"lifestyle","brand":"Swoosh","gender":"women","price":89.99,"featured":false,
     "desc":"Minimalist everyday low-top with a cushioned collar and clean monochrome look.",
     "img":"https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=800&q=80",
     "variants":[["6","Beige",19],["7","Beige",13],["8","Beige",5]]},
    {"slug":"canvas-daily-hi","name":"Canvas Daily Hi","cat":"lifestyle","brand":"Swoosh","gender":"unisex","price":74.99,"featured":false,
     "desc":"Lightweight canvas high-top with a vulcanized sole for laid-back all-day comfort.",
     "img":"https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80",
     "variants":[["8","Navy",21],["9","Navy",15],["10","Navy",9]]},
    {"slug":"lux-slip-on","name":"Lux Slip-On","cat":"lifestyle","brand":"Swoosh","gender":"women","price":84.99,"featured":false,
     "desc":"Easy slip-on silhouette with a soft foam footbed and premium suede overlays.",
     "img":"https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&q=80",
     "variants":[["6","Blush",16],["7","Blush",0],["8","Blush",4]]},
    {"slug":"deck-grip-pro","name":"Deck Grip Pro","cat":"skateboarding","brand":"Swoosh","gender":"men","price":79.99,"featured":true,
     "desc":"Vulcanized skate shoe with a gum rubber outsole and reinforced ollie area for board feel and durability.",
     "img":"https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80",
     "variants":[["8","Black",18],["9","Black",11],["10","Black",5],["11","Black",1]]},
    {"slug":"halfpipe-suede","name":"Halfpipe Suede","cat":"skateboarding","brand":"Swoosh","gender":"unisex","price":89.99,"featured":false,
     "desc":"Padded suede skate shoe with impact-absorbing insole for stair sets and rails.",
     "img":"https://images.unsplash.com/photo-1520256862855-398228c41684?w=800&q=80",
     "variants":[["9","Brown",12],["10","Brown",7],["11","Brown",0]]},
    {"slug":"kickflip-canvas","name":"Kickflip Canvas","cat":"skateboarding","brand":"Swoosh","gender":"unisex","price":64.99,"featured":false,
     "desc":"Slim canvas skate shoe with a grippy sole and abrasion-resistant toe cap.",
     "img":"https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800&q=80",
     "variants":[["8","Green",14],["9","Green",9],["10","Green",3]]},
    {"slug":"tiny-stars-runner","name":"Tiny Stars Runner","cat":"kids","brand":"Swoosh","gender":"kids","price":49.99,"featured":true,
     "desc":"Lightweight kids runner with an easy hook-and-loop strap and playful star print.",
     "img":"https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&q=80",
     "variants":[["1","Red",25],["2","Red",18],["3","Red",10],["2","Blue",12]]},
    {"slug":"playground-hi","name":"Playground Hi","cat":"kids","brand":"Swoosh","gender":"kids","price":54.99,"featured":false,
     "desc":"Durable kids high-top with ankle padding and a scuff-resistant toe for the playground.",
     "img":"https://images.unsplash.com/photo-1543508282-6319a3e2621f?w=800&q=80",
     "variants":[["11","Yellow",20],["12","Yellow",14],["13","Yellow",6]]},
    {"slug":"mini-court-slip","name":"Mini Court Slip","cat":"kids","brand":"Swoosh","gender":"kids","price":44.99,"featured":false,
     "desc":"Comfy slip-on for little ones with a flexible sole and machine-washable upper.",
     "img":"https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&q=80",
     "variants":[["10","Pink",22],["11","Pink",0],["12","Pink",8]]},
    {"slug":"aero-glide-2","name":"Aero Glide 2","cat":"running","brand":"Swoosh","gender":"men","price":144.99,"featured":false,
     "desc":"Smooth-riding tempo trainer with a snappy midsole for uptempo workouts and everyday miles.",
     "img":"https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&q=80",
     "variants":[["9","Orange",13],["10","Orange",8],["11","Orange",2]]},
    {"slug":"street-force-1","name":"Street Force 1","cat":"lifestyle","brand":"Swoosh","gender":"men","price":109.99,"featured":true,
     "desc":"Bold leather statement sneaker with a chunky cupsole and heritage detailing.",
     "img":"https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80",
     "variants":[["9","White",28],["10","White",20],["11","White",11],["12","White",4]]},
    {"slug":"agility-court-w","name":"Agility Court W","cat":"training","brand":"Swoosh","gender":"women","price":104.99,"featured":false,
     "desc":"Nimble court-style trainer with lateral support for tennis, pickleball, and gym days.",
     "img":"https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800&q=80",
     "variants":[["6","White",15],["7","White",10],["8","White",4]]},
    {"slug":"vert-max-elevate","name":"Vert Max Elevate","cat":"basketball","brand":"Swoosh","gender":"unisex","price":179.99,"featured":true,
     "desc":"Premium performance hoops shoe with full-length air cushioning and lockdown midfoot strap.",
     "img":"https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=800&q=80",
     "variants":[["9","Purple",10],["10","Purple",6],["11","Purple",3],["12","Purple",0]]}
  ]'::jsonb;
BEGIN
  FOR elem IN SELECT * FROM jsonb_array_elements(products) LOOP
    SELECT id INTO cat_id FROM public.categories WHERE slug = (elem->>'cat');

    INSERT INTO public.products (name, slug, description, base_price, category_id, brand, gender, featured, is_active)
    VALUES (
      elem->>'name', elem->>'slug', elem->>'desc', (elem->>'price')::numeric,
      cat_id, elem->>'brand', (elem->>'gender')::gender_type, (elem->>'featured')::boolean, true
    )
    ON CONFLICT (slug) DO UPDATE
      SET name = EXCLUDED.name, description = EXCLUDED.description, base_price = EXCLUDED.base_price,
          category_id = EXCLUDED.category_id, gender = EXCLUDED.gender, featured = EXCLUDED.featured
    RETURNING id INTO pid;

    IF NOT EXISTS (SELECT 1 FROM public.product_images WHERE product_id = pid) THEN
      INSERT INTO public.product_images (product_id, url, alt, position, is_primary)
      VALUES (pid, elem->>'img', elem->>'name', 0, true);
    END IF;

    FOR vv IN SELECT * FROM jsonb_array_elements(elem->'variants') LOOP
      INSERT INTO public.product_variants (product_id, size, color, sku, stock)
      VALUES (
        pid, vv->>0, vv->>1,
        upper(replace(elem->>'slug','-','')) || '-' || (vv->>1) || '-' || (vv->>0),
        (vv->>2)::int
      )
      ON CONFLICT (product_id, size, color) DO UPDATE SET stock = EXCLUDED.stock;
    END LOOP;
  END LOOP;
END $$;