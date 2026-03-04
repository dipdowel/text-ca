use graph1::primitives::neighborhood::NeighborhoodType;
use graph1::primitives::point::Point;
use graph1::utils::field::discrete_rule_field::{BoundaryPolicy, DiscreteRuleField};

pub fn averaging_rule(
    grid: &DiscreteRuleField<u32, f64>,
    cell_coords: Point<usize>,
    neighborhood_type: NeighborhoodType,
    _boundary_policy: BoundaryPolicy,
    climate: Option<&f64>,
) -> u32 {
/*
    let cell_color = grid.get_cell(cell_coords).map(|c| c.state).unwrap_or(0x00_00_00_ff);
    let cell_r = ((cell_color >> 24) & 0xff) as f64;
    let cell_g = ((cell_color >> 16) & 0xff) as f64;
    let cell_b = ((cell_color >> 8) & 0xff) as f64;

    let neighbors = grid.get_neighbors(cell_coords, neighborhood_type);

    // Sum only the red channel from neighbors
    let (sum_r, count) = neighbors
        .iter()
        .filter_map(|&coord| grid.get_cell(coord))
        .fold((0u64, 0u64), |(sr, n), cell| {
            (sr + ((cell.state >> 24) & 0xff) as u64, n + 1)
        });

    if count == 0 {
        return cell_color;
    }


    let neigh_r = (sum_r as f64 / count as f64);

    // Blend only the red channel; G and B come purely from the cell itself
    let blend = |cell: f64, neigh: f64| -> u32 {
        ((cell + neigh) / 2.0).clamp(0.0, 255.0).round() as u32
    };

    let r = blend(cell_r, neigh_r);
    let g = cell_g.clamp(0.0, 255.0).round() as u32;
    let b = cell_b.clamp(0.0, 255.0).round() as u32;

    (r << 24) | (g << 16) | (b << 8) | 0xff

 */


    // Get the neighboring cells based on the neighborhood type (e.g., Moore, Von Neumann)
    let neighbors = grid.get_neighbors(cell_coords, neighborhood_type);

    // Sum RGB channels independently for valid neighboring cells.
    let (sum_r, sum_g, sum_b, count) = neighbors
        .iter()
        .filter_map(|&coord| grid.get_cell(coord))
        .fold((0u64, 0u64, 0u64, 0u64), |(sr, sg, sb, n), cell| {
            let color = cell.state;
            (
                sr + ((color >> 24) & 0xff) as u64,
                sg + ((color >> 16) & 0xff) as u64,
                sb + ((color >> 8) & 0xff) as u64,
                n + 1,
            )
        });

    if count == 0 {
        return 0x00_00_00_ff;
    }

    let mut world_scale = *climate.unwrap_or(&2.0);
    world_scale = world_scale * 2.0;

    let avg_channel = |sum: u64| -> f64 {
        // (sum as f64 / count as f64) * world_scale
        (sum as f64 / count as f64)
    };

    let neigh_r = avg_channel(sum_r);
    let neigh_g = avg_channel(sum_g);
    let neigh_b = avg_channel(sum_b);


    // Blend neighbor average with the cell's own color
    let cell_color = grid.get_cell(cell_coords).map(|c| c.state).unwrap_or(0x00_00_00_ff);
    let cell_r = ((cell_color >> 24) & 0xff) as f64;
    let cell_g = ((cell_color >> 16) & 0xff) as f64;
    let cell_b = ((cell_color >> 8) & 0xff) as f64;

    let blend = |cell: f64, neigh: f64| -> u32 {
        ((cell + neigh) / world_scale).clamp(0.0, 255.0).round() as u32
    };

        let r = blend(cell_r, neigh_r);
        let g = blend(cell_g, neigh_g);
        let b = blend(cell_b, neigh_b);


    // let r = blend(neigh_r, neigh_r);
    // let g = blend(neigh_g, neigh_g);
    // let b = blend(neigh_b, neigh_b);

    (r << 24) | (g << 16) | (b << 8) | 0xff
}



// NB: DO NOT REMOVE THE COMMENTED CODE BELOW!
/*
 // Get the neighboring cells based on the neighborhood type (e.g., Moore, Von Neumann)
    let neighbors = grid.get_neighbors(cell_coords, neighborhood_type);

    // Sum RGB channels independently for valid neighboring cells.
    let (sum_r, sum_g, sum_b, count) = neighbors
        .iter()
        .filter_map(|&coord| grid.get_cell(coord))
        .fold((0u64, 0u64, 0u64, 0u64), |(sr, sg, sb, n), cell| {
            let color = cell.state;
            (
                sr + ((color >> 24) & 0xff) as u64,
                sg + ((color >> 16) & 0xff) as u64,
                sb + ((color >> 8) & 0xff) as u64,
                n + 1,
            )
        });

    if count == 0 {
        return 0x00_00_00_ff;
    }

    let world_scale = *world_variable.unwrap_or(&1.0);

    let avg_channel = |sum: u64| -> f64 {
        (sum as f64 / count as f64) * world_scale
    };

    let neigh_r = avg_channel(sum_r);
    let neigh_g = avg_channel(sum_g);
    let neigh_b = avg_channel(sum_b);

    // Blend neighbor average with the cell's own color
    let cell_color = grid.get_cell(cell_coords).map(|c| c.state).unwrap_or(0x00_00_00_ff);
    let cell_r = ((cell_color >> 24) & 0xff) as f64;
    let cell_g = ((cell_color >> 16) & 0xff) as f64;
    let cell_b = ((cell_color >> 8) & 0xff) as f64;

    let blend = |cell: f64, neigh: f64| -> u32 {
        ((cell + neigh) / 2.0).clamp(0.0, 255.0).round() as u32
    };

    let r = blend(cell_r, neigh_r);
    let g = blend(cell_g, neigh_g);
    let b = blend(cell_b, neigh_b);

    (r << 24) | (g << 16) | (b << 8) | 0xff
 */