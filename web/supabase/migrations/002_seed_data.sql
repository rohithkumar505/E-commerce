-- ============================================================
-- VELVORA — SEED DATA
-- Run AFTER 001_initial_schema.sql
-- Seeds categories + all 28 products + variants from data/products.ts
-- ============================================================

-- -----------------------------------------------
-- CATEGORIES (Men / Women / Kids parent + subcategories)
-- -----------------------------------------------

-- Men
INSERT INTO public.categories (id, name, slug, gender, sort_order) VALUES
  ('c_men', 'Men', 'men', 'men', 1) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, name, slug, parent_id, gender, sort_order) VALUES
  ('c_men_tshirts', 'T-Shirts & Polos', 'men-tshirts-polos', 'c_men', 'men', 1),
  ('c_men_shirts', 'Shirts', 'men-shirts', 'c_men', 'men', 2),
  ('c_men_jeans', 'Jeans', 'men-jeans', 'c_men', 'men', 3),
  ('c_men_kurtas', 'Kurta Sets', 'men-kurta-sets', 'c_men', 'men', 4),
  ('c_men_hoodies', 'Hoodies & Sweatshirts', 'men-hoodies-sweatshirts', 'c_men', 'men', 5),
  ('c_men_jackets', 'Jackets & Blazers', 'men-jackets-blazers', 'c_men', 'men', 6)
ON CONFLICT DO NOTHING;

-- Women
INSERT INTO public.categories (id, name, slug, gender, sort_order) VALUES
  ('c_women', 'Women', 'women', 'women', 2) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, name, slug, parent_id, gender, sort_order) VALUES
  ('c_women_dresses', 'Dresses', 'women-dresses', 'c_women', 'women', 1),
  ('c_women_kurtas', 'Kurtas & Suits', 'women-kurtas-suits', 'c_women', 'women', 2),
  ('c_women_sarees', 'Sarees', 'women-sarees', 'c_women', 'women', 3),
  ('c_women_coords', 'Co-ord Sets', 'women-coord-sets', 'c_women', 'women', 4),
  ('c_women_lehengas', 'Lehengas', 'women-lehengas', 'c_women', 'women', 5),
  ('c_women_tops', 'Tops & Tunics', 'women-tops-tunics', 'c_women', 'women', 6)
ON CONFLICT DO NOTHING;

-- Kids
INSERT INTO public.categories (id, name, slug, gender, sort_order) VALUES
  ('c_kids', 'Kids', 'kids', 'kids', 3) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, name, slug, parent_id, gender, sort_order) VALUES
  ('c_kids_boys', 'Boys Clothing', 'kids-boys', 'c_kids', 'kids', 1),
  ('c_kids_girls', 'Girls Clothing', 'kids-girls', 'c_kids', 'kids', 2),
  ('c_kids_baby', 'Baby (0-2 yrs)', 'kids-baby', 'c_kids', 'kids', 3)
ON CONFLICT DO NOTHING;


-- -----------------------------------------------
-- PRODUCTS (all 28 from data/products.ts)
-- Prices stored in paise: ₹799 = 79900
-- -----------------------------------------------

