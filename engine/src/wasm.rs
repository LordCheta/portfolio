//! The boundary with JavaScript: plain integers in and out, plus one pointer
//! to the hashes of the current round. No bindings generator needed.

use crate::{challenger, verify_step, Dispute, Op, ARITY};
use std::cell::RefCell;

thread_local! {
    static GAME: RefCell<Dispute> = RefCell::new(Dispute::new(1));
    /// The first four bytes of each hash: published, then the watcher's own.
    static VIEW: RefCell<[u8; ARITY * 8]> = const { RefCell::new([0; ARITY * 8]) };
}

fn game<T>(f: impl FnOnce(&mut Dispute) -> T) -> T {
    GAME.with(|g| f(&mut g.borrow_mut()))
}

#[no_mangle]
pub extern "C" fn start(seed: u32) {
    game(|g| *g = Dispute::new(seed));
}

/// The seat that will challenge, or -1 if everyone was bought.
#[no_mangle]
pub extern "C" fn find_challenger(others: u32, bought: u32) -> i32 {
    challenger(others, bought).map_or(-1, |seat| seat as i32)
}

/// Plays one round and returns the section the watcher picked, or -1.
#[no_mangle]
pub extern "C" fn publish(section: u32) -> i32 {
    game(|g| {
        let picked = g.publish(section as usize);
        VIEW.with(|v| {
            let mut v = v.borrow_mut();
            for i in 0..ARITY {
                v[i * 4..i * 4 + 4].copy_from_slice(&g.published[i][..4]);
                let j = (ARITY + i) * 4;
                v[j..j + 4].copy_from_slice(&g.own[i][..4]);
            }
        });
        picked.map_or(-1, |p| p as i32)
    })
}

#[no_mangle]
pub extern "C" fn hashes_ptr() -> *const u8 {
    VIEW.with(|v| v.borrow().as_ptr())
}

#[no_mangle]
pub extern "C" fn lo() -> u32 {
    game(|g| g.lo as u32)
}

#[no_mangle]
pub extern "C" fn len() -> u32 {
    game(|g| g.len as u32)
}

fn last(f: impl FnOnce(Op, u32, u32) -> u32) -> u32 {
    game(|g| {
        g.last_step()
            .map_or(0, |(op, before, after)| f(op, before, after))
    })
}

/// 0 add, 1 xor, 2 multiply, 3 rotate left.
#[no_mangle]
pub extern "C" fn step_op() -> u32 {
    last(|op, _, _| match op {
        Op::Add(_) => 0,
        Op::Xor(_) => 1,
        Op::Mul(_) => 2,
        Op::Rotl(_) => 3,
    })
}

#[no_mangle]
pub extern "C" fn step_operand() -> u32 {
    last(|op, _, _| match op {
        Op::Add(n) | Op::Xor(n) | Op::Mul(n) | Op::Rotl(n) => n,
    })
}

#[no_mangle]
pub extern "C" fn step_before() -> u32 {
    last(|_, before, _| before)
}

#[no_mangle]
pub extern "C" fn step_claimed() -> u32 {
    last(|_, _, claimed| claimed)
}

#[no_mangle]
pub extern "C" fn step_actual() -> u32 {
    last(|op, before, _| op.run(before))
}

/// 1 if Bitcoin accepts the claimed step, 0 if it rejects it.
#[no_mangle]
pub extern "C" fn step_accepted() -> u32 {
    last(|op, before, claimed| verify_step(op, before, claimed) as u32)
}
