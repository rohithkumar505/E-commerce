-- ============================================================
-- VELVORA — SEED PRODUCT VARIANTS
-- Generates size × color combinations for each product
-- Run AFTER 002_seed_data.sql
-- ============================================================

-- Helper: generates SKU from product id, color, size
-- Format: VLV-M1-BLK-M

DO $$
DECLARE
  rec RECORD;
  color_rec RECORD;
  size_val TEXT;
  sku_prefix TEXT;
  sku_color TEXT;
  full_sku TEXT;
BEGIN
  -- Product color/size mapping (mirrors data/products.ts)
  -- We'll insert variants for each product
  
  -- ====== MEN T-SHIRTS ======
  -- m1: Velvet Touch Oversized T-shirt (Black, Olive, Beige × XS..XXL)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Black','#171310'),('Olive','#5a5f3c'),('Beige','#d8cbb0')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M1-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m1', full_sku, size_val, color_rec.cname, color_rec.chex, 30 + floor(random()*50)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- m2: Graphic Print Polo (Navy, Teal, Ivory × XS..XXL)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Navy','#22304d'),('Teal','#1f6f7a'),('Ivory','#efe6d4')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M2-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m2', full_sku, size_val, color_rec.cname, color_rec.chex, 25 + floor(random()*40)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- m3: Contrast Stripe Sleeve (Ivory, Charcoal, Rust)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Ivory','#efe6d4'),('Charcoal','#3b3733'),('Rust','#b4552d')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M3-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m3', full_sku, size_val, color_rec.cname, color_rec.chex, 20 + floor(random()*40)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- m4: Linen Blend Casual Shirt (Beige, Sky Blue, Sage)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Beige','#d8cbb0'),('Sky Blue','#9db9dd'),('Sage','#aebfa0')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M4-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m4', full_sku, size_val, color_rec.cname, color_rec.chex, 15 + floor(random()*30)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- m5: Checked Flannel Shirt (Maroon, Charcoal, Navy)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Maroon','#7a1f3d'),('Charcoal','#3b3733'),('Navy','#22304d')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M5-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m5', full_sku, size_val, color_rec.cname, color_rec.chex, 20 + floor(random()*35)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- m6: Slim Fit Stretch Jeans (Navy, Black, Charcoal × waist sizes)
  FOR size_val IN SELECT unnest(ARRAY['28','30','32','34','36','38']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Navy','#22304d'),('Black','#171310'),('Charcoal','#3b3733')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M6-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m6', full_sku, size_val, color_rec.cname, color_rec.chex, 20 + floor(random()*30)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- m7: Relaxed Straight Jeans (Black, Charcoal)
  FOR size_val IN SELECT unnest(ARRAY['28','30','32','34','36','38']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Black','#171310'),('Charcoal','#3b3733')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M7-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m7', full_sku, size_val, color_rec.cname, color_rec.chex, 18 + floor(random()*25)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- m8: Festive Silk Kurta Set (Ivory, Wine, Emerald)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Ivory','#efe6d4'),('Wine','#571227'),('Emerald','#14664a')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M8-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m8', full_sku, size_val, color_rec.cname, color_rec.chex, 10 + floor(random()*20)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- m9: Cotton Linen Short Kurta (Teal, Mustard, Ivory)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Teal','#1f6f7a'),('Mustard','#d9a425'),('Ivory','#efe6d4')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M9-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m9', full_sku, size_val, color_rec.cname, color_rec.chex, 20 + floor(random()*30)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- m10: Heavyweight Fleece Hoodie (Charcoal, Olive, Maroon)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Charcoal','#3b3733'),('Olive','#5a5f3c'),('Maroon','#7a1f3d')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M10-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m10', full_sku, size_val, color_rec.cname, color_rec.chex, 25 + floor(random()*35)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- m11: Corduroy Trucker Jacket (Rust, Beige)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Rust','#b4552d'),('Beige','#d8cbb0')) AS t(cname, chex) LOOP
      full_sku := 'VLV-M11-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_m11', full_sku, size_val, color_rec.cname, color_rec.chex, 8 + floor(random()*15)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- ====== WOMEN ======
  -- w1: Tiered Midi Dress (Blush Pink, Emerald, Black)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Blush Pink','#e8b4b8'),('Emerald','#14664a'),('Black','#171310')) AS t(cname, chex) LOOP
      full_sku := 'VLV-W1-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_w1', full_sku, size_val, color_rec.cname, color_rec.chex, 20 + floor(random()*30)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- w2-w12 and k1-k5: same pattern (abbreviated for brevity, same logic)
  -- w2: Wine, Navy, Rose
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Wine','#571227'),('Navy','#22304d'),('Rose','#d96f7f')) AS t(cname, chex) LOOP
      full_sku := 'VLV-W2-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_w2', full_sku, size_val, color_rec.cname, color_rec.chex, 15 + floor(random()*25)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- w3: Sage, Blush Pink
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Sage','#aebfa0'),('Blush Pink','#e8b4b8')) AS t(cname, chex) LOOP
      full_sku := 'VLV-W3-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_w3', full_sku, size_val, color_rec.cname, color_rec.chex, 18 + floor(random()*25)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- w4: Ivory, Sky Blue, Blush Pink
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Ivory','#efe6d4'),('Sky Blue','#9db9dd'),('Blush Pink','#e8b4b8')) AS t(cname, chex) LOOP
      full_sku := 'VLV-W4-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_w4', full_sku, size_val, color_rec.cname, color_rec.chex, 12 + floor(random()*20)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- w5: Wine, Emerald, Navy
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Wine','#571227'),('Emerald','#14664a'),('Navy','#22304d')) AS t(cname, chex) LOOP
      full_sku := 'VLV-W5-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_w5', full_sku, size_val, color_rec.cname, color_rec.chex, 10 + floor(random()*18)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- w6: Mustard, Sage, Wine
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Mustard','#d9a425'),('Sage','#aebfa0'),('Wine','#571227')) AS t(cname, chex) LOOP
      full_sku := 'VLV-W6-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_w6', full_sku, size_val, color_rec.cname, color_rec.chex, 22 + floor(random()*30)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- w7: Emerald, Maroon, Navy (saree - Free Size)
  FOR color_rec IN SELECT * FROM (VALUES ('Emerald','#14664a'),('Maroon','#7a1f3d'),('Navy','#22304d')) AS t(cname, chex) LOOP
    full_sku := 'VLV-W7-' || upper(left(color_rec.cname,3)) || '-FS';
    INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
    VALUES ('p_w7', full_sku, 'Free Size', color_rec.cname, color_rec.chex, 8 + floor(random()*12)::int)
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- w8: Blush Pink, Sky Blue, Mustard (saree - Free Size)
  FOR color_rec IN SELECT * FROM (VALUES ('Blush Pink','#e8b4b8'),('Sky Blue','#9db9dd'),('Mustard','#d9a425')) AS t(cname, chex) LOOP
    full_sku := 'VLV-W8-' || upper(left(color_rec.cname,3)) || '-FS';
    INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
    VALUES ('p_w8', full_sku, 'Free Size', color_rec.cname, color_rec.chex, 12 + floor(random()*15)::int)
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- w9: Sage, Ivory, Sky Blue
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Sage','#aebfa0'),('Ivory','#efe6d4'),('Sky Blue','#9db9dd')) AS t(cname, chex) LOOP
      full_sku := 'VLV-W9-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_w9', full_sku, size_val, color_rec.cname, color_rec.chex, 15 + floor(random()*20)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- w10: Rose, Emerald, Black
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Rose','#d96f7f'),('Emerald','#14664a'),('Black','#171310')) AS t(cname, chex) LOOP
      full_sku := 'VLV-W10-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_w10', full_sku, size_val, color_rec.cname, color_rec.chex, 10 + floor(random()*20)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- w11: Wine, Maroon, Emerald (lehenga)
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Wine','#571227'),('Maroon','#7a1f3d'),('Emerald','#14664a')) AS t(cname, chex) LOOP
      full_sku := 'VLV-W11-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_w11', full_sku, size_val, color_rec.cname, color_rec.chex, 5 + floor(random()*10)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- w12: Black, Ivory, Rose
  FOR size_val IN SELECT unnest(ARRAY['XS','S','M','L','XL','XXL']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Black','#171310'),('Ivory','#efe6d4'),('Rose','#d96f7f')) AS t(cname, chex) LOOP
      full_sku := 'VLV-W12-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_w12', full_sku, size_val, color_rec.cname, color_rec.chex, 20 + floor(random()*30)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- ====== KIDS ======
  -- k1: Sky Blue, Mustard, Sage (kids sizes)
  FOR size_val IN SELECT unnest(ARRAY['2Y','4Y','6Y','8Y','10Y','12Y','14Y']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Sky Blue','#9db9dd'),('Mustard','#d9a425'),('Sage','#aebfa0')) AS t(cname, chex) LOOP
      full_sku := 'VLV-K1-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_k1', full_sku, size_val, color_rec.cname, color_rec.chex, 25 + floor(random()*30)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- k2: Ivory, Maroon
  FOR size_val IN SELECT unnest(ARRAY['2Y','4Y','6Y','8Y','10Y','12Y','14Y']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Ivory','#efe6d4'),('Maroon','#7a1f3d')) AS t(cname, chex) LOOP
      full_sku := 'VLV-K2-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_k2', full_sku, size_val, color_rec.cname, color_rec.chex, 15 + floor(random()*25)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- k3: Blush Pink, Mustard
  FOR size_val IN SELECT unnest(ARRAY['2Y','4Y','6Y','8Y','10Y','12Y','14Y']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Blush Pink','#e8b4b8'),('Mustard','#d9a425')) AS t(cname, chex) LOOP
      full_sku := 'VLV-K3-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_k3', full_sku, size_val, color_rec.cname, color_rec.chex, 20 + floor(random()*25)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- k4: Emerald, Rose
  FOR size_val IN SELECT unnest(ARRAY['2Y','4Y','6Y','8Y','10Y','12Y','14Y']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Emerald','#14664a'),('Rose','#d96f7f')) AS t(cname, chex) LOOP
      full_sku := 'VLV-K4-' || upper(left(color_rec.cname,3)) || '-' || size_val;
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_k4', full_sku, size_val, color_rec.cname, color_rec.chex, 12 + floor(random()*18)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  -- k5: Beige, Sky Blue (baby sizes)
  FOR size_val IN SELECT unnest(ARRAY['0-6M','6-12M','12-18M','18-24M']) LOOP
    FOR color_rec IN SELECT * FROM (VALUES ('Beige','#d8cbb0'),('Sky Blue','#9db9dd')) AS t(cname, chex) LOOP
      full_sku := 'VLV-K5-' || upper(left(color_rec.cname,3)) || '-' || replace(size_val, '-', '');
      INSERT INTO public.product_variants (product_id, sku, size, color_name, color_hex, stock)
      VALUES ('p_k5', full_sku, size_val, color_rec.cname, color_rec.chex, 30 + floor(random()*40)::int)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

END $$;

-- Summary: ~450+ variants generated across 28 products
