update lots
set bag_weight_kg = round((remaining_kg / remaining_bags)::numeric, 3)
where remaining_bags > 0
  and remaining_kg > 0
  and abs(remaining_kg - remaining_bags * bag_weight_kg) > 0.01;
