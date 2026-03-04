use graph1::primitives::math::Displacement;
use graph1::primitives::plane::{Dimensions2d, RectArea};
use graph1::primitives::point::POINT_ZERO;

/// Width of the window, in pixels
pub const WIN_WIDTH: u32 = 1024;
/// Height of the window, in pixels
pub const WIN_HEIGHT: u32 = 768;
/// Framebuffer size, in pixels (u32)
pub const BUF_LEN: usize = (WIN_WIDTH * WIN_HEIGHT) as usize;
/// Framebuffer size, in bytes
pub const BUF_SIZE_BYTES: usize = BUF_LEN * 4;

/////////////////////////////////////////////////////////////////////////////////
pub const CELL_SIZE: u32 = 2;
pub const CELL_SPACING: u32 = 1;
pub const FIELD_WIDTH: usize = (WIN_WIDTH / (CELL_SIZE + CELL_SPACING)) as usize;
pub const FIELD_HEIGHT: usize = (WIN_HEIGHT / (CELL_SIZE + CELL_SPACING)) as usize;


pub const INITIAL_NUCLEI_COUNT: usize = 1;
pub const MAX_NUCLEI_COUNT: usize = 512;

pub const WHITE: u32 = 0xff_ff_ff_ff;
pub const BLACK: u32 = 0x00_00_00_ff;
pub const OSC_CELL_COLOR: u32 = 0xf0_da_3f_ff;


pub const FIELD_SIZE: Dimensions2d = Dimensions2d {
    w: FIELD_WIDTH as u32,
    h: FIELD_HEIGHT as u32,
};

pub const FIELD_PIXEL_AREA: RectArea<u32> = RectArea {
    top_left: POINT_ZERO,
    dimensions: Dimensions2d {
        w: FIELD_WIDTH as u32,
        h: FIELD_HEIGHT as u32,
    },
    color: None,
};

pub const CELL_DISPLACEMENT: Displacement<u8> = Displacement { dx: 1, dy: 1 };