INSERT INTO public.products (id, name, slug, brand_label, gender, subcategory, art, price, mrp, fabric, fit, pattern, occasion, description, highlights, is_new, rating, review_count, created_at) VALUES
-- MEN
('p_m1', 'Velvet Touch Oversized T-shirt', 'men-velvet-touch-oversized-tshirt-black', 'Velvora Basics', 'men', 'T-Shirts & Polos', 'tshirt', 79900, 149900, '240 GSM Heavy Cotton', 'Oversized', 'Solid', ARRAY['Casual','Daily'], 'Our signature oversized tee cut from breathable 240 GSM combed cotton with a structured drape that holds its shape wash after wash. Drop shoulders and a boxy body give it the street-ready silhouette.', ARRAY['240 GSM combed cotton','Drop-shoulder oversized fit','Pre-shrunk bio-washed fabric','Ribbed neck tape'], true, 4.6, 1284, '2026-08-18'),
('p_m2', 'Graphic Print Polo T-shirt', 'men-graphic-print-polo-tshirt-navy', 'Velvora Sport', 'men', 'T-Shirts & Polos', 'tshirt', 89900, 169900, 'Cotton Pique', 'Regular', 'Printed', ARRAY['Casual','Formal'], 'A two-button pique polo with tonal chest print. The collared neckline dresses up instantly while the cotton knit keeps it weekend-easy.', ARRAY['Two-button placket','Breathable pique knit','Tonal rubber print','Side vents'], false, 4.4, 862, '2026-08-02'),
('p_m3', 'Contrast Stripe Sleeve T-shirt', 'men-stripe-sleeve-tshirt-white', 'Velvora Basics', 'men', 'T-Shirts & Polos', 'tshirt', 64900, 129900, 'Ring-spun Cotton', 'Regular', 'Striped', ARRAY['Casual','Daily'], 'Crisp ring-spun cotton with contrast tipping on sleeves and collar — a quiet flex that pairs with everything you own.', ARRAY['Contrast sleeve tipping','Ring-spun softness','Regular fit','Machine wash safe'], false, 4.3, 512, '2026-07-19'),
('p_m4', 'Linen Blend Casual Shirt', 'men-linen-blend-casual-shirt-beige', 'Velvora Edit', 'men', 'Shirts', 'shirt', 139900, 259900, 'Linen Viscose Blend', 'Relaxed', 'Solid', ARRAY['Casual','Vacation'], 'Breezy linen-viscose in resort tones with a camp collar and relaxed shoulders. Textured, airy and made for slow evenings.', ARRAY['Camp collar','Linen viscose blend','Curved hem','Mother-of-pearl buttons'], true, 4.7, 934, '2026-08-20'),
('p_m5', 'Checked Flannel Shirt', 'men-checked-flannel-shirt-maroon', 'Velvora Edit', 'men', 'Shirts', 'shirt', 129900, 239900, 'Brushed Cotton Flannel', 'Regular', 'Checked', ARRAY['Casual','Daily'], 'Double-brushed flannel that feels broken-in from day one. Classic check, button-down front and a single chest pocket.', ARRAY['Double-brushed flannel','Button-down collar','Chest patch pocket','Long sleeves with cuff tabs'], false, 4.5, 1108, '2026-07-05'),
('p_m6', 'Slim Fit Stretch Jeans', 'men-slim-fit-stretch-jeans-indigo', 'Velvora Denim', 'men', 'Jeans', 'jeans', 189900, 349900, 'Denim with 2% Elastane', 'Slim', 'Solid', ARRAY['Casual','Party'], 'Five-pocket skinny-through-thigh denim with just enough stretch to move. Deep indigo cast with clean whiskering.', ARRAY['2% elastane comfort stretch','Five-pocket styling','Zip fly with button','YKK hardware'], false, 4.5, 2340, '2026-07-28'),
('p_m7', 'Relaxed Straight Jeans', 'men-relaxed-straight-jeans-black', 'Velvora Denim', 'men', 'Jeans', 'jeans', 174900, 329900, 'Rigid Cotton Denim', 'Straight', 'Solid', ARRAY['Casual','Daily'], 'Room through the leg, straight to the ankle. Rigid 12oz denim built to break in beautifully over years, not months.', ARRAY['12oz rigid denim','Mid-rise waist','Straight leg opening','Reinforced belt loops'], false, 4.3, 1476, '2026-06-21'),
('p_m8', 'Festive Silk Kurta Set', 'men-festive-silk-kurta-set-ivory', 'Velvora Ethnic', 'men', 'Kurta Sets', 'kurta', 249900, 499900, 'Art Silk', 'Regular', 'Embroidered', ARRAY['Festive','Wedding'], 'Mandarin-collar kurta in lustrous art silk with tonal thread embroidery on the placket, paired with tapered churidar. Wedding-season ready.', ARRAY['Mandarin collar','Tonal placket embroidery','Includes churidar','Dry clean only'], true, 4.8, 689, '2026-08-22'),
('p_m9', 'Cotton Linen Short Kurta', 'men-cotton-linen-short-kurta-teal', 'Velvora Ethnic', 'men', 'Kurta Sets', 'kurta', 119900, 219900, 'Cotton Linen', 'Regular', 'Solid', ARRAY['Festive','Casual'], 'A hip-length kurta in slubby cotton linen — puja-perfect yet easy enough for brunch. Wooden buttons, side slits.', ARRAY['Wooden buttons','Side slits','Breathable cotton linen','Half sleeves'], false, 4.4, 455, '2026-07-11'),
('p_m10', 'Heavyweight Fleece Hoodie', 'men-heavyweight-fleece-hoodie-charcoal', 'Velvora Basics', 'men', 'Hoodies & Sweatshirts', 'hoodie', 159900, 299900, '380 GSM Fleece', 'Relaxed', 'Solid', ARRAY['Casual','Daily'], 'Loopback fleece with a brushed interior, double-layer hood and metal-tipped drawcords. Winters hardest-working layer.', ARRAY['380 GSM loopback fleece','Double-layer hood','Kangaroo pocket','Metal-tipped cords'], false, 4.7, 1876, '2026-08-12'),
('p_m11', 'Corduroy Trucker Jacket', 'men-corduroy-trucker-jacket-rust', 'Velvora Edit', 'men', 'Jackets & Blazers', 'jacket', 249900, 449900, '8-Wale Corduroy', 'Regular', 'Solid', ARRAY['Casual'], 'Wide-wale corduroy trucker with shearling-look collar, brass shanks and flap pockets. Instant character for plain outfits.', ARRAY['8-wale corduroy','Spread collar','Brass buttons','Two flap pockets'], false, 4.6, 398, '2026-06-30'),

