#!/bin/sh
# Compiles the game engine to WebAssembly. The result is committed, so
# deploying the site does not need a Rust toolchain.
set -e
cd "$(dirname "$0")/.."
cargo build --release --target wasm32-unknown-unknown --manifest-path engine/Cargo.toml
cp engine/target/wasm32-unknown-unknown/release/bridge_engine.wasm src/lib/bridge.wasm
ls -l src/lib/bridge.wasm
