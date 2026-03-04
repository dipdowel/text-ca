# TODO for Rust/Graph1 WASM Template

## Test `check-deps`
Checkout this repo in a new clean virtual machine and run `check-deps` to see
whether it gives correct instructions for installing missing dependencies.

## Graph1 version
**TODO:** Automate updating the Graph1 version in `Cargo.toml`! 

## Window size
Currently, the window dimensions are hardcoded in `src/global_consts.rs`, that's not too flexible. 
**TODO:**  Consider updating `init()` in `src/lib.rs` to `init(width: u32, height: u32)` 
and pass these values from TypeScript during initialization.