-- WOMEN
('p_w1', 'Tiered Midi Dress', 'women-tiered-midi-dress-blush', 'Velvora Edit', 'women', 'Dresses', 'dress', 169900, 329900, 'Rayon Crepe', 'A-Line', 'Solid', ARRAY['Party','Vacation'], 'Smocked bodice flows into three airy tiers of rayon crepe. Adjustable straps, pockets hidden inside the seam.', ARRAY['Smocked stretch bodice','Concealed side pockets','Three-tier skirt','Adjustable straps'], true, 4.6, 1523, '2026-08-21'),
('p_w2', 'Wrap Front Midi Dress', 'women-wrap-front-midi-dress-wine', 'Velvora Edit', 'women', 'Dresses', 'dress', 189900, 359900, 'Satin Finish Crepe', 'Bodycon', 'Solid', ARRAY['Party','Wedding'], 'Fluid satin-crepe with a faux-wrap surplice and tulip hem — dinner-date armour in three deep shades.', ARRAY['Surplice wrap neckline','Tulip hem','Back zip','Fully lined'], false, 4.5, 987, '2026-08-04'),
('p_w3', 'Floral Print Maxi Dress', 'women-floral-print-maxi-dress-sage', 'Velvora Edit', 'women', 'Dresses', 'dress', 199900, 399900, 'Viscose Rayon', 'Flowy', 'Printed', ARRAY['Vacation','Casual'], 'Hand-painted florals scattered across fluid viscose. Ruffle sleeves and a tie waist keep it romantic, never fussy.', ARRAY['Exclusive floral print','Ruffle sleeves','Removable tie belt','Side slit'], false, 4.4, 764, '2026-07-15'),
('p_w4', 'Chikankari Cotton Kurta Set', 'women-chikankari-cotton-kurta-set-ivory', 'Velvora Ethnic', 'women', 'Kurtas & Suits', 'kurta', 229900, 449900, 'Mulmul Cotton', 'A-Line', 'Embroidered', ARRAY['Festive','Daily'], 'Hand-shadow-work chikankari on featherweight mulmul, with straight pants and a printed dupatta. Lucknow in a box.', ARRAY['Authentic chikankari embroidery','Mulmul + lining','Includes dupatta & pants','Side pocket in kurta'], true, 4.8, 1345, '2026-08-23'),
('p_w5', 'Anarkali Georgette Kurta', 'women-anarkali-georgette-kurta-maroon', 'Velvora Ethnic', 'women', 'Kurtas & Suits', 'kurta', 279900, 549900, 'Faux Georgette', 'Flared', 'Embroidered', ARRAY['Wedding','Festive'], 'Floor-sweeping Anarkali with sequin buti work all over, finished with a scalloped organza dupatta.', ARRAY['Sequin buti embroidery','52-inch flare','Organza dupatta included','Concealed back zip'], false, 4.7, 892, '2026-08-08'),
('p_w6', 'Kurta with Pant Set', 'women-straight-kurta-pant-set-mustard', 'Velvora Ethnic', 'women', 'Kurtas & Suits', 'kurta', 159900, 299900, 'Cotton Flex', 'Straight', 'Printed', ARRAY['Daily','Office'], 'Block-printed straight kurta with matching tapered pants — the everyday ethnic uniform, upgraded.', ARRAY['Hand block print','Includes straight pants','Side slits','Two side pockets'], false, 4.5, 1120, '2026-07-22'),
('p_w7', 'Kanjivaram Art Silk Saree', 'women-kanjivaram-art-silk-saree-emerald', 'Velvora Ethnique', 'women', 'Sarees', 'saree', 349900, 699900, 'Art Silk', 'Draped', 'Embroidered', ARRAY['Wedding','Festive'], 'Temple-border Kanjivaram-style weave in jewel tones with contrast pallu and unstitched blouse piece (0.8m).', ARRAY['Zari temple border','Contrast pallu','Blouse piece included','5.5m saree + 0.8m blouse'], false, 4.7, 654, '2026-08-16'),
('p_w8', 'Organza Printed Saree', 'women-organza-printed-saree-blush', 'Velvora Ethnique', 'women', 'Sarees', 'saree', 219900, 429900, 'Pure Organza', 'Draped', 'Printed', ARRAY['Party','Festive'], 'Sheer organza with painterly floral sprays and a sequinned border. Comes with stitched-capable blouse piece.', ARRAY['Sheer pure organza','Sequin border','Digital floral print','Lightweight drape'], false, 4.4, 430, '2026-07-08'),
('p_w9', 'Linen Shirt & Shorts Co-ord Set', 'women-linen-coord-set-sage', 'Velvora Edit', 'women', 'Co-ord Sets', 'coord', 209900, 389900, 'Linen Rayon', 'Relaxed', 'Solid', ARRAY['Vacation','Casual'], 'Boxy camp shirt matched with high-rise pleated shorts in breathable linen-rayon. One outfit, zero thinking.', ARRAY['Camp collar top','Pleated high-rise shorts','Elastic back waist','Sold as a set'], true, 4.6, 720, '2026-08-19'),
('p_w10', 'Satin Crop Top & Pant Co-ord', 'women-satin-crop-coord-set-rose', 'Velvora Edit', 'women', 'Co-ord Sets', 'coord', 229900, 429900, 'Satin Crepe', 'Regular', 'Solid', ARRAY['Party'], 'Liquid-satin crop with wide-leg pants and a matching scarf belt. Evening events, handled.', ARRAY['Liquid satin finish','Wide-leg pants','Scarf belt included','Concealed side zip'], false, 4.5, 509, '2026-07-30'),
('p_w11', 'Sequin Net Lehenga Choli', 'women-sequin-net-lehenga-wine', 'Velvora Bridal', 'women', 'Lehengas', 'lehenga', 799900, 1499900, 'Net with Satin Lining', 'Flared', 'Embroidered', ARRAY['Wedding','Festive'], 'Full-flare net lehenga scattered with hand-sewn sequins, paired with embroidered choli and net dupatta. Sangeet showstopper.', ARRAY['8m flare hem','Hand-sewn sequin work','Canvas-lined waistband','Dupatta + choli included'], false, 4.8, 312, '2026-08-14'),
('p_w12', 'Puff Sleeve Smocked Top', 'women-smocked-bodice-top-black', 'Velvora Edit', 'women', 'Tops & Tunics', 'tshirt', 99900, 189900, 'Cotton Poplin', 'Regular', 'Solid', ARRAY['Casual','Party'], 'Crisp poplin with elasticated smocking and statement puff sleeves. Tuck it, leave it, live in it.', ARRAY['Elasticated smocked bodice','Puff sleeves','Square neckline','100% cotton poplin'], false, 4.3, 688, '2026-06-25'),

