#!/usr/bin/env bash
# Install GitHub CLI Switch with git and GitHub CLI. / Cài app cùng git và GitHub CLI.
#   Linux (Debian, Ubuntu): sudo bash install.sh [file.deb]
#   macOS (Homebrew):       bash install.sh
# REPO=owner/name chọn nơi tải bản phát hành.
set -euo pipefail
REPO="${REPO:-dungnt3095/github-cli-switch}"

say() { case "${LANG:-}" in vi*) echo "$1" ;; *) echo "$2" ;; esac }
die() { say "$1" "$2" >&2; exit 1; }

# Đường dẫn tải của file trong bản phát hành mới nhất khớp với đuôi cho trước.
asset() {
  curl -fsSL "https://api.github.com/repos/$REPO/releases/latest" |
    grep -o '"browser_download_url": *"[^"]*"' | cut -d'"' -f4 | grep -E "$1" | head -1
}

fetch() {
  local url
  url="$(asset "$1")" || true
  [ -n "$url" ] || die "Không tìm thấy bản phát hành ở $REPO." "No release found in $REPO."
  curl -fL "$url" -o "$2"
}

install_linux() {
  command -v apt-get >/dev/null ||
    die "Chỉ hỗ trợ Debian/Ubuntu. Bản .rpm và .AppImage tải ở trang Releases." \
      "Debian/Ubuntu only. Get the .rpm or .AppImage from the Releases page."
  [ "$(id -u)" -eq 0 ] || die "Hãy chạy bằng sudo." "Please run with sudo."
  apt-get update
  apt-get install -y curl ca-certificates
  # Kho Ubuntu chỉ có gh bản cũ, nên thêm kho apt chính thức của GitHub.
  # https://github.com/cli/cli/blob/trunk/docs/install_linux.md
  if ! grep -rqs "cli.github.com/packages" /etc/apt/sources.list /etc/apt/sources.list.d; then
    local key=/etc/apt/keyrings/githubcli-archive-keyring.gpg
    install -d -m 755 /etc/apt/keyrings
    curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg -o "$key"
    chmod go+r "$key"
    echo "deb [arch=$(dpkg --print-architecture) signed-by=$key] https://cli.github.com/packages stable main" \
      >/etc/apt/sources.list.d/github-cli.list
    apt-get update
  fi
  apt-get install -y git gh

  local deb="${1:-}"
  if [ -z "$deb" ]; then
    deb="$(mktemp -d)/app.deb"
    fetch "_$(dpkg --print-architecture)\.deb$" "$deb"
    chmod 755 "$(dirname "$deb")"
  fi
  [ -f "$deb" ] || die "Không thấy file $deb." "File not found: $deb"
  apt-get install -y "$(realpath "$deb")"
}

install_macos() {
  [ "$(id -u)" -ne 0 ] || die "Đừng dùng sudo trên macOS." "Do not use sudo on macOS."
  command -v brew >/dev/null || die "Cần Homebrew: https://brew.sh" "Homebrew is required: https://brew.sh"
  brew install git gh
  local arch=x64 dir
  [ "$(uname -m)" = arm64 ] && arch=aarch64
  dir="$(mktemp -d)"
  fetch "_${arch}\.dmg$" "$dir/app.dmg"
  hdiutil attach -nobrowse -quiet -mountpoint "$dir/mount" "$dir/app.dmg"
  rm -rf "/Applications/GitHub CLI Switch.app"
  cp -R "$dir/mount/GitHub CLI Switch.app" /Applications/
  hdiutil detach -quiet "$dir/mount"
  # Bản build chưa được Apple công chứng nên phải gỡ cờ quarantine thì mới mở được.
  xattr -dr com.apple.quarantine "/Applications/GitHub CLI Switch.app" 2>/dev/null || true
}

case "$(uname -s)" in
  Linux) install_linux "$@" ;;
  Darwin) install_macos ;;
  *) die "Windows: dùng scripts/install.ps1." "On Windows use scripts/install.ps1." ;;
esac
say 'Xong. Mở "GitHub CLI Switch" trong danh sách ứng dụng.' 'Done. Open "GitHub CLI Switch" from your applications.'
