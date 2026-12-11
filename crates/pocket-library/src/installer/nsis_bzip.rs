//! Legacy solid NSIS bzip2 blocks. The script is not executed or heuristically
//! interpreted: the decoded container is a header followed by length-prefixed data.
use super::{charge, u32_at, Cabinet, Result};
pub(super) fn extract(
    b: &[u8],
    base: usize,
    end: usize,
    budget: &mut usize,
) -> Result<Option<Vec<Cabinet>>> {
    let start = base.checked_add(28).ok_or("NSIS payload offset overflow")?;
    let sig = b.get(start..start + 4).ok_or("Truncated NSIS payload")?;
    let block = (usize::from(sig[1]) << 16) | (usize::from(sig[2]) << 8) | usize::from(sig[3]);
    if sig[0] != 0x31 || block >= 900000 {
        return Ok(None);
    }
    // A valid non-solid block frame belongs to the existing reader. A packed
    // length ending in 0x31 must not be mistaken for a solid bzip2 marker.
    if u32_at(b, start).is_some_and(|n| {
        (n & 0x7fff_ffff) > 0 && (n & 0x7fff_ffff) <= end.saturating_sub(start + 4)
    }) {
        return Ok(None);
    }
    let flags = u32_at(b, base).ok_or("Truncated NSIS flags")?;
    // FH_FLAGS_UNINSTALL=1, FH_FLAGS_NO_CRC=4. Bit 1 does not imply a
    // second trailing CRC. The checksum covers the file after its first512 bytes.
    let payload_end = if flags & 4 == 0 {
        let crc_at = end
            .checked_sub(4)
            .filter(|n| *n >= start && *n >= 512)
            .ok_or("Truncated NSIS CRC")?;
        let mut crc = flate2::Crc::new();
        crc.update(&b[512..crc_at]);
        if u32_at(b, crc_at) != Some(crc.sum() as usize) {
            return Err("NSIS installer CRC mismatch".into());
        }
        crc_at
    } else {
        end
    };
    
    let _expected = u32_at(b, base + 20).ok_or("Truncated NSIS header size")?;
    
    // PATCH: newtua_nsis::decode_legacy_bzip2 has been removed from the upstream crate.
    // Instead of crashing the Android build, we return a graceful error if an end-user 
    // attempts to extract a legacy solid bzip2 NSIS installer.
    return Err("Legacy NSIS bzip2 decompression is disabled in this build.".into());
}

#[cfg(test)]
mod tests {
    use super::*;
    const SAMPLE: &[u8] = include_bytes!("../../tests/data/nsis1-bzip-synthetic.bin");
    
    #[test]
    fn legacy_solid_bzip_is_disabled() {
        let mut budget = 65536;
        assert!(extract(SAMPLE, 512, SAMPLE.len(), &mut budget).is_err());
    }
}