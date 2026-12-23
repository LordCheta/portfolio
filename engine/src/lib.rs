//! A simplified BitVMX dispute, small enough to play.
//!
//! An operator claims bridge funds by saying "this program ran and accepted my
//! claim". The run is 4,096 steps long. Every step is folded into a SHA-256
//! hash chain, so two parties who disagree about any step disagree about every
//! hash after it. A watcher uses that to narrow the disagreement, eight ways at
//! a time, until one instruction is left, and one instruction is cheap enough
//! for Bitcoin to check.
//!
//! The watcher never learns where the lie is. It only compares hashes.

mod wasm;

use sha2::{Digest, Sha256};

pub const STEPS: usize = 4096;
/// Sections per round. 8^4 = 4,096, so four rounds isolate one step.
pub const ARITY: usize = 8;

pub type Hash = [u8; 32];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Op {
    Add(u32),
    Xor(u32),
    Mul(u32),
    Rotl(u32),
}

impl Op {
    pub fn run(self, state: u32) -> u32 {
        match self {
            Op::Add(n) => state.wrapping_add(n),
            Op::Xor(n) => state ^ n,
            Op::Mul(n) => state.wrapping_mul(n),
            Op::Rotl(n) => state.rotate_left(n),
        }
    }
}

/// The program both sides run. Any fixed program would do.
pub fn program(seed: u32) -> Vec<Op> {
    let mut x = seed | 1;
    (0..STEPS)
        .map(|_| {
            // xorshift32
            x ^= x << 13;
            x ^= x >> 17;
            x ^= x << 5;
            let n = (x >> 8) % 997 + 2;
            match x % 4 {
                0 => Op::Add(n),
                1 => Op::Xor(n),
                2 => Op::Mul(n | 1),
                _ => Op::Rotl(n % 31 + 1),
            }
        })
        .collect()
}

fn link(previous: &Hash, state: u32) -> Hash {
    let mut h = Sha256::new();
    h.update(previous);
    h.update(state.to_le_bytes());
    h.finalize().into()
}

/// An honest run: `states[i]` and `hashes[i]` are the values after `i` steps.
pub struct Trace {
    pub states: Vec<u32>,
    pub hashes: Vec<Hash>,
}

impl Trace {
    pub fn run(program: &[Op], seed: u32) -> Self {
        let mut states = vec![seed];
        let mut hashes = vec![link(&[0; 32], seed)];
        for (i, op) in program.iter().enumerate() {
            states.push(op.run(states[i]));
            hashes.push(link(&hashes[i], states[i + 1]));
        }
        Trace { states, hashes }
    }
}

/// The watcher's whole strategy: the first published hash that differs from
/// its own marks the section where the two runs parted ways.
pub fn first_disagreement(published: &[Hash], own: &[Hash]) -> Option<usize> {
    published.iter().zip(own).position(|(a, b)| a != b)
}

/// The final check, the only part that needs Bitcoin: both sides agree on the
/// state before the step, so run that step and compare.
pub fn verify_step(op: Op, before: u32, claimed_after: u32) -> bool {
    op.run(before) == claimed_after
}

pub struct Dispute {
    program: Vec<Op>,
    honest: Trace,
    /// Both sides agree at `lo` and disagree at `lo + len`.
    pub lo: usize,
    pub len: usize,
    pub round: u32,
    pub published: [Hash; ARITY],
    pub own: [Hash; ARITY],
}

impl Dispute {
    pub fn new(seed: u32) -> Self {
        let program = program(seed);
        let honest = Trace::run(&program, seed);
        Dispute {
            program,
            honest,
            lo: 0,
            len: STEPS,
            round: 0,
            published: [[0; 32]; ARITY],
            own: [[0; 32]; ARITY],
        }
    }

    pub fn finished(&self) -> bool {
        self.len == 1
    }

    /// The cheat publishes one hash per section, telling the truth up to
    /// `section` and lying from there on. Returns the section the watcher
    /// picks from the hashes alone.
    pub fn publish(&mut self, section: usize) -> Option<usize> {
        if self.finished() || section >= ARITY {
            return None;
        }
        let width = self.len / ARITY;
        for i in 0..ARITY {
            let end = self.lo + width * (i + 1);
            self.own[i] = self.honest.hashes[end];
            self.published[i] = if i < section {
                self.own[i]
            } else {
                // A made-up history: some state other than the true one.
                link(&self.own[i], self.round + 1)
            };
        }
        let picked = first_disagreement(&self.published, &self.own)?;
        self.lo += width * picked;
        self.len = width;
        self.round += 1;
        Some(picked)
    }

    /// The single step left: (instruction, agreed state before, claimed after).
    pub fn last_step(&self) -> Option<(Op, u32, u32)> {
        if !self.finished() {
            return None;
        }
        let op = self.program[self.lo];
        let before = self.honest.states[self.lo];
        // The cheat needs any result except the real one.
        Some((op, before, op.run(before).wrapping_add(1)))
    }
}

/// Seats 0..n are the other operators; a set bit means that one was bought.
/// The claim is challenged if anyone is left who will speak up.
pub fn challenger(others: u32, bought: u32) -> Option<u32> {
    (0..others).find(|seat| bought & (1 << seat) == 0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_possible_lie_is_caught() {
        for lie in 0..STEPS {
            let mut d = Dispute::new(2024);
            for shift in [9, 6, 3, 0] {
                let section = (lie >> shift) & 7;
                assert_eq!(d.publish(section), Some(section));
            }
            assert!(d.finished());
            assert_eq!(d.lo, lie);
            let (op, before, claimed) = d.last_step().unwrap();
            assert!(!verify_step(op, before, claimed));
        }
    }

    #[test]
    fn an_honest_run_survives_every_check() {
        let program = program(7);
        let trace = Trace::run(&program, 7);
        assert_eq!(first_disagreement(&trace.hashes, &trace.hashes), None);
        for (i, op) in program.iter().enumerate() {
            assert!(verify_step(*op, trace.states[i], trace.states[i + 1]));
        }
    }

    #[test]
    fn one_changed_step_changes_every_later_hash() {
        let program = program(7);
        let good = Trace::run(&program, 7);
        let mut hash = good.hashes[100];
        hash = link(&hash, good.states[101].wrapping_add(1));
        assert_ne!(hash, good.hashes[101]);
        for i in 102..=STEPS {
            hash = link(&hash, good.states[i]);
            assert_ne!(hash, good.hashes[i]);
        }
    }

    #[test]
    fn one_honest_operator_is_enough() {
        for bought in 0..0b111 {
            assert!(challenger(3, bought).is_some());
        }
        assert_eq!(challenger(3, 0b111), None);
        assert_eq!(challenger(3, 0b011), Some(2));
    }

    #[test]
    fn a_finished_dispute_rejects_more_rounds() {
        let mut d = Dispute::new(1);
        assert_eq!(d.publish(8), None);
        for _ in 0..4 {
            assert!(d.publish(7).is_some());
        }
        assert_eq!(d.lo, STEPS - 1);
        assert_eq!(d.publish(0), None);
    }
}
