use crate::global_consts::{
    FIELD_HEIGHT, FIELD_WIDTH, INITIAL_NUCLEI_COUNT, MAX_NUCLEI_COUNT,
};
use crate::world::rules::averaging_rule;
use graph1::primitives::math::MinMax;
use graph1::primitives::neighborhood::NeighborhoodType;
use graph1::primitives::plane::Dimensions2d;
use graph1::utils::field::discrete_rule_field::{BoundaryPolicy, DiscreteRuleField, RuleSet};
use graph1::utils::math::rng::XorShiftRng;

pub struct FieldThreeState {
    pub field: DiscreteRuleField<u32, f64>,
    pub hue: f64,
    pub contrast: f64,
    pub brightness: f64,
    pub tint: u32,
    pub vibrance: f64,
    pub text_dimensions:Dimensions2d,

    pub climate: f64
}

// Configure the user data for Bouncy demo
pub struct StageState {
    pub field_three: FieldThreeState,
}

impl<'a> Default for StageState {
    fn default() -> Self {
        StageState {
            field_three: get_field_three_state(),
        }
    }
}

pub fn get_field_three_state<'a>() -> FieldThreeState {
    let mut field = DiscreteRuleField::new_simple(
        Dimensions2d::new(FIELD_WIDTH, FIELD_HEIGHT),
        // 0xbb_77_aa_ff,
        0xff_00_ff_ff,
        BoundaryPolicy::Clamp,
        RuleSet::new(NeighborhoodType::Immediate, averaging_rule), // Morphology type 3
        NeighborhoodType::Immediate,
    )
    .expect("Failed to create field");

    field.update_config.update_whole_field = true;

    // let mut rng: XorShiftRng = XorShiftRng::default();



    // TODO: check which fields can be removed
    FieldThreeState {
        field,
        hue: 0.0,
        contrast: 1.0,
        brightness: 100.0,
        tint: 0xff_ff_ff_ff,
        vibrance: 0.0,
        text_dimensions: Dimensions2d::default(),
        climate: 1.0,
    }
}
