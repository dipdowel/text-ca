# Rust/Graph1 WASM Template

Minimal template for a WASM-project in TypeScript + Rust & Graph1 

## Quick Start
### Basic case
```bash
# Check dependencies
./check-deps                  # Verify all required tools are installed

# Build and serve
./wasm-dev                    # Dev build + watch + dev server on :8080 (default)
./wasm-release                # Make a production build + serve it locally on :8080 (default)
```

### Extra cases
```bash
./wasm-dev --release          # Same as above, but produce a WASM build optimized for production
./wasm-dev --no-watch         # Dev build + server only (no watching)
```

- The `wasm-dev` script includes watch mode by default, monitoring both Rust and TypeScript files for changes.
- Use `./wasm-dev --no-watch`to disable file watching
- Use `./wasm-dev --release` to build, watch, and serve production-optimized code.


## Project Structure

```
src/                         # Rust part of the app, used to produce WASM code
  │
web-files/                   
  ├── src/                   # Web application source files (TypeScript, HTML, CSS)   
  │   ├── ts/                # TypeScript source files
  ├── tools/                 
  │   └── hot-reload/        # Simple hot-reload solution for development
  ├── package.json           # npm run {build,watch}
  └── tsconfig.json          
pkg/                         # Build output (gitignored)
```

## Rust ↔ JS Interop

See `src/lib.rs` for Graph1 integration and `web-files/src/app.ts` for TypeScript usage. 
Key functions: `init_state()` and `update_frame()`.

## Configuration

**Change server port** (`config.sh`):
```bash
DEV_SERVER_PORT=8080  →  DEV_SERVER_PORT=3000
```

**Add web-sys features** (`Cargo.toml`):
```toml
web-sys = { 
    version = "0.3", 
    features = ["console", "Window", "CanvasRenderingContext2d"] 
}
```

## Build Optimization
Already configured in `Cargo.toml`:
- `opt-level = 's'` - Size optimization
- `lto = true` - Link-time optimization  
- `wasm-opt = ["-Oz"]` - Aggressive size reduction

## Deployment
Upload the content of `pkg/` directory  to your server

## See Also
- [Graph1 library](https://github.com/dipdowel/graph1/)
- [Graph1 demos and tutorials](https://graph1.codument.com)
- [wasm-bindgen Guide](https://rustwasm.github.io/wasm-bindgen/)
- [web-sys API](https://rustwasm.github.io/wasm-bindgen/api/web_sys/)