-- KIDS
('p_k1', 'Boys Printed Tee & Shorts Set', 'kids-boys-printed-tshirt-shorts-set', 'Velvora Kids', 'kids', 'Boys Clothing', 'coord', 79900, 149900, 'Soft Cotton Jersey', 'Regular', 'Printed', ARRAY['Daily','Playtime'], 'Dino-print jersey tee with pull-on shorts — playground-proof cotton that survives a hundred washes.', ARRAY['Skin-friendly jersey','Elastic waist shorts','Tagless neck label','Pre-washed fabric'], false, 4.6, 445, '2026-08-09'),
('p_k2', 'Boys Kurta Pyjama Set', 'kids-boys-ethnic-kurta-pyjama-set-ivory', 'Velvora Kids Ethnic', 'kids', 'Boys Clothing', 'kurta', 119900, 219900, 'Cotton Silk', 'Regular', 'Solid', ARRAY['Festive','Wedding'], 'Little-gentleman kurta with contrast piping and matching pyjama. Comfort-cut for dance-floor marathons at weddings.', ARRAY['Contrast piping','Includes pyjama','Soft cotton silk','Front button placket'], false, 4.7, 268, '2026-07-26'),
('p_k3', 'Girls Ruffle Party Frock', 'kids-girls-ruffle-frock-blush', 'Velvora Kids', 'kids', 'Girls Clothing', 'frock', 109900, 209900, 'Satin Trim Cotton', 'Flared', 'Solid', ARRAY['Party','Birthday'], 'Twirl-approved party frock with layered ruffles, satin sash and a full cotton lining for itch-free fun.', ARRAY['Layered ruffle skirt','Satin waist sash','Full cotton lining','Back button closure'], false, 4.8, 389, '2026-08-11'),
('p_k4', 'Girls Mini Lehenga Set', 'kids-girls-ethnic-lehenga-set-emerald', 'Velvora Kids Ethnic', 'kids', 'Girls Clothing', 'lehenga', 169900, 329900, 'Art Silk Blends', 'Flared', 'Embroidered', ARRAY['Festive','Wedding'], 'Mini lehenga with zari border, elastic waist and a soft net dupatta — festive dressing without the fuss.', ARRAY['Elastic comfort waist','Zari border flare','Net dupatta included','Lined for comfort'], false, 4.6, 214, '2026-07-18'),
('p_k5', 'Baby Romper Pack of 2', 'baby-unisex-romper-pack-of-2-beige', 'Velvora Tiny', 'kids', 'Baby (0-2 yrs)', 'romper', 89900, 159900, '100% Organic Cotton', 'Comfort', 'Printed', ARRAY['Daily'], 'Envelope-neck rompers in GOTS-certified organic cotton with snap closures for lightning-fast changes.', ARRAY['GOTS organic cotton','Envelope neckline','Bottom snap buttons','Pack of 2'], true, 4.9, 530, '2026-08-17')

ON CONFLICT DO NOTHING;


-- -----------------------------------------------
-- SAMPLE COUPONS
-- -----------------------------------------------
INSERT INTO public.coupons (code, type, value, min_cart, max_discount, usage_limit, per_user_limit, expires_at, is_active) VALUES
  ('WELCOME10', 'percent', 10, 99900, 20000, NULL, 1, '2027-12-31', true),
  ('FLAT200', 'flat', 20000, 149900, NULL, 500, 2, '2027-06-30', true),
  ('FREESHIP', 'free_shipping', 0, 0, NULL, NULL, 3, '2027-12-31', true),
  ('FESTIVE25', 'percent', 25, 199900, 75000, 200, 1, '2026-12-31', true),
  ('SUMMER15', 'percent', 15, 79900, 30000, 1000, 2, '2026-10-31', true)
ON CONFLICT DO NOTHING;


-- -----------------------------------------------
-- DONE ✅
-- -----------------------------------------------
