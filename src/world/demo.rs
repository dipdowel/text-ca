use crate::global_consts::{
    BLACK, CELL_DISPLACEMENT, CELL_SIZE, FIELD_HEIGHT, FIELD_PIXEL_AREA, FIELD_SIZE, FIELD_WIDTH,
    MAX_NUCLEI_COUNT, OSC_CELL_COLOR, WHITE,
};
use crate::user_data::StageState;
use graph1::buffer_op::color::cheap::{
    color_transform_buffer, Brightness, ColorTransform, ColorTransformType, Contrast, Hue, Tint,
    Vibrance,
};
use std::ops::Sub;

use graph1::buffer_op::scale;
use graph1::core::context::GraphContext;
use graph1::primitives::math::{GridCoord, MinMax};

use crate::utils::console_log;
use graph1::primitives::point::{Point, POINT_ZERO};
use graph1::text::font::{PixelFont, Spacing};
use graph1::text::font_embedder::{instantiate_embedded_font, EmbeddedFonts};
use graph1::text::printer;
use graph1::text::printer::Align;
use graph1::utils::clear_screen;
use graph1::utils::color::palettes::RetroNeon;
use graph1::utils::math::oscillator;

fn init(ctx: &mut GraphContext<StageState>) {
    ctx.win.background_color = 0x00_00_00_ff;
    clear_screen(ctx);

    //==============================================================================================

    /*
    pub fn new(
        font_image_buf: Vec<u32>,
        img_dimensions: Dimensions2d,
        char_order: String,
        default_char: char,
        spacing: Spacing,
        glyph_widths_px: HashMap<char, u8>,
        _src_kerning_px: u8,
        meta: PixelFontMeta,
    ) -> Self {
     */

    ctx.set_active_frame_buf(1)
        .expect("Failed to set active frame buffer to 1");

    clear_screen(ctx);

    // let text_font: PixelFont = PixelFont::new(
    let font = instantiate_embedded_font(
        EmbeddedFonts::MatriksUaxactun,
        3,
        Some(Spacing {
            kerning_px: 4,
            leading_px: 2,
        }),
        None,
    );

    // let text_start_point = ctx.win.center.clone().sub(Point::new(100,100));
    let text_start_point = Point::new(0, 0);

    let title_font_props: printer::ColorProperties = printer::ColorProperties {
        color: Some(WHITE),
        color_transformer: None,
        data: None,
    };

    let text_dimensions = printer::print(
        ctx,
        &text_start_point,
        &font,
        &title_font_props,
        &["Hey there!"],
        Align::Left,
    );

    ctx.user_data.field_three.text_dimensions = text_dimensions;

    // set the active frame buffer back to 0
    ctx.set_active_frame_buf(0)
        .expect("Failed to set active frame buffer to 0");

    //==============================================================================================
}
fn set_cell_color(ctx: &mut GraphContext<StageState>, x: usize, y: usize, color: u32) {
    ctx.user_data
        .field_three
        .field
        .set_cell(GridCoord::new(x, y), color)
        .expect("Failed to set cell #1");
}

const COLORS: &[u32] = &[

    RetroNeon::MAGENTA_GLOW,
    WHITE,
    // RetroNeon::NEON_MINT,
    RetroNeon::FUCHSIA_BLAZE ,
    BLACK,
    RetroNeon::CYBERPUNK_FUCHSIA,
    WHITE,
    RetroNeon::HOT_PINK,
    BLACK,
    RetroNeon::NEON_PINK,
    WHITE,
    RetroNeon::FUCHSIA_BLAZE,
    BLACK,
    RetroNeon::NEON_PLUM ,

];


const BG_COLORS: &[u32] = &[
    RetroNeon::NEON_PLUM,
    RetroNeon::DARK_PURPLE ,
    RetroNeon::DEEP_SPACE_BLUE ,
    RetroNeon::PULSING_PURPLE,
    RetroNeon::NEON_CORAL

];


