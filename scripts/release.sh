#!/usr/bin/env bash
# Ra phiên bản mới. / Release a new version.
#   bash scripts/release.sh 0.8.0      (hoặc: npm run release -- 0.8.0)
# Đổi số phiên bản, kiểm tra, commit, push, đợi CI xanh, đẩy tag để GitHub build bộ cài,
# rồi publish bản Release (công khai cho mọi người tải).
set -euo pipefail
cd "$(dirname "$0")/.."

say() { case "${LANG:-}" in vi*) echo "$1" ;; *) echo "$2" ;; esac }
die() { say "✗ $1" "✗ $2" >&2; exit 1; }

version="${1:-}"
version="${version#v}"
current="$(node -p "require('./package.json').version")"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] ||
  die "Cách dùng: $0 X.Y.Z (đang là $current)" "Usage: $0 X.Y.Z (current is $current)"
newest="$(printf '%s\n%s\n' "$current" "$version" | sort -V | tail -1)"
[ "$version" != "$current" ] && [ "$newest" = "$version" ] ||
  die "Phiên bản mới phải lớn hơn $current." "The new version must be greater than $current."
[ "$(git branch --show-current)" = main ] || die "Hãy chuyển sang nhánh main." "Switch to the main branch."
[ -z "$(git status --porcelain)" ] ||
  die "Còn thay đổi chưa commit, hãy commit trước." "Commit your changes first."
git fetch -q --tags origin
git merge-base --is-ancestor origin/main HEAD ||
  die "Trên GitHub có commit mới, hãy git pull trước." "GitHub has newer commits, git pull first."
! git rev-parse -q --verify "refs/tags/v$version" >/dev/null ||
  die "Tag v$version đã tồn tại." "Tag v$version already exists."
command -v gh >/dev/null || die "Cần GitHub CLI (gh)." "GitHub CLI (gh) is required."

files=(package.json package-lock.json src-tauri/tauri.conf.json src-tauri/Cargo.toml src-tauri/Cargo.lock)
# Đợi GitHub tạo lượt chạy của workflow $1 cho commit $2 (thêm bộ lọc ở các tham số sau).
find_run() {
  local id=""
  for _ in $(seq 30); do
    id="$(gh run list --workflow "$1" --commit "$2" "${@:3}" --json databaseId -q '.[0].databaseId')"
    [ -n "$id" ] && break
    sleep 5
  done
  echo "$id"
}

# Lỗi trước khi commit thì trả số phiên bản về như cũ.
trap 'git checkout -q -- "${files[@]}"' EXIT

npm version "$version" --no-git-tag-version >/dev/null
node -e '
  const fs = require("fs");
  const [version] = process.argv.slice(1);
  for (const [file, pattern] of [
    ["src-tauri/tauri.conf.json", /("version": ")[^"]+/],
    ["src-tauri/Cargo.toml", /^(version = ")[^"]+/m],
  ]) fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(pattern, `$1${version}`));
' "$version"
npm run check # cũng cập nhật Cargo.lock

git commit -q -m "Release $version" -- "${files[@]}"
trap - EXIT
git push -q origin main

say "Đợi CI trên GitHub..." "Waiting for CI on GitHub..."
sha="$(git rev-parse HEAD)"
run="$(find_run ci.yml "$sha")"
retry="git tag v$version && git push origin v$version"
[ -n "$run" ] || die "Không thấy CI. Kiểm tra rồi chạy: $retry" "CI run not found. Check, then run: $retry"
gh run watch "$run" --exit-status --interval 20 >/dev/null ||
  die "CI lỗi, chưa đẩy tag. Xem: gh run view $run --log-failed" "CI failed, no tag pushed. See: gh run view $run --log-failed"

git tag "v$version"
git push -q origin "v$version"

url="$(gh repo view --json url -q .url)"
publish="gh release edit v$version --draft=false --latest"
say "Đợi GitHub build bộ cài (khoảng 10 phút)..." "Waiting for GitHub to build the installers (about 10 minutes)..."
run="$(find_run release.yml "$sha" --branch "v$version")"
[ -n "$run" ] ||
  die "Không thấy workflow Release. Khi build xong, chạy: $publish" "Release run not found. After the build, run: $publish"
gh run watch "$run" --exit-status --interval 30 >/dev/null ||
  die "Build lỗi, chưa publish. Xem: gh run view $run --log-failed" \
    "Build failed, nothing published. See: gh run view $run --log-failed"
gh release edit "v$version" --draft=false --latest >/dev/null

say "✓ Đã phát hành v$version: $url/releases/tag/v$version" "✓ Released v$version: $url/releases/tag/v$version"
