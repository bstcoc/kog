#!/bin/sh
set -eu

repo="bstcoc/kog"
install_dir="${KOG_INSTALL_DIR:-$HOME/.local/bin}"

case "$(uname -s)-$(uname -m)" in
  Darwin-arm64) target="aarch64-apple-darwin" ;;
  Darwin-x86_64) target="x86_64-apple-darwin" ;;
  Linux-x86_64) target="x86_64-unknown-linux-gnu" ;;
  Linux-aarch64 | Linux-arm64) target="aarch64-unknown-linux-gnu" ;;
  *) echo "kog: unsupported platform $(uname -s)-$(uname -m)" >&2; exit 1 ;;
esac

if [ -n "${KOG_VERSION:-}" ]; then
  base="https://github.com/$repo/releases/download/$KOG_VERSION"
else
  base="https://github.com/$repo/releases/latest/download"
fi
archive="kog-$target.tar.gz"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

fetch() {
  curl --proto '=https' --tlsv1.2 -fsSL "$1" -o "$2"
}

if command -v sha256sum >/dev/null 2>&1; then
  hasher="sha256sum"
elif command -v shasum >/dev/null 2>&1; then
  hasher="shasum -a 256"
else
  echo "kog: sha256sum or shasum is required to verify the download" >&2
  exit 1
fi

fetch "$base/$archive" "$tmp/$archive"
fetch "$base/checksums.txt" "$tmp/checksums.txt"

expected="$(awk -v name="$archive" '$2 == name { print $1 }' "$tmp/checksums.txt")"
actual="$($hasher "$tmp/$archive" | awk '{ print $1 }')"
if [ -z "$expected" ] || [ "$expected" != "$actual" ]; then
  echo "kog: checksum mismatch for $archive" >&2
  exit 1
fi

tar -xzf "$tmp/$archive" -C "$tmp" kog
mkdir -p "$install_dir"
install -m 0755 "$tmp/kog" "$install_dir/kog"
echo "kog installed to $install_dir/kog"
case ":$PATH:" in
  *":$install_dir:"*) ;;
  *) echo "Add $install_dir to your PATH to run kog." ;;
esac