pub fn render_frame(ctx: &mut GraphContext<StageState>) {
    let frame_count = ctx.frame_count;
    // console_log(&format!("Rendering frame {}", frame_count));
    if frame_count == 0 {
        init(ctx);
    }


    let color = BG_COLORS[(frame_count  % BG_COLORS.len() as usize) as usize];
    if frame_count % 1 == 0 {
        // let osc_value = oscillator::sine(frame_count as f64 / 60.0, 0.0, MAX_NUCLEI_COUNT as f64);
        // let color = OSC_CELL_COLOR + ((osc_value as u32) << 24);
        // set_cell_color(ctx, 100, 100, color);


        // let color = RetroNeon::CYBERPUNK_FUCHSIA;

        for _ in 0..600 {
        let x_offset = ctx.rng.get_u32(&MinMax::new(30,310));
        let y_offset =ctx.rng.get_u32(&MinMax::new(30,230));
        set_cell_color(ctx, x_offset as usize, y_offset as usize, color);
        // set_cell_color(ctx, x_offset as usize+1, y_offset as usize, color);
        // set_cell_color(ctx, x_offset as usize, y_offset as usize+1, color);
        // set_cell_color(ctx, x_offset as usize+1, y_offset as usize+1, color);
        }
    }
    let field_dims = ctx.user_data.field_three.field.dimensions();
    let t = frame_count as f64 * 0.01; // speed factor
    let cx = field_dims.w as f64 / 2.0; // center x
    let cy = field_dims.h as f64 / 2.0; // center x
    // let cy = 200.0_f64; // center y
    // let rx = 80.0_f64;  // horizontal radius
    // let ry = 40.0_f64;  // vertical radius

    let rx = field_dims.w as f64 / 2.5;
    let ry = field_dims.h as f64/ 2.5;


    let x = (cx + rx * t.cos()) as usize;
    let y = (cy + ry * t.sin()) as usize;

    let color = WHITE;


    set_cell_color(ctx, x , y , color);
    set_cell_color(ctx, x +1, y , color);
    set_cell_color(ctx, x , y +1, color);
    set_cell_color(ctx, x +1, y +1, color);










    //==========================================================================================
    // Render the field
    //==========================================================================================

    // Get color transformation values from context (set by JavaScript)
    let mut field_pixels = ctx.user_data.field_three.field.cell_states();
    let hue = ctx.user_data.field_three.hue;
    let contrast = ctx.user_data.field_three.contrast;
    let brightness = ctx.user_data.field_three.brightness;
    let tint = ctx.user_data.field_three.tint;
    let vibrance = ctx.user_data.field_three.vibrance;

    // Apply all color transformations in a single pass
    let transform = ColorTransform::new(vec![
        ColorTransformType::Hue(Hue::from_turns(hue as f32)),
        ColorTransformType::Contrast(Contrast::from_f32(contrast as f32)),
        ColorTransformType::Brightness(Brightness::from_percent(brightness as i32)),
        ColorTransformType::Tint(Tint::from(tint)),
        ColorTransformType::Vibrance(Vibrance::from_f32(vibrance as f32)),
    ]);
    color_transform_buffer(&mut field_pixels, transform);



    // ===========================================================================================

    let text_dimensions = ctx.user_data.field_three.text_dimensions.clone();
    ctx.set_active_frame_buf(1)
        .expect("Failed to set active frame buffer to 1");

    let x_offset = ctx.rng.get_u32(&MinMax::new(0,2));
    let y_offset =ctx.rng.get_u32(&MinMax::new(0,2));

    let x_offset = -14;
    let y_offset =10;

    let dst_offset: Point<usize> = Point::new(100 + x_offset, 100 + y_offset).convert();

    let dst_color = COLORS[(frame_count/10  % COLORS.len() as usize) as usize];


        for y in 0..text_dimensions.h {
            for x in 0..text_dimensions.w {
                let font_pixel = ctx.get_pixel(x, y).expect("Failed to get pixel idx");
                if font_pixel != BLACK {
                    ctx.user_data
                        .field_three
                        .field
                        .set_cell(
                            GridCoord::new(dst_offset.x + x as usize, dst_offset.y + y as usize),
                            dst_color,
                        )
                        .expect("Failed to set cell #1");
                }
            }
        }
    if frame_count % 10 == 0 { }

    ctx.set_active_frame_buf(0)
        .expect("Failed to set active frame buffer to 0");

    // ===========================================================================================


    // Scale the field pixels up to the frame buffer size and copy them to the frame buffer
    scale::up::sparse::to_another_buf(
        &field_pixels,
        &FIELD_SIZE,
        &FIELD_PIXEL_AREA,
        &mut ctx.frame_buf,
        &ctx.win.dimensions,
        &POINT_ZERO,
        CELL_SIZE,
        &CELL_DISPLACEMENT,
        1,
    );


    let climate = ctx.user_data.field_three.climate;
    ctx.user_data.field_three.field.update(None, Some(&climate));

    // ===========================================================================================
    //
    // let text_dimensions = ctx.user_data.field_three.text_dimensions.clone();
    // ctx.set_active_frame_buf(1)
    //     .expect("Failed to set active frame buffer to 1");
    //
    // let x_offset = ctx.rng.get_u32(&MinMax::new(0,2));
    // let y_offset =ctx.rng.get_u32(&MinMax::new(0,2));
    //
    // let x_offset = 0;
    // let y_offset =0;
    //
    // let dst_offset: Point<usize> = Point::new(100 + x_offset, 100 + y_offset).convert();
    //
    // let dst_color = COLORS[(frame_count  % COLORS.len() as usize) as usize];
    //
    // for y in 0..text_dimensions.h {
    //     for x in 0..text_dimensions.w {
    //         // let idx = (y * text_dimensions.w + x) as usize;
    //         let font_pixel = ctx.get_pixel(x, y).expect("Failed to get pixel idx");
    //         if font_pixel != BLACK {
    //             ctx.user_data
    //                 .field_three
    //                 .field
    //                 .set_cell(
    //                     GridCoord::new(dst_offset.x + x as usize, dst_offset.y + y as usize),
    //                     dst_color,
    //                 )
    //                 .expect("Failed to set cell #1");
    //         }
    //     }
    // }
    // if frame_count % 10 == 0 { }
    //
    // ctx.set_active_frame_buf(0)
    //     .expect("Failed to set active frame buffer to 0");

    // ===========================================================================================

    /* */

    //==========================================================================================
}
