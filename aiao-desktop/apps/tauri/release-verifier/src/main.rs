use base64::{engine::general_purpose::STANDARD, Engine as _};
use minisign_verify::{PublicKey, Signature};
use sha2::{Digest, Sha256};
use std::{
    env,
    error::Error,
    fs::File,
    io::{self, Read},
    path::Path,
    process::ExitCode,
};

type Result<T> = std::result::Result<T, Box<dyn Error>>;

fn decode(wrapped: &str) -> Result<String> {
    Ok(String::from_utf8(STANDARD.decode(wrapped.trim())?)?)
}

fn inspect(path: &Path, version: &str, key: &PublicKey, signature: &Signature) -> Result<()> {
    let mut verifier = key.verify_stream(signature)?;
    let mut file = File::open(path)?;
    let mut buffer = [0; 64 * 1024];
    let mut sha256 = Sha256::new();
    let mut bytes = 0u64;
    loop {
        let n = file.read(&mut buffer)?;
        if n == 0 {
            break;
        }
        let chunk = &buffer[..n];
        verifier.update(chunk);
        sha256.update(chunk);
        bytes += n as u64;
    }
    verifier.finalize()?;
    let signed_version = signature
        .trusted_comment()
        .split('\t')
        .find_map(|field| field.strip_prefix("version:"));
    if signed_version != Some(version) {
        return Err(format!("The signature must be written for version {version}.").into());
    }
    if bytes == 0 {
        return Err("The installer is empty.".into());
    }
    println!("{:x} {bytes}", sha256.finalize());
    Ok(())
}

fn run() -> Result<()> {
    let mut args = env::args_os().skip(1);
    let path = args.next().ok_or("Missing installer path.")?;
    let version = args.next().ok_or("Missing release version.")?;
    let version = version
        .to_str()
        .ok_or("Invalid release version encoding.")?;
    let public_key = PublicKey::decode(&decode(&env::var("AIAO_DESKTOP_UPDATE_PUBLIC_KEY")?)?)?;
    let signature = Signature::decode(&decode(&io::read_to_string(io::stdin())?)?)?;
    inspect(Path::new(&path), version, &public_key, &signature)
}

fn main() -> ExitCode {
    if let Err(error) = run() {
        eprintln!("{error}");
        return ExitCode::FAILURE;
    }
    ExitCode::SUCCESS
}
