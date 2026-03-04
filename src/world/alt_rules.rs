// use graph1::primitives::neighborhood::NeighborhoodType;
// use graph1::primitives::point::Point;
// use graph1::utils::field::discrete_rule_field::{BoundaryPolicy, DiscreteRuleField};
//
// pub fn averaging_rule(
//     grid: &DiscreteRuleField<u32, f64>,
//     cell_coords: Point<usize>,
//     neighborhood_type: NeighborhoodType,
//     _boundary_policy: BoundaryPolicy,
//     world_variable: Option<&f64>,
// ) -> u32 {
//     // Get the neighboring cells based on the neighborhood type (e.g., Moore, Von Neumann)
//     let neighbors = grid.get_neighbors(cell_coords, neighborhood_type);
//
//     // Sum the color channel values from all neighboring cells
//     // Colors are stored as RGBA in u32 format: 0xRRGGBBAA
//     // Using separate accumulators avoids expensive packing/unpacking in each iteration
//     let (sum_r, sum_g, sum_b) = neighbors
//         .iter()
//         // Filter out invalid coordinates and get valid cells
//         .filter_map(|&coord| grid.get_cell(coord))
//         // Extract the state (color) from each cell
//         .map(|cell| cell.state)
//         // Accumulate each channel separately using a tuple
//         .fold((0u32, 0u32, 0u32), |(r_acc, g_acc, b_acc), color| {
//             // Extract and sum red channel (bits 24-31)
//             let r = r_acc + ((color >> 24) & 0xff);
//             // Extract and sum green channel (bits 16-23)
//             let g = g_acc + ((color >> 16) & 0xff);
//             // Extract and sum blue channel (bits 8-15)
//             let b = b_acc + ((color >> 8) & 0xff);
//             (r, g, b)
//         });
//
//     // Recombine channels to match original sum format
//     let sum: u32 = (sum_r << 24) | (sum_g << 16) | (sum_b << 8) | 0xff;
//
//     // Calculate the average color value across all neighbors
//     let avg = sum as f64/ neighbors.len() as f64;
//
//     // Use the world variable as a multiplier, defaulting to 1.0 if not provided
//     let world_variable = world_variable.unwrap_or(&1.0);
//
//     // Apply the world variable multiplier and convert back to u32 color
//      (avg * *world_variable) as u32
// }
//
//
//
// /*
// Some outdated notes:
//
// // (avg * 1.01) as u32 // Chaotic weather
//     // (avg * 1.09091) as u32  // high entropy, death
//     // (avg * 1.000999) as u32  // distinct weather
//     // (avg * 1.05999) as u32  // mutations, infection, spectacular death
//     // (avg * 1.04999) as u32  // fuzzy survival
//     // (avg * 1.05399) as u32  // slow disease followed by death.
//     // (avg * 1.05399999) as u32  // fuzzy life, slow disease, death 2.
//     // (avg * 0.01399999) as u32  // weird electric bugs
//     // (avg * 0.01299999) as u32  // weird electric bugs 2
//     // (avg * 0.9) as u32  // Dark world
//     // (avg * 0.999898999991119911111) as u32  // Stormy start, slimy life
//     // (avg * 0.999898989991119911181) as u32  // Stormy start, slimy life 2
//     // (avg * 0.03399999) as u32  // weird electric bugs
//     // (avg * 1.00009091) as u32 // Enables stable 'cloudy weather'
//     // (avg * 1.00009091) as u32 // Enables 'cloudy weather'
//     // (avg * 1.00009899) as u32 // Enables 'cloudy weather'
// */