mod world {
    pub mod demo;
    pub mod rules;
}
mod global_consts;
mod user_data;
mod utils;

use crate::global_consts::{BUF_LEN, BUF_SIZE_BYTES, WIN_HEIGHT, WIN_WIDTH};

use world::demo;

use crate::user_data::StageState;
use graph1::core::context::{GraphContext, WindowContext};
use graph1::primitives::neighborhood::NeighborhoodType;
use graph1::utils::clear_screen;
use graph1::utils::color::adapters::rgba_to_abgr_unsafe;
use graph1::utils::color::palettes::RetroNeon;
use std::cell::UnsafeCell;
use wasm_bindgen::prelude::*;
use web_sys::console;

/// A wrapper to make UnsafeCell Sync in single-threaded WASM environment
struct SyncUnsafeCell<T>(UnsafeCell<T>);
unsafe impl<T> Sync for SyncUnsafeCell<T> {}

impl<T> SyncUnsafeCell<T> {
    const fn new(value: T) -> Self {
        Self(UnsafeCell::new(value))
    }

    fn get(&self) -> *mut T {
        self.0.get()
    }
}

/// JavaScript and HTML Canvas use ABGR model, hence
/// the result produced by Graph1 needs to be converted from RGBA to ABGR.
/// JS renders `CANVAS_BUF_ABGR` on the HTML canvas, not the frame buffer directly.
static CANVAS_BUF_ABGR: SyncUnsafeCell<[u32; BUF_LEN]> =
    SyncUnsafeCell::new([0xff_ff_00_ff; BUF_LEN]);

#[wasm_bindgen]
/// This data is passed back to the JS-world to render the framebuffer on a 2D-canvas.
pub struct InitStateResult {
    /// Points to the start of the frame buffer
    pub pointer: *const u32,
    /// Size of the frame buffer in bytes
    pub buf_size: usize,
    /// Width of the window
    pub width: u32,
    /// Height of the window
    pub height: u32,
}

/// A default instance of `InitStateResult`
const DEFAULT_INIT_RESULT: InitStateResult = InitStateResult {
    pointer: std::ptr::null(),
    buf_size: BUF_SIZE_BYTES,
    width: WIN_WIDTH,
    height: WIN_HEIGHT,
};

/// Global context container, maintains the state between frames
static CONTEXT_CONTAINER: SyncUnsafeCell<Option<GraphContext<StageState>>> =
    SyncUnsafeCell::new(None);

/// Initialize panic hook for better error messages in the browser console
#[cfg(debug_assertions)]
pub fn init_panic_hook() {
    console_error_panic_hook::set_once();
}

/// Initialize the WASM module
#[wasm_bindgen(start)]
pub fn init() {
    #[cfg(debug_assertions)]
    init_panic_hook();

    console::log_1(&"WASM module initialized!".into());
}

#[wasm_bindgen]
/// Initialize the WASM module:
/// 1. Create the `GraphContext` context and store it in the global container.
/// 2. Inform the JS-world on where to look for the frame buffer, what its size is, etc.
pub fn init_state(
    frame: Option<usize>,
    climate: Option<String>,
    morphology_type: Option<u8>,
    set_field:Option<Vec<u32>>,
) -> InitStateResult {
    #[cfg(debug_assertions)]
    {
        init_panic_hook();
    }

    unsafe {
        let win_ctx = WindowContext::new(
            WIN_WIDTH,
            WIN_HEIGHT,
            Some(RetroNeon::CYBER_BLUE), // background color RGBA
            Some(RetroNeon::LASER_LIME), // foreground color RGBA
        );

        // Create a context with the basic configuration
        let mut ctx: GraphContext<StageState> = GraphContext::new(win_ctx, true, 2, None, 1, None);



        ctx.frame_count = frame.unwrap_or(0);
        
        // Parse the climate string to f64, default to 1.0 if parsing fails
        let climate_value = climate
            .and_then(|s| s.parse::<f64>().ok())
            .unwrap_or(1.0);
        ctx.user_data.field_three.climate = climate_value;

        let morphology_type = morphology_type.unwrap_or(1);

        // Set the field state if provided and if it's not the first frame
        // (i.e. we are restoring some previous state, not initializing a new one)
        if set_field.is_some() && ctx.frame_count != 0 {
            ctx.user_data.field_three.field.set_field_state(&set_field.unwrap()).ok();
            ctx.win.background_color = 0x00_00_00_ff;
            clear_screen(&mut ctx);
        }

        let neighborhood_type = match morphology_type {
            1 => NeighborhoodType::Immediate,               // Morphology type 1
            2 => NeighborhoodType::Diamond { distance: 3 }, // Morphology type 2
            3 => NeighborhoodType::Diagonal,                // Morphology type 3
            4 => NeighborhoodType::Circle { radius: 3 },    // Morphology type 4
            _ => NeighborhoodType::Immediate,               // Default to morphology type 1
        };

        let mut default_rule = ctx.user_data.field_three.field.get_default_rule_set();
        default_rule.neighborhood_type = neighborhood_type;
        ctx.user_data
            .field_three
            .field
            .set_default_rule_set(default_rule);

        // Replace the old context with the new one (this drops the old context if it exists)
        *CONTEXT_CONTAINER.get() = Some(ctx);
    }

    // Update the JS-world with the details on the frame buffer
    InitStateResult {
        pointer: CANVAS_BUF_ABGR.get() as *const u32,
        ..DEFAULT_INIT_RESULT
    }
}

#[wasm_bindgen]
/// Update and render a frame
pub fn update_frame(read_field:bool, frame: usize, hue: f64, contrast: f64, brightness: f64, tint: u32, vibrance: f64)
    -> Option<Vec<u32>> {
    // don't overflow the frame counter
    if frame > usize::MAX - 1 {
        return None;
    }

    unsafe {
        if let Some(ctx) = &mut *CONTEXT_CONTAINER.get() {

            ctx.frame_count = frame;

            // Store hue value in user_data for use in rendering
            ctx.user_data.field_three.hue = hue;
            
            // Store contrast value in user_data for use in rendering
            ctx.user_data.field_three.contrast = contrast;
            
            // Store brightness value in user_data for use in rendering
            ctx.user_data.field_three.brightness = brightness;
            
            // Store tint value in user_data for use in rendering
            ctx.user_data.field_three.tint = tint;

            // Store vibrance value in user_data for use in rendering
            ctx.user_data.field_three.vibrance = vibrance;

            // console_log(&format!(">>> Rendering frame {}", frame));

            // Render the intro demo
            demo::render_frame(ctx);

            // Convert the internal RGBA buffer to ABGR and write it to `CANVAS_BUF_ABGR`.
            // JS renders `CANVAS_BUF_ABGR` on the HTML canvas, not the frame buffer.
            rgba_to_abgr_unsafe(&mut *CANVAS_BUF_ABGR.get(), &ctx.frame_buf, true);
            // rgba_to_0rgb(&mut *CANVAS_BUF_ABGR.get(), &ctx.frame_buf, 1, false);

            if read_field {
                // Return a copy of the state of the field, if requested from JS
                return Some(ctx.user_data.field_three.field.cell_states());
            }
        }
    }
    None
}
